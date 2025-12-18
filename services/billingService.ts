import { PricingPlan, BillingOverview, Invoice, PaymentMethod } from '../billingTypes';

const PLANS: PricingPlan[] = [
    {
        id: 'free',
        name: 'مجاني',
        price: 0,
        currency: 'LYD',
        interval: 'month',
        description: 'للبداية وتجربة المنصة',
        features: ['مسار واحد', '1000 زيارة/شهر', 'تحليلات أساسية']
    },
    {
        id: 'pro',
        name: 'محترف',
        price: 59,
        currency: 'LYD',
        interval: 'month',
        description: 'للمسوقين وأصحاب المشاريع',
        features: ['5 مسارات', '50,000 زيارة/شهر', 'نطاق مخصص', 'إزالة شعار WebLY', 'دعم أولوية'],
        recommended: true
    },
    {
        id: 'business',
        name: 'أعمال',
        price: 149,
        currency: 'LYD',
        interval: 'month',
        description: 'للشركات والوكالات',
        features: ['مسارات غير محدودة', 'زيارات غير محدودة', '5 نطاقات مخصصة', 'A/B Testing', 'حسابات فريق'],
    }
];

const MOCK_BILLING_DATA: BillingOverview = {
    subscription: {
        id: 'sub_123',
        status: 'active',
        planId: 'pro',
        currentPeriodEnd: new Date(Date.now() + 15 * 24 * 60 * 60 * 1000).toISOString(),
        cancelAtPeriodEnd: false
    },
    invoices: [
        { id: 'inv_001', date: '2023-11-01', amount: 59, currency: 'LYD', status: 'paid', pdfUrl: '#' },
        { id: 'inv_002', date: '2023-10-01', amount: 59, currency: 'LYD', status: 'paid', pdfUrl: '#' },
    ],
    paymentMethods: [
        { id: 'pm_1', type: 'card', brand: 'visa', last4: '4242', expiryMonth: 12, expiryYear: 2024, isDefault: true },
        { id: 'pm_2', type: 'local_lyd', brand: 'sadad', last4: '9876', isDefault: false }
    ],
    credits: 0
};

export const billingService = {
    getPlans: async (): Promise<PricingPlan[]> => {
        return new Promise(resolve => setTimeout(() => resolve(PLANS), 500));
    },

    getBillingOverview: async (): Promise<BillingOverview> => {
        return new Promise(resolve => setTimeout(() => resolve(MOCK_BILLING_DATA), 800));
    },

    changePlan: async (planId: string): Promise<void> => {
        return new Promise(resolve => setTimeout(() => {
            console.log("Plan changed to", planId);
            resolve();
        }, 1500));
    },

    cancelSubscription: async (): Promise<void> => {
        return new Promise(resolve => setTimeout(() => {
            console.log("Subscription cancelled");
            resolve();
        }, 1000));
    },

    addPaymentMethod: async (details: any): Promise<void> => {
        return new Promise(resolve => setTimeout(() => {
            console.log("Payment method added", details);
            resolve();
        }, 2000));
    }
};
