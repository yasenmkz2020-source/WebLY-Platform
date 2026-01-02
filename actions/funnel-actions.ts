'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

// --- 1. DEFINE THE FURNITURE (DEFAULT CONTENT) ---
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
        },
        {
            id: "text-demo",
            type: "text",
            content: {
                text: "هذا النص تم إضافته تلقائياً. يمكنك تعديله أو حذفه."
            },
            styles: {
                marginTop: "20px",
                fontSize: "18px",
                color: "#64748b"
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
            
            // Force the content to always be the default (Fixes the Empty Error)
            const contentToSave = DEFAULT_FUNNEL_CONTENT;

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

export async function getFunnelDetails(funnelId: string) {
    const supabase = await createClient();
    const { data, error } = await supabase
        .from('funnels')
        .select('*')
        .eq('id', funnelId)
        .single();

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