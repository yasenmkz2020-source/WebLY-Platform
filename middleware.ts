import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export default async function middleware(request: NextRequest) {
    const url = request.nextUrl;
    
    // 1. EMERGENCY LOG - If you see this in PM2 logs, the middleware IS RUNNING
    console.log(`[Gatekeeper] Hit path: ${url.pathname}`);

    // 2. Initialize Response
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    // 3. Setup Supabase SSR Client
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() { return request.cookies.getAll(); },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
                    response = NextResponse.next({ request });
                    cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
                },
            },
        }
    );

    // 4. THE MAINTENANCE CHECK
    try {
        const { data: settings } = await supabase
            .from('system_settings')
            .select('value')
            .eq('key', 'maintenance_mode')
            .single();

        const isMaintenanceOn = settings?.value === true;
        console.log(`[Gatekeeper] Maintenance Mode: ${isMaintenanceOn}`);

        if (isMaintenanceOn) {
            // Get user for bypass
            const { data: { user } } = await supabase.auth.getUser();
            const userEmail = user?.email?.toLowerCase();
            
            const isAdmin = userEmail === 'yasinzlitni@gmail.com';
            const isMaintenancePage = url.pathname === '/maintenance';
            const isAdminRoute = url.pathname.startsWith('/admin');
            const isStatic = /\.(png|jpg|jpeg|gif|svg|ico|css|js)$/i.test(url.pathname) || url.pathname.startsWith('/_next');

            if (!isAdmin && !isMaintenancePage && !isAdminRoute && !isStatic) {
                console.log(`[Gatekeeper] Blocking user. Redirecting to /maintenance`);
                return NextResponse.redirect(new URL('/maintenance', request.url));
            }
        }
    } catch (e) {
        console.error('[Gatekeeper] Error during check:', e);
    }

    // 5. Subdomain and Domain logic
    const hostname = request.headers.get('host') || '';
    if (hostname !== 'webly.ly' && hostname !== 'www.webly.ly' && !hostname.includes('localhost')) {
        return NextResponse.rewrite(new URL(`/sites/${hostname}${url.pathname}`, request.url));
    }

    return response;
}

export const config = {
    matcher: [
        /*
         * Catch all paths except API and static assets
         */
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};