/**
 * Dunning & Retry Scheduler
 * This script would typically run as a Cron Job or a reliable background worker (e.g., BullMQ)
 */

interface FailedInvoice {
    id: string;
    userId: string;
    attempts: number;
    lastAttempt: Date;
    nextAttempt: Date;
    status: 'retrying' | 'failed';
}

// Mock DB for failed invoices
const failedInvoices: FailedInvoice[] = [];

// Configuration
const MAX_RETRIES = 3;
const RETRY_INTERVALS_DAYS = [1, 3, 7]; // Retry after 1 day, then 3 days, then 7 days

export const checkUndeliveredInvoices = async () => {
    console.log('[Dunning] Checking for due payment retries...');

    const now = new Date();
    const dueRetries = failedInvoices.filter(inv => inv.status === 'retrying' && inv.nextAttempt <= now);

    for (const invoice of dueRetries) {
        await attemptPaymentRetry(invoice);
    }
};

const attemptPaymentRetry = async (invoice: FailedInvoice) => {
    console.log(`[Dunning] Retrying invoice ${invoice.id} (Attempt ${invoice.attempts + 1}/${MAX_RETRIES})...`);

    // Simulate Stripe Payment Intent retry
    // const paymentResult = await stripe.invoices.pay(invoice.id);
    const paymentSuccess = Math.random() > 0.5; // Simulate 50% success chance

    if (paymentSuccess) {
        console.log(`[Dunning] Success! Invoice ${invoice.id} paid.`);
        // Remove from list or update DB status to paid
        const index = failedInvoices.indexOf(invoice);
        if (index > -1) failedInvoices.splice(index, 1);

        // Send success email
    } else {
        console.log(`[Dunning] Failed again.`);
        invoice.attempts += 1;
        invoice.lastAttempt = new Date();

        if (invoice.attempts >= MAX_RETRIES) {
            invoice.status = 'failed';
            console.log(`[Dunning] Max retries reached. Cancelling subscription for ${invoice.userId}`);
            // Cancel subscription logic here
            // sendFinalFailureEmail(invoice.userId);
        } else {
            // Schedule next retry
            const daysToAdd = RETRY_INTERVALS_DAYS[invoice.attempts - 1] || 7;
            const nextDate = new Date();
            nextDate.setDate(nextDate.getDate() + daysToAdd);
            invoice.nextAttempt = nextDate;
            console.log(`[Dunning] Scheduled next retry for ${nextDate.toISOString()}`);
            // sendPaymentActionRequiredEmail(invoice.userId);
        }
    }
};
