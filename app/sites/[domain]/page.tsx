import React from 'react';
import { notFound } from 'next/navigation';
import { createClient } from '@/lib/supabase/server';
import { BlockRenderer } from '@/components/editor/BlockRenderer';
import { isTrialExpired } from '@/lib/plans';

export const dynamic = "force-dynamic";

// Server Component for Dynamic Subdomain Resolution
export default async function SitePage({ params }: { params: Promise<{ domain: string }> }) {
    const resolvedParams = await params;
    const domain = decodeURIComponent(resolvedParams.domain);
    const supabase = await createClient();

    let subdomain = domain;
    if (domain.includes('localhost') || domain.includes('webly.ly')) {
        subdomain = domain.split('.')[0];
    }

    // 1. Get Funnel
    const { data: funnel, error } = await supabase
        .from('funnels')
        .select('*')
        .or(`subdomain.eq.${subdomain},custom_domain.eq.${domain}`)
        .single();

    if (error || !funnel) {
        console.warn(`Site not found for domain: ${domain} (subdomain: ${subdomain})`);
        notFound();
    }

    // 2. Check Owner Plan & Expiry
    let ownerData = null;
    let isTrial = true;
    if (funnel.user_id) {
        const { data: owner } = await supabase
            .from('users')
            .select('plan, created_at')
            .eq('id', funnel.user_id)
            .maybeSingle();

        if (owner) {
            ownerData = owner;
            if (owner.plan === 'pro') {
                isTrial = false;
            }
        }
    }

    // Soft Lock: Trial Expired
    if (ownerData && isTrialExpired(ownerData)) {
        return (
            <div className='h-screen flex flex-col items-center justify-center bg-slate-50 font-sans' dir="rtl">
                <div className="bg-white p-8 rounded-xl shadow-lg border border-red-100 text-center max-w-md">
                    <div className="w-12 h-12 bg-red-100 text-red-500 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
                        !
                    </div>
                    <h2 className="text-xl font-bold text-gray-800 mb-2">عذراً، هذا الموقع متوقف حالياً</h2>
                    <p className="text-gray-500 text-sm mb-4">انتهت الفترة التجريبية لصاحب هذا الموقع.</p>
                    <p className="text-gray-400 text-xs font-mono">(This site is currently inactive - Trial Expired)</p>
                </div>
            </div>
        );
    }

    const pageContent = funnel.content || [];

    return (
        <main dir="rtl" className="min-h-screen font-sans bg-white selection:bg-purple-100 selection:text-purple-900 relative">
            {Array.isArray(pageContent) && pageContent.length > 0 ? (
                <div className="w-full">
                    {pageContent.map((block: any) => (
                        <BlockRenderer
                            key={block.id}
                            block={block}
                            isSelected={false}
                            readOnly={true}
                        />
                    ))}
                </div>
            ) : (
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

            {/* Webly Branding Badge (Trial Only) */}
            {isTrial && (
                <a
                    href='https://webly.ly?utm_source=user_site'
                    target='_blank'
                    rel="noopener noreferrer"
                    className='fixed bottom-4 right-4 z-[9999] bg-white/95 backdrop-blur-sm shadow-xl border border-slate-200 px-4 py-2 rounded-full flex items-center gap-2 hover:scale-105 transition-transform cursor-pointer text-slate-800 no-underline hover:shadow-2xl'
                    style={{ direction: 'rtl' }}
                >
                    <span className='font-bold text-[10px] text-slate-500'>تم تصميمه بواسطة</span>
                    <img src='/logo-icon.png' alt='Webly' className='w-5 h-5 object-contain' />
                    <span className='font-bold text-sm text-purple-700'>Webly</span>
                </a>
            )}
        </main>
    );
}
