import { findSignedIn } from '../auth/guard.mjs';
import { clearSessionCookie } from '../auth/sessions.mjs';
import { hasPermission } from './roles.mjs';
import { sendError } from '../http/errors.mjs';

export function requireAdmin({ db, config }) {
  return async function requireAdminHandler(req, reply) {
    const auth = await findSignedIn(db, req);
    if (!auth?.user) {
      if (req.cookies?.yola_sid !== undefined) clearSessionCookie(reply, config);
      return sendError(reply, 401, 'signed_out');
    }
    if (!auth.user.role) return sendError(reply, 403, 'not_admin');
    req.auth = { session: auth.session, user: auth.user };
  };
}

export function requirePermission(permission) {
  return async function requirePermissionHandler(req, reply) {
    const role = req.auth?.user?.role;
    if (!role || !hasPermission(role, permission)) {
      return sendError(reply, 403, 'forbidden', { required: permission });
    }
  };
}
