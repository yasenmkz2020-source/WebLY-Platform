import { createClient } from '@supabase/supabase-js';
import { NextResponse } from 'next/server';
import { unstable_noStore as noStore } from 'next/cache';

export const dynamic = 'force-dynamic';


export async function GET(
  request: Request,
  props: { params: Promise<{ id: string }> }
) {
  noStore();
  const params = await props.params;
  const id = params.id;


  const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
  );

  try {


    const { data: page, error } = await supabaseAdmin
      .from('funnel_pages') // I will corrected this to 'funnel_pages' as it matches the rest of the app. Querying 'pages' is likely wrong.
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