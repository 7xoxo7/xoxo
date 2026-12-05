# دمج لوحة تحكم الأدمن في مشروع يولا

## 1. نقل الملفات

انسخي المجلدات التالية إلى مشروع Yola-main:

```
backend/src/admin/guard.mjs     →  Yola-main/backend/src/admin/guard.mjs
backend/src/admin/roles.mjs     →  Yola-main/backend/src/admin/roles.mjs
backend/src/routes/admin.mjs    →  Yola-main/backend/src/routes/admin.mjs
src/admin/                      →  Yola-main/src/admin/
src/styles/admin.css            →  Yola-main/src/styles/admin.css
```

## 2. تسجيل routes الأدمن في app.mjs

في ملف `backend/src/app.mjs`، أضيفي import وتسجيل الراوت:

```javascript
// أضيفي هذا السطر مع باقي الـ imports
import adminRoutes from './routes/admin.mjs';

// أضيفي هذا بعد تسجيل meRoutes (داخل الشرط if (db))
await app.register(adminRoutes, routeOptions);
```

يعني الكود يصير:
```javascript
if (db) {
    await app.register(authRoutes, routeOptions);
    await app.register(meRoutes, routeOptions);
    await app.register(adminRoutes, routeOptions);  // ← أضيفي هذا
}
```

## 3. إضافة esbuild entry point

في ملف الـ build (مثلاً `build.mjs` أو `esbuild.config.mjs`)، أضيفي entry point ثاني:

```javascript
// أضيفي src/admin/main.jsx كـ entry point إضافي
entryPoints: [
  'src/main.jsx',           // الموجود
  'src/admin/main.jsx',     // الجديد
],
```

## 4. تقديم صفحة الأدمن من static.mjs

في ملف `backend/src/http/static.mjs`، أضيفي route لصفحة الأدمن:

```javascript
// أضيفي هذا قبل الـ fallback route
app.get('/admin', (req, reply) => reply.sendFile('admin/index.html'));
app.get('/admin/*', (req, reply) => reply.sendFile('admin/index.html'));
```

## 5. إنشاء أول Super Admin

شغلي هذا الأمر في MongoDB shell لترقية مستخدم موجود إلى Super Admin:

```javascript
db.users.updateOne(
  { email: 'your-admin@email.com' },
  { $set: { role: 'super_admin', updatedAt: new Date() } }
)
```

## 6. اختبار

1. شغلي الباك إند: `npm run dev`
2. افتحي المتصفح: `http://localhost:PORT/admin`
3. سجلي دخول بالبريد والباسوورد حق الحساب اللي رقيتيه لـ Super Admin

---

## البنية

### Backend
- `backend/src/admin/roles.mjs` — تعريف الصلاحيات (6 أدوار)
- `backend/src/admin/guard.mjs` — middleware: requireAdmin + requirePermission
- `backend/src/routes/admin.mjs` — API endpoints

### Frontend
- `src/admin/index.html` — صفحة الدخول
- `src/admin/main.jsx` — نقطة البداية
- `src/admin/app.jsx` — الراوتر
- `src/admin/api.js` — طلبات الـ API
- `src/admin/i18n.js` — الترجمة (عربي/إنجليزي)
- `src/admin/layout/shell.jsx` — الـ sidebar والهيدر
- `src/admin/pages/*.jsx` — الصفحات
- `src/admin/components/*.jsx` — مكونات مشتركة
- `src/styles/admin.css` — تصميم الداشبورد

### الأدوار
| الدور | الصلاحيات |
|---|---|
| مدير عام (Super Admin) | كل الصلاحيات + إدارة المديرين |
| مدير الحجوزات | عرض المستخدمين + إدارة الحجوزات |
| مدير التأشيرات | عرض المستخدمين + إدارة التأشيرات |
| مدير المحتوى | إدارة المحتوى |
| وكيل الدعم | عرض المستخدمين والحجوزات والأمان |
| المالية | عرض المستخدمين والحجوزات + التقارير المالية |

### API Endpoints
| Method | Path | الوصف |
|---|---|---|
| GET | /api/admin/stats | إحصائيات لوحة التحكم |
| GET | /api/admin/users | قائمة المستخدمين (بحث + صفحات) |
| GET | /api/admin/users/:id | تفاصيل مستخدم |
| PATCH | /api/admin/users/:id | تعديل مستخدم |
| DELETE | /api/admin/users/:id | حذف حساب (soft delete) |
| GET | /api/admin/security | سجل الأحداث الأمنية |
| GET | /api/admin/admins | قائمة المديرين |
| PATCH | /api/admin/admins/:id/role | تغيير صلاحية مدير |
| DELETE | /api/admin/admins/:id/role | إزالة صلاحية مدير |
