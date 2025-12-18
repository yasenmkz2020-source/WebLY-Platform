export interface PaymentSession {
    id: string;
    customerSessionId: string;
    initialPaymentIntentId: string;
    paymentMethodToken: string; // Encrypted in real DB layer
    customerEmail: string;
    funnelId: string;
    checkoutPageId: string;
    isActive: boolean;
    expiresAt: string;
}

export interface WeblyChargeResponse {
    success: boolean;
    message: string;
    transactionId?: string;
}

// Mock Database for Payment Sessions
export const MOCK_PAYMENT_SESSIONS: PaymentSession[] = [];
