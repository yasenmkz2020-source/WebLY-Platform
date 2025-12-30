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
    console.log("📄 Fetching Page ID (Admin):", id);

    const { data: page, error } = await supabaseAdmin
      .from('pages')
      .select('*')
      .eq('id', id)
      .single();

    if (error || !page) {
      console.error('Page Fetch Error:', error);
      return NextResponse.json({ error: 'Page not found' }, { status: 404 });
    }

    // Return the page immediately
    return NextResponse.json(page);

  } catch (e: any) {
    console.error('Server Error:', e.message);
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}