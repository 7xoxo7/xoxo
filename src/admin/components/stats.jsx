import { h } from 'preact';

export function StatCard({ label, value, icon, color }) {
  const colorVar = color || 'var(--oasis)';
  return h('div', { class: 'card adm-stat' },
    h('div', { class: 'adm-stat-icon', style: `background:color-mix(in srgb, ${colorVar} 12%, var(--surface));color:${colorVar}` },
      icon,
    ),
    h('div', { class: 'adm-stat-text' },
      h('span', { class: 'adm-stat-value tnum' }, value ?? '—'),
      h('span', { class: 'adm-stat-label' }, label),
    ),
  );
}

export function StatGrid({ children }) {
  return h('div', { class: 'adm-stats' }, children);
}
