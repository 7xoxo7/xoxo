const PERMISSIONS = [
  'dashboard.view',
  'users.read', 'users.write', 'users.delete',
  'security.read',
  'admins.read', 'admins.write',
  'bookings.read', 'bookings.write', 'bookings.refund',
  'visas.read', 'visas.write',
  'content.read', 'content.write',
  'finance.read', 'finance.export',
];

export const ROLES = {
  super_admin: {
    permissions: PERMISSIONS,
    label: { ar: 'مدير عام', en: 'Super Admin' },
  },
  booking_manager: {
    permissions: ['dashboard.view', 'users.read', 'bookings.read', 'bookings.write', 'bookings.refund'],
    label: { ar: 'مدير الحجوزات', en: 'Booking Manager' },
  },
  visa_manager: {
    permissions: ['dashboard.view', 'users.read', 'visas.read', 'visas.write'],
    label: { ar: 'مدير التأشيرات', en: 'Visa Manager' },
  },
  content_manager: {
    permissions: ['dashboard.view', 'content.read', 'content.write'],
    label: { ar: 'مدير المحتوى', en: 'Content Manager' },
  },
  support_agent: {
    permissions: ['dashboard.view', 'users.read', 'bookings.read', 'visas.read', 'security.read'],
    label: { ar: 'وكيل الدعم', en: 'Support Agent' },
  },
  finance: {
    permissions: ['dashboard.view', 'users.read', 'bookings.read', 'finance.read', 'finance.export'],
    label: { ar: 'المالية', en: 'Finance' },
  },
};

export const ROLE_NAMES = Object.keys(ROLES);

export function hasPermission(role, permission) {
  const r = ROLES[role];
  return r ? r.permissions.includes(permission) : false;
}

export function roleLabel(role, lang = 'ar') {
  const r = ROLES[role];
  return r ? r.label[lang] || r.label.ar : role;
}
