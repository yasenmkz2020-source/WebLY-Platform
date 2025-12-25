
import React from 'react';
import { SiteEngine } from '@/components/site/SiteEngine';
import { notFound } from 'next/navigation';
import { FunnelData } from '@/components/types';

// Mock DB Lookup
const getSiteByDomain = async (domain: string): Promise<FunnelData | null> => {
    // Simulate DB delay
    await new Promise(resolve => setTimeout(resolve, 300));
    console.log(`Looking up site for domain: ${domain}`);

    // LOGIC: Parse domain to finding 'subdomain' if it's a subdomain of root
    // e.g. ahmed.localhost:3000 -> ahmed
    // e.g. custom.com -> custom.com

    // For Demo: If domain starts with 'ahmed', return mocked site
    if (domain.startsWith('ahmed') || domain.startsWith('demo')) {
        return {
            id: 'site_123',
            name: 'موقع أحمد',
            brandColor: '#7c3aed',
            template: 'business',
            productName: 'منتج رائع',
            productDescription: 'وصف',
            price: 1,
            createdAt: new Date().toISOString(),
            pages: [
                {
                    id: 'p1',
                    type: 'landing',
                    name: 'الرئيسية',
                    sections: [
                        {
                            id: 's1',
                            type: 'hero',
                            style: { backgroundColor: '#eff6ff', paddingY: '100px', textAlign: 'center' },
                            content: {},
                            rows: [
                                {
                                    id: 'r1',
                                    type: 'row',
                                    style: {},
                                    columns: [
                                        {
                                            id: 'c1',
                                            blocks: [
                                                { id: 'b1', type: 'headline', content: { text: 'أهلاً بك في موقع أحمد!', align: 'center' }, style: { fontSize: '42px', color: '#1e3a8a' } },
                                                { id: 'b2', type: 'paragraph', content: { text: `هذا الموقع يتم عرضه عبر النطاق الفرعي: ${domain}`, align: 'center' }, style: { fontSize: '18px', color: '#64748b' } }
                                            ],
                                            style: {}
                                        }
                                    ]
                                }
                            ]
                        }
                    ]
                }
            ]
        } as any;
    }

    return null;
};

export default async function PublicSitePage({ params }: { params: Promise<{ domain: string }> }) {
    // Await params for Next.js 15+
    const resolvedParams = await params;
    // Decode domain because Next.js might encode it in URL
    const domain = decodeURIComponent(resolvedParams.domain);

    const site = await getSiteByDomain(domain);

    if (!site) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 font-sans">
                <div className="text-center">
                    <h1 className="text-4xl font-bold text-gray-800 mb-2">404</h1>
                    <p className="text-gray-500">لم يتم العثور على الموقع: {domain}</p>
                </div>
            </div>
        );
    }

    const activePage = site.pages[0]; // Logic for multi-page routing would go here (checking url pathname)

    return (
        <main className="min-h-screen bg-white font-sans text-right" dir="rtl">
            {/* Header */}
            {(site as any).header && <SiteEngine sections={[(site as any).header]} />}

            {/* Content */}
            <SiteEngine sections={activePage.sections} />

            {/* Footer */}
            {(site as any).footer && <SiteEngine sections={[(site as any).footer]} />}
        </main>
    );
}
