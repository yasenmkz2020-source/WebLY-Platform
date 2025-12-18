export interface AICopyVariant {
    id: string;
    targetElementId: string; // The ID of the block/section being targeted
    originalText: string;
    variantText: string;
    rationale: string;
}

export const aiService = {
    generateCopyVariants: async (pageContent: any): Promise<AICopyVariant[]> => {
        // Mock AI Response
        // In a real app, send pageContent to OpenAI/Gemini
        console.log("Analyzing page content:", pageContent);

        return new Promise(resolve => {
            setTimeout(() => {
                const variants: AICopyVariant[] = [
                    {
                        id: 'v_1',
                        targetElementId: 'headline_1',
                        originalText: 'عنوان رئيسي',
                        variantText: 'اكتشف السر لزيادة مبيعاتك 3 أضعاف في أسبوع واحد',
                        rationale: 'استخدام أسلوب "الوعد القوي" و "المدة الزمنية المحددة" لزيادة الفضول.'
                    },
                    {
                        id: 'v_2',
                        targetElementId: 'headline_1',
                        originalText: 'عنوان رئيسي',
                        variantText: 'هل تعاني من ضعف المبيعات؟ إليك الحل النهائي',
                        rationale: 'مخاطبة "الألم" المباشر للعميل لتقديم الحل.'
                    },
                    {
                        id: 'v_3',
                        targetElementId: 'cta_btn',
                        originalText: 'اشتراك',
                        variantText: 'احصل على خصم 50% الآن - لفترة محدودة',
                        rationale: 'إضافة عنصر "الإلحاح" و "القيمة" للنقر.'
                    }
                ];
                resolve(variants);
            }, 1500);
        });
    }
};
