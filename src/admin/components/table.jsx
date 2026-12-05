import { h } from 'preact';
import { t } from '../i18n.js';

export function Table({ columns, rows, empty }) {
  if (!rows?.length) {
    return h('div', { class: 'empty empty-sm' },
      h('p', { class: 'empty-title' }, empty || t('users.no_results')),
    );
  }

  return h('div', { class: 'adm-table-wrap' },
    h('table', { class: 'adm-table' },
      h('thead', null,
        h('tr', null, columns.map(col =>
          h('th', { key: col.key, style: col.width ? `width:${col.width}` : undefined }, col.label),
        )),
      ),
      h('tbody', null,
        rows.map((row, i) =>
          h('tr', { key: row._id || i },
            columns.map(col =>
              h('td', { key: col.key, 'data-label': col.label }, col.render ? col.render(row) : row[col.key]),
            ),
          ),
        ),
      ),
    ),
  );
}

export function Pagination({ page, pages, total, label, onChange }) {
  if (pages <= 1) return null;

  return h('div', { class: 'adm-pagination' },
    h('span', { class: 'adm-pagination-info muted small' },
      `${total} ${label || ''}`,
    ),
    h('div', { class: 'adm-pagination-btns' },
      h('button', {
        class: 'btn btn-ghost btn-sm',
        disabled: page <= 1,
        onClick: () => onChange(page - 1),
      }, t('common.prev')),
      h('span', { class: 'adm-pagination-page tnum' },
        `${page} / ${pages}`,
      ),
      h('button', {
        class: 'btn btn-ghost btn-sm',
        disabled: page >= pages,
        onClick: () => onChange(page + 1),
      }, t('common.next')),
    ),
  );
}
