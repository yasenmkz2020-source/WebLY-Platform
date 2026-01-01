export const COURSE_TEMPLATE_DATA = {
    salesPage: {
        version: '1',
        elements: [
            {
                id: 'hero-section',
                type: 'section',
                content: {
                    headline: 'احترف التصميم الجرافيكي من الصفر',
                    subheadline: 'دورة شاملة تأخذك من المبتدئ إلى المحترف في 4 أسابيع',
                },
                styles: { padding: '40px', textAlign: 'center', backgroundColor: '#f9fafb' }
            },
            {
                id: 'video-demo',
                type: 'video',
                content: { src: 'https://www.youtube.com/watch?v=placeholder' },
                styles: { maxWidth: '800px', margin: '20px auto' }
            },
            {
                id: 'features-list',
                type: 'text',
                content: {
                    html: '<ul><li>✅ أكثر من 20 ساعة تدريبية</li><li>✅ شهادة معتمدة</li><li>✅ دعم فني مباشر</li></ul>'
                },
                styles: { textAlign: 'right', maxWidth: '600px', margin: '0 auto' }
            }
        ]
    },
    checkoutPage: {
        elements: [
            { id: 'checkout-form', type: 'checkout-form', content: { priceId: 'default' } }
        ]
    },
    thankYouPage: {
        elements: [
            {
                id: 'ty-msg',
                type: 'text',
                content: { text: 'شكراً لثقتك بنا! تم إرسال تفاصيل الدخول إلى بريدك الإلكتروني.' },
                styles: { textAlign: 'center', fontSize: '24px', color: 'green' }
            }
        ]
    }
};
