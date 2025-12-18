import { FunnelData, FunnelSection, FunnelPage, FunnelRow, FunnelColumn, FunnelBlock, FunnelBlockType } from '@/types';

export interface FunnelTemplateConfig {
    id: string;
    name: string;
    description: string;
    category: 'audience' | 'sales' | 'webinar' | 'custom';
    previewUrl: string;
    thumbnail: string;
    schema: FunnelData;
}

// --- HELPER FUNCTIONS FOR CLEANER SCHEMA ---

const generateId = () => Math.random().toString(36).substr(2, 9);

const createBlock = (type: FunnelBlockType, content: any = {}, style: any = {}): FunnelBlock => ({
    id: generateId(),
    type,
    content,
    style
});

const createColumn = (blocks: FunnelBlock[], width: string = '100%'): FunnelColumn => ({
    id: generateId(),
    style: { width, padding: '10px' },
    blocks
});

const createRow = (columns: FunnelColumn[]): FunnelRow => ({
    id: generateId(),
    type: 'row',
    style: { display: 'flex', flexDirection: 'row', gap: '20px' },
    columns
});

const createSection = (type: any, content: any = {}, style: any = {}, rows: FunnelRow[] = []): FunnelSection => ({
    id: generateId(),
    type, // 'section' is generic, specific types like 'hero' trigger special renders in Editor
    style: { paddingY: 'lg', paddingX: '2rem', ...style },
    content,
    rows
});

const createPage = (type: any, name: string, sections: FunnelSection[]): FunnelPage => ({
    id: generateId(),
    type,
    name,
    sections
});

const createTemplate = (id: string, name: string, brandColor: string, pages: FunnelPage[]): FunnelData => ({
    id,
    name,
    brandColor,
    template: 'business',
    productName: name,
    productDescription: 'Template',
    price: 0,
    pages,
    createdAt: new Date().toISOString()
});

// --- TEMPLATE DEFINITIONS ---

export const FUNNEL_TEMPLATES: FunnelTemplateConfig[] = [
    // =========================================================================
    // CATEGORY: BUILD AUDIENCE (بناء جمهور)
    // =========================================================================
    {
        id: 'audience-lead-magnet',
        name: 'The Lead Magnet',
        description: 'صفحة هبوط زرقاء نظيفة تركز على تحميل الموارد الرقمية.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/3b82f6/white?text=Lead+Magnet&font=rubik',
        schema: createTemplate('tmpl_aud_lead', 'Lead Magnet', '#3b82f6', [
            createPage('landing', 'Landing Page', [
                // Section 1: Hero
                createSection('section', {}, { backgroundColor: '#eff6ff', paddingY: '80px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'حمل الدليل المجاني: 7 خطوات لمضاعفة مبيعاتك', align: 'center' }, { fontSize: '3rem', fontWeight: '800', color: '#1e3a8a', marginBottom: '20px' }),
                            createBlock('paragraph', { text: 'اكتشف الاستراتيجيات التي يستخدمها كبار المسوقين لتحقيق نتائج مذهلة في وقت قياسي. هذا الدليل يحتوي على خلاصة الخبرة.', align: 'center' }, { fontSize: '1.25rem', color: '#475569', marginBottom: '30px', maxWidth: '800px', margin: '0 auto 30px auto' })
                        ])
                    ]),
                    createRow([
                        createColumn([
                            createBlock('input', { placeholder: 'أدخل بريدك الإلكتروني', inputType: 'email' }, { padding: '15px', borderRadius: '8px', border: '1px solid #cbd5e1', width: '100%', marginBottom: '10px' }),
                            createBlock('button', { text: 'أرسل الدليل الآن' }, { backgroundColor: '#3b82f6', color: 'white', padding: '15px 40px', borderRadius: '8px', fontWeight: 'bold', fontSize: '1.1rem', width: '100%' })
                        ], '50%'),
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/500x350/e2e8f0/94a3b8?text=E-Book+Cover', alt: 'Book Cover' }, { borderRadius: '15px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' })
                        ], '50%')
                    ])
                ]),
                // Section 2: Features
                createSection('section', {}, { backgroundColor: 'white', paddingY: '60px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'ماذا ستتعلم؟', align: 'center' }, { fontSize: '2rem', color: '#1e293b', marginBottom: '40px' })
                        ])
                    ]),
                    createRow([
                        createColumn([
                            createBlock('icon', { icon: 'Zap' }, { color: '#3b82f6', fontSize: '40px', marginBottom: '15px', align: 'center' }),
                            createBlock('headline', { text: 'السرعة في التنفيذ', align: 'center' }, { fontSize: '1.25rem', fontWeight: 'bold' }),
                            createBlock('paragraph', { text: 'كيف تنفذ حملاتك في نصف الوقت.', align: 'center' }, { color: '#64748b' })
                        ]),
                        createColumn([
                            createBlock('icon', { icon: 'Target' }, { color: '#3b82f6', fontSize: '40px', marginBottom: '15px', align: 'center' }),
                            createBlock('headline', { text: 'الاستهداف الدقيق', align: 'center' }, { fontSize: '1.25rem', fontWeight: 'bold' }),
                            createBlock('paragraph', { text: 'الوصول للعميل المثالي بأقل تكلفة.', align: 'center' }, { color: '#64748b' })
                        ]),
                        createColumn([
                            createBlock('icon', { icon: 'TrendingUp' }, { color: '#3b82f6', fontSize: '40px', marginBottom: '15px', align: 'center' }),
                            createBlock('headline', { text: 'مضاعفة الأرباح', align: 'center' }, { fontSize: '1.25rem', fontWeight: 'bold' }),
                            createBlock('paragraph', { text: 'استراتيجيات زيادة القيمة الدائمة للعميل.', align: 'center' }, { color: '#64748b' })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'audience-newsletter',
        name: 'Newsletter',
        description: 'تصميم بسيط بالأبيض والأسود للتركيز على المحتوى.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/18181b/white?text=Newsletter&font=rubik',
        schema: createTemplate('tmpl_aud_news', 'Newsletter', '#18181b', [
            createPage('landing', 'Landing Page', [
                createSection('section', {}, { backgroundColor: 'white', paddingY: '100px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'النشرة البريدية الأسبوعية', align: 'center' }, { fontSize: '1rem', fontWeight: 'bold', color: '#a1a1aa', textTransform: 'uppercase', letterSpacing: '2px', marginBottom: '10px' }),
                            createBlock('headline', { text: 'أفكار تستحق القراءة كل صباح جمعة', align: 'center' }, { fontSize: '3.5rem', fontWeight: '900', color: '#18181b', lineHeight: '1.1', marginBottom: '20px' }),
                            createBlock('paragraph', { text: 'انضم إلى أكثر من 50,000 مشترك يستفيدون من تحليلاتنا العميقة للسوق والتكنولوجيا.', align: 'center' }, { fontSize: '1.125rem', color: '#52525b', maxWidth: '600px', margin: '0 auto 40px auto' }),
                            createBlock('input', { placeholder: 'عنوان بريدك الإلكتروني', inputType: 'email' }, { padding: '16px', border: '2px solid black', width: '100%', maxWidth: '400px', margin: '0 0 10px 0' }),
                            createBlock('button', { text: 'اشترك الآن - مجاناً' }, { backgroundColor: 'black', color: 'white', padding: '16px 40px', fontWeight: 'bold', width: '100%', maxWidth: '400px' }),
                            createBlock('paragraph', { text: 'نحترم خصوصيتك. لا رسائل مزعجة.', align: 'center' }, { fontSize: '0.875rem', color: '#a1a1aa', marginTop: '15px' })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'audience-waitlist',
        name: 'Waitlist',
        description: 'تصميم متدرج وجذاب لإثارة الفضول حول إطلاق منتج.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/7c3aed/white?text=Waitlist&font=rubik',
        schema: createTemplate('tmpl_aud_wait', 'Waitlist', '#7c3aed', [
            createPage('landing', 'Landing Page', [
                createSection('section', {}, { backgroundImage: 'linear-gradient(135deg, #6d28d9 0%, #4c1d95 100%)', paddingY: '120px', textAlign: 'center', minHeight: '100vh', display: 'flex', flexDirection: 'column', justifyContent: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'نحن نبني شيئاً استثنائياً', align: 'center' }, { fontSize: '4rem', fontWeight: '800', color: 'white', marginBottom: '20px', textShadow: '0 5px 15px rgba(0,0,0,0.3)' }),
                            createBlock('paragraph', { text: 'كن أول من يجرب منصتنا الجديدة كلياً. الأماكن محدودة للإطلاق التجريبي.', align: 'center' }, { fontSize: '1.5rem', color: '#e9d5ff', marginBottom: '40px' })
                        ])
                    ]),
                    createRow([
                        createColumn([
                            createBlock('input', { placeholder: 'بريدك الإلكتروني', inputType: 'email' }, { padding: '20px', borderRadius: '50px', border: 'none', width: '100%', boxShadow: '0 10px 25px rgba(0,0,0,0.2)' }),
                        ], '60%'),
                        createColumn([
                            createBlock('button', { text: 'احجز دورك' }, { backgroundColor: '#fbbf24', color: '#451a03', padding: '20px 40px', borderRadius: '50px', fontWeight: 'bold', fontSize: '1.1rem', width: '100%', boxShadow: '0 10px 25px rgba(251, 191, 36, 0.4)' })
                        ], '40%')
                    ])
                ])
            ])
        ])
    },

    // =========================================================================
    // CATEGORY: SELL (بيع)
    // =========================================================================
    {
        id: 'sales-course',
        name: 'Online Course',
        description: 'قالب داكن فاخر لبيع الدورات التدريبية.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/1e293b/e2e8f0?text=Online+Course&font=rubik',
        schema: createTemplate('tmpl_sales_course', 'Online Course', '#fbbf24', [
            createPage('landing', 'Sales Page', [
                createSection('section', {}, { backgroundColor: '#0f172a', paddingY: '80px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'احترف البرمجة في 30 يوماً', align: 'center' }, { fontSize: '3rem', fontWeight: '800', color: '#fbbf24', marginBottom: '20px' }),
                            createBlock('paragraph', { text: 'الدورة الشاملة التي تأخذك من الصفر إلى الاحتراف مع مشاريع وتطبيقات عملية.', align: 'center' }, { fontSize: '1.25rem', color: '#94a3b8', marginBottom: '40px' }),
                            createBlock('video', { videoType: 'youtube', videoId: 'dQw4w9WgXcQ' }, { width: '100%', borderRadius: '20px', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.5)' })
                        ])
                    ])
                ]),
                createSection('section', {}, { backgroundColor: '#1e293b', paddingY: '80px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'اختر باقتك المفضلة', align: 'center' }, { color: 'white', marginBottom: '40px' })
                        ])
                    ]),
                    createRow([
                        createColumn([
                            createBlock('pricing-table', {
                                pricing: {
                                    title: 'الأساسية',
                                    price: '99',
                                    currency: '$',
                                    features: ['مشاهدة الدورة كاملة', 'ملفات المشروع'],
                                    buttonText: 'اشترك الآن',
                                    isPopular: false
                                }
                            })
                        ], '50%'),
                        createColumn([
                            createBlock('pricing-table', {
                                pricing: {
                                    title: 'الاحترافية',
                                    price: '197',
                                    currency: '$',
                                    features: ['كل مميزات الأساسية', 'مراجعة الكود', 'شهادة معتمدة', 'دعم مباشر'],
                                    buttonText: 'اشترك الآن',
                                    isPopular: true
                                }
                            })
                        ], '50%')
                    ])
                ])
            ])
        ])
    },
    {
        id: 'sales-product',
        name: 'Product Launch',
        description: 'قالب حيوي لإطلاق المنتجات المادية.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/f97316/white?text=Product+Launch&font=rubik',
        schema: createTemplate('tmpl_sales_prod', 'Product Launch', '#f97316', [
            createPage('landing', 'Sales Page', [
                createSection('section', {}, { backgroundColor: '#fff7ed', paddingY: '60px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'السماعة الثورية الجديدة', align: 'right' }, { fontSize: '3rem', fontWeight: 'bold', color: '#9a3412' }),
                            createBlock('paragraph', { text: 'تجربة صوتية لم تعهدها من قبل. عزل ضوضاء فائق وبطارية تدوم 40 ساعة.', align: 'right' }, { fontSize: '1.2rem', color: '#c2410c', marginBottom: '20px' }),
                            createBlock('countdown', { deadline: new Date(Date.now() + 86400000 * 2).toISOString() }, { marginBottom: '30px' }),
                            createBlock('button', { text: 'اطلبها الآن بخصم 20%' }, { backgroundColor: '#ea580c', color: 'white', padding: '15px 30px', borderRadius: '10px', fontSize: '1.2rem' })
                        ], '50%'),
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/600x600/f97316/white?text=Headphones', alt: 'Product' }, { borderRadius: '20px' })
                        ], '50%')
                    ])
                ])
            ])
        ])
    },
    {
        id: 'sales-consultation',
        name: 'Consultation',
        description: 'لحجز الاستشارات والخدمات المهنية.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/0ea5e9/white?text=Consultation&font=rubik',
        schema: createTemplate('tmpl_sales_consult', 'Consultation', '#0ea5e9', [
            createPage('landing', 'Booking', [
                createSection('section', {}, { backgroundColor: 'white', paddingY: '80px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/200x200/0ea5e9/white?text=Expert', alt: 'Profile' }, { width: '150px', height: '150px', borderRadius: '50%', margin: '0 auto 20px auto' }),
                            createBlock('headline', { text: 'استشارة تسويقية خاصة', align: 'center' }, { fontSize: '2.5rem', color: '#0f172a' }),
                            createBlock('paragraph', { text: 'دعنا نناقش تحدياتك ونضع خطة عمل مخصصة لنمو شركتك.', align: 'center' }, { color: '#64748b', marginBottom: '40px' })
                        ])
                    ]),
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'اختر الموعد المناسب', align: 'center' }, { fontSize: '1.5rem', marginBottom: '20px' }),
                            // Using custom block types supported by logic
                            createBlock('image', { url: 'https://placehold.co/800x400/f1f5f9/cbd5e1?text=Calendar+Interface+Placeholder' }, { borderRadius: '10px' }),
                            createBlock('button', { text: 'تأكيد الحجز' }, { backgroundColor: '#0ea5e9', color: 'white', padding: '15px 40px', marginTop: '30px', borderRadius: '8px' })
                        ])
                    ])
                ])
            ])
        ])
    },

    // =========================================================================
    // CATEGORY: WEBINAR (ويبينار)
    // =========================================================================
    {
        id: 'webinar-masterclass',
        name: 'Live Masterclass',
        description: 'ورشة عمل حصرية للتسجيل المباشر.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/dc2626/white?text=Masterclass&font=rubik',
        schema: createTemplate('tmpl_web_live', 'Live Masterclass', '#dc2626', [
            createPage('landing', 'Registration', [
                createSection('section', {}, { backgroundColor: '#7f1d1d', paddingY: '40px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('text', { text: '⚠️ تحذير: المقاعد محدودة جداً', align: 'center' }, { color: '#fca5a5', fontWeight: 'bold' }),
                            createBlock('headline', { text: 'كيف تبني متجراً إلكترونياً ناجحاً', align: 'center' }, { fontSize: '2.5rem', color: 'white', marginTop: '10px' })
                        ])
                    ])
                ]),
                createSection('section', {}, { backgroundColor: 'white', paddingY: '60px' }, [
                    createRow([
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/800x450/e2e8f0/64748b?text=Webinar+Host+Video', alt: 'Host' }, { borderRadius: '12px', marginBottom: '30px' }),
                            createBlock('paragraph', { text: 'في هذه الورشة المجانية ستتعلم الخطوات العملية للبدء في التجارة الإلكترونية وتجنب الأخطاء الشائعة.', align: 'center' }),
                            createBlock('input', { placeholder: 'الاسم الأول', inputType: 'text' }, { padding: '15px', border: '1px solid #ccc', borderRadius: '5px', width: '100%', marginBottom: '10px' }),
                            createBlock('input', { placeholder: 'البريد الإلكتروني', inputType: 'email' }, { padding: '15px', border: '1px solid #ccc', borderRadius: '5px', width: '100%', marginBottom: '20px' }),
                            createBlock('button', { text: 'سجل مقعدك المجاني الآن' }, { backgroundColor: '#dc2626', color: 'white', padding: '15px', width: '100%', fontWeight: 'bold', fontSize: '1.2rem', borderRadius: '5px' })
                        ], '60%'),
                        createColumn([
                            createBlock('headline', { text: 'موعد الورشة', align: 'right' }, { fontSize: '1.5rem', marginBottom: '20px' }),
                            createBlock('paragraph', { text: '📅 الأحد، 25 أكتوبر' }),
                            createBlock('paragraph', { text: '⏰ 8:00 مساءً بتوقيت الرياض' }),
                            createBlock('divider', {}, { margin: '20px 0' }),
                            createBlock('headline', { text: 'ماذا ستتعلم؟', align: 'right' }, { fontSize: '1.2rem', marginBottom: '10px' }),
                            createBlock('paragraph', { text: '✅ اختيار المنتج المربح' }),
                            createBlock('paragraph', { text: '✅ تصميم المتجر' }),
                            createBlock('paragraph', { text: '✅ التسويق بالعمولة' })
                        ], '40%')
                    ])
                ])
            ])
        ])
    },
    {
        id: 'webinar-replay',
        name: 'Replay Room',
        description: 'غرفة مشاهدة التسجيل.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/10b981/white?text=Replay+Room&font=rubik',
        schema: createTemplate('tmpl_web_replay', 'Replay Room', '#10b981', [
            createPage('landing', 'Replay', [
                createSection('section', {}, { backgroundColor: '#064e3b', paddingY: '20px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'تسجيل الورشة متاح لفترة محدودة', align: 'center' }, { color: '#a7f3d0' })
                        ])
                    ])
                ]),
                createSection('section', {}, { backgroundColor: '#ecfdf5', paddingY: '60px' }, [
                    createRow([
                        createColumn([
                            createBlock('video', { videoType: 'youtube', videoId: 'dQw4w9WgXcQ' }, { width: '100%', aspectRatio: '16/9', borderRadius: '15px', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }),
                            createBlock('button', { text: 'انتقل للخطوة التالية: شراء الكورس' }, { backgroundColor: '#10b981', color: 'white', padding: '20px 40px', fontSize: '1.2rem', fontWeight: 'bold', borderRadius: '8px', marginTop: '40px', width: '100%' })
                        ], '80%') // Centered
                    ], { justifyContent: 'center' })
                ])
            ])
        ])
    },
    {
        id: 'webinar-summit',
        name: 'Summit Event',
        description: 'للمؤتمرات والقمم الافتراضية.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/c026d3/white?text=Summit+Event&font=rubik',
        schema: createTemplate('tmpl_web_summit', 'Summit Event', '#c026d3', [
            createPage('landing', 'Home', [
                createSection('section', {}, { backgroundImage: 'linear-gradient(to right, #4a044e, #701a75)', paddingY: '100px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'قمة المستقبل الرقمي 2025', align: 'center' }, { fontSize: '4.5rem', fontWeight: '800', color: 'white', fontFamily: 'serif' }),
                            createBlock('paragraph', { text: '3 أيام، 20 متحدث، وآلاف الفرص.', align: 'center' }, { fontSize: '1.5rem', color: '#f5d0fe' }),
                            createBlock('button', { text: 'احجز تذكرتك' }, { backgroundColor: '#f0abfc', color: '#4a044e', padding: '15px 40px', fontWeight: 'bold', borderRadius: '0', marginTop: '30px' })
                        ])
                    ])
                ]),
                createSection('section', {}, { backgroundColor: 'white', paddingY: '80px' }, [
                    createRow([
                        createColumn([createBlock('headline', { text: 'المتحدثون', align: 'center' }, { fontSize: '2.5rem', marginBottom: '40px' })])
                    ]),
                    createRow([
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/300x300', alt: 'Sp 1' }, { borderRadius: '50%', marginBottom: '15px' }),
                            createBlock('headline', { text: 'أحمد', align: 'center' }, { fontSize: '1.2rem' }),
                            createBlock('paragraph', { text: 'CEO', align: 'center' }, { color: '#666' })
                        ]),
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/300x300', alt: 'Sp 2' }, { borderRadius: '50%', marginBottom: '15px' }),
                            createBlock('headline', { text: 'سارة', align: 'center' }, { fontSize: '1.2rem' }),
                            createBlock('paragraph', { text: 'CMO', align: 'center' }, { color: '#666' })
                        ]),
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/300x300', alt: 'Sp 3' }, { borderRadius: '50%', marginBottom: '15px' }),
                            createBlock('headline', { text: 'علي', align: 'center' }, { fontSize: '1.2rem' }),
                            createBlock('paragraph', { text: 'CTO', align: 'center' }, { color: '#666' })
                        ]),
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/300x300', alt: 'Sp 4' }, { borderRadius: '50%', marginBottom: '15px' }),
                            createBlock('headline', { text: 'نورة', align: 'center' }, { fontSize: '1.2rem' }),
                            createBlock('paragraph', { text: 'VP', align: 'center' }, { color: '#666' })
                        ])
                    ])
                ])
            ])
        ])
    },

    // =========================================================================
    // CATEGORY: CUSTOM
    // =========================================================================
    {
        id: 'custom-blank',
        name: 'Blank Canvas',
        description: 'ابدأ من الصفر.',
        category: 'custom',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/e2e8f0/64748b?text=Blank+Canvas&font=rubik',
        schema: createTemplate('tmpl_custom', 'Custom Funnel', '#64748b', [
            createPage('landing', 'Page 1', [
                createSection('section', {}, { paddingY: '40px', backgroundColor: 'white' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'ابدأ الكتابة هنا...', align: 'center' }, { color: '#cbd5e1' })
                        ])
                    ])
                ])
            ])
        ])
    }
];
