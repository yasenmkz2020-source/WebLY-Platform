import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

import { COURSE_TEMPLATE_DATA } from '@/data/templates/courseContent';

// --- THE FURNITURE (Default Content to prevent crash) ---
const DEFAULT_CONTENT = {
  version: "1",
  elements: [
    {
      id: "hero-section",
      type: "section",
      content: {
        headline: "عنوان صفحتك الجديد",
        subheadline: "تم إنشاء هذه الصفحة تلقائياً بنجاح"
      },
      styles: {
        padding: "80px 20px",
        textAlign: "center",
        backgroundColor: "#ffffff"
      }
    }
  ]
};

// --- GET: List Funnels (Keeps your dashboard working) ---
export async function GET(request: Request) {
  try {
    const supabase = await createClient();
    // Check Auth
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // Fetch Funnels
    const { data: funnels, error } = await supabase
      .from('funnels')
      .select('*')
      .eq('user_id', user.id) // Security: Only show my funnels
      .order('created_at', { ascending: false });

    if (error) throw error;

    return NextResponse.json(funnels);
  } catch (error: any) {
    console.error('List Funnels Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

// --- POST: Create Funnel (THE FIX) ---
export async function POST(request: Request) {
  try {
    const supabase = await createClient();

    // 1. Authenticate
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    // 2. Parse Body
    const body = await request.json();
    const { name, domain, initialPages } = body; // accept initialPages from frontend

    if (!name) return NextResponse.json({ error: 'Missing Funnel Name' }, { status: 400 });

    // 3. Create Funnel Entry
    const { data: funnel, error: funnelError } = await supabase
      .from('funnels')
      .insert({
        name,
        // Auto-generate domain/slug if missing
        domain: domain || name.toLowerCase().replace(/\s+/g, '-') + '.webly.ly',
        slug: name.toLowerCase().replace(/\s+/g, '-'),
        user_id: user.id,
        status: 'active',
        steps_count: initialPages?.length || 1, // Default to 1 if empty
        type: 'course'
      })
      .select()
      .single();

    if (funnelError) {
      console.error('Funnel Create Error:', funnelError);
      return NextResponse.json({ error: funnelError.message }, { status: 400 });
    }

    // 4. Create Pages (CORRECT TABLE + INJECT CONTENT)
    // If frontend sends pages, use them. Otherwise create 1 default page.
    const pagesToCreate = (initialPages && initialPages.length > 0)
      ? initialPages
      : [{ name: 'Landing Page', type: 'landing' }];

    const pagesInserts = pagesToCreate.map((page: any, index: number) => {
      // Determine content based on template
      let content = DEFAULT_CONTENT;

      // If using 'course-funnel-01' (implied by this logic for now, or you can check body.templateId)
      // This simple logic assumes the order: Sales (0), Checkout (1), Thank You (2) matches the template data
      if (initialPages && initialPages.length >= 3) {
        if (index === 0) content = COURSE_TEMPLATE_DATA.salesPage as any;
        if (index === 1) content = COURSE_TEMPLATE_DATA.checkoutPage as any;
        if (index === 2) content = COURSE_TEMPLATE_DATA.thankYouPage as any;
      }

      return {
        funnel_id: funnel.id,
        name: page.name,
        type: page.type || 'landing',
        slug: (page.slug || page.name || 'step').toLowerCase().replace(/\s+/g, '-'),
        order: index,
        is_published: false,
        content: content
      };
    });

    const { error: pageError } = await supabase
      .from('funnel_pages') // <--- FIXED: Writing to funnel_pages
      .insert(pagesInserts);

    if (pageError) {
      console.error('Page Create Error:', pageError);
      // We don't throw here to avoid failing the whole request if funnel succeeded
    }

    return NextResponse.json(funnel);

  } catch (error: any) {
    console.error('Create API Error:', error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}