'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';
import { COURSE_TEMPLATE_DATA } from '@/data/templates/courseContent';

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

    // 1. Create Funnel
    const { data: funnel, error: funnelError } = await supabase
        .from('funnels')
        .insert({
            name: input.name,
            domain: input.domain,
            user_id: user.id,
            status: 'draft',
            type: 'course', // Defaulting to course as per use case, or derive
            steps_count: input.initialPages?.length || 0
        })
        .select()
        .single();

    if (funnelError) throw new Error(funnelError.message);

    // 2. Create Pages
    if (input.initialPages && input.initialPages.length > 0) {
        let orderIndex = 0;
        for (const page of input.initialPages) {
            let pageContent = [];

            // COURSE FUNNEL LOGIC
            if (input.templateId === 'course-funnel-01') {
                // Determine content based on page type 
                // In funnelTemplates.ts, Sales Page is 'landing'
                if (page.type === 'landing' || page.name === 'Sales Page') {
                    pageContent = COURSE_TEMPLATE_DATA.salesPage.elements;
                } else if (page.type === 'checkout') {
                    pageContent = COURSE_TEMPLATE_DATA.checkoutPage.elements;
                } else if (page.type === 'thankyou') {
                    pageContent = COURSE_TEMPLATE_DATA.thankYouPage.elements;
                }
            } else {
                // Default content from template schema if available?
                // For now, if provided in schema, maybe we should use it?
                // But the schema structure in funnelTemplates.ts (sections/rows) is simpler than 'elements'.
                // If the builder expects 'elements', we need to transform or use empty.
                // Assuming empty for others as per current valid behavior.
            }

            const { error: pageError } = await supabase
                .from('pages')
                .insert({
                    funnel_id: funnel.id,
                    name: page.name,
                    slug: page.name.toLowerCase().replace(/\s+/g, '-'),
                    type: page.type,
                    order_index: orderIndex,
                    content_elements: pageContent.length > 0 ? pageContent : [], // Use pre-filled furniture
                    updated_at: new Date().toISOString()
                });

            if (pageError) console.error('Error creating page:', pageError);
            orderIndex++;
        }
    }

    revalidatePath('/funnels');
    return funnel;
}


export async function getFunnelDetails(funnelId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('funnels')
        .select('*')
        .eq('id', funnelId)
        .single();

    if (error) {
        // console.error(error); 
        return null;
    }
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

    if (error) {
        console.error('Update Offer Error:', error);
        throw new Error(error.message);
    }

    revalidatePath(`/funnels/${funnelId}/settings`);
    return { success: true };
}
