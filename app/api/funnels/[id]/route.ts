import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  try {
    const { data: funnel, error } = await supabaseAdmin
      .from('funnels')
      .select(`
                *,
                pages (
                    id,
                    name,
                    slug,
                    updated_at
                )
            `)
      .eq('id', id)
      .single();

    if (error || !funnel) {
      console.error('Funnel Fetch Error:', error);
      return NextResponse.json({ error: 'Funnel not found' }, { status: 404 });
    }

    // Sort pages by updated_at (or creation order ideally, but updated_at provided)
    if (funnel.pages && Array.isArray(funnel.pages)) {
      funnel.pages.sort((a: any, b: any) => new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime());
    }

    return NextResponse.json(funnel);

  } catch (e: any) {
    console.error('Server Error:', e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}