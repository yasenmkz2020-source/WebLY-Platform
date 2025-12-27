'use server';

import { createClient } from '@/lib/supabase/server';
import { revalidatePath } from 'next/cache';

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
