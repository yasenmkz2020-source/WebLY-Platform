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

// Helper to generate IDs
const generateId = () => Math.random().toString(36).substr(2, 9);

// Helper to create a block
const createBlock = (type: FunnelBlockType, content: any = {}, style: any = {}): FunnelBlock => ({
    id: generateId(),
    type,
    content,
    style
});

// Helper to create a column with blocks
const createColumn = (blocks: FunnelBlock[], width: string = '100%'): FunnelColumn => ({
    id: generateId(),
    style: { width, padding: '1rem' },
    blocks
});

// Helper to create a row with columns
const createRow = (columns: FunnelColumn[], style: any = {}): FunnelRow => ({
    id: generateId(),
    type: 'row',
    style: { display: 'flex', flexDirection: 'row', ...style },
    columns
});

// Helper to create a section with rows
const createSection = (type: any, content: any = {}, style: any = {}, rows: FunnelRow[] = []): FunnelSection => ({
    id: generateId(),
    type,
    style: { paddingY: 'lg', ...style },
    content,
    rows
});

// Helper to create a page
const createPage = (type: any, name: string, sections: FunnelSection[]): FunnelPage => ({
    id: generateId(),
    type,
    name,
    sections
});

// Helper to create the full template
const createTemplate = (id: string, name: string, brandColor: string, pages: FunnelPage[]): FunnelData => ({
    id,
    name,
    brandColor,
    template: 'business',
    productName: name,
    productDescription: 'Template generated description',
    price: 0,
    pages,
    createdAt: new Date().toISOString()
});

export const FUNNEL_TEMPLATES: FunnelTemplateConfig[] = [
    // --- CATEGORY A: BUILD AUDIENCE (بناء جمهور) ---
    {
        id: 'audience-lead-magnet',
        name: 'The Lead Magnet',
        description: 'صفحة هبوط زرقاء نظيفة تركز على تحميل الموارد الرقمية.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/3b82f6/white?text=Lead+Magnet&font=rubik',
        schema: createTemplate('tmpl_aud_lead', 'Lead Magnet', '#3b82f6', [
            createPage('landing', 'Landing Page', [
                createSection('hero', {
                    headline: 'حمل الدليل المجاني: 7 خطوات لمضاعفة مبيعاتك',
                    subheadline: 'اكتشف الاستراتيجيات التي يستخدمها كبار المسوقين لتحقيق نتائج مذهلة في وقت قياسي.',
                    buttonText: 'أرسل الدليل الآن'
                }, { backgroundColor: '#eff6ff', textColor: '#1e3a8a', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'حمل الدليل المجاني: 7 خطوات لمضاعفة مبيعاتك', align: 'center' }, { fontSize: '3rem', fontWeight: '800', margin: '0 0 1.5rem 0' }),
                            createBlock('paragraph', { text: 'اكتشف الاستراتيجيات التي يستخدمها كبار المسوقين لتحقيق نتائج مذهلة في وقت قياسي.', align: 'center' }, { fontSize: '1.25rem', color: '#4b5563', margin: '0 0 2rem 0' }),
                            createBlock('button', { text: 'أرسل الدليل الآن', align: 'center' }, { backgroundColor: '#2563eb', color: 'white', padding: '1rem 3rem', borderRadius: '50px', fontSize: '1.125rem' })
                        ])
                    ])
                ]),
                createSection('features', { headline: 'ماذا ستتعلم؟' }, { backgroundColor: 'white' }, [
                    createRow([
                        createColumn([
                            createBlock('feature-block', {
                                items: [
                                    { title: 'استراتيجية المحتوى', description: 'كيف تبني محتوى يجذب العملاء تلقائياً.', icon: 'PenTool' },
                                    { title: 'أسرار الإعلانات', description: 'كيف تقلل تكلفة النقرة وتزيد العائد.', icon: 'Target' },
                                    { title: 'أتمتة المبيعات', description: 'اجعل النظام يعمل نيابة عنك 24/7.', icon: 'Cpu' }
                                ]
                            })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'audience-newsletter',
        name: 'Newsletter',
        description: 'تصميم بسيط بالأبيض والأسود للتركيز على المحتوى والاشتراك.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/18181b/white?text=Newsletter&font=rubik',
        schema: createTemplate('tmpl_aud_news', 'Newsletter', '#18181b', [
            createPage('landing', 'Landing Page', [
                createSection('hero', {}, { backgroundColor: 'white', textColor: '#18181b', textAlign: 'center', paddingY: 'xl' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'انضم إلى النشرة البريدية السرية', align: 'center' }, { fontSize: '3.5rem', fontWeight: '900', letterSpacing: '-0.05em' }),
                            createBlock('paragraph', { text: 'أكثر من 10,000 مشترك يتلقون نصائح أسبوعية في التسويق والنمو.', align: 'center' }, { fontSize: '1.1rem', color: '#52525b', maxWidth: '600px', margin: '1rem auto' }),
                            createBlock('input', { placeholder: 'أدخل بريدك الإلكتروني', inputType: 'email' }, { border: '2px solid #000', borderRadius: '0', padding: '1rem', margin: '2rem 0 1rem 0', width: '100%', maxWidth: '400px' }),
                            createBlock('button', { text: 'اشترك مجاناً', align: 'center' }, { backgroundColor: '#000', color: 'white', padding: '1rem 3rem', borderRadius: '0', fontWeight: 'bold' }),
                            createBlock('text', { text: 'لا نرسل رسائل مزعجة أبداً.', align: 'center' }, { fontSize: '0.8rem', color: '#a1a1aa', marginTop: '1rem' })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'audience-waitlist',
        name: 'Waitlist',
        description: 'تصميم متدرج وجذاب لإثارة الفضول حول إطلاق منتج جديد.',
        category: 'audience',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/7c3aed/white?text=Waitlist&font=rubik',
        schema: createTemplate('tmpl_aud_wait', 'Waitlist', '#7c3aed', [
            createPage('landing', 'Landing Page', [
                createSection('hero', {}, { backgroundImage: 'linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%)', textColor: 'white', textAlign: 'center', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('icon', { icon: 'Rocket' }, { color: '#fcd34d', fontSize: '3rem', marginBottom: '1rem' }),
                            createBlock('headline', { text: 'شيء ضخم قادم... كن أول من يعلم', align: 'center' }, { fontSize: '3rem', fontWeight: 'bold', textShadow: '0 4px 12px rgba(0,0,0,0.2)' }),
                            createBlock('paragraph', { text: 'نعمل على تغيير قواعد اللعبة. اترك بريدك لتكون في المقدمة.', align: 'center' }, { fontSize: '1.25rem', opacity: 0.9, marginBottom: '2rem' }),
                            createBlock('popup-optin', { buttonText: 'احجز مكاني' }, { backgroundColor: '#fcd34d', color: '#4c1d95', padding: '1rem 2.5rem', borderRadius: '12px', fontWeight: 'bold', fontSize: '1.1rem' })
                        ])
                    ])
                ])
            ])
        ])
    },

    // --- CATEGORY B: SELL (بيع) ---
    {
        id: 'sales-course',
        name: 'Online Course',
        description: 'قالب داكن فاخر لبيع الكورسات مع بطاقات تسعير وشارات ضمان.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/1e293b/e2e8f0?text=Online+Course&font=rubik',
        schema: createTemplate('tmpl_sales_course', 'Online Course', '#fbbf24', [
            createPage('landing', 'Sales Page', [
                createSection('hero', {}, { backgroundColor: '#0f172a', textColor: 'white', paddingY: 'xl' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'احترف التسويق الرقمي في 30 يوم', align: 'center' }, { fontSize: '3.5rem', fontWeight: '800', color: '#fbbf24' }),
                            createBlock('paragraph', { text: 'الكورس الشامل الذي ينقلك من المبتدئ إلى المحترف بخطوات عملية.', align: 'center' }, { fontSize: '1.2rem', color: '#94a3b8' }),
                            createBlock('video', { videoType: 'youtube', videoId: 'dQw4w9WgXcQ' }, { margin: '2rem auto', borderRadius: '1rem', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)' })
                        ])
                    ])
                ]),
                createSection('features', {}, { backgroundColor: '#1e293b', textColor: 'white' }, [
                    createRow([
                        createColumn([
                            createBlock('pricing-table', {
                                pricing: {
                                    title: 'الباقة الكاملة',
                                    price: '197',
                                    currency: '$',
                                    features: ['وصول مدى الحياة', 'شهادة إتمام', 'دعم فني 24/7', 'قوالب جاهزة'],
                                    buttonText: 'اشترِ الآن'
                                }
                            })
                        ])
                    ])
                ]),
                createSection('guarantee', {}, { backgroundColor: '#0f172a' }, [
                    createRow([
                        createColumn([
                            createBlock('guarantee', { text: 'ضمان استرداد الأموال لمدة 30 يوماً' }, { width: '100%' })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'sales-product',
        name: 'Product Launch',
        description: 'قالب حيوي نابض بالحياة لإطلاق المنتجات المادية.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/f97316/white?text=Product+Launch&font=rubik',
        schema: createTemplate('tmpl_sales_prod', 'Product Launch', '#f97316', [
            createPage('landing', 'Sales Page', [
                createSection('product_hero', {
                    headline: 'السماعة التي ستغير طريقة استماعك للموسيقى',
                    subheadline: 'تجربة صوتية تغمرك بالتفاصيل. عزل ضوضاء فائق وتصميم مريح لساعات من الاستماع.',
                    buttonText: 'اطلبها الآن بخصم 20%'
                }, { backgroundColor: '#fff7ed', textColor: '#ea580c' }, [
                    createRow([
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/800x600/f97316/white?text=Product+Image', alt: 'Product' }, { borderRadius: '20px', margin: '0 auto 2rem auto' }),
                            createBlock('headline', { text: 'السماعة التي ستغير طريقة استماعك للموسيقى', align: 'center' }, { fontSize: '2.5rem', fontWeight: 'bold' })
                        ])
                    ])
                ]),
                createSection('urgency', {}, { backgroundColor: 'white' }, [
                    createRow([
                        createColumn([
                            createBlock('countdown', { deadline: new Date(Date.now() + 86400000).toISOString() }, { margin: '2rem auto' })
                        ])
                    ])
                ]),
                createSection('gallery', {}, { backgroundColor: 'white' }, [
                    createRow([
                        createColumn([createBlock('image', { url: 'https://placehold.co/400x300' }, { borderRadius: '8px' })], '33%'),
                        createColumn([createBlock('image', { url: 'https://placehold.co/400x300' }, { borderRadius: '8px' })], '33%'),
                        createColumn([createBlock('image', { url: 'https://placehold.co/400x300' }, { borderRadius: '8px' })], '33%')
                    ])
                ])
            ])
        ])
    },
    {
        id: 'sales-consultation',
        name: 'Consultation',
        description: 'بناء الثقة وحجز المواعيد للاستشاريين والمدربين.',
        category: 'sales',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/0ea5e9/white?text=Consultation&font=rubik',
        schema: createTemplate('tmpl_sales_consult', 'Consultation', '#0ea5e9', [
            createPage('landing', 'Booking Page', [
                createSection('hero', {}, { backgroundColor: 'white', textColor: '#0f172a' }, [
                    createRow([
                        createColumn([createBlock('image', { url: 'https://placehold.co/200x200/0ea5e9/white?text=Expert', alt: 'Avatar' }, { borderRadius: '50%', width: '150px', height: '150px', margin: '0 auto 1.5rem auto' })], '100%')
                    ]),
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'احجز استشارتك الخاصة مع الخبراء', align: 'center' }, { fontSize: '2.5rem' }),
                            createBlock('paragraph', { text: 'دعنا نساعدك في التغلب على عقبات عملك ونضع لك خطة نمو واضحة.', align: 'center' }, { fontSize: '1.1rem', color: '#64748b' })
                        ])
                    ])
                ]),
                createSection('booking_calendar', {}, {}, [
                    createRow([
                        createColumn([
                            createBlock('multi-step-form', { buttonText: 'تأكيد الحجز' }, { width: '100%', maxWidth: '600px', margin: '0 auto' })
                        ])
                    ])
                ])
            ])
        ])
    },

    // --- CATEGORY C: WEBINAR (ويبينار) ---
    {
        id: 'webinar-masterclass',
        name: 'Live Masterclass',
        description: 'قالب بأسلوب "عاجل" للتسجيل في الورش المباشرة.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/dc2626/white?text=Masterclass&font=rubik',
        schema: createTemplate('tmpl_web_live', 'Live Masterclass', '#dc2626', [
            createPage('landing', 'Registration', [
                createSection('hero', {}, { backgroundColor: '#7f1d1d', textColor: 'white', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'ورشة عمل حصرية: أسرار التجارة الإلكترونية', align: 'center' }, { fontSize: '2.8rem', fontWeight: 'bold' }),
                            createBlock('text', { text: '⚠️ المقاعد محدودة جداً', align: 'center' }, { backgroundColor: '#fee2e2', color: '#b91c1c', padding: '0.5rem 1rem', borderRadius: '4px', display: 'inline-block', fontWeight: 'bold', margin: '1rem 0' }),
                            createBlock('button', { text: 'سجل مقعدك المجاني', align: 'center' }, { backgroundColor: '#dc2626', color: 'white', padding: '1rem 2.5rem', fontWeight: 'bold', fontSize: '1.2rem', boxShadow: '0 4px 14px rgba(220, 38, 38, 0.4)' })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'webinar-replay',
        name: 'Replay Room',
        description: 'غرفة مشاهدة دائمة (Evergreen) مع مؤقت لإزالة العرض.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/10b981/white?text=Replay+Room&font=rubik',
        schema: createTemplate('tmpl_web_replay', 'Replay Room', '#10b981', [
            createPage('landing', 'Replay', [
                createSection('header', {}, { backgroundColor: '#ecfdf5', paddingY: 'sm', textAlign: 'center' }, [
                    createRow([
                        createColumn([createBlock('headline', { text: 'شاهد تسجيل الورشة قبل الحذف', align: 'center' }, { fontSize: '1.5rem', color: '#047857' })])
                    ])
                ]),
                createSection('video', {}, { backgroundColor: 'white' }, [
                    createRow([
                        createColumn([
                            createBlock('video', { videoType: 'youtube', videoId: 'dQw4w9WgXcQ' }, { width: '100%', aspectRatio: '16/9', borderRadius: '8px' })
                        ])
                    ])
                ]),
                createSection('cta', {}, { backgroundColor: '#10b981', textColor: 'white', textAlign: 'center' }, [
                    createRow([
                        createColumn([createBlock('button', { text: 'انضم للكورس المتقدم', align: 'center' }, { backgroundColor: 'white', color: '#10b981', fontWeight: 'bold', padding: '1rem 3rem' })])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'webinar-summit',
        name: 'Summit Event',
        description: 'تصميم فاخر للمؤتمرات والقمم الافتراضية.',
        category: 'webinar',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/c026d3/white?text=Summit+Event&font=rubik',
        schema: createTemplate('tmpl_web_summit', 'Summit Event', '#c026d3', [
            createPage('landing', 'Summit Landing', [
                createSection('hero', {}, { backgroundImage: 'linear-gradient(to right, #4a044e, #701a75)', textColor: 'white', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'قمة رواد الأعمال 2025', align: 'center' }, { fontSize: '4rem', fontFamily: 'serif', fontWeight: 'bold' }),
                            createBlock('paragraph', { text: '3 أيام من الإلهام والتواصل مع قادة الصناعة.', align: 'center' }, { fontSize: '1.5rem', opacity: 0.9 })
                        ])
                    ])
                ]),
                createSection('speakers', { headline: 'المتحدثون' }, { backgroundColor: 'white' }, [
                    createRow([
                        createColumn([createBlock('image', { url: 'https://placehold.co/300x300', alt: 'Speaker 1' }, { borderRadius: '12px' }), createBlock('text', { text: 'أحمد محمد - CEO', align: 'center' }, { fontWeight: 'bold', marginTop: '1rem' })], '25%'),
                        createColumn([createBlock('image', { url: 'https://placehold.co/300x300', alt: 'Speaker 2' }, { borderRadius: '12px' }), createBlock('text', { text: 'سارة خالد - CMO', align: 'center' }, { fontWeight: 'bold', marginTop: '1rem' })], '25%'),
                        createColumn([createBlock('image', { url: 'https://placehold.co/300x300', alt: 'Speaker 3' }, { borderRadius: '12px' }), createBlock('text', { text: 'عمر يوسف - CTO', align: 'center' }, { fontWeight: 'bold', marginTop: '1rem' })], '25%'),
                        createColumn([createBlock('image', { url: 'https://placehold.co/300x300', alt: 'Speaker 4' }, { borderRadius: '12px' }), createBlock('text', { text: 'منى علي - Founder', align: 'center' }, { fontWeight: 'bold', marginTop: '1rem' })], '25%')
                    ])
                ])
            ])
        ])
    },

    // --- CUSTOM ---
    {
        id: 'custom-blank',
        name: 'Blank Canvas',
        description: 'ابدأ من الصفر وابني القمع الخاص بك.',
        category: 'custom',
        previewUrl: '#',
        thumbnail: 'https://placehold.co/600x400/e2e8f0/64748b?text=Blank+Canvas&font=rubik',
        schema: createTemplate('tmpl_custom', 'Custom Funnel', '#64748b', [
            createPage('landing', 'Page 1', [
                createSection('section', {}, { paddingY: 'lg', backgroundColor: 'white' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'ابدأ الكتابة هنا...', align: 'center' })
                        ])
                    ])
                ])
            ])
        ])
    }
];
