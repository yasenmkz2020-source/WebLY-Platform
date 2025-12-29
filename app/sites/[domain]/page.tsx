import React from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BlockRenderer } from '@/components/editor/BlockRenderer';

// Server Component for Dynamic Subdomain Resolution
export default async function SitePage({ params }: { params: Promise<{ domain: string }> }) {
    // 1. Await Params (Next.js 15+ Requirement)
    const resolvedParams = await params;
    const domain = decodeURIComponent(resolvedParams.domain);

    // 2. Database Lookup
    const supabase = await createClient();

    // Logic: 
    // If domain includes 'localhost', we treat the subdomain part as the identifier (e.g. 'ahmed' from 'ahmed.localhost')
    // If custom domain, we query by full domain.
    let subdomain = domain;
    if (domain.includes('localhost') || domain.includes('webly.ly')) {
        subdomain = domain.split('.')[0];
    }

    // Query Funnels or Sites table
    const { data: funnel, error } = await supabase
        .from('funnels')
        .select('*') // We need 'content' or whatever stores the JSON
        .or(`subdomain.eq.${subdomain},custom_domain.eq.${domain}`)
        .single();

    // 3. Handling Results
    if (error || !funnel) {
        console.warn(`Site not found for domain: ${domain} (subdomain: ${subdomain})`);
        notFound(); // Renders the closest not-found.tsx
    }

    // Extract Content (Assuming 'content' column holds the elements array as per user instruction)
    // Fallback's to empty array if null
    const pageContent = funnel.content || [];

    // 4. Render Wrapper
    return (
        <main dir="rtl" className="min-h-screen font-sans bg-white selection:bg-purple-100 selection:text-purple-900">
            {Array.isArray(pageContent) && pageContent.length > 0 ? (
                <div className="w-full">
                    {pageContent.map((block: any) => (
                        <BlockRenderer
                            key={block.id}
                            block={block}
                            isSelected={false}
                            readOnly={true} // Critical: Ensures elements render in "View Mode" (no drag handles)
                        />
                    ))}
                </div>
            ) : (
                // Fallback for empty sites
                <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50 p-4">
                    <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-lg w-full border border-gray-100">
                        <div className="w-16 h-16 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                            {funnel.name.substring(0, 1)}
                        </div>
                        <h1 className="text-3xl font-extrabold text-gray-900 mb-2">{funnel.name}</h1>
                        <p className="text-gray-500 mt-4">This site is published but currently empty.</p>
                        <div className="h-px bg-gray-100 w-full my-6"></div>
                        <div className="text-xs text-gray-300">ID: {funnel.id}</div>
                    </div>
                </div>
            )}
        </main>
    );
}
