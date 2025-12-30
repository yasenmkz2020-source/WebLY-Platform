export const dynamic = 'force-dynamic';

import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';

// GET: List Funnels
export async function GET(request: Request) {
    const cookieStore = await cookies();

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

    const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    try {
        // Authenticate
        const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();
        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
        }

        // Fetch Funnels (Admin to bypass RLS if strictly needed, or just standard if policies allow, but Admin is safer for now per instructions)
        const { data: funnels, error } = await supabaseAdmin
            .from('funnels')
            .select('*')
            //.eq('user_id', user.id) // Filter by user
            .order('created_at', { ascending: false }); // Sort Newest First

        if (error) throw error;

        return NextResponse.json(funnels);

    } catch (error: any) {
        console.error('List Funnels Error:', error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}

// POST: Create Funnel
export async function POST(request: Request) {
    const cookieStore = await cookies();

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

    const supabaseAdmin = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    );

    try {
        const { data: { user }, error: authError } = await supabaseAuth.auth.getUser();

        if (authError || !user) {
            return NextResponse.json({ error: 'Unauthorized: Please log in.' }, { status: 401 });
        }

        const body = await request.json();
        const { name, headline } = body;

        if (!name) return NextResponse.json({ error: 'Missing Funnel Name' }, { status: 400 });

        const finalHeadline = headline || name;
        const slug = name.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-').replace(/^-+|-+$/g, '');
        // Generate Domain
        const domain = name.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-');

        const { data: funnelData, error: funnelError } = await supabaseAdmin
            .from('funnels')
            .insert({
                name: name,
                headline: finalHeadline,
                slug: slug,
                domain: domain,
                type: 'lead',
                user_id: user.id,
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (funnelError) {
            if (funnelError.code === '23505') {
                return NextResponse.json({
                    error: 'Funnel name already taken. Please choose another.'
                }, { status: 400 });
            }
            throw new Error(`Funnel DB Error: ${funnelError.message}`);
        }

        const { data: pageData, error: pageError } = await supabaseAdmin
            .from('pages')
            .insert({
                funnel_id: funnelData.id,
                name: 'Landing Page',
                slug: 'landing-page',
                content_elements: [],
                updated_at: new Date().toISOString()
            })
            .select()
            .single();

        if (pageError) {
            console.error('Page Creation Error:', pageError);
            throw new Error(`Page DB Error: ${pageError.message}`);
        }

        // Force Refresh of key paths
        revalidatePath('/funnels');
        revalidatePath('/(platform)/funnels');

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
