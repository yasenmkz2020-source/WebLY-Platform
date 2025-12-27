'use server';

import { createClient } from '@supabase/supabase-js';

export async function registerUser(formData: FormData) {
    const email = formData.get('email') as string;
    const password = formData.get('password') as string;
    const fullName = formData.get('fullName') as string;

    if (!email || !password || !fullName) {
        return { error: 'Please fill in all fields.' };
    }

    // Initialize Supabase Admin Client (Service Role)
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
    const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY!;

    if (!supabaseServiceKey) {
        return { error: 'Server configuration error: Missing Service Role Key.' };
    }

    const supabaseAdmin = createClient(supabaseUrl, supabaseServiceKey, {
        auth: {
            autoRefreshToken: false,
            persistSession: false
        }
    });

    // 1. Generate Unique Username
    const baseUsername = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
    let username = baseUsername;
    let attempts = 0;

    while (true) {
        // Check for collision
        const { data: existingUser } = await supabaseAdmin
            .from('profiles')
            .select('username')
            .eq('username', username)
            .single();

        if (!existingUser) {
            // Username is available
            break;
        }

        // Collision detected: Append random number
        attempts++;
        // Use a random number between 10-999 for shortness
        const randomSuffix = Math.floor(Math.random() * 990) + 10;
        username = `${baseUsername}${randomSuffix}`;

        // Safety break
        if (attempts > 10) {
            // Fallback to timestamp if extremely crowded
            username = `${baseUsername}${Date.now().toString().slice(-4)}`;
            break;
        }
    }

    // 2. Sign Up User
    const { data, error } = await supabaseAdmin.auth.signUp({
        email,
        password,
        options: {
            data: {
                full_name: fullName,
                // We pass username in metadata as well, in case the Trigger uses it in future
                username: username,
            }
        }
    });

    if (error) {
        return { error: error.message };
    }

    if (data.user) {
        // 3. Explicitly Update Profile
        // Even if the trigger runs, it might not set 'username' if the schema didn't map it.
        // We force clean it here.
        const { error: updateError } = await supabaseAdmin
            .from('profiles')
            .update({ username: username })
            .eq('id', data.user.id);

        if (updateError) {
            console.error('Failed to set username:', updateError);
            // We don't fail the registration, but username might be null.
        }
    }

    return { success: true };
}
