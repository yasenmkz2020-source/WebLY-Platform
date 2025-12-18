# Affiliate System Backend

This folder contains the backend logic for the WebLY Affiliate System.

## Files

- `tracking.ts`: Middleware to intercept `?ref=CODE`, validate it, and set a `webly_aff` cookie.
- `attribution.ts`: Logic to attribute a paid order to an affiliate based on the `webly_aff` cookie present at checkout time.
- `fraud.ts` (Example): Logic to detect suspicious affiliate activity.

## Integration Guide

### 1. Tracking Middleware
Mount the middleware in your Express app before your main routes:

```typescript
import { affiliateTrackingMiddleware } from './server/affiliate/tracking';
app.use(affiliateTrackingMiddleware);
```

### 2. Attribution
Call `attributeOrder` inside your payment success webhook (e.g., inside `invoice.paid` handler in `server/billing/webhookHandler.ts`).

```typescript
import { attributeOrder } from '../affiliate/attribution';

// Inside webhook handler:
// Note: You need to pass the cookie value. For Stripe Checkout, you might need to metadata passed during session creation.
// A common pattern is to store the affiliate ID in Stripe Customer Metadata or Checkout Session Metadata.
const affiliateId = session.metadata?.affiliate_id;
if (affiliateId) {
    await attributeOrder(orderData, affiliateId);
}
```

### 3. Payouts
Payouts are managed manually via the Admin Dashboard or can be automated via Stripe Connect Payouts API.
