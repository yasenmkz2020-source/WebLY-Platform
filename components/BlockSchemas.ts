
export interface BlockFieldSchema {
    key: string;
    label: string;
    type: 'text' | 'textarea' | 'number' | 'image' | 'color' | 'select' | 'boolean' | 'array' | 'code' | 'file' | 'datetime' | 'repeater' | 'range' | 'toggle' | 'spacing' | 'shadow' | 'marketing-tags';
    options?: string[]; // For select
    placeholder?: string;
    section?: 'content' | 'style' | 'action'; // Grouping
    fields?: BlockFieldSchema[]; // For repeater items
    min?: number;
    max?: number;
    unit?: string;
    group?: string; // For Custom Grouping
}

export const BLOCK_SCHEMAS: Record<string, BlockFieldSchema[]> = {
    'text': [
        { key: 'text', label: 'المحتوى', type: 'text', section: 'content' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'style.color', label: 'لون النص', type: 'color', section: 'style' },
        { key: 'style.fontSize', label: 'حجم الخط', type: 'range', min: 12, max: 72, unit: 'px', section: 'style' },
        { key: 'style.backgroundColor', label: 'لون الخلفية', type: 'color', section: 'style' },
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', section: 'style' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'paragraph': [
        { key: 'text', label: 'النص', type: 'textarea', section: 'content' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'style.color', label: 'لون النص', type: 'color', section: 'style' },
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', section: 'style' }
    ],
    'headline': [
        { key: 'text', label: 'العنوان', type: 'text', section: 'content' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'style.color', label: 'لون النص', type: 'color', section: 'style' },
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', section: 'style' }
    ],
    'button': [
        { key: 'text', label: 'نص الزر', type: 'text', section: 'content' },
        { key: 'url', label: 'الرابط (URL)', type: 'text', section: 'content' },
        { key: 'action', label: 'الإجراء', type: 'select', options: ['url', 'scroll', 'submit', 'popup', 'next_step'], section: 'action' },
        {
            key: 'marketingTags',
            label: 'إضافة وسوم (Marketing Tags)',
            type: 'marketing-tags',
            section: 'action',
            // Condition: Only show if action is submit or next_step? 
            // For now, schema doesn't support conditional visibility easily based on sibling value without code change in editor.
            // We'll show it always or rely on user.
        },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'width', label: 'العرض', type: 'select', options: ['auto', 'full'], section: 'style' },
        { key: 'style.backgroundColor', label: 'لون الخلفية', type: 'color', section: 'style' },
        { key: 'style.color', label: 'لون النص', type: 'color', section: 'style' },
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', section: 'style' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'image': [
        { key: 'url', label: 'رابط الصورة', type: 'image', section: 'content' },
        { key: 'alt', label: 'النص البديل', type: 'text', section: 'content' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'style.width', label: 'العرض', type: 'text', section: 'style' },
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', section: 'style' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'video': [
        { key: 'videoUrl', label: 'رابط الفيديو (YouTube, Vimeo, MP4)', type: 'text', section: 'content' },
        { key: 'videoType', label: 'مصدر الفيديو', type: 'select', options: ['auto', 'youtube', 'vimeo', 'html5'], section: 'content' },
        { key: 'autoplay', label: 'تشغيل تلقائي', type: 'toggle', section: 'style' },
        { key: 'showControls', label: 'تحكم المشغل', type: 'toggle', section: 'style' },
        { key: 'width', label: 'العرض (%)', type: 'range', min: 10, max: 100, unit: '%', section: 'style' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'customThumbnail', label: 'صورة مصغرة مخصصة', type: 'image', section: 'content' },
        { key: 'style.playButtonStyle', label: 'شكل زر التشغيل', type: 'select', options: ['كلاسيكي (مثلث)', 'دائري', 'مربع', 'بدون زر'], section: 'style' },
        { key: 'style.playButtonColor', label: 'لون زر التشغيل', type: 'color', section: 'style' },
        { key: 'style.playButtonBgColor', label: 'خلفية زر التشغيل', type: 'color', section: 'style' },
        { key: 'style.playButtonSize', label: 'حجم زر التشغيل', type: 'range', min: 32, max: 120, unit: 'px', section: 'style' },
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', section: 'style' },

        // Advanced Feature A: Timestamp CTA
        {
            key: 'timestampCta',
            label: 'دعوة لاتخاذ إجراء (توقيت محدد)',
            type: 'repeater',
            section: 'action',
            fields: [
                { key: 'time', label: 'التوقيت (MM:SS)', type: 'text', placeholder: '00:30' },
                { key: 'text', label: 'نص الدعوة', type: 'text' },
                { key: 'buttonText', label: 'نص الزر', type: 'text' },
                { key: 'link', label: 'الرابط', type: 'text' }
            ]
        },

        // Advanced Feature B: Custom End Screen
        { key: 'showEndScreen', label: 'تفعيل شاشة النهاية', type: 'toggle', section: 'action' },
        { key: 'endScreenTitle', label: 'عنوان النهاية', type: 'text', section: 'action' },
        { key: 'endScreenButtonText', label: 'نص زر التوجيه', type: 'text', section: 'action' },
        { key: 'endScreenRedirectUrl', label: 'رابط التوجيه (تلقائي بعد 5 ثواني)', type: 'text', section: 'action' }
    ],
    'input': [
        { key: 'label', label: 'العنوان (Label)', type: 'text', section: 'content' },
        { key: 'placeholder', label: 'نص توضيحي', type: 'text', section: 'content' },
        { key: 'inputType', label: 'نوع الحقل', type: 'select', options: ['text', 'email', 'number', 'tel', 'password'], section: 'content' },
        { key: 'required', label: 'مطلوب؟', type: 'boolean', section: 'content' },
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', section: 'style' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'select': [
        { key: 'label', label: 'العنوان', type: 'text', section: 'content' },
        { key: 'options', label: 'الخيارات (بينها فواصل)', type: 'array', section: 'content' }
    ],
    'upsell-block': [
        { key: 'offerTitle', label: 'عنوان العرض (الشريط العلوي)', type: 'text', section: 'content' },
        { key: 'headline', label: 'العنوان الرئيسي', type: 'text', section: 'content' },
        { key: 'subheadline', label: 'العنوان الفرعي', type: 'textarea', section: 'content' },
        { key: 'imageUrl', label: 'صورة المنتج', type: 'image', section: 'content' },
        { key: 'price', label: 'السعر الحالي', type: 'number', section: 'content' },
        { key: 'comparePrice', label: 'السعر قبل الخصم', type: 'number', section: 'content' },
        { key: 'currency', label: 'العملة', type: 'text', section: 'content' },
        { key: 'benefits', label: 'المميزات (بينها فواصل)', type: 'array', section: 'content' },
        { key: 'buttonText', label: 'نص الزر', type: 'text', section: 'content' },
        { key: 'action', label: 'إجراء الزر', type: 'select', options: ['url', 'next_step'], section: 'action' }
    ],
    'countdown': [
        // القواعد الأساسية
        { key: 'deadline', label: 'تاريخ الانتهاء', type: 'datetime', section: 'content' },
        {
            key: 'timerStyle',
            label: 'نمط العداد',
            type: 'select',
            options: ['classic', 'circular', 'minimal'],

            section: 'content'
        },
        // تسميات
        { key: 'labelDays', label: 'تسمية الأيام', type: 'text', section: 'content' },
        { key: 'labelHours', label: 'تسمية الساعات', type: 'text', section: 'content' },
        { key: 'labelMinutes', label: 'تسمية الدقائق', type: 'text', section: 'content' },
        { key: 'labelSeconds', label: 'تسمية الثواني', type: 'text', section: 'content' },

        // الألوان
        { key: 'style.backgroundColor', label: 'لون الخلفية', type: 'color', section: 'style' },
        { key: 'style.color', label: 'لون النص العام', type: 'color', section: 'style' },
        { key: 'style.numberColor', label: 'لون الأرقام', type: 'color', section: 'style' },
        { key: 'style.labelColor', label: 'لون التسميات', type: 'color', section: 'style' },
        { key: 'style.borderColor', label: 'لون الحدود', type: 'color', section: 'style' },
        { key: 'style.borderWidth', label: 'سمك الحدود', type: 'number', section: 'style' },

        // المحاذاة والهوامش
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'style.padding', label: 'الهوامش الداخلية', type: 'number', section: 'style' },
        { key: 'style.margin', label: 'الهوامش الخارجية', type: 'number', section: 'style' }
    ],
    'pricing-table': [
        { key: 'title', label: 'اسم الباقة', type: 'text', section: 'content' },
        { key: 'price', label: 'السعر', type: 'text', section: 'content' },
        { key: 'currency', label: 'العملة', type: 'text', section: 'content' },
        { key: 'features', label: 'المميزات', type: 'array', section: 'content' },
        { key: 'buttonText', label: 'نص الزر', type: 'text', section: 'content' },
        { key: 'isPopular', label: 'الأكثر طلباً؟', type: 'boolean', section: 'content' },
        { key: 'style.backgroundColor', label: 'لون الخلفية', type: 'color', section: 'style' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'html-embed': [
        { key: 'code', label: 'كود HTML/JS', type: 'code', section: 'content' }
    ],
    'file': [
        { key: 'text', label: 'نص التحميل', type: 'text', section: 'content' },
        { key: 'fileUrl', label: 'ملف', type: 'file', section: 'content' }
    ],
    'accordion': [
        {
            key: 'questions',
            label: 'الأسئلة الشائعة',
            type: 'repeater',
            section: 'content',
            fields: [
                { key: 'q', label: 'السؤال', type: 'text' },
                { key: 'a', label: 'الإجابة', type: 'textarea' },
                { key: 'isOpen', label: 'مفتوح افتراضياً؟', type: 'boolean' }
            ]
        }
    ],
    'tabs': [
        {
            key: 'tabs',
            label: 'التبويبات',
            type: 'repeater',
            section: 'content',
            fields: [
                { key: 'label', label: 'اسم التبويب', type: 'text' },
                { key: 'content', label: 'المحتوى', type: 'textarea' },
                { key: 'active', label: 'نشط؟', type: 'boolean' }
            ]
        }
    ],
    'testimonial': [
        { key: 'name', label: 'الاسم', type: 'text', section: 'content' },
        { key: 'role', label: 'الوظيفة', type: 'text', section: 'content' },
        { key: 'quote', label: 'النص', type: 'textarea', section: 'content' },
        { key: 'avatar', label: 'الصورة', type: 'image', section: 'content' },
        { key: 'rating', label: 'التقييم (1-5)', type: 'number', section: 'content' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'feature-block': [
        { key: 'title', label: 'العنوان', type: 'text', section: 'content' },
        { key: 'text', label: 'الوصف', type: 'textarea', section: 'content' },
        { key: 'icon', label: 'الأيقونة', type: 'text', section: 'content' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'quote': [
        { key: 'text', label: 'النص', type: 'textarea', section: 'content' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'style.fontSize', label: 'حجم الخط', type: 'range', min: 14, max: 48, unit: 'px', section: 'style' }
    ],
    'guarantee': [
        { key: 'text', label: 'نص الضمان', type: 'text', section: 'content' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' }
    ],
    'spacer': [
        { key: 'style.height', label: 'الارتفاع', type: 'range', min: 10, max: 200, unit: 'px', section: 'style' }
    ],
    'divider': [
        { key: 'style.width', label: 'العرض', type: 'range', min: 10, max: 100, unit: '%', section: 'style' },
        { key: 'style.borderTopColor', label: 'اللون', type: 'color', section: 'style' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' }
    ],
    'progress-bar': [
        { key: 'width', label: 'نسبة التقدم', type: 'range', min: 0, max: 100, unit: '%', section: 'content' },
        { key: 'text', label: 'النص', type: 'text', section: 'content' },
        { key: 'style.accentColor', label: 'اللون', type: 'color', section: 'style' }
    ],
    'map': [
        { key: 'mapAddress', label: 'العنوان (المدينة/الدولة)', type: 'text', section: 'content' },
        { key: 'height', label: 'الارتفاع', type: 'text', section: 'style' }
    ],
    'multi-step-form': [
        { key: 'steps', label: 'الخطوات', type: 'array', section: 'content' },
        { key: 'align', label: 'المحاذاة', type: 'select', options: ['left', 'center', 'right'], section: 'style' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'order-bump': [
        {
            key: 'bumpOffer',
            label: 'إعدادات العرض الإضافي',
            type: 'repeater',
            section: 'content',
            fields: [
                { key: 'product', label: 'اسم المنتج', type: 'text' },
                { key: 'price', label: 'السعر', type: 'number' },
                { key: 'description', label: 'الوصف', type: 'textarea' },
                { key: 'isChecked', label: 'مختار افتراضياً؟', type: 'boolean' }
            ]
        },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', section: 'style' }
    ],
    'section': [
        // Layout
        { key: 'style.paddingTop', label: 'هامش علوي', type: 'range', min: 0, max: 100, unit: 'px', group: 'التخطيط' },
        { key: 'style.paddingBottom', label: 'هامش سفلي', type: 'range', min: 0, max: 100, unit: 'px', group: 'التخطيط' },
        { key: 'style.paddingX', label: 'هامش جانبي', type: 'range', min: 0, max: 100, unit: 'px', group: 'التخطيط' },
        // Background
        { key: 'style.backgroundColor', label: 'لون الخلفية', type: 'color', group: 'الخلفية' },
        { key: 'style.backgroundImage', label: 'صورة الخلفية', type: 'image', group: 'الخلفية' },
        { key: 'style.backgroundSize', label: 'حجم الخلفية', type: 'select', options: ['cover', 'contain', 'initial'], group: 'الخلفية' },
        // Border
        { key: 'style.borderColor', label: 'لون الحدود', type: 'color', group: 'الحدود' },
        { key: 'style.borderWidth', label: 'سمك الحدود', type: 'range', min: 0, max: 10, unit: 'px', group: 'الحدود' },
        { key: 'style.borderRadius', label: 'زوايا دائرية', type: 'range', min: 0, max: 50, unit: 'px', group: 'الحدود' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', group: 'الظل' },
    ],
    'row': [
        // Layout
        { key: 'columns', label: 'عدد الأعمدة', type: 'select', options: ['1', '2', '3', '4'], group: 'التخطيط' },
        { key: 'style.columnGap', label: 'المسافة بين الأعمدة', type: 'range', min: 0, max: 80, unit: 'px', group: 'التخطيط' },
        { key: 'style.verticalAlign', label: 'محاذاة رأسية', type: 'select', options: ['flex-start', 'center', 'flex-end'], group: 'التخطيط' },
        // Spacing
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', group: 'التخطيط' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', group: 'الظل' },
    ],
    'column': [
        { key: 'spacing_group', label: 'التباعد', type: 'spacing', group: 'التخطيط' },
        { key: 'style.backgroundColor', label: 'لون الخلفية', type: 'color', group: 'الخلفية' },
        { key: 'style.borderRadius', label: 'زوايا دائرية', type: 'range', min: 0, max: 50, unit: 'px', group: 'الحدود' },
        { key: 'style.boxShadow', label: 'الظل', type: 'shadow', group: 'الظل' },
    ]
};
