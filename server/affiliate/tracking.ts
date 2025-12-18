
import express from 'express';
import cookieParser from 'cookie-parser';

const router = express.Router();
router.use(cookieParser());

// Mock DB
const db = {
    findAffiliateByCode: async (code: string) => {
        // Return mock affiliate
        if (code === 'AHMED20') return { id: 'aff_1', code: 'AHMED20' };
        return null;
    },
    recordClick: async (affiliateId: string, ip: string, userAgent: string) => {
        console.log(`[Affiliate] Click recorded for ${affiliateId} from ${ip}`);
    }
}

/**
 * Middleware: Check for ?ref=CODE param
 * Applies to all public funnel routes
 */
export const affiliateTrackingMiddleware = async (req: express.Request, res: express.Response, next: express.NextFunction) => {
    const refCode = req.query.ref as string;

    if (refCode) {
        const affiliate = await db.findAffiliateByCode(refCode);

        if (affiliate) {
            // 1. Record metadata (IP, UA)
            const ip = req.ip || req.headers['x-forwarded-for'] as string || '0.0.0.0';
            const ua = req.headers['user-agent'] || 'unknown';

            // Async (fire & forget)
            db.recordClick(affiliate.id, ip, ua);

            // 2. Set Cookie (First-Party)
            // 30 days expiry
            res.cookie('webly_aff', affiliate.id, {
                maxAge: 30 * 24 * 60 * 60 * 1000,
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production'
            });

            console.log(`[Affiliate] Cookie set for affiliate ${affiliate.id}`);
        }
    }

    next();
};
