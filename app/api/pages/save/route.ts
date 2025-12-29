import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { id, content } = body;

        if (!id) return NextResponse.json({ error: 'Missing Page ID' }, { status: 400 });
        console.log('💾 Saving Page ID:', id);

        // ⚡ UPSERT: Update if exists, Insert if not.
        const { data, error } = await supabase
            .from('pages')
            .upsert({
                id: id,
                content: typeof content === 'string' ? JSON.parse(content) : content,
                // If your table requires site_id or funnel_id, you might need to handle that.
                // For now, we trust the ID is valid or we create a raw entry.
                updated_at: new Date().toISOString()
            }, { onConflict: 'id' })
            .select();

        if (error) {
            console.error('Supabase Error:', error);
            return NextResponse.json({ error: error.message }, { status: 500 });
        }
        return NextResponse.json({ success: true, data });

    } catch (error: any) {
        console.error('Server Error:', error.message);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
