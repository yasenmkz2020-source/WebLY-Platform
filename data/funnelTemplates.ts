import { FunnelData } from '../types';

export interface FunnelTemplateConfig {
    id: string;
    name: string;
    description: string;
    category: 'lead_gen' | 'sales' | 'webinar';
    previewUrl: string;
    thumbnail: string;
    schema: FunnelData;
}

const generateId = () => Math.random().toString(36).substr(2, 9);

// --- HELPER ---
const createTemplate = (
    id: string,
    name: string,
    brandColor: string,
    pages: any[]
): FunnelData => ({
    id,
    name,
    brandColor,
    template: 'business',
    productName: 'Example Product',
    productDescription: 'Product Description',
    price: 0,
    createdAt: new Date().toISOString(),
    pages: pages.map(p => ({
        ...p,
        id: generateId(),
        sections: p.sections.map((s: any) => ({
            ...s,
            id: generateId(),
            blocks: s.blocks ? s.blocks.map((b: any) => ({ ...b, id: generateId() })) : []
        }))
    }))
});

export const FUNNEL_TEMPLATES: FunnelTemplateConfig[] = [
    {
        id: 'fashion-sales',
        name: 'متجر الأزياء الحديث',
        description: 'قمع بيع مباشر مثالي للماركات والمتاجر الإلكترونية مع ميزات عرض متقدمة.',
        category: 'sales',
        previewUrl: 'https://example.com/preview/fashion',
        thumbnail: 'https://placehold.co/600x400/fb7185/white?text=Fashion+Sales',
        schema: createTemplate('tmpl_fashion', 'متجر الأزياء', '#fb7185', [
            {
                type: 'landing',
                name: 'صفحة المنتج',
                sections: [
                    {
                        type: 'product_hero',
                        style: { backgroundColor: '#ffffff', textColor: '#1f2937', paddingY: 'lg' },
                        content: {
                            headline: 'سماعات UltraBass اللاسلكية',
                            subheadline: 'تجربة صوتية تغمر حواسك. بطارية تدوم 40 ساعة.',
                            buttonText: 'شراء الآن - خصم 30%'
                        }
                    },
                    {
                        type: 'checkout_form',
                        style: { backgroundColor: '#f9fafb', textColor: '#333' },
                        content: { headline: 'إتمام الطلب', price: 99 }
                    }
                ]
            }
        ])
    },
    {
        id: 'consulting-lead',
        name: 'استشارات الأعمال',
        description: 'اجمع العملاء المحتملين لخدماتك الاستشارية مع حاسبة العائد على الاستثمار.',
        category: 'lead_gen',
        previewUrl: 'https://example.com/preview/consulting',
        thumbnail: 'https://placehold.co/600x400/1e3a8a/white?text=Consulting+Lead',
        schema: createTemplate('tmpl_consult', 'استشارات', '#1e3a8a', [
            {
                type: 'landing',
                name: 'صفحة الهبوط',
                sections: [
                    {
                        type: 'hero',
                        style: { backgroundColor: '#f0f9ff', textColor: '#1e3a8a', paddingY: 'lg', textAlign: 'center' },
                        content: {
                            headline: 'احصل على تدقيق تسويقي مجاني',
                            subheadline: 'نكتشف لك الأخطاء التي تكلفك الآلاف شهرياً',
                            buttonText: 'احجز استشارتك المجانية'
                        }
                    }
                ]
            }
        ])
    },
    {
        id: 'webinar-masterclass',
        name: 'ورشة عمل تعليمية',
        description: 'سجل الحضور لورشة العمل الخاصة بك مع صفحة تسجيل عالية التحويل.',
        category: 'webinar',
        previewUrl: 'https://example.com/preview/webinar',
        thumbnail: 'https://placehold.co/600x400/8b5cf6/white?text=Webinar+Event',
        schema: createTemplate('tmpl_webinar', 'ورشة عمل', '#8b5cf6', [
            {
                type: 'landing',
                name: 'التسجيل',
                sections: [
                    {
                        type: 'hero',
                        style: { backgroundColor: '#8b5cf6', textColor: '#ffffff', paddingY: 'xl', textAlign: 'center' },
                        content: {
                            headline: 'كيف تضاعف مبيعاتك في 30 يوماً',
                            subheadline: 'ورشة عمل مجانية تكشف الأسرار السبعة للتسويق الحديث.',
                            buttonText: 'حجز مقعد الآن'
                        }
                    }
                ]
            }
        ])
    }
];
