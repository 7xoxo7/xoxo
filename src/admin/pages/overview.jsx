import { h } from 'preact';
import { useState, useEffect } from 'preact/hooks';
import { t, formatTimeAgo } from '../i18n.js';
import { api } from '../api.js';
import { StatCard, StatGrid } from '../components/stats.jsx';

export function OverviewPage() {
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState(null);
  const [events, setEvents] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.getStats(),
      api.getUsers({ limit: 5, sort: 'createdAt', order: 'desc' }),
      api.getSecurity({ limit: 8 }),
    ]).then(([s, u, e]) => {
      setStats(s);
      setUsers(u.users);
      setEvents(e.events);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading) return h('div', { class: 'adm-loading' }, h('div', { class: 'spinner', style: 'width:32px;height:32px' }));

  return h('div', { class: 'stack', style: '--gap:24px' },
    h('h1', { class: 'adm-page-title' }, t('overview.title')),

    h(StatGrid, null,
      h(StatCard, {
        label: t('overview.total_users'), value: stats?.totalUsers?.toLocaleString(),
        color: 'var(--oasis)',
        icon: h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 },
          h('path', { d: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2' }), h('circle', { cx: 9, cy: 7, r: 4 })),
      }),
      h(StatCard, {
        label: t('overview.new_today'), value: stats?.newToday,
        color: 'var(--ok)',
        icon: h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 },
          h('path', { d: 'M16 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2' }), h('circle', { cx: 8.5, cy: 7, r: 4 }),
          h('line', { x1: 20, y1: 8, x2: 20, y2: 14 }), h('line', { x1: 23, y1: 11, x2: 17, y2: 11 })),
      }),
      h(StatCard, {
        label: t('overview.new_week'), value: stats?.newThisWeek,
        color: 'var(--l-flights)',
        icon: h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 },
          h('polyline', { points: '23 6 13.5 15.5 8.5 10.5 1 18' }), h('polyline', { points: '17 6 23 6 23 12' })),
      }),
      h(StatCard, {
        label: t('overview.active_sessions'), value: stats?.activeSessions?.toLocaleString(),
        color: 'var(--saffron-ink)',
        icon: h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 },
          h('circle', { cx: 12, cy: 12, r: 10 }), h('polyline', { points: '12 6 12 12 16 14' })),
      }),
      h(StatCard, {
        label: t('overview.security_events'), value: stats?.recentEvents,
        color: 'var(--l-events)',
        icon: h('svg', { width: 22, height: 22, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8 },
          h('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' })),
      }),
    ),

    h('div', { class: 'grid c2', style: '--gap:20px' },
      h('div', { class: 'card adm-card-section' },
        h('div', { class: 'adm-card-head' },
          h('h3', null, t('overview.recent_users')),
          h('a', { href: '#/users', class: 'btn-link small' }, t('nav.users') + ' →'),
        ),
        users?.length
          ? h('div', { class: 'adm-mini-list' },
              users.map(u => h('div', { key: u._id, class: 'adm-mini-row' },
                h('div', { class: 'avatar', style: 'width:32px;height:32px;font-size:13px' },
                  (u.profile?.first?.[0] || u.email[0]).toUpperCase(),
                ),
                h('div', { class: 'grow', style: 'min-width:0' },
                  h('div', { class: 'bold clip' }, u.profile ? `${u.profile.first} ${u.profile.last}` : u.email),
                  h('div', { class: 'small muted clip ltr', dir: 'ltr' }, u.email),
                ),
                h('div', { class: 'small muted nowrap' }, formatTimeAgo(u.createdAt)),
              )),
            )
          : h('p', { class: 'muted small', style: 'padding:16px' }, t('users.no_results')),
      ),

      h('div', { class: 'card adm-card-section' },
        h('div', { class: 'adm-card-head' },
          h('h3', null, t('overview.recent_events')),
          h('a', { href: '#/security', class: 'btn-link small' }, t('nav.security') + ' →'),
        ),
        events?.length
          ? h('div', { class: 'adm-mini-list' },
              events.map(e => h('div', { key: e._id, class: 'adm-mini-row' },
                h(EventBadge, { kind: e.kind }),
                h('div', { class: 'grow', style: 'min-width:0' },
                  h('div', { class: 'bold clip' }, t(`event.${e.kind}`) || e.kind),
                  h('div', { class: 'small muted clip ltr', dir: 'ltr' },
                    e._user?.email || e.userId?.toString()?.slice(-8) || '—',
                  ),
                ),
                h('div', { class: 'small muted nowrap' }, formatTimeAgo(e.at)),
              )),
            )
          : h('p', { class: 'muted small', style: 'padding:16px' }, t('users.no_results')),
      ),
    ),
  );
}

function EventBadge({ kind }) {
  const colors = {
    signin: '--ok', created: '--ok', signout: '--text-3', 'session-end': '--text-3',
    'password-change': '--saffron-ink', 'password-reset': '--warn', 'email-change': '--warn',
    stepup: '--info', consent: '--info', export: '--l-flights', delete: '--bad',
    'signout-others': '--text-3',
  };
  const c = colors[kind] || '--text-3';
  return h('div', {
    class: 'adm-event-dot',
    style: `background:color-mix(in srgb, var(${c}) 14%, var(--surface));color:var(${c})`,
  },
    h('svg', { width: 14, height: 14, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2.5 },
      h('circle', { cx: 12, cy: 12, r: 4 })),
  );
}
