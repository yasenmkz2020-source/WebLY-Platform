
import { createServerClient } from '@supabase/ssr';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import EditorInterface from '@/components/editor/EditorInterface';

export default async function EditorPage({ params }: { params: Promise<{ id: string }> }) {
    // 🕵️‍♂️ Using the fix we found: Awaiting params
    const { id } = await params;
    const cookieStore = await cookies();

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value;
                },
            },
        }
    );

    // 1. Check User
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        redirect('/login');
    }

    // 2. Fetch Site & Ownership Check
    const { data: site, error } = await supabase
        .from('sites')
        .select('*')
        .eq('id', id)
        .single();

    if (error || !site) {
        redirect('/dashboard');
    }

    if (site.user_id !== user.id) {
        redirect('/dashboard');
    }

    // 3. Render the Client Interface
    return <EditorInterface site={site} />;
}
