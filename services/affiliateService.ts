import { Affiliate, AffiliateConfig, AffiliateConversion, AffiliatePayout } from '../affiliateTypes';

// Mock Data
const MOCK_AFFILIATES: Affiliate[] = [
    { id: 'aff_1', userId: 'u_101', name: 'أحمد محمد', email: 'ahmed@example.com', code: 'AHMED20', status: 'active', createdAt: '2023-11-01', clicks: 1250, conversions: 45, totalEarnings: 4500, pendingPayout: 1200 },
    { id: 'aff_2', userId: 'u_102', name: 'سارة علي', email: 'sara@example.com', code: 'SARA_OFFER', status: 'pending', createdAt: '2023-12-05', clicks: 0, conversions: 0, totalEarnings: 0, pendingPayout: 0 },
    { id: 'aff_3', userId: 'u_103', name: 'خالد عمر', email: 'khaled@example.com', code: 'KHALED10', status: 'active', createdAt: '2023-10-15', clicks: 500, conversions: 12, totalEarnings: 1200, pendingPayout: 0 },
];

const MOCK_CONVERSIONS: AffiliateConversion[] = [
    { id: 'conv_1', affiliateId: 'aff_1', orderId: 'ord_555', customerName: 'عميل جديد 1', saleAmount: 100, commissionAmount: 10, status: 'approved', createdAt: '2023-12-08T10:00:00Z' },
    { id: 'conv_2', affiliateId: 'aff_1', orderId: 'ord_556', customerName: 'عميل جديد 2', saleAmount: 200, commissionAmount: 20, status: 'pending', createdAt: '2023-12-09T09:30:00Z' },
    { id: 'conv_3', affiliateId: 'aff_3', orderId: 'ord_557', customerName: 'عميل جديد 3', saleAmount: 150, commissionAmount: 15, status: 'approved', createdAt: '2023-12-07T14:20:00Z' },
];

const MOCK_PAYOUTS: AffiliatePayout[] = [
    { id: 'pay_1', affiliateId: 'aff_1', affiliateName: 'أحمد محمد', amount: 3300, status: 'paid', requestedAt: '2023-11-30', paidAt: '2023-12-01' },
    { id: 'pay_2', affiliateId: 'aff_1', affiliateName: 'أحمد محمد', amount: 1200, status: 'pending', requestedAt: '2023-12-09' },
];

const DEFAULT_CONFIG: AffiliateConfig = {
    userId: 'merchant_1',
    programEnabled: true,
    commissionType: 'percentage',
    commissionValue: 10,
    cookieDurationDays: 30,
    minPayoutAmount: 50,
    autoApproveAffiliates: false
};

export const affiliateService = {
    getConfig: async (): Promise<AffiliateConfig> => {
        return new Promise(resolve => setTimeout(() => resolve(DEFAULT_CONFIG), 500));
    },

    updateConfig: async (config: Partial<AffiliateConfig>): Promise<void> => {
        console.log("Updating affiliate config:", config);
        return new Promise(resolve => setTimeout(resolve, 800));
    },

    getAffiliates: async (): Promise<Affiliate[]> => {
        return new Promise(resolve => setTimeout(() => resolve(MOCK_AFFILIATES), 600));
    },

    updateAffiliateStatus: async (id: string, status: Affiliate['status']): Promise<void> => {
        console.log(`Affiliate ${id} status updated to ${status}`);
        return new Promise(resolve => setTimeout(resolve, 500));
    },

    getConversions: async (): Promise<AffiliateConversion[]> => {
        return new Promise(resolve => setTimeout(() => resolve(MOCK_CONVERSIONS), 700));
    },

    getPayouts: async (): Promise<AffiliatePayout[]> => {
        return new Promise(resolve => setTimeout(() => resolve(MOCK_PAYOUTS), 600));
    },

    processPayout: async (payoutId: string): Promise<void> => {
        console.log(`Processing payout ${payoutId}`);
        return new Promise(resolve => setTimeout(resolve, 1000));
    }
};
