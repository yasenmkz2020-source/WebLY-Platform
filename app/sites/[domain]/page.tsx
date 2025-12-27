
import React from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';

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
        .select('*')
        .or(`subdomain.eq.${subdomain},custom_domain.eq.${domain}`)
        .single();

    // 3. Handling Results
    if (error || !funnel) {
        console.warn(`Site not found for domain: ${domain} (subdomain: ${subdomain})`);
        notFound(); // Renders the closest not-found.tsx
    }

    // 4. Render Wrapper
    return (
        <div dir="rtl" className="min-h-screen flex flex-col items-center justify-center bg-gray-50 font-sans p-4">
            <div className="bg-white p-10 rounded-2xl shadow-xl text-center max-w-lg w-full border border-gray-100">
                <div className="w-16 h-16 bg-violet-100 text-violet-600 rounded-full flex items-center justify-center text-2xl font-bold mx-auto mb-6">
                    {funnel.name.substring(0, 1)}
                </div>

                <h1 className="text-3xl font-extrabold text-gray-900 mb-2">
                    {funnel.name}
                </h1>

                <div className="h-px bg-gray-100 w-full my-6"></div>

                <p className="text-xl text-gray-600">
                    أهلاً بك في العالم! 🌍
                    <br />
                    <span className="text-sm text-gray-400 mt-2 block">
                        (Hello World)
                    </span>
                </p>

                <div className="mt-8 pt-6 border-t border-gray-50 text-xs text-gray-400">
                    معرف القمع: {funnel.id}
                </div>
            </div>
        </div>
    );
}
