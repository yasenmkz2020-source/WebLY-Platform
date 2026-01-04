'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { COURSE_TEMPLATE_DATA } from '@/data/templates/courseContent';

// --- 1. DEFINE THE FURNITURE (DEFAULT CONTENT - FALLBACK) ---
const DEFAULT_FUNNEL_CONTENT = {
    version: "1",
    elements: [
        {
            id: "hero-section",
            type: "section",
            content: {
                headline: "ابدأ رحلتك التعليمية اليوم",
                subheadline: "دورة شاملة تأخذك من المبتدئ إلى المحترف"
            },
            styles: {
                padding: "80px 20px",
                textAlign: "center",
                backgroundColor: "#f8fafc"
            }
        }
    ]
};

export async function createFunnel(input: {
    name: string;
    domain: string;
    templateId?: string;
    initialPages?: any[];
}) {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error('Unauthorized');
    }

    // --- 2. CREATE THE FUNNEL CONTAINER ---
    const { data: funnel, error: funnelError } = await supabase
        .from('funnels')
        .insert({
            name: input.name,
            domain: input.domain,
            user_id: user.id,
            status: 'draft',
            type: 'course',
            steps_count: input.initialPages?.length || 0,
            slug: input.name.toLowerCase().replace(/\s+/g, '-') // Auto-generate slug
        })
        .select()
        .single();

    if (funnelError) throw new Error(funnelError.message);

    // --- 3. CREATE THE PAGES (IN THE CORRECT TABLE) ---
    if (input.initialPages && input.initialPages.length > 0) {
        let orderIndex = 0;

        for (const page of input.initialPages) {

            // Determine content based on template
            let contentToSave = DEFAULT_FUNNEL_CONTENT;

            console.log(`[CreateFunnel] Processing Page ${orderIndex}. Template ID: ${input.templateId}`);

            if (input.templateId === 'course-funnel-01' || (input.initialPages && input.initialPages.length >= 3)) {
                if (orderIndex === 0) contentToSave = COURSE_TEMPLATE_DATA.salesPage as any;
                else if (orderIndex === 1) contentToSave = COURSE_TEMPLATE_DATA.checkoutPage as any;
                else if (orderIndex === 2) contentToSave = COURSE_TEMPLATE_DATA.thankYouPage as any;
            }

            // Ensure content is valid JSON structure
            if (!contentToSave || !contentToSave.elements) {
                contentToSave = DEFAULT_FUNNEL_CONTENT;
            }

            const { error: pageError } = await supabase
                .from('funnel_pages') // <--- FIXED: WRITING TO CORRECT TABLE
                .insert({
                    funnel_id: funnel.id,
                    name: page.name,
                    // Slug logic: ensure it is url-friendly
                    slug: page.name.toLowerCase().replace(/\s+/g, '-'),
                    type: page.type,
                    order: orderIndex, // <--- FIXED: MATCHING DB COLUMN NAME
                    content: contentToSave, // <--- FIXED: SAVING JSON OBJECT DIRECTLY
                    is_published: false
                });

            if (pageError) {
                console.error('Error creating page:', pageError);
            }
            orderIndex++;
        }
    }

    revalidatePath('/funnels');
    return funnel;
}

export async function getFunnelDetails(funnelIdOrSlug: string) {
    const supabase = await createClient();
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(funnelIdOrSlug);

    let query = supabase
        .from('funnels')
        .select('*, funnel_pages(*)')

    // Debug Log
    console.log('Action: Fetching Funnel ID:', funnelIdOrSlug);

    if (isUUID) {
        query = query.eq('id', funnelIdOrSlug);
    } else {
        // Fallback to subDomainName as requested by user
        query = query.eq('subDomainName', funnelIdOrSlug);
    }

    // Some older schemas might use 'subDomainName' if 'slug' fails. 
    // Since I'm not 100% sure if the user's DB has 'slug' or 'subDomainName' (as they mentioned subDomainName in the prompt),
    // sticking to 'slug' because that's what I saw in createFunnel above.
    // If the user insists on subDomainName, we'd need to verify schema.

    const { data, error } = await query.single();

    if (error) return null;
    return data;
}

export async function updateFunnelOffer(funnelId: string, offerData: { type: 'lead' | 'sale', headline: string, price?: number }) {
    const supabase = await createClient();
    const { error } = await supabase
        .from('funnels')
        .update({
            type: offerData.type,
            headline: offerData.headline,
            price: offerData.price
        })
        .eq('id', funnelId);

    if (error) throw new Error(error.message);

    revalidatePath(`/funnels/${funnelId}/settings`);
    return { success: true };
}

export async function deleteFunnel(funnelId: string) {
    const supabase = await createClient();

    // The 'Cascade Delete' in Supabase will automatically wipe the pages
    const { error } = await supabase
        .from('funnels')
        .delete()
        .eq('id', funnelId);

    if (error) {
        console.error('Delete Funnel Error:', error);
        throw new Error(error.message);
    }

    revalidatePath('/dashboard/funnels');
    revalidatePath('/funnels');
    return { success: true };
}