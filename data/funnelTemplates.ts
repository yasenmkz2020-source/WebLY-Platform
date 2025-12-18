import { FunnelData, FunnelSection, FunnelBlock } from '../types';

const generateId = () => Math.random().toString(36).substr(2, 9);

// --- HELPER FOR TEMPLATES ---
const createTemplate = (
    id: string,
    name: string,
    brandColor: string,
    pages: any[]
): FunnelData => ({
    id,
    name,
    brandColor,
    template: 'business', // Default, overridden by logic
    productName: 'عرض خاص',
    productDescription: 'وصف المنتج',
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

export const TEMPLATES_DATA: { [key: string]: FunnelData } = {
    // ------------------------------------------------------------------
    // TEMPLATE 1: BUSINESS (النموذج الاحترافي)
    // ------------------------------------------------------------------
    'business': createTemplate(
        'tmpl_business',
        'النموذج الاحترافي',
        '#1e3a8a',
        [
            {
                type: 'landing',
                name: 'صفحة الهبوط',
                sections: [
                    {
                        type: 'hero', // Specialized Hero
                        style: { backgroundColor: '#f0f9ff', textColor: '#1e3a8a', paddingY: 'lg', textAlign: 'center' },
                        content: {
                            headline: 'توقف عن هدر ميزانية إعلاناتك: احصل على تدقيق تسويقي مجاني',
                            subheadline: 'نكتشف لك الأخطاء التي تكلفك الآلاف شهرياً في حملاتك الإعلانية',
                            buttonText: 'احجز استشارتك المجانية'
                        },
                        blocks: [
                            {
                                type: 'roi_calculator', // WOW FACTOR: Custom Widget
                                content: { text: 'ROI Calculator Placeholder' },
                                style: {}
                            }
                        ]
                    },
                    {
                        type: 'features',
                        style: { backgroundColor: '#ffffff', textColor: '#333333', paddingY: 'md' },
                        content: {
                            items: [
                                { title: 'تحليل المنافسين', description: 'نعرف ما يفعله منافسوك ونتفوق عليهم.', icon: 'CheckCircle' },
                                { title: 'تحسين معدل التحويل', description: 'نرفع نسبة المبيعات بنفس عدد الزوار.', icon: 'TrendingUp' },
                                { title: 'تقييم المحتوى', description: 'نراجع جودة المحتوى الإعلاني وتأثيره.', icon: 'FileText' }
                            ]
                        }
                    },
                    {
                        type: 'video_testimonials', // WOW FACTOR
                        style: { backgroundColor: '#1e3a8a', textColor: '#ffffff', paddingY: 'lg', textAlign: 'center' },
                        content: { headline: 'ماذا يقول عملاؤنا' },
                        blocks: []
                    }
                ]
            },
            {
                type: 'checkout',
                name: 'حجز الموعد',
                sections: [
                    {
                        type: 'booking_calendar', // WOW FACTOR
                        style: { backgroundColor: '#ffffff', textColor: '#333333' },
                        content: { headline: 'اختر الموعد المناسب' },
                        blocks: []
                    }
                ]
            },
            {
                type: 'thankyou',
                name: 'تأكيد الحجز',
                sections: [
                    {
                        type: 'generic',
                        style: { backgroundColor: '#f0fdf4', textColor: '#166534', paddingY: 'lg', textAlign: 'center' },
                        content: {},
                        blocks: [
                            { type: 'text', content: { text: 'تم تأكيد حجزك بنجاح!', align: 'center' }, style: { fontSize: '24px', fontWeight: 'bold' } },
                            { type: 'text', content: { text: 'سنرسل لك رابط الاجتماع عبر البريد الإلكتروني.', align: 'center' } }
                        ]
                    },
                    {
                        type: 'upsell_offer', // OTO
                        style: { backgroundColor: '#fff7ed', textColor: '#9a3412', paddingY: 'md', textAlign: 'center' },
                        content: {
                            headline: 'عرض لمرة واحدة: باقة التنفيذ الفوري',
                            subheadline: 'دعنا نصلح لك الأخطاء التي سنجدها في الاستشارة.',
                            buttonText: 'أضف الباقة للعرض (خصم 50%)',
                            price: 299,
                            discountPrice: 149
                        }
                    }
                ]
            }
        ]
    ),

    // ------------------------------------------------------------------
    // TEMPLATE 2: E-COMMERCE (النموذج السريع)
    // ------------------------------------------------------------------
    'fashion': createTemplate(
        'tmpl_ecommerce',
        'النموذج السريع',
        '#fb7185',
        [
            {
                type: 'landing',
                name: 'المنتج المميز',
                sections: [
                    {
                        type: 'product_hero', // WOW FACTOR: Video BG, 3D feel
                        style: { backgroundColor: '#ffffff', textColor: '#1f2937', paddingY: 'lg' },
                        content: {
                            headline: 'سماعات UltraBass اللاسلكية',
                            subheadline: 'تجربة صوتية تغمر حواسك. بطارية تدوم 40 ساعة.',
                            buttonText: 'شراء الآن - خصم 30%'
                        },
                        blocks: [
                            {
                                type: 'scarcity_ticker', // WOW FACTOR
                                content: { text: '🔥 14 شخص يشاهدون هذا المنتج الآن' },
                                style: {}
                            }
                        ]
                    },
                    {
                        type: 'product_visualizer', // WOW FACTOR: Color picker interactive
                        style: { backgroundColor: '#f9fafb', textColor: '#000' },
                        content: { headline: 'اختر لونك المفضل' },
                        blocks: []
                    },
                    {
                        type: 'reviews_carousel',
                        style: { backgroundColor: '#fff', textColor: '#000' },
                        content: {},
                        blocks: []
                    }
                ]
            },
            {
                type: 'checkout',
                name: 'إتمام الطلب',
                sections: [
                    {
                        type: 'checkout_form',
                        style: { backgroundColor: '#ffffff', textColor: '#333333' },
                        content: { headline: 'تفاصيل الشحن', buttonText: 'إتمام الشراء', price: 99 }
                    },
                    {
                        type: 'urgency_timer', // WOW FACTOR
                        style: { backgroundColor: '#fee2e2', textColor: '#b91c1c', paddingY: 'sm' },
                        content: { text: 'ينتهي العرض والشحن المجاني خلال 00:15:00' },
                        blocks: []
                    }
                ]
            },
            {
                type: 'thankyou',
                name: 'شكراً لطلبك',
                sections: [
                    {
                        type: 'generic',
                        style: { backgroundColor: '#ffffff', textColor: '#333' },
                        blocks: [
                            { type: 'image', content: { url: 'https://placehold.co/100x100/green/white?text=Success', align: 'center' } },
                            { type: 'text', content: { text: 'تم استلام طلبك!', align: 'center' }, style: { fontSize: '28px', fontWeight: 'bold' } }
                        ]
                    }
                ]
            }
        ]
    ),

    // ------------------------------------------------------------------
    // TEMPLATE 3: CREATOR (النموذج المبدع)
    // ------------------------------------------------------------------
    'tech': createTemplate(
        'tmpl_creator',
        'النموذج المبدع',
        '#8b5cf6',
        [
            {
                type: 'landing',
                name: 'صفحة التسجيل',
                sections: [
                    {
                        type: 'hero',
                        style: { backgroundColor: '#8b5cf6', textColor: '#ffffff', paddingY: 'xl', textAlign: 'center', backgroundImage: 'linear-gradient(135deg, #8b5cf6 0%, #ec4899 100%)' },
                        content: {
                            headline: 'أطلق إبداعك الكامن: الدليل الشامل',
                            subheadline: 'انضم لـ 10,000+ مبدع وتعلم كيف تبني جمهورك من الصفر.',
                            buttonText: 'حمل الدليل المجاني الآن'
                        }
                    },
                    {
                        type: 'sneak_peek', // WOW FACTOR: PDF Preview / Flipbook
                        style: { backgroundColor: '#f3f4f6', textColor: '#333' },
                        content: { headline: 'نظرة داخل الدليل' },
                        blocks: []
                    }
                ]
            },
            {
                type: 'upsell',
                name: 'عرض الدورة',
                sections: [
                    {
                        type: 'progress_bar', // WOW FACTOR: Top fixed bar
                        style: { backgroundColor: '#fff', textColor: '#8b5cf6' },
                        content: {},
                        blocks: []
                    },
                    {
                        type: 'upsell_offer',
                        style: { backgroundColor: '#ffffff', textColor: '#333' },
                        content: {
                            headline: 'انتظر! لا تفوت هذا العرض..',
                            subheadline: 'حصلت على الدليل؟ ممتاز. لكن هل تريد اختصار الطريق والحصول على نتائج أسرع؟ احصل على الدورة الكاملة.',
                            price: 497,
                            discountPrice: 97,
                            buttonText: 'نعم، أريد الدورة الكاملة'
                        }
                    }
                ]
            },
            {
                type: 'thankyou',
                name: 'منطقة الأعضاء',
                sections: [
                    {
                        type: 'video_hub', // WOW FACTOR: Gallery
                        style: { backgroundColor: '#111827', textColor: '#fff' },
                        content: { headline: 'مقاطع فيديو حصرية للأعضاء' },
                        blocks: []
                    }
                ]
            }
        ]
    )
};
