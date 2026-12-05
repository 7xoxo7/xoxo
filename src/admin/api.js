const BASE = '/api/admin';

async function request(path, opts = {}) {
  const { method = 'GET', body, params } = opts;
  let url = BASE + path;
  if (params) {
    const qs = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v !== undefined && v !== null && v !== '') qs.set(k, v);
    }
    const s = qs.toString();
    if (s) url += '?' + s;
  }

  const headers = { 'content-type': 'application/json' };
  const res = await fetch(url, {
    method,
    headers,
    credentials: 'same-origin',
    body: body ? JSON.stringify(body) : undefined,
  });

  if (res.status === 401) {
    window.location.hash = '#/login';
    throw new Error('signed_out');
  }

  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.code || data?.error || 'request_failed');
  return data;
}

export const api = {
  getStats: () => request('/stats'),

  getUsers: (params) => request('/users', { params }),
  getUser: (id) => request(`/users/${id}`),
  updateUser: (id, body) => request(`/users/${id}`, { method: 'PATCH', body }),
  deleteUser: (id) => request(`/users/${id}`, { method: 'DELETE' }),

  getSecurity: (params) => request('/security', { params }),

  getAdmins: () => request('/admins'),
  setRole: (id, role) => request(`/admins/${id}/role`, { method: 'PATCH', body: { role } }),
  removeRole: (id) => request(`/admins/${id}/role`, { method: 'DELETE' }),
};

export async function checkAuth() {
  try {
    const res = await fetch('/api/auth/status', { credentials: 'same-origin' });
    if (!res.ok) return null;
    const data = await res.json();
    if (!data.user?.role) return null;
    return data.user;
  } catch { return null; }
}

export async function login(email, password) {
  const res = await fetch('/api/auth/signin', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    credentials: 'same-origin',
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.code || 'signin_failed');
  if (!data.user?.role) throw new Error('not_admin');
  return data.user;
}

export async function logout() {
  await fetch('/api/auth/signout', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    credentials: 'same-origin',
  }).catch(() => {});
}
