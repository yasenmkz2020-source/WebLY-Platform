import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();

  // Fetch Funnel + Linked Pages (Note: we use the relation 'funnel_pages')
  const { data, error } = await supabase
    .from('funnels')
    .select('*, funnel_pages(*)')
    .eq('id', params.id)
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 404 });
  }

  return NextResponse.json(data);
}