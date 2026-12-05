import { h } from 'preact';
import { useState, useEffect, useCallback } from 'preact/hooks';
import { t, formatDateTime } from '../i18n.js';
import { api } from '../api.js';
import { Table, Pagination } from '../components/table.jsx';

const EVENT_KINDS = [
  'signin', 'created', 'signout', 'session-end', 'signout-others', 'stepup',
  'password-change', 'password-reset', 'email-change', 'consent', 'export', 'delete',
];

export function SecurityPage() {
  const [events, setEvents] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [kind, setKind] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback((p, k) => {
    setLoading(true);
    api.getSecurity({ page: p, limit: 30, kind: k || undefined })
      .then(res => { setEvents(res.events); setTotal(res.total); setPages(res.pages); setPage(res.page); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(1, ''); }, [load]);

  const handleKind = (e) => {
    const k = e.target.value;
    setKind(k);
    load(1, k);
  };

  const columns = [
    {
      key: 'at', label: t('security.time'), width: '170px',
      render: (e) => h('span', { class: 'small tnum' }, formatDateTime(e.at)),
    },
    {
      key: 'kind', label: t('security.kind'), width: '170px',
      render: (e) => {
        const colors = {
          signin: 'ok', created: 'ok', signout: '', 'session-end': '',
          'password-change': 'warn', 'password-reset': 'warn', 'email-change': 'warn',
          stepup: 'info', consent: 'info', export: 'info', delete: 'bad', 'signout-others': '',
        };
        const c = colors[e.kind];
        return h('span', { class: `badge ${c ? `badge-${c}` : ''}` }, t(`event.${e.kind}`) || e.kind);
      },
    },
    {
      key: 'user', label: t('security.user_col'), width: '220px',
      render: (e) => {
        const u = e._user;
        return u
          ? h('a', { href: `#/users/${e.userId}`, class: 'adm-link' },
              h('span', { class: 'clip', style: 'max-width:200px;display:inline-block' },
                u.profile ? `${u.profile.first} ${u.profile.last}` : u.email,
              ),
            )
          : h('span', { class: 'muted small ltr', dir: 'ltr' }, e.userId?.toString()?.slice(-12) || '—');
      },
    },
    {
      key: 'detail', label: t('security.detail'),
      render: (e) => {
        const parts = [];
        if (e.ip) parts.push(h('span', { key: 'ip', class: 'ltr badge', dir: 'ltr' }, e.ip));
        if (e.device) {
          const dev = typeof e.device === 'string' ? e.device
            : e.device?.browser ? `${e.device.browser}${e.device.os ? ' · ' + e.device.os : ''}` : null;
          if (dev) parts.push(h('span', { key: 'dev', class: 'small muted' }, dev));
        }
        if (e.method) parts.push(h('span', { key: 'method', class: 'small muted' }, e.method));
        return h('div', { class: 'row wrap', style: '--gap:6px' }, parts.length ? parts : '—');
      },
    },
  ];

  return h('div', { class: 'stack', style: '--gap:20px' },
    h('h1', { class: 'adm-page-title' }, t('security.title')),

    h('div', { class: 'card adm-card-section' },
      h('div', { class: 'adm-card-head' },
        h('div', { class: 'field', style: 'max-width:220px' },
          h('div', { class: 'field-box field-select' },
            h('select', { class: 'field-input', value: kind, onChange: handleKind },
              h('option', { value: '' }, t('security.all')),
              EVENT_KINDS.map(k =>
                h('option', { key: k, value: k }, t(`event.${k}`) || k),
              ),
            ),
            h('svg', { class: 'field-caret', width: 16, height: 16, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 },
              h('polyline', { points: '6 9 12 15 18 9' })),
          ),
        ),
        h('span', { class: 'muted small nowrap' }, `${total.toLocaleString()} ${t('overview.security_events').split('(')[0].trim()}`),
      ),

      loading
        ? h('div', { class: 'adm-loading', style: 'min-height:200px' }, h('div', { class: 'spinner', style: 'width:28px;height:28px' }))
        : h(Table, { columns, rows: events }),

      h(Pagination, {
        page, pages, total,
        onChange: (p) => load(p, kind),
      }),
    ),
  );
}
