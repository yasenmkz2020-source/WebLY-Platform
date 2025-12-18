# Backend Billing Setup

This folder contains the backend logic for Stripe integration, Webhook handling, and Dunning management.

## Files

- `routes.ts`: Express router handling `/create-checkout-session`, `/create-portal-session`, and `/webhook` endpoints.
- `stripeService.ts`: Wrapper around the official `stripe` Node.js SDK.
- `webhookHandler.ts`: Logic to process Stripe events (`invoice.paid`, `payment_failed`, etc.).
- `dunning.ts`: Logic for retrying failed payments and handling churn.

## Environment Variables

Ensure you have the following in your `.env` file:

```env
STRIPE_SECRET_KEY=sk_test_...
STRIPE_WEBHOOK_SECRET=whsec_...
FRONTEND_URL=http://localhost:3000
```

## Setup Instructions

1. **Install Dependencies**:
   ```bash
   npm install stripe
   ```

2. **Mount Routes**:
   In your main `server.ts` or `app.ts`:
   ```typescript
   import { billingRoutes } from './server/billing/routes';
   app.use('/api/billing', billingRoutes);
   ```

3. **Webhooks**:
   - Use Stripe CLI to forward webhooks locally:
     ```bash
     stripe listen --forward-to localhost:3000/api/billing/webhook
     ```
   - Copy the secret (whsec_...) to your `.env` file.

## Dunning (Retries)
The `dunning.ts` script logic should be called periodically (e.g., once a day) using a Cron job (`node-cron`) or a task queue (`BullMQ`) to process failed invoices.
