export type PlanInterval = 'month' | 'year';

export interface PricingPlan {
    id: string;
    name: string;
    price: number; // in base currency (e.g. USD or LYD)
    currency: string;
    interval: PlanInterval;
    description: string;
    features: string[];
    recommended?: boolean;
}

export interface Subscription {
    id: string;
    status: 'active' | 'canceled' | 'past_due' | 'trialing';
    planId: string;
    currentPeriodEnd: string; // ISO date
    cancelAtPeriodEnd: boolean;
}

export interface Invoice {
    id: string;
    date: string;
    amount: number;
    currency: string;
    status: 'paid' | 'open' | 'void' | 'uncollectible';
    pdfUrl: string;
}

export interface PaymentMethod {
    id: string;
    type: 'card' | 'local_lyd';
    brand: string; // e.g. 'visa', 'mastercard', 'sadad'
    last4: string;
    expiryMonth?: number;
    expiryYear?: number;
    isDefault: boolean;
}

export interface BillingOverview {
    subscription: Subscription | null;
    invoices: Invoice[];
    paymentMethods: PaymentMethod[];
    credits: number; // For account balance/coupons
}
