import { createAdminClient } from '@/lib/supabase/admin';

export default async function FixAccountPage() {
  const supabase = createAdminClient();
  const targetEmail = 'yasinzlitni@gmail.com';

  // 1. Find User by Email (in auth.users)
  const { data: { users }, error: listError } = await supabase.auth.admin.listUsers();

  if (listError) return <div className="p-20 text-red-600">Error listing users: {listError.message}</div>;

  let user = users.find(u => u.email === targetEmail);
  let action = 'Updated';

  // 2. Create if not exists (Optional, but good for "Fix")
  if (!user) {
    const { data: newUser, error: createError } = await supabase.auth.admin.createUser({
      email: targetEmail,
      password: 'password123', // Temp password
      email_confirm: true
    });
    if (createError) return <div className="p-20 text-red-600">Error creating user: {createError.message}</div>;
    user = newUser.user;
    action = 'Created & Updated';
  }

  if (!user) return <div className="p-20 text-red-600">User could not be found or created.</div>;

  // 3. Update Profile (public.profiles)
  // Assuming table 'profiles' with snake_case columns based on other files
  const { error: profileError } = await supabase
    .from('profiles')
    .upsert({
      id: user.id,
      email: targetEmail,
      full_name: 'Yasin Zlitni',
      subscription_status: 'active',
      trial_ends_at: '2030-01-01T00:00:00.000Z'
    });

  if (profileError) {
    return (
      <div className="p-20 text-center bg-red-50 h-screen">
        <h1 className="text-4xl font-bold text-red-700 mb-4">Error Updating Profile</h1>
        <p className="text-xl mb-6">{profileError.message}</p>
        <p className="text-sm text-gray-600">Hint: Check if 'profiles' table has 'subscription_status' columns.</p>
      </div>
    );
  }

  return (
    <div className="p-20 text-center bg-green-50 h-screen">
      <h1 className="text-4xl font-bold text-green-700 mb-4">🎉 ACCOUNT FIXED! ({action})</h1>
      <p className="text-xl mb-6">
        User: <strong>{user.email}</strong><br />
        Status: <strong>Active</strong><br />
        Access until: <strong>2030</strong>
      </p>
      <a href="/dashboard" className="bg-green-600 text-white px-8 py-3 rounded-full font-bold text-xl hover:bg-green-700">
        Enter Dashboard Now &rarr;
      </a>
    </div>
  );
}