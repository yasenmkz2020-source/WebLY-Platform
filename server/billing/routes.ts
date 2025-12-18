import express from 'express';
import { stripeService } from './stripeService';
import { handleStripeWebhook } from './webhookHandler';

const router = express.Router();

// Middleware to verify authentication would go here
const requireAuth = (req: express.Request, res: express.Response, next: express.NextFunction) => {
    // Mock user for now
    (req as any).user = { id: 'user_123', email: 'user@example.com', stripeCustomerId: 'cus_123' };
    next();
};

/**
 * POST /api/billing/create-checkout-session
 * Creates a Stripe Checkout session for a specific plan
 */
router.post('/create-checkout-session', requireAuth, async (req, res) => {
    const { priceId } = req.body;
    const { stripeCustomerId } = (req as any).user;

    try {
        const session = await stripeService.createSubscriptionCheckoutSession(
            stripeCustomerId,
            priceId,
            `${process.env.FRONTEND_URL}/billing?success=true`,
            `${process.env.FRONTEND_URL}/billing?canceled=true`
        );
        res.json({ url: session.url });
    } catch (error) {
        console.error('Checkout error:', error);
        res.status(500).json({ error: 'Failed to create checkout session' });
    }
});

/**
 * POST /api/billing/create-portal-session
 * Redirects user to Stripe Customer Portal
 */
router.post('/create-portal-session', requireAuth, async (req, res) => {
    const { stripeCustomerId } = (req as any).user;

    try {
        const session = await stripeService.createBillingPortalSession(
            stripeCustomerId,
            `${process.env.FRONTEND_URL}/billing`
        );
        res.json({ url: session.url });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create portal session' });
    }
});

/**
 * POST /api/webhooks/stripe
 * Stripe webhooks handler
 * IMPORTANT: This route needs raw body parsing in the main server app
 */
router.post('/webhook', express.raw({ type: 'application/json' }), async (req, res) => {
    const signature = req.headers['stripe-signature'];

    try {
        await handleStripeWebhook(req.body, signature as string);
        res.json({ received: true });
    } catch (error) {
        console.error('Webhook Error:', error);
        res.status(400).send(`Webhook Error: ${(error as any).message}`);
    }
});

export const billingRoutes = router;
