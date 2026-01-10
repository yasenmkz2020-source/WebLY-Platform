'use server'

import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";

export async function createFunnelFromTemplate(templateId: string) {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();

    if (authError || !user) {
        throw new Error("Unauthorized");
    }

    // 1. Fetch Master Template from 'funnel_templates'
    const { data: template, error: templateError } = await supabase
        .from('funnel_templates')
        .select('*')
        .eq('id', templateId)
        .single();

    if (templateError || !template) {
        throw new Error("Template not found");
    }

    // 2. Generate Unique Subdomain
    const baseSlug = template.name.toLowerCase().trim().replace(/[^\w\s-]/g, '').replace(/[\s_-]+/g, '-');
    const slug = `${baseSlug}-${Date.now().toString(36)}`;
    const domain = `${slug}.webly.ly`;

    // 3. DEEP COPY: Create Funnel
    const { data: newFunnel, error: createError } = await supabase
        .from('funnels')
        .insert({
            name: `${template.name} (Copy)`,
            description: template.description || '',
            domain: domain,
            slug: slug,
            user_id: user.id,
            status: 'draft',
            type: template.category === 'Sales' ? 'sale' : 'lead', // Deduce type
            steps_count: 1
        })
        .select()
        .single();

    if (createError) throw new Error(createError.message);

    // 4. Create Initial Page with Template Content
    // We create a "Home" page that contains the template's content
    const { error: pageError } = await supabase
        .from('funnel_pages')
        .insert({
            funnel_id: newFunnel.id,
            name: "Home",
            slug: "home",
            type: "landing",
            order: 0,
            content: template.content, // <--- COPY BY VALUE (Deep Copy)
            is_published: false
        });

    if (pageError) {
        // Cleanup if page creation fails? For now just throw.
        console.error("Failed to seed page:", pageError);
        throw new Error("Failed to create funnel page from template");
    }

    revalidatePath('/dashboard');
    redirect(`/funnels/${newFunnel.id}/editor`);
}
