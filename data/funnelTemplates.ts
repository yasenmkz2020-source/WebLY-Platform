import { FunnelData, FunnelSection, FunnelPage, FunnelRow, FunnelColumn, FunnelBlock, FunnelBlockType } from '@/types';

export interface FunnelTemplateConfig {
    id: string;
    name: string;
    description: string;
    category: 'audience' | 'sales' | 'webinar' | 'course' | 'custom';
    previewUrl: string;
    thumbnail: string;
    schema: FunnelData;
    steps?: string[];
    isPro?: boolean;
    previewImage?: string;
}

// --- HELPER FUNCTIONS ---

const generateId = () => Math.random().toString(36).substr(2, 9);

const createBlock = (type: FunnelBlockType, content: any = {}, style: any = {}): FunnelBlock => ({
    id: generateId(),
    type,
    content,
    style
});

const createColumn = (blocks: FunnelBlock[], width: string = '100%'): FunnelColumn => ({
    id: generateId(),
    style: { width, padding: '15px' },
    blocks
});

const createRow = (columns: FunnelColumn[], style: any = {}): FunnelRow => ({
    id: generateId(),
    type: 'row',
    style: { display: 'flex', flexDirection: 'row', gap: '20px', ...style },
    columns
});

const createSection = (type: any, content: any = {}, style: any = {}, rows: FunnelRow[] = []): FunnelSection => ({
    id: generateId(),
    type,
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

// --- TEMPLATES ---

export const FUNNEL_TEMPLATES: FunnelTemplateConfig[] = [
    // ===================================
    // AUDIENCE (بناء جمهور)
    // ===================================
    {
        id: 'audience-lead-magnet',
        name: 'Lead Magnet (E-Book)',
        description: 'صفحة هبوط كلاسيكية لجمع العناوين مقابل دليل مجاني.',
        category: 'audience',
        previewUrl: 'https://images.unsplash.com/photo-1499750310159-52f0f8372f7a?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1499750310159-52f0f8372f7a?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_aud_1', 'Lead Magnet', '#3b82f6', [
            createPage('landing', 'Landing Page', [
                createSection('section', {}, { backgroundColor: 'white', textAlign: 'center', paddingY: '100px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'كيف تضاعف مبيعاتك في 7 أيام', align: 'center' }, { fontSize: '3.5rem', fontWeight: 'bold', color: '#1e293b', marginBottom: '20px' }),
                            createBlock('paragraph', { text: 'حمل هذا الدليل المجاني واكتشف الاستراتيجيات السرية التي نستخدمها.', align: 'center' }, { fontSize: '1.25rem', color: '#64748b', maxWidth: '600px', margin: '0 auto 30px auto' })
                        ])
                    ]),
                    createRow([
                        createColumn([
                            createBlock('input', { placeholder: 'بريدك الإلكتروني', inputType: 'email' }, { padding: '15px', border: '1px solid #cbd5e1', borderRadius: '5px', width: '100%', marginBottom: '10px' }),
                            createBlock('button', { text: 'تحميل الدليل' }, { backgroundColor: '#3b82f6', color: 'white', padding: '15px 40px', borderRadius: '5px', fontWeight: 'bold', width: '100%' })
                        ], '100%')
                    ])
                ])
            ])
        ])
    },
    {
        id: 'audience-newsletter',
        name: 'Weekly Newsletter',
        description: 'نموذج اشتراك بسيط ونظيف للنشرات البريدية.',
        category: 'audience',
        previewUrl: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_aud_2', 'Newsletter', '#0f172a', [
            createPage('landing', 'Landing Page', [
                createSection('section', {}, { backgroundColor: '#f8fafc', textAlign: 'center', paddingY: '80px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'أفضل محتوى يصلك أسبوعياً', align: 'center' }, { fontSize: '2.5rem', fontWeight: '800' }),
                            createBlock('paragraph', { text: 'انضم للقائمة البريدية واحصل على نصائح حصرية.', align: 'center' }, { marginBottom: '30px' }),
                            createBlock('input', { placeholder: 'بريدك الإلكتروني' }, { padding: '15px', borderRadius: '5px', width: '100%', marginBottom: '10px', border: '1px solid #ddd' }),
                            createBlock('button', { text: 'اشترك الآن' }, { backgroundColor: '#0f172a', color: 'white', padding: '15px 40px', borderRadius: '5px', fontWeight: 'bold', width: '100%' })
                        ], '100%')
                    ])
                ])
            ])
        ])
    },
    {
        id: 'audience-waitlist',
        name: 'Product Waitlist',
        description: 'صفحة انتظار لإطلاق منتج جديد.',
        category: 'audience',
        previewUrl: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_aud_3', 'Waitlist', '#7c3aed', [
            createPage('landing', 'Landing Page', [
                createSection('section', {}, { backgroundColor: 'white', textAlign: 'center', paddingY: '120px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'شيء عظيم قادم...', align: 'center' }, { fontSize: '4rem', fontWeight: '900', color: '#7c3aed' }),
                            createBlock('paragraph', { text: 'كن أول من يعلم عند الإطلاق.', align: 'center' }, { fontSize: '1.5rem', marginBottom: '40px' }),
                            createBlock('input', { placeholder: 'عنوان بريدك الإلكتروني' }, { padding: '20px', borderRadius: '50px', border: '2px solid #ddd', width: '100%', marginBottom: '15px', textAlign: 'center' }),
                            createBlock('button', { text: 'احجز مكاني' }, { backgroundColor: '#7c3aed', color: 'white', padding: '20px 50px', borderRadius: '50px', fontWeight: 'bold', width: '100%' })
                        ], '100%')
                    ])
                ])
            ])
        ])
    },

    // ===================================
    // SELL (بيع)
    // ===================================
    {
        id: 'course-funnel-01',
        name: 'دورة تعليمية احترافية',
        description: 'قالب متكامل لبيع الدورات: صفحة هبوط + دفع + شكر',
        thumbnail: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80',
        previewImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
        previewUrl: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1200&q=80',
        category: 'sales',
        steps: ['Sales Page', 'Checkout', 'Thank You'],
        isPro: false,
        schema: createTemplate('tmpl_course_1', 'Course Funnel', '#7c3aed', [
            // STEP 1: Sales Page
            createPage('landing', 'Sales Page', [
                // Sticky Bar
                createSection('section', {}, { backgroundColor: '#ef4444', paddingY: '10px', textAlign: 'center', color: 'white' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'العرض ينتهي قريباً: خصم 50%', align: 'center' }, { fontSize: '1.2rem', fontWeight: 'bold', color: 'white', display: 'inline-block', marginRight: '15px' }),
                            createBlock('countdown', { deadline: new Date(Date.now() + 86400000).toISOString() }, { color: 'white', fontSize: '1.5rem', fontWeight: 'bold', display: 'inline-block' })
                        ])
                    ])
                ]),
                // Hero Section
                createSection('section', {}, { backgroundColor: '#1e1b4b', color: 'white', paddingY: '80px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'تعلم كيف تطلق مشروعك التجاري في 30 يوماً', align: 'center' }, { fontSize: '3.5rem', fontWeight: 'bold', color: 'white' }),
                            createBlock('paragraph', { text: 'كورس مكثف يأخذك من الصفر إلى أول مبيعة.', align: 'center' }, { fontSize: '1.5rem', color: '#cbd5e1', marginBottom: '40px' }),
                            createBlock('image', { url: 'https://placehold.co/800x450/1e1b4b/white?text=Course+Interface+Mockup' }, { borderRadius: '15px', boxShadow: '0 20px 50px rgba(0,0,0,0.5)', maxWidth: '800px', margin: '0 auto 30px' }),
                            createBlock('button', { text: 'سجل الآن - خصم 50%' }, { backgroundColor: '#7c3aed', color: 'white', padding: '20px 60px', borderRadius: '50px', fontSize: '1.5rem', fontWeight: 'bold', boxShadow: '0 0 30px rgba(124, 58, 237, 0.4)' }),
                            createBlock('paragraph', { text: '⭐⭐⭐⭐⭐ موثوق من قبل +1000 طالب', align: 'center' }, { color: '#fbbf24', marginTop: '20px', fontWeight: 'bold' })
                        ])
                    ])
                ]),
                // Problem / Solution
                createSection('section', {}, { backgroundColor: 'white', paddingY: '80px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'بدون الكورس ❌', align: 'center' }, { color: '#ef4444', marginBottom: '20px' }),
                            createBlock('paragraph', { text: '❌ تضيع وقتك في البحث العشوائي.\n❌ تخسر مالك في تجارب فاشلة.\n❌ لا تجد من يوجهك.', align: 'right' }, { lineHeight: '2' })
                        ], '50%'),
                        createColumn([
                            createBlock('headline', { text: 'مع الكورس ✅', align: 'center' }, { color: '#10b981', marginBottom: '20px' }),
                            createBlock('paragraph', { text: '✅ خطة واضحة خطوة بخطوة.\n✅ توفير المال والجهد.\n✅ دعم فني ودخول لمجتمع خاص.', align: 'right' }, { lineHeight: '2' })
                        ], '50%')
                    ])
                ]),
                // Curriculum (Modules)
                createSection('section', {}, { backgroundColor: '#f8fafc', paddingY: '80px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'محتوى الكورس', align: 'center' }, { fontSize: '2.5rem', marginBottom: '40px', color: '#1e1b4b' }),
                            createBlock('headline', { text: 'Module 1: الأساسيات', align: 'right' }, { backgroundColor: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', marginBottom: '10px', fontSize: '1.2rem' }),
                            createBlock('headline', { text: 'Module 2: التسويق الرقمي', align: 'right' }, { backgroundColor: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', marginBottom: '10px', fontSize: '1.2rem' }),
                            createBlock('headline', { text: 'Module 3: المبيعات والإغلاق', align: 'right' }, { backgroundColor: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', marginBottom: '10px', fontSize: '1.2rem' }),
                            createBlock('headline', { text: 'Module 4: التوسع والنمو', align: 'right' }, { backgroundColor: 'white', padding: '15px', borderRadius: '8px', boxShadow: '0 2px 5px rgba(0,0,0,0.05)', marginBottom: '10px', fontSize: '1.2rem' })
                        ])
                    ])
                ]),
                // Instructor Bio
                createSection('section', {}, { backgroundColor: 'white', paddingY: '80px' }, [
                    createRow([
                        createColumn([
                            createBlock('image', { url: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&w=400&q=80' }, { borderRadius: '50%', width: '200px', height: '200px', objectFit: 'cover', margin: '0 auto' })
                        ], '30%'),
                        createColumn([
                            createBlock('headline', { text: 'مدربك: أحمد الفلاني', align: 'right' }, { fontSize: '2rem', color: '#1e1b4b' }),
                            createBlock('paragraph', { text: 'رائد أعمال متسلسل ساعد أكثر من 500 شركة ناشئة على النمو. خبرة 10 سنوات في السوق العربي والعالمي.', align: 'right' }, { fontSize: '1.1rem', color: '#475569' })
                        ], '70%')
                    ])
                ]),
                // FAQ
                createSection('section', {}, { backgroundColor: '#f1f5f9', paddingY: '80px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'الأسئلة الشائعة', align: 'center' }, { fontSize: '2.5rem', marginBottom: '30px' }),
                            createBlock('paragraph', { text: 'هل الكورس مناسب للمبتدئين؟ نعم بالتأكيد...', align: 'right' }, { backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '10px' }),
                            createBlock('paragraph', { text: 'كيف أحصل على الدعم؟ عبر مجتمعنا الخاص...', align: 'right' }, { backgroundColor: 'white', padding: '20px', borderRadius: '10px', marginBottom: '10px' }),
                            createBlock('button', { text: 'انضم الآن' }, { backgroundColor: '#7c3aed', color: 'white', padding: '20px 60px', borderRadius: '50px', marginTop: '30px', fontWeight: 'bold' })
                        ])
                    ])
                ])
            ]),

            // STEP 2: Checkout Page
            createPage('checkout', 'Checkout', [
                createSection('section', {}, { backgroundColor: '#f8fafc', paddingY: '60px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'أكمل بياناتك للتسجيل', align: 'center' }, { fontSize: '2rem', marginBottom: '30px', color: '#1e1b4b' }),
                            createBlock('input', { placeholder: 'الاسم الكامل' }, { padding: '15px', borderRadius: '5px', width: '100%', marginBottom: '15px', border: '1px solid #cbd5e1' }),
                            createBlock('input', { placeholder: 'البريد الإلكتروني' }, { padding: '15px', borderRadius: '5px', width: '100%', marginBottom: '15px', border: '1px solid #cbd5e1' }),
                            createBlock('input', { placeholder: 'رقم الهاتف' }, { padding: '15px', borderRadius: '5px', width: '100%', marginBottom: '30px', border: '1px solid #cbd5e1' }),

                            createBlock('headline', { text: 'بيانات الدفع', align: 'right' }, { fontSize: '1.2rem', marginBottom: '10px', fontWeight: 'bold' }),
                            createBlock('input', { placeholder: 'رقم البطاقة' }, { padding: '15px', borderRadius: '5px', width: '100%', marginBottom: '15px', border: '1px solid #cbd5e1' }),

                            // Order Bump
                            createBlock('paragraph', { text: '🔲 إضافة جلسة استشارية خاصة (فقط 50 د.ل)', align: 'right' }, { backgroundColor: '#eff6ff', padding: '15px', borderRadius: '5px', border: '1px dashed #3b82f6', color: '#1e40af', fontWeight: 'bold', marginBottom: '30px' }),

                            createBlock('button', { text: 'إتمام الطلب - 199 د.ل' }, { backgroundColor: '#10b981', color: 'white', padding: '20px', borderRadius: '5px', width: '100%', fontSize: '1.2rem', fontWeight: 'bold', boxShadow: '0 4px 6px rgba(16, 185, 129, 0.3)' }),

                            createBlock('paragraph', { text: '🔒 دفع آمن ومشفر 100% | ضمان استعادة الأموال لمدة 30 يوم', align: 'center' }, { fontSize: '0.9rem', color: '#64748b', marginTop: '20px' })
                        ], '60%'),
                        createColumn([
                            createBlock('headline', { text: 'ملخص الطلب', align: 'right' }),
                            createBlock('paragraph', { text: 'دورة إطلاق المشاريع (199 د.ل)', align: 'right' }, { borderBottom: '1px solid #eee', paddingBottom: '10px', marginBottom: '10px' }),
                            createBlock('paragraph', { text: 'الإجمالي: 199 د.ل', align: 'right' }, { fontWeight: 'bold', fontSize: '1.2rem' })
                        ], '40%')
                    ])
                ])
            ]),

            // STEP 3: Thank You Page
            createPage('thankyou', 'Thank You', [
                createSection('section', {}, { backgroundColor: 'white', paddingY: '100px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('icon', { icon: 'CheckCircle' }, { fontSize: '80px', color: '#10b981', marginBottom: '20px' }),
                            createBlock('headline', { text: 'شكراً لثقتك! تم تأكيد تسجيلك', align: 'center' }, { fontSize: '3rem', color: '#1e1b4b', marginBottom: '20px' }),
                            createBlock('paragraph', { text: 'لقد أرسلنا تفاصيل الدخول إلى بريدك الإلكتروني.', align: 'center' }, { fontSize: '1.2rem', color: '#64748b', marginBottom: '40px' }),
                            createBlock('button', { text: 'الدخول لمنطقة الأعضاء' }, { backgroundColor: '#7c3aed', color: 'white', padding: '20px 50px', borderRadius: '50px', fontWeight: 'bold' })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'sales-product',
        name: 'Single Product',
        description: 'بيع منتج واحد بتركيز عالي.',
        category: 'sales',
        previewUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_sales_2', 'Product', '#ea580c', [
            createPage('landing', 'Sales Page', [
                createSection('section', {}, { backgroundColor: '#fff7ed', paddingY: '60px' }, [
                    createRow([
                        createColumn([
                            createBlock('image', { url: 'https://placehold.co/600x600/ea580c/white?text=Product' }, { borderRadius: '20px' })
                        ], '50%'),
                        createColumn([
                            createBlock('headline', { text: 'المنتج الأكثر مبيعاً', align: 'right' }, { fontSize: '2.5rem', color: '#9a3412' }),
                            createBlock('paragraph', { text: 'جودة عالية وضمان ذهبي.', align: 'right' }, { marginBottom: '30px' }),
                            createBlock('button', { text: 'اشتر الآن - 99 د.ل' }, { backgroundColor: '#ea580c', color: 'white', padding: '15px 40px', borderRadius: '5px' })
                        ], '50%')
                    ])
                ])
            ])
        ])
    },
    {
        id: 'sales-service',
        name: 'Service Booking',
        description: 'بيع الخدمات والاستشارات.',
        category: 'sales',
        previewUrl: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_sales_3', 'Service', '#0ea5e9', [
            createPage('landing', 'Sales Page', [
                createSection('section', {}, { backgroundColor: 'white', paddingY: '100px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'استشارة خاصة', align: 'center' }, { fontSize: '3rem' }),
                            createBlock('button', { text: 'اشتر الآن - 199 د.ل' }, { backgroundColor: '#0ea5e9', color: 'white', padding: '20px 50px', borderRadius: '50px' })
                        ])
                    ])
                ])
            ])
        ])
    },

    // ===================================
    // WEBINAR (ويبينار)
    // ===================================
    {
        id: 'webinar-live',
        name: 'Live Webinar',
        description: 'صفحة تسجيل في ندوة مباشرة.',
        category: 'webinar',
        previewUrl: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1591115765373-5207764f72e7?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_web_1', 'Live Webinar', '#dc2626', [
            createPage('landing', 'Registration', [
                createSection('section', {}, { backgroundColor: '#111827', color: 'white', paddingY: '80px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'يبدأ البث خلال...', align: 'center' }, { fontSize: '3rem', color: 'white', marginBottom: '20px' }),
                            createBlock('countdown', { deadline: new Date(Date.now() + 900000).toISOString() }, { color: '#ef4444', fontSize: '4rem', fontWeight: 'bold', marginBottom: '40px' }),
                            createBlock('button', { text: 'سجل الآن مجاناً' }, { backgroundColor: '#dc2626', color: 'white', padding: '20px 60px', borderRadius: '8px', fontSize: '1.2rem', fontWeight: 'bold' })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'webinar-replay',
        name: 'Replay Access',
        description: 'مشاهدة تسجيل سابق.',
        category: 'webinar',
        previewUrl: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1517048676732-d65bc937f952?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_web_2', 'Replay', '#059669', [
            createPage('landing', 'Replay', [
                createSection('section', {}, { backgroundColor: 'white', paddingY: '40px', textAlign: 'center' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'شاهد التسجيل قبل الحذف', align: 'center' }),
                            createBlock('button', { text: 'مشاهدة الآن' }, { backgroundColor: '#059669', color: 'white', padding: '15px 40px' })
                        ])
                    ])
                ])
            ])
        ])
    },
    {
        id: 'webinar-auto',
        name: 'Automated Webinar',
        description: 'ندوة مجدولة تلقائياً.',
        category: 'webinar',
        previewUrl: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_web_3', 'Auto Webinar', '#2563eb', [
            createPage('landing', 'Registration', [
                createSection('section', {}, { backgroundColor: '#eff6ff', paddingY: '60px' }, [
                    createRow([
                        createColumn([
                            createBlock('headline', { text: 'ندوة حصرية', align: 'center' }),
                            createBlock('button', { text: 'احجز مقعدك' }, { backgroundColor: '#2563eb', color: 'white', padding: '15px' })
                        ])
                    ])
                ])
            ])
        ])
    },

    // ===================================
    // CUSTOM
    // ===================================
    {
        id: 'custom-blank',
        name: 'Blank Canvas',
        description: 'ابدأ من الصفر.',
        category: 'custom',
        previewUrl: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=1200&q=80',
        thumbnail: 'https://images.unsplash.com/photo-1506784983877-45594efa4cbe?auto=format&fit=crop&w=800&q=80',
        schema: createTemplate('tmpl_custom', 'Custom Funnel', '#64748b', [
            createPage('landing', 'Page 1', [
                createSection('section', {}, { paddingY: '40px', backgroundColor: 'white' }, [
                    // Empty rows for Custom
                ])
            ])
        ])
    }
];
