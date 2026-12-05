import { h } from 'preact';
import { useState, useEffect, useCallback } from 'preact/hooks';
import { checkAuth } from './api.js';
import { getLang, onLangChange } from './i18n.js';
import { Shell } from './layout/shell.jsx';
import { LoginPage } from './pages/login.jsx';
import { OverviewPage } from './pages/overview.jsx';
import { UsersPage } from './pages/users.jsx';
import { UserDetailPage } from './pages/user-detail.jsx';
import { SecurityPage } from './pages/security.jsx';
import { AdminsPage } from './pages/admins.jsx';

function getRoute() {
  const hash = window.location.hash.slice(1) || '/';
  const [path, ...rest] = hash.split('?');
  const params = new URLSearchParams(rest.join('?'));
  return { path, params };
}

export function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [route, setRoute] = useState(getRoute);
  const [, setTick] = useState(0);

  useEffect(() => {
    checkAuth().then(u => { setUser(u); setLoading(false); });
  }, []);

  useEffect(() => {
    const onHash = () => setRoute(getRoute());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => onLangChange(() => setTick(n => n + 1)), []);

  const onLogin = useCallback((u) => {
    setUser(u);
    window.location.hash = '#/';
  }, []);

  const onLogout = useCallback(() => {
    setUser(null);
    window.location.hash = '#/login';
  }, []);

  if (loading) return null;

  if (!user || route.path === '/login') {
    return h(LoginPage, { onLogin });
  }

  let page;
  const p = route.path;
  if (p === '/' || p === '/overview') page = h(OverviewPage, null);
  else if (p === '/users') page = h(UsersPage, null);
  else if (p.startsWith('/users/')) page = h(UserDetailPage, { id: p.split('/')[2] });
  else if (p === '/security') page = h(SecurityPage, null);
  else if (p === '/admins') page = h(AdminsPage, { currentUser: user });
  else page = h(OverviewPage, null);

  return h(Shell, { user, onLogout }, page);
}
