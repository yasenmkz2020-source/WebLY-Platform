import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function GET(req: Request, { params }: { params: { id: string } }) {
    try {
        const { data, error } = await supabase
            .from('pages')
            .select('content')
            .eq('id', params.id)
            .single();

        // If no content found, return empty array (new page)
        if (error || !data) return NextResponse.json({ content: [] });
        return NextResponse.json({ content: data.content });
    } catch (error) {
        return NextResponse.json({ content: [] });
    }
}
