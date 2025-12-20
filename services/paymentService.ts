import { PaymentSession, MOCK_PAYMENT_SESSIONS, WeblyChargeResponse } from '../paymentTypes';

export const paymentService = {
    // 1. Create a Payment Session after Main Checkout Success
    createSession: async (data: { paymentIntentId: string, funnelId: string, pageId: string, email: string }): Promise<{ customerSessionId: string }> => {
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 800));

        const customerSessionId = `session_${Math.random().toString(36).substr(2, 9)}`;
        const newSession: PaymentSession = {
            id: `ps_${Date.now()}`,
            customerSessionId,
            initialPaymentIntentId: data.paymentIntentId,
            paymentMethodToken: "pm_encrypted_token_123", // In real world this comes from Stripe using the PI
            customerEmail: data.email,
            funnelId: data.funnelId,
            checkoutPageId: data.pageId,
            isActive: true,
            expiresAt: new Date(Date.now() + 3600 * 1000).toISOString() // 1 Hour
        };
        MOCK_PAYMENT_SESSIONS.push(newSession);

        console.log('Payment Session Created:', newSession);
        return { customerSessionId };
    },

    // 2. Process One-Click Upsell Charge
    processUpsellCharge: async (data: { customerSessionId: string, upsellPageId: string, amount: number, currency: string }): Promise<WeblyChargeResponse> => {
        await new Promise(resolve => setTimeout(resolve, 1500)); // Simulate Stripe processing time

        const session = MOCK_PAYMENT_SESSIONS.find(s => s.customerSessionId === data.customerSessionId);

        if (!session) {
            return { success: false, message: "جلسة منتهية أو غير صحيحة." };
        }

        if (!session.isActive) {
            return { success: false, message: "تم إنهاء الجلسة سابقاً." };
        }

        if (new Date(session.expiresAt) < new Date()) {
            return { success: false, message: "عذراً، انتهت مهلة الجلسة." };
        }

        // Simulate 90% success rate
        if (Math.random() > 0.1) {
            return {
                success: true,
                message: "تمت الترقية بنجاح!",
                transactionId: `ch_${Date.now()}`
            };
        } else {
            return { success: false, message: "فشلت العملية: تم رفض البطاقة." };
        }
    },

    saveStripeSettings: async (data: { publishableKey: string, secretKey: string }): Promise<void> => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log("Stripe Settings Saved:", data.publishableKey); // Mock secure save
    },

    savePaypalSettings: async (data: { clientId: string, secretKey: string }): Promise<void> => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        console.log("PayPal Settings Saved:", data.clientId); // Mock secure save
    }
};
