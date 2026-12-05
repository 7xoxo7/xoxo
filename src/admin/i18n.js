const strings = {
  ar: {
    'app.title': 'لوحة التحكم',
    'app.subtitle': 'يولا',
    'nav.overview': 'الرئيسية',
    'nav.users': 'المستخدمون',
    'nav.security': 'سجل الأمان',
    'nav.admins': 'المديرون',
    'nav.bookings': 'الحجوزات',
    'nav.visas': 'التأشيرات',
    'nav.settings': 'الإعدادات',

    'login.title': 'تسجيل الدخول',
    'login.subtitle': 'لوحة تحكم يولا',
    'login.email': 'البريد الإلكتروني',
    'login.password': 'كلمة المرور',
    'login.submit': 'دخول',
    'login.error': 'البريد أو كلمة المرور غير صحيحة',
    'login.no_access': 'ليس لديك صلاحيات الدخول',

    'overview.title': 'نظرة عامة',
    'overview.total_users': 'إجمالي المستخدمين',
    'overview.new_today': 'مستخدمون جدد اليوم',
    'overview.new_week': 'مستخدمون هذا الأسبوع',
    'overview.active_sessions': 'الجلسات النشطة',
    'overview.security_events': 'أحداث أمنية (24 ساعة)',
    'overview.recent_users': 'أحدث المستخدمين',
    'overview.recent_events': 'أحدث الأحداث',

    'users.title': 'المستخدمون',
    'users.search': 'بحث بالاسم أو البريد...',
    'users.email': 'البريد',
    'users.name': 'الاسم',
    'users.joined': 'تاريخ التسجيل',
    'users.last_login': 'آخر دخول',
    'users.role': 'الصلاحية',
    'users.actions': 'إجراءات',
    'users.view': 'عرض',
    'users.no_results': 'لا توجد نتائج',
    'users.total': 'إجمالي',
    'users.user': 'مستخدم',

    'user.title': 'تفاصيل المستخدم',
    'user.profile': 'الملف الشخصي',
    'user.sessions': 'الجلسات',
    'user.events': 'الأحداث الأمنية',
    'user.travelers': 'المسافرون',
    'user.consents': 'الموافقات',
    'user.back': 'رجوع للمستخدمين',
    'user.delete': 'حذف الحساب',
    'user.delete_confirm': 'هل أنت متأكد من حذف هذا الحساب؟ لا يمكن التراجع.',
    'user.deleted': 'تم حذف الحساب',
    'user.nationality': 'الجنسية',
    'user.residence': 'الإقامة',
    'user.phone': 'الهاتف',
    'user.created': 'تاريخ الإنشاء',
    'user.device': 'الجهاز',
    'user.ip': 'عنوان IP',
    'user.last_active': 'آخر نشاط',
    'user.passport': 'جواز السفر',
    'user.dob': 'تاريخ الميلاد',
    'user.gender': 'الجنس',
    'user.relation': 'صلة القرابة',

    'security.title': 'سجل الأمان',
    'security.filter_kind': 'نوع الحدث',
    'security.all': 'الكل',
    'security.time': 'الوقت',
    'security.kind': 'النوع',
    'security.user_col': 'المستخدم',
    'security.detail': 'التفاصيل',

    'admins.title': 'إدارة المديرين',
    'admins.add': 'إضافة مدير',
    'admins.email_placeholder': 'البريد الإلكتروني للمستخدم',
    'admins.select_role': 'اختر الصلاحية',
    'admins.save': 'حفظ',
    'admins.cancel': 'إلغاء',
    'admins.remove': 'إزالة الصلاحية',
    'admins.remove_confirm': 'هل تريد إزالة صلاحيات الإدارة من هذا المستخدم؟',
    'admins.change_role': 'تغيير الصلاحية',
    'admins.super_only': 'المدير العام فقط يمكنه إدارة الصلاحيات',
    'admins.permissions': 'الصلاحيات',

    'role.super_admin': 'مدير عام',
    'role.booking_manager': 'مدير الحجوزات',
    'role.visa_manager': 'مدير التأشيرات',
    'role.content_manager': 'مدير المحتوى',
    'role.support_agent': 'وكيل الدعم',
    'role.finance': 'المالية',

    'event.signin': 'تسجيل دخول',
    'event.created': 'إنشاء حساب',
    'event.signout': 'تسجيل خروج',
    'event.session-end': 'انتهاء جلسة',
    'event.signout-others': 'خروج من الأجهزة الأخرى',
    'event.stepup': 'تحقق إضافي',
    'event.password-change': 'تغيير كلمة المرور',
    'event.password-reset': 'إعادة تعيين كلمة المرور',
    'event.email-change': 'تغيير البريد',
    'event.consent': 'تحديث الموافقات',
    'event.export': 'تصدير البيانات',
    'event.delete': 'حذف الحساب',

    'gender.F': 'أنثى',
    'gender.M': 'ذكر',
    'gender.X': 'غير محدد',

    'common.loading': 'جاري التحميل...',
    'common.error': 'حدث خطأ',
    'common.retry': 'إعادة المحاولة',
    'common.save': 'حفظ',
    'common.cancel': 'إلغاء',
    'common.delete': 'حذف',
    'common.confirm': 'تأكيد',
    'common.close': 'إغلاق',
    'common.logout': 'تسجيل الخروج',
    'common.of': 'من',
    'common.page': 'صفحة',
    'common.prev': 'السابق',
    'common.next': 'التالي',
    'common.never': 'لم يسجل دخول',
    'common.none': 'لا يوجد',
    'common.yes': 'نعم',
    'common.no': 'لا',
    'common.lang': 'English',
  },
  en: {
    'app.title': 'Dashboard',
    'app.subtitle': 'Yola',
    'nav.overview': 'Overview',
    'nav.users': 'Users',
    'nav.security': 'Security Log',
    'nav.admins': 'Admins',
    'nav.bookings': 'Bookings',
    'nav.visas': 'Visas',
    'nav.settings': 'Settings',

    'login.title': 'Sign In',
    'login.subtitle': 'Yola Dashboard',
    'login.email': 'Email',
    'login.password': 'Password',
    'login.submit': 'Sign In',
    'login.error': 'Invalid email or password',
    'login.no_access': 'You do not have admin access',

    'overview.title': 'Overview',
    'overview.total_users': 'Total Users',
    'overview.new_today': 'New Today',
    'overview.new_week': 'New This Week',
    'overview.active_sessions': 'Active Sessions',
    'overview.security_events': 'Security Events (24h)',
    'overview.recent_users': 'Recent Users',
    'overview.recent_events': 'Recent Events',

    'users.title': 'Users',
    'users.search': 'Search by name or email...',
    'users.email': 'Email',
    'users.name': 'Name',
    'users.joined': 'Joined',
    'users.last_login': 'Last Login',
    'users.role': 'Role',
    'users.actions': 'Actions',
    'users.view': 'View',
    'users.no_results': 'No results found',
    'users.total': 'Total',
    'users.user': 'user',

    'user.title': 'User Details',
    'user.profile': 'Profile',
    'user.sessions': 'Sessions',
    'user.events': 'Security Events',
    'user.travelers': 'Travelers',
    'user.consents': 'Consents',
    'user.back': 'Back to Users',
    'user.delete': 'Delete Account',
    'user.delete_confirm': 'Are you sure you want to delete this account? This cannot be undone.',
    'user.deleted': 'Account deleted',
    'user.nationality': 'Nationality',
    'user.residence': 'Residence',
    'user.phone': 'Phone',
    'user.created': 'Created',
    'user.device': 'Device',
    'user.ip': 'IP Address',
    'user.last_active': 'Last Active',
    'user.passport': 'Passport',
    'user.dob': 'Date of Birth',
    'user.gender': 'Gender',
    'user.relation': 'Relation',

    'security.title': 'Security Log',
    'security.filter_kind': 'Event Type',
    'security.all': 'All',
    'security.time': 'Time',
    'security.kind': 'Type',
    'security.user_col': 'User',
    'security.detail': 'Details',

    'admins.title': 'Admin Management',
    'admins.add': 'Add Admin',
    'admins.email_placeholder': 'User email address',
    'admins.select_role': 'Select role',
    'admins.save': 'Save',
    'admins.cancel': 'Cancel',
    'admins.remove': 'Remove Role',
    'admins.remove_confirm': 'Remove admin privileges from this user?',
    'admins.change_role': 'Change Role',
    'admins.super_only': 'Only Super Admins can manage roles',
    'admins.permissions': 'Permissions',

    'role.super_admin': 'Super Admin',
    'role.booking_manager': 'Booking Manager',
    'role.visa_manager': 'Visa Manager',
    'role.content_manager': 'Content Manager',
    'role.support_agent': 'Support Agent',
    'role.finance': 'Finance',

    'event.signin': 'Sign In',
    'event.created': 'Account Created',
    'event.signout': 'Sign Out',
    'event.session-end': 'Session End',
    'event.signout-others': 'Sign Out Others',
    'event.stepup': 'Step-Up Verification',
    'event.password-change': 'Password Change',
    'event.password-reset': 'Password Reset',
    'event.email-change': 'Email Change',
    'event.consent': 'Consent Update',
    'event.export': 'Data Export',
    'event.delete': 'Account Deleted',

    'gender.F': 'Female',
    'gender.M': 'Male',
    'gender.X': 'Other',

    'common.loading': 'Loading...',
    'common.error': 'An error occurred',
    'common.retry': 'Retry',
    'common.save': 'Save',
    'common.cancel': 'Cancel',
    'common.delete': 'Delete',
    'common.confirm': 'Confirm',
    'common.close': 'Close',
    'common.logout': 'Sign Out',
    'common.of': 'of',
    'common.page': 'Page',
    'common.prev': 'Previous',
    'common.next': 'Next',
    'common.never': 'Never',
    'common.none': 'None',
    'common.yes': 'Yes',
    'common.no': 'No',
    'common.lang': 'العربية',
  },
};

let lang = localStorage.getItem('admin_lang') || 'ar';
const listeners = new Set();

export function t(key) { return strings[lang]?.[key] || strings.ar?.[key] || key; }
export function getLang() { return lang; }
export function isRtl() { return lang === 'ar'; }

export function setLang(l) {
  lang = l;
  localStorage.setItem('admin_lang', l);
  document.documentElement.lang = l;
  document.documentElement.dir = l === 'ar' ? 'rtl' : 'ltr';
  listeners.forEach(fn => fn(l));
}

export function onLangChange(fn) { listeners.add(fn); return () => listeners.delete(fn); }

export function formatDate(d) {
  if (!d) return t('common.never');
  const date = new Date(d);
  return date.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-GB', {
    year: 'numeric', month: 'short', day: 'numeric',
  });
}

export function formatDateTime(d) {
  if (!d) return t('common.never');
  const date = new Date(d);
  return date.toLocaleDateString(lang === 'ar' ? 'ar-SA' : 'en-GB', {
    year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
  });
}

export function formatTimeAgo(d) {
  if (!d) return t('common.never');
  const diff = Date.now() - new Date(d).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return lang === 'ar' ? 'الآن' : 'Just now';
  if (mins < 60) return lang === 'ar' ? `منذ ${mins} دقيقة` : `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return lang === 'ar' ? `منذ ${hrs} ساعة` : `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return lang === 'ar' ? `منذ ${days} يوم` : `${days}d ago`;
  return formatDate(d);
}
