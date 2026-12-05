import { ObjectId } from 'mongodb';
import { requireAdmin, requirePermission } from '../admin/guard.mjs';
import { ROLE_NAMES, roleLabel } from '../admin/roles.mjs';
import { sendError } from '../http/errors.mjs';
import { SECURITY_EVENT_KINDS } from '../db/schemas.mjs';

export default async function adminRoutes(app, { config, db, client }) {
  const guard = [requireAdmin({ db, config })];
  const withPerm = (p) => [...guard, requirePermission(p)];

  // ---- Dashboard stats ----

  app.get('/api/admin/stats', { preHandler: guard }, async (req) => {
    const now = new Date();
    const todayStart = new Date(now);
    todayStart.setUTCHours(0, 0, 0, 0);
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

    const [totalUsers, newToday, newThisWeek, activeSessions, recentEvents] = await Promise.all([
      db.collection('users').countDocuments({ deletedAt: null }),
      db.collection('users').countDocuments({ createdAt: { $gte: todayStart }, deletedAt: null }),
      db.collection('users').countDocuments({ createdAt: { $gte: weekAgo }, deletedAt: null }),
      db.collection('sessions').countDocuments({ expiresAt: { $gt: now } }),
      db.collection('security_events').countDocuments({ at: { $gte: new Date(now - 24 * 60 * 60 * 1000) } }),
    ]);

    return { totalUsers, newToday, newThisWeek, activeSessions, recentEvents };
  });

  // ---- Users ----

  app.get('/api/admin/users', { preHandler: withPerm('users.read') }, async (req) => {
    const { page = 1, limit = 20, q, sort = 'createdAt', order = 'desc' } = req.query;
    const skip = (Math.max(1, +page) - 1) * Math.min(50, Math.max(1, +limit));
    const take = Math.min(50, Math.max(1, +limit));

    const filter = { deletedAt: null };
    if (q) {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      filter.$or = [
        { email: { $regex: escaped, $options: 'i' } },
        { 'profile.first': { $regex: escaped, $options: 'i' } },
        { 'profile.last': { $regex: escaped, $options: 'i' } },
        { 'profile.firstAr': { $regex: escaped, $options: 'i' } },
        { 'profile.lastAr': { $regex: escaped, $options: 'i' } },
      ];
    }

    const sortField = ['createdAt', 'email', 'lastLoginAt'].includes(sort) ? sort : 'createdAt';
    const col = db.collection('users');
    const [docs, total] = await Promise.all([
      col.find(filter, { projection: { passwordHash: 0 } })
        .sort({ [sortField]: order === 'asc' ? 1 : -1 })
        .skip(skip).limit(take).toArray(),
      col.countDocuments(filter),
    ]);

    return {
      users: docs.map(u => ({
        _id: u._id, email: u.email, profile: u.profile,
        role: u.role || null, createdAt: u.createdAt, lastLoginAt: u.lastLoginAt,
      })),
      total, page: Math.floor(skip / take) + 1, pages: Math.ceil(total / take),
    };
  });

  app.get('/api/admin/users/:id', { preHandler: withPerm('users.read') }, async (req, reply) => {
    let oid;
    try { oid = new ObjectId(req.params.id); } catch { return sendError(reply, 400, 'invalid_id'); }

    const user = await db.collection('users').findOne({ _id: oid }, { projection: { passwordHash: 0 } });
    if (!user) return sendError(reply, 404, 'not_found');

    const [sessions, events, travelers, consents] = await Promise.all([
      db.collection('sessions').find({ userId: oid }).sort({ lastActiveAt: -1 }).limit(10).toArray(),
      db.collection('security_events').find({ userId: oid }).sort({ at: -1 }).limit(30).toArray(),
      db.collection('travelers').find({ userId: oid }).toArray(),
      db.collection('consent_log').find({ userId: oid }).sort({ at: -1 }).limit(20).toArray(),
    ]);

    return {
      user: { ...user, role: user.role || null },
      sessions: sessions.map(s => ({
        publicId: s.publicId, method: s.method, device: s.device,
        ip: s.ip, createdAt: s.createdAt, lastActiveAt: s.lastActiveAt,
      })),
      events,
      travelers: travelers.map(t => ({
        _id: t._id, first: t.first, last: t.last, firstAr: t.firstAr, lastAr: t.lastAr,
        dob: t.dob, gender: t.gender, nationality: t.nationality, relation: t.relation, me: t.me,
      })),
      consents,
    };
  });

  app.patch('/api/admin/users/:id', { preHandler: withPerm('users.write') }, async (req, reply) => {
    let oid;
    try { oid = new ObjectId(req.params.id); } catch { return sendError(reply, 400, 'invalid_id'); }

    const $set = { updatedAt: new Date() };
    if (req.body?.profile) $set.profile = req.body.profile;
    if (req.body?.phone !== undefined) $set.phone = req.body.phone || null;

    const result = await db.collection('users').updateOne({ _id: oid, deletedAt: null }, { $set });
    if (!result.matchedCount) return sendError(reply, 404, 'not_found');
    return { ok: true };
  });

  app.delete('/api/admin/users/:id', { preHandler: withPerm('users.delete') }, async (req, reply) => {
    let oid;
    try { oid = new ObjectId(req.params.id); } catch { return sendError(reply, 400, 'invalid_id'); }

    const user = await db.collection('users').findOne({ _id: oid, deletedAt: null });
    if (!user) return sendError(reply, 404, 'not_found');
    if (user.role === 'super_admin') return sendError(reply, 403, 'cannot_delete_super');

    const crypto = await import('node:crypto');
    const hash = crypto.createHash('sha256').update(user.email).digest('hex');

    await db.collection('users').updateOne({ _id: oid }, {
      $set: { email: `deleted:${oid}:${hash}`, deletedAt: new Date(), updatedAt: new Date(), profile: { first: '', last: '' } },
      $unset: { passwordHash: '', phone: '' },
    });
    await db.collection('sessions').deleteMany({ userId: oid });

    return { ok: true };
  });

  // ---- Security Events ----

  app.get('/api/admin/security', { preHandler: withPerm('security.read') }, async (req) => {
    const { page = 1, limit = 30, kind, userId } = req.query;
    const skip = (Math.max(1, +page) - 1) * Math.min(100, Math.max(1, +limit));
    const take = Math.min(100, Math.max(1, +limit));

    const filter = {};
    if (kind && SECURITY_EVENT_KINDS.includes(kind)) filter.kind = kind;
    if (userId) {
      try { filter.userId = new ObjectId(userId); } catch { /* ignore */ }
    }

    const col = db.collection('security_events');
    const [docs, total] = await Promise.all([
      col.find(filter).sort({ at: -1 }).skip(skip).limit(take).toArray(),
      col.countDocuments(filter),
    ]);

    const userIds = [...new Set(docs.map(d => d.userId.toString()))];
    const users = userIds.length
      ? await db.collection('users').find(
          { _id: { $in: userIds.map(id => new ObjectId(id)) } },
          { projection: { email: 1, 'profile.first': 1, 'profile.last': 1 } },
        ).toArray()
      : [];
    const userMap = Object.fromEntries(users.map(u => [u._id.toString(), u]));

    return {
      events: docs.map(e => ({ ...e, _user: userMap[e.userId.toString()] || null })),
      total, page: Math.floor(skip / take) + 1, pages: Math.ceil(total / take),
      kinds: SECURITY_EVENT_KINDS,
    };
  });

  // ---- Admin Management ----

  app.get('/api/admin/admins', { preHandler: withPerm('admins.read') }, async () => {
    const admins = await db.collection('users').find(
      { role: { $in: ROLE_NAMES }, deletedAt: null },
      { projection: { passwordHash: 0 } },
    ).sort({ createdAt: 1 }).toArray();

    return {
      admins: admins.map(a => ({
        _id: a._id, email: a.email, profile: a.profile, role: a.role,
        roleLabel: { ar: roleLabel(a.role, 'ar'), en: roleLabel(a.role, 'en') },
        createdAt: a.createdAt, lastLoginAt: a.lastLoginAt,
      })),
    };
  });

  app.patch('/api/admin/admins/:id/role', { preHandler: withPerm('admins.write') }, async (req, reply) => {
    if (req.auth.user.role !== 'super_admin') return sendError(reply, 403, 'super_only');

    let oid;
    try { oid = new ObjectId(req.params.id); } catch { return sendError(reply, 400, 'invalid_id'); }

    const { role } = req.body || {};
    if (!ROLE_NAMES.includes(role)) return sendError(reply, 400, 'invalid_role');

    if (oid.equals(req.auth.user._id)) return sendError(reply, 400, 'cannot_change_own');

    const target = await db.collection('users').findOne({ _id: oid, deletedAt: null });
    if (!target) return sendError(reply, 404, 'not_found');

    await db.collection('users').updateOne({ _id: oid }, { $set: { role, updatedAt: new Date() } });
    return { ok: true };
  });

  app.delete('/api/admin/admins/:id/role', { preHandler: withPerm('admins.write') }, async (req, reply) => {
    if (req.auth.user.role !== 'super_admin') return sendError(reply, 403, 'super_only');

    let oid;
    try { oid = new ObjectId(req.params.id); } catch { return sendError(reply, 400, 'invalid_id'); }
    if (oid.equals(req.auth.user._id)) return sendError(reply, 400, 'cannot_change_own');

    await db.collection('users').updateOne({ _id: oid }, { $unset: { role: '' }, $set: { updatedAt: new Date() } });
    return { ok: true };
  });
}
