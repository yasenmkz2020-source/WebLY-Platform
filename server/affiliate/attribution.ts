
interface Order {
    id: string;
    totalAmount: number;
    userId: string;
    // ...other fields
}

// Mock DB
const db = {
    getAffiliateConfig: async () => ({
        commissionType: 'percentage', // or 'fixed'
        commissionValue: 10, // 10%
    }),
    createAffiliateConversion: async (data: any) => {
        console.log('[Affiliate] Conversion created:', data);
    },
    getAffiliateById: async (id: string) => ({ id, status: 'active' })
};

/**
 * Called when an order is successfully paid (e.g. from Stripe Webhook)
 */
export const attributeOrder = async (order: Order, affiliateCookie?: string) => {
    // 1. Check for cookie existence
    if (!affiliateCookie) {
        console.log('[Affiliate] No affiliate cookie found for order ' + order.id);
        return;
    }

    console.log(`[Affiliate] Attributing order ${order.id} to affiliate ${affiliateCookie}`);

    // 2. Validate affiliate status
    const affiliate = await db.getAffiliateById(affiliateCookie);
    if (!affiliate || affiliate.status !== 'active') {
        console.log('[Affiliate] Affiliate inactive or not found. Skipping commission.');
        return;
    }

    // 3. Calculate Commission
    const config = await db.getAffiliateConfig();
    let commissionAmount = 0;

    if (config.commissionType === 'percentage') {
        commissionAmount = (order.totalAmount * config.commissionValue) / 100;
    } else {
        commissionAmount = config.commissionValue;
    }

    // 4. Record Conversion
    await db.createAffiliateConversion({
        affiliateId: affiliate.id,
        orderId: order.id,
        saleAmount: order.totalAmount,
        commissionAmount: commissionAmount,
        status: 'pending', // Pending until refund period clears
        createdAt: new Date().toISOString()
    });
};
