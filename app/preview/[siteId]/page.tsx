
import React from 'react';
import { SiteEngine } from '@/components/site/SiteEngine';
import { notFound } from 'next/navigation';
import { FunnelData } from '@/components/types';

// MOCK DATA FETCHING (In a real app, this would be a DB call)
// We'll trust the user has saved some data or we use the MOCK_FUNNEL
// Since we don't have a DB, we might fail to render specific ID.
// But we can render a hardcoded "Demo" site if id matches, or try to read from local storage?
// Next.js Server Components can't read local storage.
// We will mock it for now.

const getSiteData = async (siteId: string): Promise<FunnelData | null> => {
    // Simulate DB delay
    await new Promise(resolve => setTimeout(resolve, 500));

    // Return a rich mock site for preview purposes
    return {
        id: siteId,
        name: 'الموقع التجريبي',
        brandColor: '#7c3aed',
        template: 'business',
        productName: 'منتج رائع',
        productDescription: 'وصف المنتج',
        price: 99,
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
                        style: { backgroundColor: '#fdf4ff', paddingY: '80px', textAlign: 'center' },
                        content: {},
                        rows: [
                            {
                                id: 'r1',
                                type: 'row',
                                style: { gap: '20px' },
                                columns: [
                                    {
                                        id: 'c1',
                                        blocks: [
                                            { id: 'b1', type: 'headline', content: { text: 'مرحباً بك في موقعك الجديد!', align: 'center' }, style: { fontSize: '48px', fontWeight: 'bold', color: '#4c1d95' } },
                                            { id: 'b2', type: 'paragraph', content: { text: 'هذه معاينة حية للموقع. تم بناء هذا التصميم باستخدام محرر ويبلي المتطور.', align: 'center' }, style: { fontSize: '18px', color: '#6b7280' } },
                                            { id: 'b3', type: 'button', content: { text: 'ابدأ الآن مجاناً', align: 'center' }, style: { backgroundColor: '#7c3aed', color: '#ffffff', padding: '16px 32px', borderRadius: '50px', marginTop: '20px' } }
                                        ],
                                        style: {}
                                    }
                                ]
                            }
                        ]
                    },
                    {
                        id: 's2',
                        type: 'features',
                        style: { backgroundColor: '#ffffff', paddingY: '60px' },
                        content: {},
                        rows: [
                            {
                                id: 'r2',
                                type: 'row',
                                style: { gap: '40px' },
                                columns: [
                                    { id: 'c2a', blocks: [{ id: 'b4', type: 'feature-block', content: { title: 'سرعة فائقة', text: 'تحميل سريع لصفحاتك لضمان أفضل تجربة مستخدم.' }, style: {} }], style: {} },
                                    { id: 'c2b', blocks: [{ id: 'b5', type: 'feature-block', content: { title: 'تخصيص كامل', text: 'تحكم في كل تفصيلة في التصميم بسهولة تامة.' }, style: {} }], style: {} },
                                    { id: 'c2c', blocks: [{ id: 'b6', type: 'feature-block', content: { title: 'دعم فني', text: 'فريقنا جاهز لمساعدتك في أي وقت تحتاج إليه.' }, style: {} }], style: {} }
                                ]
                            }
                        ]
                    }
                ]
            }
        ]
    } as any; // Casting as Any because we lack the full Header/Footer/Rows inside FunnelData definition sometimes in partial mocks
};

export default async function PreviewPage({ params }: { params: { siteId: string } }) {
    const site = await getSiteData(params.siteId);

    if (!site) {
        return notFound();
    }

    // In a real scenario, we'd determine the "Active" page (e.g. from slug).
    // Here we just render the first page (Landing).
    const activePage = site.pages[0];

    return (
        <main className="min-h-screen bg-white font-sans text-right" dir="rtl">
            {/* 1. Header (Mocked Global if logic existed, or use site.header if we update types) */}
            {/* Since FunnelData interface doesn't Strictly have header/footer in the main type definition (it was in SiteData), 
                we might skip them here or pretend they exist if we update FunnelData. 
                For now let's just render the Page Content. 
            */}

            <SiteEngine sections={activePage.sections} />

            {/* 2. Footer (Mocked) */}
            <footer className="bg-gray-900 text-white py-12 text-center mt-auto">
                <div className="container mx-auto">
                    <p className="opacity-50 text-sm">© 2024 جميع الحقوق محفوظة - تم البناء بواسطة ويبلي</p>
                </div>
            </footer>
        </main>
    );
}

