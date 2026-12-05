import { h } from 'preact';
import { useState } from 'preact/hooks';
import { t, getLang, setLang } from '../i18n.js';
import { logout } from '../api.js';

const NAV = [
  { key: 'overview', path: '/', icon: 'grid' },
  { key: 'users', path: '/users', icon: 'users' },
  { key: 'security', path: '/security', icon: 'shield' },
  { key: 'admins', path: '/admins', icon: 'key' },
];

function NavIcon({ name, size = 20 }) {
  const icons = {
    grid: h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      h('rect', { x: 3, y: 3, width: 7, height: 7, rx: 1.5 }), h('rect', { x: 14, y: 3, width: 7, height: 7, rx: 1.5 }),
      h('rect', { x: 3, y: 14, width: 7, height: 7, rx: 1.5 }), h('rect', { x: 14, y: 14, width: 7, height: 7, rx: 1.5 })),
    users: h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      h('path', { d: 'M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2' }), h('circle', { cx: 9, cy: 7, r: 4 }),
      h('path', { d: 'M23 21v-2a4 4 0 00-3-3.87' }), h('path', { d: 'M16 3.13a4 4 0 010 7.75' })),
    shield: h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      h('path', { d: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z' })),
    key: h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      h('path', { d: 'M21 2l-2 2m-7.61 7.61a5.5 5.5 0 11-7.778 7.778 5.5 5.5 0 017.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4' })),
    logout: h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      h('path', { d: 'M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4' }), h('polyline', { points: '16 17 21 12 16 7' }), h('line', { x1: 21, y1: 12, x2: 9, y2: 12 })),
    menu: h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round' },
      h('line', { x1: 3, y1: 6, x2: 21, y2: 6 }), h('line', { x1: 3, y1: 12, x2: 21, y2: 12 }), h('line', { x1: 3, y1: 18, x2: 21, y2: 18 })),
    close: h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round' },
      h('line', { x1: 18, y1: 6, x2: 6, y2: 18 }), h('line', { x1: 6, y1: 6, x2: 18, y2: 18 })),
    globe: h('svg', { width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': 1.8, 'stroke-linecap': 'round', 'stroke-linejoin': 'round' },
      h('circle', { cx: 12, cy: 12, r: 10 }), h('line', { x1: 2, y1: 12, x2: 22, y2: 12 }),
      h('path', { d: 'M12 2a15.3 15.3 0 014 10 15.3 15.3 0 01-4 10 15.3 15.3 0 01-4-10 15.3 15.3 0 014-10z' })),
  };
  return icons[name] || null;
}

function Sidebar({ onLogout }) {
  const current = (window.location.hash.slice(1) || '/');

  const isActive = (path) => {
    if (path === '/') return current === '/' || current === '/overview';
    return current.startsWith(path);
  };

  return h('aside', { class: 'adm-sidebar' },
    h('div', { class: 'adm-sidebar-top' },
      h('a', { href: '#/', class: 'adm-logo' },
        h('div', { class: 'adm-logo-mark' }),
        h('div', { class: 'adm-logo-text' },
          h('span', { class: 'adm-logo-name' }, t('app.subtitle')),
          h('span', { class: 'adm-logo-label' }, t('app.title')),
        ),
      ),
      h('nav', { class: 'adm-nav' },
        NAV.map(item =>
          h('a', {
            key: item.key,
            href: `#${item.path}`,
            class: `adm-nav-item ${isActive(item.path) ? 'is-active' : ''}`,
          },
            h(NavIcon, { name: item.icon }),
            h('span', null, t(`nav.${item.key}`)),
          ),
        ),
      ),
    ),
    h('div', { class: 'adm-sidebar-bottom' },
      h('button', {
        class: 'adm-nav-item',
        onClick: () => setLang(getLang() === 'ar' ? 'en' : 'ar'),
      }, h(NavIcon, { name: 'globe' }), h('span', null, t('common.lang'))),
      h('button', {
        class: 'adm-nav-item',
        onClick: async () => { await logout(); onLogout(); },
      }, h(NavIcon, { name: 'logout' }), h('span', null, t('common.logout'))),
    ),
  );
}

export function Shell({ user, onLogout, children }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return h('div', { class: 'adm-shell' },
    h('div', { class: `adm-sidebar-wrap ${menuOpen ? 'is-open' : ''}` },
      h(Sidebar, { onLogout }),
      menuOpen && h('div', { class: 'adm-sidebar-overlay', onClick: () => setMenuOpen(false) }),
    ),
    h('div', { class: 'adm-main' },
      h('header', { class: 'adm-header' },
        h('button', {
          class: 'icon-btn adm-menu-btn',
          onClick: () => setMenuOpen(!menuOpen),
        }, h(NavIcon, { name: menuOpen ? 'close' : 'menu' })),
        h('div', { class: 'grow' }),
        h('div', { class: 'adm-header-user' },
          h('div', { class: 'avatar', style: 'width:34px;height:34px;font-size:14px' },
            (user.profile?.first?.[0] || user.email[0]).toUpperCase(),
          ),
          h('span', { class: 'adm-header-name' }, user.profile?.first || user.email.split('@')[0]),
        ),
      ),
      h('main', { class: 'adm-content' }, children),
    ),
  );
}
