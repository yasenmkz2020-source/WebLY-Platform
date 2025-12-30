import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
    const cookieStore = await cookies();

    // 1. User Auth Client (Read-Only Check)
    const supabaseAuth = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() { return cookieStore.getAll(); },
                setAll(cookiesToSet) {
                    try {
                        cookiesToSet.forEach(({ name, value, options }) =>
                            cookieStore.set(name, value, options)
                        );
                    } catch { }
                },
            },
        }
    );

    // 2. Admin Client (Write Access - Bypasses RLS)
    const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    try {
        // Step 1: Verify User
        const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized: Please log in.' }, { status: 401 });
        }

        const body = await request.json();
        const { name, headline } = body;

        if (!name) return NextResponse.json({ error: 'Missing Funnel Name' }, { status: 400 });

        const finalHeadline = headline || name;
        // Basic slugify
        const slug = name.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');

        // Step 3: Admin Database Operations
        // Create Funnel
        const { data: funnelData, error: funnelError } = await supabaseAdmin
            .from('funnels')
            .insert({
                name: name,
                headline: finalHeadline,
                slug: slug,
                type: 'lead',
                user_id: user.id, // Real ID from Auth check
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (funnelError) {
            // Handle unique constraint (Duplicate Slug)
            if (funnelError.code === '23505') {
                return NextResponse.json({
                    error: 'Funnel name already taken. Please choose another.'
                }, { status: 400 });
            }
            throw new Error(`Funnel DB Error: ${funnelError.message}`);
        }

        // Create Default Page (Landing Page)
        const { data: pageData, error: pageError } = await supabaseAdmin
            .from('pages')
            .insert({
                funnel_id: funnelData.id,
                name: 'Landing Page',
                slug: 'landing-page',
                content_elements: [], // Initialize empty
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (pageError) {
            console.error('Page Creation Error:', pageError);
            throw new Error(`Page DB Error: ${pageError.message}`);
        }

        return NextResponse.json({
            success: true,
            funnelId: funnelData.id,
            firstPageId: pageData.id
        });

    } catch (error: any) {
        console.error('Create Funnel API Error:', error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
