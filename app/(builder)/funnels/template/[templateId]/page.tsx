import { createClient } from '@/lib/supabase/server';
import { FunnelEditor } from '@/components/FunnelEditor';
import { redirect } from 'next/navigation';

interface PageProps {
    params: { templateId: string };
}

export default async function TemplateEditorPage({ params }: PageProps) {
    // 1. Fetch the Master Template
    const supabase = await createClient();
    const { data: template, error } = await supabase
        .from('funnel_templates')
        .select('*')
        .eq('id', params.templateId)
        .single();


    if (!template || error) {
        return (
            <div className="flex items-center justify-center h-screen bg-slate-50 text-slate-500">
                Template not found or Access Denied.
            </div>
        );
    }

    // 2. Mock Funnel Structure Wrapper
    // Since FunnelEditor expects a "funnel" object to generate the Sidebar/TopNav context,
    // we create a "Virtual Funnel" that wraps this template.
    const virtualFunnel = {
        id: template.id,
        name: `Editing Master: ${template.name}`,
        pages: [
            {
                id: 'master-page',
                name: 'Master Page',
                slug: 'master',
                step: 'master',
                type: 'landing'
            }
        ]
    };

    // 3. Render Editor with "Admin Mode" settings
    return (
        <div className="h-screen w-full overflow-hidden">
            <FunnelEditor
                funnel={virtualFunnel}
                pageDetails={{ id: 'master-page', content: template.content }} // Pass initial content via props
                saveEndpoint={`/api/templates/${template.id}`} // <--- Save to Template API
                onBack={() => redirect('/dashboard')} // Exit to dashboard
            />
        </div>
    );
}
