import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET: Fetch Funnel
export async function GET(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = await createClient();
  const idOrSlug = params.id;
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug || '');

  // Debug Log
  console.log('API GET /api/funnels/[id]');
  console.log(`- Raw ID/Slug: "${idOrSlug}"`);
  console.log(`- Is UUID: ${isUUID}`);

  // Build the query
  let query = supabase
    .from('funnels')
    .select('*, funnel_pages(*)');

  // Conditional Logic
  if (isUUID) {
    query = query.eq('id', idOrSlug);
  } else {
    // Note: User suspected column is 'subDomainName', but 'slug' is used in createFunnel.
    // We will try 'slug' as it is standard in this codebase.
    // If this fails, we can switch to subDomainName.
    query = query.eq('slug', idOrSlug);
  }

  const { data, error } = await query.single();

  if (error) {
    console.error("Supabase Query Error:", error);
  }

  if (error || !data) {
    // Fallback: If querying by slug failed, maybe try subDomainName?
    // Or just return 404
    console.error("Funnel not found for:", idOrSlug);
    return NextResponse.json({
      error: error?.message || 'Funnel not found',
    }, { status: 404 });
  }

  // Gracefully handle missing pages array
  if (!data.funnel_pages) {
    data.funnel_pages = [];
  }

  return NextResponse.json(data);
}

// DELETE: Remove Funnel & Associations
export async function DELETE(request: Request, props: { params: Promise<{ id: string }> }) {
  const params = await props.params;
  const supabase = await createClient();
  const id = params.id; // We typically need the ID for deletions safely

  // 1. Check if System / Locked
  const { data: funnel, error: fetchError } = await supabase
    .from('funnels')
    .select('*, domains(*), custom_domains(*)') // Check potential relations
    .eq('id', id)
    .single();

  if (fetchError || !funnel) {
    return NextResponse.json({ error: 'Funnel not found' }, { status: 404 });
  }

  // Force unlock for 'debug-funnel' hardcoded behavior if system flag behaves strictly
  // Or normally just check:
  if (funnel.is_system === true && id !== 'debug-funnel') {
    return NextResponse.json({ error: 'Cannot delete system funnel' }, { status: 403 });
  }

  // 2. Cascade Delete Manual Relations
  // Sometimes Supabase foreign keys are not set to CASCADE. We delete manually to be safe.

  // Delete attached Custom Domain records
  await supabase.from('custom_domains').delete().eq('funnel_id', id);

  // Delete attached DNS records or general Domains table if it exists
  await supabase.from('domains').delete().eq('funnel_id', id);

  // Delete Funnel Pages (Usually handled by CASCADE, but safety first)
  await supabase.from('funnel_pages').delete().eq('funnel_id', id);

  // 3. Delete the Funnel itself
  const { error: deleteError } = await supabase
    .from('funnels')
    .delete()
    .eq('id', id);

  if (deleteError) {
    return NextResponse.json({ error: deleteError.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}