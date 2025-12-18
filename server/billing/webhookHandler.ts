import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', {
    apiVersion: '2023-10-16' as any,
});

// Mock DB interactions
const db = {
    updateSubscriptionStatus: async (stripeSubId: string, status: string, endDate: number) => {
        console.log(`[DB] Sub ${stripeSubId} updated to ${status}. Ends: ${new Date(endDate * 1000)}`);
    },
    recordPayment: async (invoiceId: string, amount: number) => {
        console.log(`[DB] Payment recorded for Invoice ${invoiceId}: ${amount}`);
    },
    recordPaymentFailure: async (invoiceId: string) => {
        console.log(`[DB] Payment FAILED for Invoice ${invoiceId}`);
    }
};

export const handleStripeWebhook = async (body: any, signature: string) => {
    let event: Stripe.Event;

    try {
        event = stripe.webhooks.constructEvent(
            body,
            signature,
            process.env.STRIPE_WEBHOOK_SECRET || 'whsec_test'
        );
    } catch (err) {
        throw new Error(`Webhook signature verification failed.`);
    }

    switch (event.type) {
        case 'checkout.session.completed':
            const session = event.data.object as Stripe.Checkout.Session;
            // Handle new subscription logic
            console.log('Checkout completed for customer:', session.customer);
            break;

        case 'invoice.paid':
            const invoice = event.data.object as Stripe.Invoice;
            await db.recordPayment(invoice.id, invoice.amount_paid);
            break;

        case 'invoice.payment_failed':
            const failedInvoice = event.data.object as Stripe.Invoice;
            await db.recordPaymentFailure(failedInvoice.id);
            // Trigger Dunning email here
            break;

        case 'customer.subscription.updated':
        case 'customer.subscription.deleted':
            const subscription = event.data.object as Stripe.Subscription;
            await db.updateSubscriptionStatus(
                subscription.id,
                subscription.status,
                (subscription as any).current_period_end
            );
            break;

        default:
            console.log(`Unhandled event type ${event.type}`);
    }
};
