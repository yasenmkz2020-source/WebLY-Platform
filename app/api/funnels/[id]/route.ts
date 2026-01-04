import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

// GET: Fetch Funnel
export async function GET(request: Request, { params }: { params: { id: string } }) {
  const supabase = await createClient();
  const idOrSlug = params.id;
  const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(idOrSlug);

  // Debug Log
  console.log('Fetching Funnel ID:', idOrSlug);

  // Build the query
  let query = supabase
    .from('funnels')
    .select('*, funnel_pages(*)');

  // Conditional Logic: UUID -> ID, otherwise -> Subdomain
  if (isUUID) {
    console.log('Detected UUID, querying by ID');
    query = query.eq('id', idOrSlug);
  } else {
    console.log('Detected Slug/Subdomain, querying by subDomainName');
    // Fallback to subDomainName as requested
    query = query.eq('subDomainName', idOrSlug);
  }

  const { data, error } = await query.single();

  if (error || !data) {
    console.error("Fetch Error:", error);
    // Graceful fallback including returning a 404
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
export async function DELETE(request: Request, { params }: { params: { id: string } }) {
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