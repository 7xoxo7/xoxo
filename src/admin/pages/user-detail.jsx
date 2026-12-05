import { h } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { t, formatDate, formatDateTime, formatTimeAgo } from '../i18n.js';
import { api } from '../api.js';

export function UserDetailPage({ id }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('profile');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    api.getUser(id).then(setData).catch(() => {}).finally(() => setLoading(false));
  }, [id]);

  const handleDelete = async () => {
    if (!confirm(t('user.delete_confirm'))) return;
    setDeleting(true);
    try {
      await api.deleteUser(id);
      window.location.hash = '#/users';
    } catch { setDeleting(false); }
  };

  if (loading) return h('div', { class: 'adm-loading' }, h('div', { class: 'spinner', style: 'width:32px;height:32px' }));
  if (!data?.user) return h('div', { class: 'empty' }, h('p', null, t('common.error')));

  const { user, sessions, events, travelers, consents } = data;
  const tabs = ['profile', 'sessions', 'events', 'travelers', 'consents'];

  return h('div', { class: 'stack', style: '--gap:20px' },
    h('div', { class: 'row between wrap', style: '--gap:12px' },
      h('div', { class: 'row', style: '--gap:12px' },
        h('a', { href: '#/users', class: 'btn btn-ghost btn-sm' },
          h('svg', { width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2, class: 'rtl-flip' },
            h('polyline', { points: '15 18 9 12 15 6' })),
          t('user.back'),
        ),
        h('h1', { class: 'adm-page-title' }, user.profile ? `${user.profile.first} ${user.profile.last}` : user.email),
      ),
      h('button', { class: 'btn btn-danger btn-sm', onClick: handleDelete, disabled: deleting },
        deleting ? h('span', { class: 'btn-spin' }) : t('user.delete'),
      ),
    ),

    h('div', { class: 'row', style: '--gap:6px;flex-wrap:wrap' },
      h('span', { class: 'ltr small muted', dir: 'ltr' }, user.email),
      user.role && h('span', { class: 'badge badge-info' }, t(`role.${user.role}`)),
    ),

    h('div', { class: 'tabs' },
      tabs.map(tb =>
        h('button', {
          key: tb, class: `tab ${tab === tb ? 'is-active' : ''}`,
          onClick: () => setTab(tb),
        }, t(`user.${tb}`)),
      ),
    ),

    tab === 'profile' && h(ProfileTab, { user }),
    tab === 'sessions' && h(SessionsTab, { sessions }),
    tab === 'events' && h(EventsTab, { events }),
    tab === 'travelers' && h(TravelersTab, { travelers }),
    tab === 'consents' && h(ConsentsTab, { consents }),
  );
}

function ProfileTab({ user }) {
  const rows = [
    [t('users.email'), h('span', { class: 'ltr', dir: 'ltr' }, user.email)],
    [t('users.name'), user.profile ? `${user.profile.first} ${user.profile.last}` : '—'],
    user.profile?.firstAr && [t('users.name') + ' (عربي)', `${user.profile.firstAr} ${user.profile.lastAr || ''}`],
    [t('user.phone'), user.phone ? h('span', { class: 'ltr', dir: 'ltr' }, user.phone) : '—'],
    [t('user.nationality'), user.profile?.nationality || '—'],
    [t('user.residence'), user.profile?.residence || '—'],
    [t('user.created'), formatDateTime(user.createdAt)],
    [t('users.last_login'), formatTimeAgo(user.lastLoginAt)],
  ].filter(Boolean);

  return h('div', { class: 'card adm-card-section' },
    h('dl', { class: 'kv', style: 'padding:20px' },
      rows.map(([label, val], i) =>
        h('div', { key: i, class: 'kv-row' },
          h('dt', null, label),
          h('dd', null, val),
        ),
      ),
    ),
  );
}

function SessionsTab({ sessions }) {
  if (!sessions?.length) return h('div', { class: 'card adm-card-section' },
    h('p', { class: 'muted', style: 'padding:20px' }, t('common.none')));

  return h('div', { class: 'card adm-card-section' },
    h('div', { class: 'adm-mini-list' },
      sessions.map((s, i) =>
        h('div', { key: i, class: 'adm-mini-row' },
          h('div', { class: 'tile', style: 'width:36px;height:36px;border-radius:10px' },
            h('svg', { width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 },
              h('rect', { x: 2, y: 3, width: 20, height: 14, rx: 2 }), h('line', { x1: 8, y1: 21, x2: 16, y2: 21 }),
              h('line', { x1: 12, y1: 17, x2: 12, y2: 21 })),
          ),
          h('div', { class: 'grow', style: 'min-width:0' },
            h('div', { class: 'bold clip' },
              s.device?.browser ? `${s.device.browser} · ${s.device.os || ''}` : s.method,
            ),
            h('div', { class: 'small muted row', style: '--gap:12px' },
              s.ip && h('span', { class: 'ltr', dir: 'ltr' }, s.ip),
              h('span', null, formatTimeAgo(s.lastActiveAt)),
            ),
          ),
        ),
      ),
    ),
  );
}

function EventsTab({ events }) {
  if (!events?.length) return h('div', { class: 'card adm-card-section' },
    h('p', { class: 'muted', style: 'padding:20px' }, t('common.none')));

  return h('div', { class: 'card adm-card-section' },
    h('div', { class: 'adm-mini-list' },
      events.map((e, i) =>
        h('div', { key: i, class: 'adm-mini-row' },
          h('div', null,
            h('span', { class: 'bold' }, t(`event.${e.kind}`) || e.kind),
            h('span', { class: 'small muted', style: 'margin-inline-start:8px' }, formatDateTime(e.at)),
          ),
          e.ip && h('span', { class: 'small muted ltr', dir: 'ltr' }, e.ip),
        ),
      ),
    ),
  );
}

function TravelersTab({ travelers }) {
  if (!travelers?.length) return h('div', { class: 'card adm-card-section' },
    h('p', { class: 'muted', style: 'padding:20px' }, t('common.none')));

  return h('div', { class: 'card adm-card-section' },
    h('div', { class: 'adm-mini-list' },
      travelers.map((tr, i) =>
        h('div', { key: i, class: 'adm-mini-row' },
          h('div', { class: 'avatar', style: 'width:30px;height:30px;font-size:12px' },
            (tr.first?.[0] || '?'),
          ),
          h('div', { class: 'grow', style: 'min-width:0' },
            h('div', { class: 'bold clip' }, `${tr.first} ${tr.last}`),
            h('div', { class: 'small muted' },
              [
                tr.relation, tr.nationality,
                tr.gender ? t(`gender.${tr.gender}`) : null,
                tr.dob,
              ].filter(Boolean).join(' · '),
            ),
          ),
          tr.me && h('span', { class: 'badge badge-ok' }, 'Me'),
        ),
      ),
    ),
  );
}

function ConsentsTab({ consents }) {
  if (!consents?.length) return h('div', { class: 'card adm-card-section' },
    h('p', { class: 'muted', style: 'padding:20px' }, t('common.none')));

  return h('div', { class: 'card adm-card-section' },
    h('div', { class: 'adm-mini-list' },
      consents.map((c, i) =>
        h('div', { key: i, class: 'adm-mini-row' },
          h('div', null,
            h('span', { class: 'bold' }, c.key),
            h('span', { class: `badge ${c.value ? 'badge-ok' : 'badge-bad'}`, style: 'margin-inline-start:8px' },
              c.value ? t('common.yes') : t('common.no'),
            ),
          ),
          h('div', { class: 'small muted' },
            `${c.source} · ${formatDateTime(c.at)}`,
          ),
        ),
      ),
    ),
  );
}
