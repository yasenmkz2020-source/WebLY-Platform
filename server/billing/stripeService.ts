
import Stripe from 'stripe';

// Initialize Stripe with your secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
    apiVersion: '2023-10-16' as any,
});

export const stripeService = {
    /**
     * Create a Stripe Customer for a new user
     */
    createCustomer: async (email: string, name: string) => {
        return await stripe.customers.create({
            email,
            name,
        });
    },

    /**
     * Create a Checkout Session for subscribing to a plan
     */
    createSubscriptionCheckoutSession: async (customerId: string, priceId: string, successUrl: string, cancelUrl: string) => {
        return await stripe.checkout.sessions.create({
            customer: customerId,
            mode: 'subscription',
            payment_method_types: ['card'],
            line_items: [
                {
                    price: priceId,
                    quantity: 1,
                },
            ],
            success_url: successUrl,
            cancel_url: cancelUrl,
        });
    },

    /**
     * Create a Portal Session for managing billing (invoices, payment methods)
     */
    createBillingPortalSession: async (customerId: string, returnUrl: string) => {
        return await stripe.billingPortal.sessions.create({
            customer: customerId,
            return_url: returnUrl,
        });
    },

    /**
     * Cancel a subscription immediately or at period end
     */
    cancelSubscription: async (subscriptionId: string, atPeriodEnd: boolean = true) => {
        if (atPeriodEnd) {
            return await stripe.subscriptions.update(subscriptionId, { cancel_at_period_end: true });
        } else {
            return await stripe.subscriptions.cancel(subscriptionId);
        }
    },

    /**
     * Get recent invoices for a customer
     */
    getInvoices: async (customerId: string) => {
        return await stripe.invoices.list({
            customer: customerId,
            limit: 10,
        });
    }
};
