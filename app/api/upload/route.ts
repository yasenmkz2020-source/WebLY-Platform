import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

const STORAGE_LIMITS = {
    TRIAL: 100 * 1024 * 1024, // 100 MB
    PRO: 10 * 1024 * 1024 * 1024, // 10 GB
};

export async function POST(request: Request) {
    const supabase = await createClient();

    // 1. Auth Check
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Get User Plan & Current Usage
    // We assume a 'users' table exists. If logic requires 'profiles', please adjust.
    const { data: userRecord, error: fetchError } = await supabase
        .from('users')
        .select('plan, storage_used')
        .eq('id', user.id)
        .single();

    if (fetchError && fetchError.code !== 'PGRST116') {
        console.error('Error fetching user storage info:', fetchError);
    }

    // Default to 'trial' if no record found (Safe Default)
    const plan = userRecord?.plan || 'trial';
    const currentUsage = userRecord?.storage_used || 0;

    // 3. Parse File
    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
        return NextResponse.json({ error: 'No file uploaded' }, { status: 400 });
    }

    // 4. Determine Restriction Logic
    const limit = plan === 'pro' ? STORAGE_LIMITS.PRO : STORAGE_LIMITS.TRIAL;

    // 5. Check Logic (Before Upload)
    if (currentUsage + file.size > limit) {
        return NextResponse.json(
            { error: 'Storage limit reached. Please upgrade your plan.' },
            { status: 403 }
        );
    }

    // If Trial User trying to upload Video
    if (plan === 'trial' && file.type.startsWith('video/')) {
        return NextResponse.json(
            { error: 'Video hosting is a Pro feature. Please embed YouTube links or upgrade.' },
            { status: 403 }
        );
    }

    // 6. Perform Upload (Supabase Storage)
    const bucketName = 'uploads';
    const fileName = `${user.id}/${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '')}`; // Sanitize

    const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucketName)
        .upload(fileName, file, {
            cacheControl: '3600',
            upsert: false
        });

    if (uploadError) {
        return NextResponse.json({ error: `Upload error: ${uploadError.message}` }, { status: 500 });
    }

    // 7. Update DB Storage Usage
    // Optimization: Should use an RPC increment function to avoid race conditions, but simple update is per instructions.
    const newUsage = currentUsage + file.size;
    const { error: updateError } = await supabase
        .from('users')
        .update({ storage_used: newUsage })
        .eq('id', user.id);

    if (updateError) {
        console.warn('Failed to update user storage usage:', updateError);
    }

    // 8. Return Result
    const { data: { publicUrl } } = supabase.storage.from(bucketName).getPublicUrl(fileName);

    return NextResponse.json({
        url: publicUrl,
        size: file.size,
        usage: newUsage
    });
}
