
import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';

export async function GET() {
    try {
        const supabase = await createClient();

        // Data matches USER REQUEST EXACTLY
        const newFunnel = {
            name: 'عرض الجمعة البيضاء',
            subdomain: 'test',
            description: 'Testing the Webly dynamic routing',
            // 'published' was requested, but our types use 'status'. 
            // We'll try to include both or map it if the DB allows strict schema.
            // Since Supabase JS is flexible, we send what was asked + mapping to ensure it works in our UI.
            published: true, // As requested
            status: 'active', // Mapping for our UI components (FunnelRow uses this)

            // Required fields based on FunnelData interface to avoid breakage if strict
            brandColor: '#000000',
            template: 'business',
            productName: 'Test Product',
            productDescription: 'Test Desc',
            price: 0,
            pages: [],
            updatedAt: new Date().toISOString(),
        };

        const { data, error } = await supabase
            .from('funnels')
            .insert(newFunnel)
            .select()
            .single();

        if (error) {
            return NextResponse.json({ success: false, error: error.message }, { status: 500 });
        }

        return NextResponse.json({ success: true, message: 'Test funnel created', data });
    } catch (err: any) {
        return NextResponse.json({ success: false, error: err.message }, { status: 500 });
    }
}
