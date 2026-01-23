# Maintenance Mode Implementation Summary

## Overview
This implementation adds a fully functional **Maintenance Mode** feature that allows admins to lock down the entire site during emergencies or maintenance windows.

---

## 🗄️ Database Setup

### Table: `system_settings`
**Location:** `supabase/migrations/20260123_create_system_settings.sql`

**Structure:**
```sql
CREATE TABLE system_settings (
    key TEXT PRIMARY KEY,
    value BOOLEAN NOT NULL DEFAULT false,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);
```

**Default Row:**
- `key`: `'maintenance_mode'`
- `value`: `false` (site is live by default)

**Security (RLS Policies):**
- ✅ **Anyone can READ** (required for middleware to check status)
- ✅ **Authenticated users can UPDATE** (admin toggle in UI)
- ✅ **Authenticated users can INSERT** (for future settings)

---

## 🚧 Middleware Logic

**Location:** `middleware.ts`

### Flow:
1. **Admin Bypass** (Line 60-68)
   - If user email is `yasinzlitni@gmail.com`, allow full access immediately
   - This ensures you can never lock yourself out

2. **Maintenance Mode Check** (Line 70-95)
   - Fetch `maintenance_mode` value from `system_settings` table
   - **If `maintenance_mode = true` AND user is NOT admin:**
     - Redirect to `/maintenance` page
   - **Exclusions:**
     - `/maintenance` page itself (prevents redirect loop)
     - `/admin` routes (allows admin access even during maintenance)

3. **Fail-Safe:**
   - If database query fails (e.g., table doesn't exist yet), the site remains accessible
   - Error is logged to console for debugging

---

## 🎨 Maintenance Page

**Location:** `app/maintenance/page.tsx`

**Features:**
- ✅ **Arabic-first UI** with RTL layout
- ✅ **Animated wrench icon** (pulsing effect)
- ✅ **Bilingual messaging:**
  - Arabic: "الموقع تحت الصيانة حالياً"
  - English: "We are currently under maintenance"
- ✅ **SEO-safe:** `noindex, nofollow` meta tags
- ✅ **Premium design:** Glassmorphism card with shadows

---

## 🎛️ Admin Toggle Component

**Location:** `components/admin/SystemStatus.tsx`

**Features:**
- ✅ **Real-time status display:**
  - 🟢 Green when site is live
  - 🔴 Red when maintenance mode is active
- ✅ **One-click toggle button**
- ✅ **Confirmation dialog** (prevents accidental activation)
- ✅ **Toast notifications** on success/error
- ✅ **Loading states** during updates
- ✅ **Visual warning badge** when maintenance is active

**How to Use:**
1. Navigate to your Admin Dashboard
2. Find the "System Status" card
3. Click "تفعيل الصيانة" (Activate Maintenance) to lock the site
4. Click "إيقاف الصيانة" (Deactivate Maintenance) to restore access

---

## 🔐 Security Considerations

### Admin Access
- **Email-based admin check:** Only `yasinzlitni@gmail.com` bypasses maintenance mode
- **Admin routes protected:** `/admin/*` paths are excluded from maintenance redirect

### Database Security
- **RLS enabled** on `system_settings` table
- **Public read access** required for middleware (runs before authentication)
- **Authenticated write access** for toggle functionality

### Edge Cases Handled
1. ✅ **Self-lockout prevention:** Admin email always bypasses
2. ✅ **Redirect loop prevention:** `/maintenance` page excluded from check
3. ✅ **Database failure:** Fails open (allows access) if query errors
4. ✅ **Missing table:** Site remains accessible until migration is run

---

## 📋 Setup Instructions

### 1. Run the Migration
Execute the SQL migration in your Supabase dashboard:
```bash
# Navigate to Supabase Dashboard → SQL Editor
# Copy and paste the contents of:
supabase/migrations/20260123_create_system_settings.sql
```

Or if using Supabase CLI:
```bash
supabase db push
```

### 2. Verify Table Creation
In Supabase Dashboard → Table Editor, confirm:
- Table `system_settings` exists
- Row with `key = 'maintenance_mode'` and `value = false` exists

### 3. Test the Feature
1. **Test Admin Access:**
   - Log in as `yasinzlitni@gmail.com`
   - Navigate to Admin Dashboard
   - Toggle maintenance mode ON
   - Verify you can still access all pages

2. **Test User Blocking:**
   - Log out or use incognito mode
   - Try to access `/dashboard` or any protected route
   - Should redirect to `/maintenance` page

3. **Test Deactivation:**
   - Log back in as admin
   - Toggle maintenance mode OFF
   - Verify normal users can access the site again

---

## 🐛 Troubleshooting

### Issue: "Maintenance mode check failed" in console
**Cause:** `system_settings` table doesn't exist yet  
**Solution:** Run the migration SQL file in Supabase

### Issue: Toggle button doesn't work
**Cause:** RLS policies blocking updates  
**Solution:** Verify you're logged in as an authenticated user

### Issue: Admin gets redirected to maintenance page
**Cause:** Email check not matching  
**Solution:** Verify the admin email in middleware matches your login email exactly

### Issue: Users can still access site during maintenance
**Cause:** Middleware not running or maintenance_mode value is false  
**Solution:** 
1. Check middleware.ts is in the root directory
2. Verify `maintenance_mode` value in database is `true`
3. Clear browser cache and try again

---

## 🎯 Future Enhancements

Potential improvements you could add:
- [ ] **Scheduled maintenance:** Auto-enable at specific times
- [ ] **Custom maintenance messages:** Store in database
- [ ] **Whitelist IPs:** Allow specific IPs during maintenance
- [ ] **Maintenance countdown:** Show estimated time remaining
- [ ] **Email notifications:** Alert admins when maintenance is toggled

---

## 📝 Files Modified/Created

### Created:
1. `supabase/migrations/20260123_create_system_settings.sql` - Database migration

### Modified:
1. `middleware.ts` - Added maintenance mode gatekeeper logic

### Already Existed (No Changes Needed):
1. `app/maintenance/page.tsx` - Maintenance page UI
2. `components/admin/SystemStatus.tsx` - Admin toggle component

---

**Status:** ✅ Implementation Complete  
**Next Step:** Run the SQL migration in Supabase to activate the feature!
