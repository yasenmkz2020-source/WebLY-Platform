import { NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';

// Initialize Supabase 
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!; // ⚠️ MUST USE SERVICE ROLE KEY 
const supabase = createClient(supabaseUrl, supabaseKey);

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, phone, source, tags } = body;

        console.log('⚡ Saving to Supabase Contacts:', email);

        const { data, error } = await supabase
            .from('contacts') // 👈 Now this table exists!
            .insert([
                {
                    full_name: name,
                    email: email,
                    phone: phone,
                    source: source,
                    tags: tags || ['New Lead']
                }
            ])
            .select();

        if (error) {
            console.error('Supabase Error:', error);
            return NextResponse.json({ success: false, error: error.message }, { status: 400 });
        }

        return NextResponse.json({ success: true });

    } catch (error) {
        return NextResponse.json({ success: false }, { status: 500 });
    }
}
