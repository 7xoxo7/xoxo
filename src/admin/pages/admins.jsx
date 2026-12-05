import { h } from 'preact';
import { useState, useEffect, useCallback } from 'preact/hooks';
import { t, formatDate, formatTimeAgo, getLang } from '../i18n.js';
import { api } from '../api.js';

const ROLE_KEYS = ['super_admin', 'booking_manager', 'visa_manager', 'content_manager', 'support_agent', 'finance'];

export function AdminsPage({ currentUser }) {
  const [admins, setAdmins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null);
  const [addOpen, setAddOpen] = useState(false);
  const isSuperAdmin = currentUser?.role === 'super_admin';

  const load = useCallback(() => {
    setLoading(true);
    api.getAdmins().then(res => setAdmins(res.admins)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const handleChangeRole = async (adminId, role) => {
    try {
      await api.setRole(adminId, role);
      setEditing(null);
      load();
    } catch {}
  };

  const handleRemoveRole = async (adminId) => {
    if (!confirm(t('admins.remove_confirm'))) return;
    try {
      await api.removeRole(adminId);
      load();
    } catch {}
  };

  if (loading) return h('div', { class: 'adm-loading' }, h('div', { class: 'spinner', style: 'width:32px;height:32px' }));

  return h('div', { class: 'stack', style: '--gap:20px' },
    h('div', { class: 'row between wrap' },
      h('h1', { class: 'adm-page-title' }, t('admins.title')),
      isSuperAdmin && h('button', {
        class: 'btn btn-primary btn-sm',
        onClick: () => setAddOpen(!addOpen),
      },
        h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5 },
          h('line', { x1: 12, y1: 5, x2: 12, y2: 19 }), h('line', { x1: 5, y1: 12, x2: 19, y2: 12 })),
        t('admins.add'),
      ),
    ),

    !isSuperAdmin && h('div', { class: 'callout callout-info' },
      h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 },
        h('circle', { cx: 12, cy: 12, r: 10 }), h('line', { x1: 12, y1: 16, x2: 12, y2: 12 }),
        h('line', { x1: 12, y1: 8, x2: 12.01, y2: 8 })),
      h('p', null, t('admins.super_only')),
    ),

    addOpen && h(AddAdminForm, {
      onDone: () => { setAddOpen(false); load(); },
      onCancel: () => setAddOpen(false),
    }),

    h('div', { class: 'stack', style: '--gap:12px' },
      admins.map(admin =>
        h('div', { key: admin._id, class: 'card adm-admin-card' },
          h('div', { class: 'row', style: '--gap:14px' },
            h('div', { class: 'avatar', style: 'width:42px;height:42px;font-size:16px' },
              (admin.profile?.first?.[0] || admin.email[0]).toUpperCase(),
            ),
            h('div', { class: 'grow', style: 'min-width:0' },
              h('div', { class: 'bold' },
                admin.profile ? `${admin.profile.first} ${admin.profile.last}` : admin.email,
              ),
              h('div', { class: 'small muted ltr clip', dir: 'ltr' }, admin.email),
            ),
            h('div', { class: 'row', style: '--gap:8px' },
              editing === admin._id
                ? h('div', { class: 'row', style: '--gap:6px' },
                    h('select', {
                      class: 'adm-role-select',
                      value: admin.role,
                      onChange: (e) => handleChangeRole(admin._id, e.target.value),
                    },
                      ROLE_KEYS.map(r => h('option', { key: r, value: r }, t(`role.${r}`))),
                    ),
                    h('button', { class: 'btn btn-ghost btn-sm', onClick: () => setEditing(null) }, t('admins.cancel')),
                  )
                : h('div', { class: 'row', style: '--gap:8px' },
                    h('span', { class: `badge badge-line` },
                      getLang() === 'ar' ? admin.roleLabel.ar : admin.roleLabel.en,
                    ),
                    isSuperAdmin && admin._id !== currentUser._id && h('div', { class: 'row', style: '--gap:4px' },
                      h('button', {
                        class: 'btn btn-ghost btn-sm',
                        onClick: () => setEditing(admin._id),
                        title: t('admins.change_role'),
                      },
                        h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 },
                          h('path', { d: 'M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7' }),
                          h('path', { d: 'M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z' })),
                      ),
                      h('button', {
                        class: 'btn btn-ghost btn-sm',
                        onClick: () => handleRemoveRole(admin._id),
                        title: t('admins.remove'),
                        style: 'color:var(--bad)',
                      },
                        h('svg', { width: 15, height: 15, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 },
                          h('polyline', { points: '3 6 5 6 21 6' }),
                          h('path', { d: 'M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2' })),
                      ),
                    ),
                  ),
            ),
          ),
          h('div', { class: 'row small muted', style: '--gap:16px;padding-top:8px;border-top:1px solid var(--border)' },
            h('span', null, `${t('users.joined')}: ${formatDate(admin.createdAt)}`),
            h('span', null, `${t('users.last_login')}: ${formatTimeAgo(admin.lastLoginAt)}`),
          ),
        ),
      ),
    ),
  );
}

function AddAdminForm({ onDone, onCancel }) {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('support_agent');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [step, setStep] = useState('search');
  const [foundUser, setFoundUser] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!email.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await api.getUsers({ q: email.trim(), limit: 1 });
      if (res.users.length) {
        setFoundUser(res.users[0]);
        setStep('confirm');
      } else {
        setError(t('users.no_results'));
      }
    } catch { setError(t('common.error')); }
    setLoading(false);
  };

  const handleAssign = async () => {
    setLoading(true);
    try {
      await api.setRole(foundUser._id, role);
      onDone();
    } catch (err) { setError(err.message); }
    setLoading(false);
  };

  return h('div', { class: 'card adm-card-section', style: 'border:1px solid var(--oasis);background:color-mix(in srgb, var(--oasis) 3%, var(--surface))' },
    h('div', { style: 'padding:20px' },
      step === 'search'
        ? h('form', { class: 'row wrap', style: '--gap:10px', onSubmit: handleSearch },
            h('div', { class: 'field grow' },
              h('div', { class: 'field-box' },
                h('input', {
                  class: 'field-input ltr',
                  dir: 'ltr',
                  type: 'email',
                  placeholder: t('admins.email_placeholder'),
                  value: email,
                  onInput: (e) => setEmail(e.target.value),
                  required: true,
                }),
              ),
            ),
            h('button', { class: 'btn btn-primary btn-sm', type: 'submit', disabled: loading },
              loading ? h('span', { class: 'btn-spin' }) : t('users.search').split('...')[0]),
            h('button', { class: 'btn btn-ghost btn-sm', type: 'button', onClick: onCancel }, t('admins.cancel')),
          )
        : h('div', { class: 'stack', style: '--gap:14px' },
            h('div', { class: 'row', style: '--gap:12px' },
              h('div', { class: 'avatar', style: 'width:38px;height:38px;font-size:14px' },
                (foundUser.profile?.first?.[0] || foundUser.email[0]).toUpperCase(),
              ),
              h('div', null,
                h('div', { class: 'bold' },
                  foundUser.profile ? `${foundUser.profile.first} ${foundUser.profile.last}` : foundUser.email,
                ),
                h('div', { class: 'small muted ltr', dir: 'ltr' }, foundUser.email),
              ),
            ),
            h('div', { class: 'row wrap', style: '--gap:10px' },
              h('div', { class: 'field', style: 'min-width:160px' },
                h('label', { class: 'field-label' }, t('admins.select_role')),
                h('div', { class: 'field-box field-select' },
                  h('select', {
                    class: 'field-input',
                    value: role,
                    onChange: (e) => setRole(e.target.value),
                  },
                    ROLE_KEYS.map(r => h('option', { key: r, value: r }, t(`role.${r}`))),
                  ),
                  h('svg', { class: 'field-caret', width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 },
                    h('polyline', { points: '6 9 12 15 18 9' })),
                ),
              ),
              h('div', { class: 'row', style: '--gap:8px;align-self:flex-end' },
                h('button', { class: 'btn btn-primary btn-sm', onClick: handleAssign, disabled: loading },
                  loading ? h('span', { class: 'btn-spin' }) : t('admins.save')),
                h('button', { class: 'btn btn-ghost btn-sm', onClick: () => { setStep('search'); setFoundUser(null); } },
                  t('admins.cancel')),
              ),
            ),
          ),
      error && h('p', { class: 'field-error', style: 'margin-top:8px' }, error),
    ),
  );
}
