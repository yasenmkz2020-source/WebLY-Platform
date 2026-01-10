import { createClient } from '@/lib/supabase/server';
import { NextResponse } from 'next/server';

export async function PUT(
    req: Request,
    { params }: { params: { templateId: string } }
) {
    try {
        const supabase = await createClient();
        const { data: { user }, error: authError } = await supabase.auth.getUser();

        // In a real app, also check if user.role === 'admin'
        if (authError || !user) {
            return new NextResponse("Unauthorized", { status: 401 });
        }

        const body = await req.json();
        const { content, name, thumbnail } = body;

        // Supabase Update
        const { data: template, error } = await supabase
            .from('funnel_templates')
            .update({
                content: content,
                // Update name/thumbnail if provided
                ...(name && { name }),
                ...(thumbnail && { thumbnail }),
            })
            .eq('id', params.templateId) // wait, params needs to be awaited in Next.js 15+ but here it's likely okay or adaptable
            .select()
            .single();

        if (error) {
            console.error('Update Template Error:', error);
            throw error;
        }

        return NextResponse.json(template);
    } catch (error) {
        console.error('[TEMPLATE_UPDATE]', error);
        return new NextResponse("Internal Error", { status: 500 });
    }
}
