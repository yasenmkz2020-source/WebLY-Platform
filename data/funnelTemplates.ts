import { FunnelData } from '../types';

export interface FunnelTemplateConfig {
    id: string;
    name: string;
    description: string;
    category: 'audience' | 'sales' | 'webinar' | 'custom';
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
    // --- CATEGORY A: BUILD AUDIENCE (بناء جمهور) ---
    {
        id: 'audience-guide',
        name: 'The Free Guide',
        description: 'صفحة هبوط بسيطة وأنيقة للتركيز على تحميل كتاب إلكتروني أو دليل.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/3b82f6/white?text=Free+Guide+Download&font=rubik',
        schema: createTemplate('tmpl_aud_guide', 'الدليل المجاني', '#3b82f6', [
            {
                type: 'landing',
                name: 'صفحة التحميل',
                sections: [{
                    type: 'hero',
                    style: { backgroundColor: '#eff6ff', textColor: '#1e3a8a', paddingY: 'xl', textAlign: 'center' },
                    content: {
                        headline: 'حمل الدليل المجاني: 7 خطوات للنجاح',
                        subheadline: 'اكتشف الاستراتيجيات التي يستخدمها المحترفون لمضاعفة إنتاجيتهم.',
                        buttonText: 'تحميل الدليل الآن'
                    }
                }]
            }
        ])
    },
    {
        id: 'audience-newsletter',
        name: 'Newsletter Join',
        description: 'تصميم عصري بالأبيض والأسود للاشتراك في نشرة بريدية.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/111111/white?text=Newsletter+Join&font=rubik',
        schema: createTemplate('tmpl_aud_news', 'النشرة البريدية', '#111111', [
            {
                type: 'landing',
                name: 'اشتراك',
                sections: [{
                    type: 'hero',
                    style: { backgroundColor: '#ffffff', textColor: '#000000', paddingY: 'lg', textAlign: 'center' },
                    content: {
                        headline: 'انضم إلى النشرة البريدية الأسبوعية',
                        subheadline: 'أكثر من 10,000 مشترك يتلقون نصائح حصرية كل يوم سبت.',
                        buttonText: 'اشترك الآن مجاناً'
                    }
                }]
            }
        ])
    },
    {
        id: 'audience-waitlist',
        name: 'Waitlist Launch',
        description: 'صفحة انتظار جذابة بتدرج لوني أرجواني لإطلاق منتج جديد.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/7c3aed/white?text=Waitlist+Launch&font=rubik',
        schema: createTemplate('tmpl_aud_wait', 'قائمة الانتظار', '#7c3aed', [
            {
                type: 'landing',
                name: 'انتظار',
                sections: [{
                    type: 'hero',
                    style: { backgroundColor: '#7c3aed', textColor: '#ffffff', paddingY: 'xl', textAlign: 'center' },
                    content: {
                        headline: 'كن أول من يعلم عند الإطلاق',
                        subheadline: 'نحن نبني شيئاً مذهلاً. انضم للقائمة واحصل على خصم المبكرين.',
                        buttonText: 'انضم لقائمة الانتظار'
                    }
                }]
            }
        ])
    },

    // --- CATEGORY B: SELL (بيع) ---
    {
        id: 'sales-course',
        name: 'Online Course Sales',
        description: 'قالب داكن احترافي لبيع الكورسات والدورات التعليمية.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/18181b/white?text=Online+Course+Sales&font=rubik',
        schema: createTemplate('tmpl_sale_course', 'كورس احترافي', '#f59e0b', [
            {
                type: 'sales',
                name: 'صفحة البيع',
                sections: [{
                    type: 'hero',
                    style: { backgroundColor: '#18181b', textColor: '#ffffff', paddingY: 'xl' },
                    content: {
                        headline: 'احترف التصميم الجرافيكي من الصفر',
                        subheadline: 'دورة شاملة تأخذك من المبتدئ إلى المحترف في 4 أسابيع.',
                        buttonText: 'سجل في الدورة - $97'
                    }
                }]
            }
        ])
    },
    {
        id: 'sales-product',
        name: 'Physical Product',
        description: 'تصميم نظيف للمتاجر الإلكترونية يركز على صور المنتج.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/e2e8f0/334155?text=Physical+Product&font=rubik',
        schema: createTemplate('tmpl_sale_prod', 'منتج ملموس', '#0ea5e9', [
            {
                type: 'sales',
                name: 'صفحة المنتج',
                sections: [{
                    type: 'product_hero',
                    style: { backgroundColor: '#f8fafc', textColor: '#0f172a', paddingY: 'lg' },
                    content: {
                        headline: 'السماعة الأذكى في العالم',
                        subheadline: 'تجربة صوتية لم تسمع مثلها من قبل. عزل ضوضاء فائق.',
                        buttonText: 'اطلب الآن'
                    }
                }]
            }
        ])
    },
    {
        id: 'sales-consult',
        name: 'Consultation Booking',
        description: 'قالب رسمي باللون الأزرق الداكن لحجز الاستشارات والخدمات.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/1e293b/white?text=Consultation+Booking&font=rubik',
        schema: createTemplate('tmpl_sale_consult', 'حجز استشارة', '#3b82f6', [
            {
                type: 'sales',
                name: 'صفحة الحجز',
                sections: [{
                    type: 'hero',
                    style: { backgroundColor: '#1e293b', textColor: '#ffffff', paddingY: 'xl', textAlign: 'center' },
                    content: {
                        headline: 'حجز استشارة خاصة لتطوير أعمالك',
                        subheadline: 'جلسة لمدة 60 دقيقة نناقش فيها خطة النمو الخاصة بشركتك.',
                        buttonText: 'احجز موعدك الآن'
                    }
                }]
            }
        ])
    },

    // --- CATEGORY C: WEBINAR (ويبينار) ---
    {
        id: 'webinar-live',
        name: 'Live Masterclass',
        description: 'تصميم عاجل باللون الأحمر لزيادة التسجيل في الويبينار المباشر.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/dc2626/white?text=Live+Masterclass&font=rubik',
        schema: createTemplate('tmpl_web_live', 'ويبينار مباشر', '#dc2626', [
            {
                type: 'landing',
                name: 'تسجيل الويبينار',
                sections: [{
                    type: 'hero',
                    style: { backgroundColor: '#ffffff', textColor: '#dc2626', paddingY: 'lg', textAlign: 'center' },
                    content: {
                        headline: 'سجل الآن: مقاعد محدودة',
                        subheadline: 'كيف تبني وكالة تسويق ناجحة في 2025. بث مباشر.',
                        buttonText: 'حجز مقعد مجاني'
                    }
                }]
            }
        ])
    },
    {
        id: 'webinar-replay',
        name: 'Evergreen Replay',
        description: 'تصميم مريح باللون الأخضر لعرض تسجيلات الويبينار.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/10b981/white?text=Evergreen+Replay&font=rubik',
        schema: createTemplate('tmpl_web_replay', 'تسجيل الويبينار', '#10b981', [
            {
                type: 'video_page',
                name: 'غرفة البث',
                sections: [{
                    type: 'hero',
                    style: { backgroundColor: '#f0fdf4', textColor: '#166534', paddingY: 'lg', textAlign: 'center' },
                    content: {
                        headline: 'شاهد التسجيل المجاني الآن',
                        subheadline: 'متاح لفترة محدودة فقط. تعلم الاستراتيجيات بنفسك.',
                        buttonText: 'شاهد الفيديو'
                    }
                }]
            }
        ])
    },
    {
        id: 'webinar-summit',
        name: 'Summit Event',
        description: 'تصميم فاخر باللون الذهبي والأسود للمؤتمرات والقمم الافتراضية.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/000000/ffd700?text=Summit+Event&font=rubik',
        schema: createTemplate('tmpl_web_summit', 'قمة الرواد', '#fbbf24', [
            {
                type: 'landing',
                name: 'القمة',
                sections: [{
                    type: 'hero',
                    style: { backgroundColor: '#000000', textColor: '#ffd700', paddingY: 'xl', textAlign: 'center' },
                    content: {
                        headline: 'قمة رواد الأعمال 2025',
                        subheadline: 'انضم إلى أكبر تجمع للخبراء والمبدعين في العالم العربي.',
                        buttonText: 'احجز تذكرتك'
                    }
                }]
            }
        ])
    },

    // --- CATEGORY D: CUSTOM (مخصص) ---
    {
        id: 'custom-blank',
        name: 'Blank Canvas',
        description: 'ابدا من الصفر وقم ببناء القمع الخاص بك تماماً كما تريد.',
        category: 'custom',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/f1f5f9/94a3b8?text=Blank+Canvas&font=rubik',
        schema: createTemplate('tmpl_custom', 'قمع مخصص', '#64748b', [
            {
                type: 'landing',
                name: 'صفحة فارغة',
                sections: []
            }
        ])
    }
];
