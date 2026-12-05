import { h } from 'preact';
import { useState, useEffect, useCallback } from 'preact/hooks';
import { t, formatDate, formatTimeAgo } from '../i18n.js';
import { api } from '../api.js';
import { Table, Pagination } from '../components/table.jsx';

export function UsersPage() {
  const [users, setUsers] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [page, setPage] = useState(1);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback((p, q) => {
    setLoading(true);
    api.getUsers({ page: p, limit: 20, q: q || undefined })
      .then(res => { setUsers(res.users); setTotal(res.total); setPages(res.pages); setPage(res.page); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(1, ''); }, [load]);

  const handleSearch = (e) => {
    const q = e.target.value;
    setQuery(q);
    clearTimeout(handleSearch._t);
    handleSearch._t = setTimeout(() => load(1, q), 350);
  };

  const columns = [
    {
      key: 'name', label: t('users.name'), width: '200px',
      render: (u) => h('div', { class: 'row', style: '--gap:10px' },
        h('div', { class: 'avatar', style: 'width:30px;height:30px;font-size:12px' },
          (u.profile?.first?.[0] || u.email[0]).toUpperCase(),
        ),
        h('div', { style: 'min-width:0' },
          h('div', { class: 'bold clip' },
            u.profile ? `${u.profile.first} ${u.profile.last}` : '—',
          ),
          u.profile?.firstAr && h('div', { class: 'small muted clip' },
            `${u.profile.firstAr} ${u.profile.lastAr || ''}`,
          ),
        ),
      ),
    },
    {
      key: 'email', label: t('users.email'),
      render: (u) => h('span', { class: 'ltr clip', dir: 'ltr', style: 'max-width:220px;display:inline-block' }, u.email),
    },
    {
      key: 'role', label: t('users.role'), width: '130px',
      render: (u) => u.role
        ? h('span', { class: 'badge badge-info' }, t(`role.${u.role}`) || u.role)
        : h('span', { class: 'muted small' }, '—'),
    },
    {
      key: 'createdAt', label: t('users.joined'), width: '140px',
      render: (u) => h('span', { class: 'small tnum' }, formatDate(u.createdAt)),
    },
    {
      key: 'lastLoginAt', label: t('users.last_login'), width: '130px',
      render: (u) => h('span', { class: 'small muted' }, formatTimeAgo(u.lastLoginAt)),
    },
    {
      key: 'actions', label: '', width: '70px',
      render: (u) => h('a', { href: `#/users/${u._id}`, class: 'btn btn-ghost btn-sm' }, t('users.view')),
    },
  ];

  return h('div', { class: 'stack', style: '--gap:20px' },
    h('div', { class: 'row between wrap' },
      h('h1', { class: 'adm-page-title' }, t('users.title')),
    ),
    h('div', { class: 'card adm-card-section' },
      h('div', { class: 'adm-card-head' },
        h('div', { class: 'field', style: 'max-width:360px;flex:1' },
          h('div', { class: 'field-box' },
            h('svg', { class: 'field-icon', width: 18, height: 18, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 2 },
              h('circle', { cx: 11, cy: 11, r: 8 }), h('line', { x1: 21, y1: 21, x2: 16.65, y2: 16.65 })),
            h('input', {
              class: 'field-input',
              type: 'text',
              placeholder: t('users.search'),
              value: query,
              onInput: handleSearch,
            }),
          ),
        ),
        h('span', { class: 'muted small nowrap' },
          `${t('users.total')}: ${total.toLocaleString()}`,
        ),
      ),
      loading
        ? h('div', { class: 'adm-loading', style: 'min-height:200px' }, h('div', { class: 'spinner', style: 'width:28px;height:28px' }))
        : h(Table, { columns, rows: users }),
      h(Pagination, {
        page, pages, total,
        label: t('users.user'),
        onChange: (p) => load(p, query),
      }),
    ),
  );
}
