
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(req: NextRequest) {
    const url = req.nextUrl;

    // Get hostname (e.g. 'ahmed.webly.ly' or 'localhost:3000')
    let hostname = req.headers.get('host')!;

    // Define your main app domain
    // In production, this should be 'webly.ly' or your actual domain.
    // For local dev, we use 'localhost:3000' (or verify port).
    const isDev = hostname.includes('localhost');
    const rootDomain = isDev ? 'localhost:3000' : 'webly.ly';

    // Normalize hostname for localhost checks (remove port for some logic if needed, but typically Keep it for strict match)
    // If using lvh.me, it would be 'ahmed.lvh.me:3000' -> we want to handle that too.

    // Check if the current hostname is the main domain or www
    const isMainDomain = hostname === rootDomain || hostname === `www.${rootDomain}`;

    // 1. If it's a Tenant (subdomain or custom domain), rewrite to the site renderer
    if (!isMainDomain) {
        // Exclude specific paths if necessary (like global api routes if shared)
        // But generally, all traffic to 'ahmed.webly.ly' should go to the site renderer.

        // Logic: Rewrite the request to /sites/[hostname] so Next.js handles it with dynamic route
        // e.g. sites/ahmed.webly.ly/page.tsx
        // or sites/mycustomdomain.com/page.tsx
        return NextResponse.rewrite(new URL(`/sites/${hostname}${url.pathname}`, req.url));
    }

    // 2. If it's the main domain (localhost/webly.ly), let it handle normal routes (Dashboard, Landing, etc)
    return NextResponse.next();
}

export const config = {
    // Apply to all routes except static files, images, and api
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
