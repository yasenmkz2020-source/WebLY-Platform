export interface Affiliate {
    id: string;
    userId: string;
    name: string;
    email: string;
    code: string; // Unique referral code
    status: 'pending' | 'active' | 'rejected' | 'suspended';
    createdAt: string;
    clicks: number;
    conversions: number;
    totalEarnings: number;
    pendingPayout: number;
}

export interface AffiliateClick {
    id: string;
    affiliateId: string;
    funnelId?: string;
    ip: string;
    userAgent: string;
    createdAt: string;
}

export interface AffiliateConversion {
    id: string;
    affiliateId: string;
    orderId: string;
    customerName: string;
    saleAmount: number;
    commissionAmount: number;
    status: 'pending' | 'approved' | 'paid' | 'refunded';
    createdAt: string;
}

export interface AffiliatePayout {
    id: string;
    affiliateId: string;
    affiliateName: string;
    amount: number;
    status: 'pending' | 'processing' | 'paid' | 'failed';
    requestedAt: string;
    paidAt?: string;
}

export interface AffiliateConfig {
    userId: string; // Merchant ID
    programEnabled: boolean;
    commissionType: 'percentage' | 'fixed';
    commissionValue: number; // e.g., 10 for 10% or 10 for $10
    cookieDurationDays: number;
    minPayoutAmount: number;
    autoApproveAffiliates: boolean;
}
