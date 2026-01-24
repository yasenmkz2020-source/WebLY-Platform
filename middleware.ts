
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export default async function middleware(request: NextRequest) {
    // 1. Initialize Response (required for cookie handling)
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    const url = request.nextUrl;
    let hostname = request.headers.get('host')!;
    const isDev = hostname.includes('localhost');
    const rootDomain = isDev ? 'localhost:3000' : 'webly.ly';
    const isMainDomain = hostname === rootDomain || hostname === `www.${rootDomain}`;

    // 2. TENANT / SUBDOMAIN LOGIC (Public)
    // If it's a subdomain (e.g. demo.webly.ly), rewrite to /sites/[hostname]
    // We do this BEFORE auth to ensure funnels are public.
    if (!isMainDomain) {
        return NextResponse.rewrite(new URL(`/sites/${hostname}${url.pathname}`, request.url));
    }

    // 3. AUTHENTICATION (Main Domain Only)

    // Create Supabase Client for Middleware
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => {
                        request.cookies.set(name, value);
                        response.cookies.set(name, value, options);
                    });

                    // Update response if cookies changed
                    response = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) =>
                        response.cookies.set(name, value, options)
                    );
                },
            },
        }
    );

    // 🚧 MAINTENANCE MODE CHECK (Prioritized)
    try {
        // Query system_settings for maintenance_mode (uncached if possible by nature of middleware)
        const { data: settings } = await supabase
            .from('system_settings')
            .select('value')
            .eq('key', 'maintenance_mode')
            .single();

        // If maintenance mode is strictly true, we might need to lockout
        if (settings?.value === true) {
            // Check exceptions:
            const isMaintenancePage = url.pathname === '/maintenance';
            const isAdminRoute = url.pathname.startsWith('/admin');
            const isStaticAsset = /\.(png|jpg|jpeg|gif|svg|ico|css|js|woff|woff2|ttf|eot)$/i.test(url.pathname);
            const isNextInternal = url.pathname.startsWith('/_next');
            const isApi = url.pathname.startsWith('/api');

            if (!isMaintenancePage && !isAdminRoute && !isStaticAsset && !isNextInternal && !isApi) {
                // Fetch user ONLY if we need to check for admin bypass
                const {
                    data: { user },
                } = await supabase.auth.getUser();

                // 🛡️ EMERGENCY ADMIN BYPASS
                const isAdmin =
                    user?.email?.toLowerCase() === 'yasinzlitni@gmail.com' ||
                    (user as any)?.emailAddresses?.[0]?.emailAddress?.toLowerCase() === 'yasinzlitni@gmail.com' ||
                    (user as any)?.user_metadata?.email?.toLowerCase() === 'yasinzlitni@gmail.com';

                if (!isAdmin) {
                    return NextResponse.redirect(new URL('/maintenance', request.url));
                }
            }
        }
    } catch (error) {
        console.error('Maintenance check failed:', error);
    }

    const {
        data: { user },
    } = await supabase.auth.getUser();

    // 🛡️ EMERGENCY ADMIN BYPASS (The Bypass MUST come before any redirect logic)
    const isAdmin =
        user?.email?.toLowerCase() === 'yasinzlitni@gmail.com' ||
        (user as any)?.emailAddresses?.[0]?.emailAddress?.toLowerCase() === 'yasinzlitni@gmail.com' ||
        (user as any)?.user_metadata?.email?.toLowerCase() === 'yasinzlitni@gmail.com';

    if (isAdmin) {
        return NextResponse.next();
    }

    // 🚿 UNIVERSAL BILLING REDIRECT KILLER (AS REQUESTED)
    // If the path is /billing?expired=true, we stop the redirect loop here.
    if (url.pathname === '/billing' && url.searchParams.get('expired') === 'true') {
        return NextResponse.next();
    }

    // Define protected and auth routes
    const isProtectedRoute = url.pathname.startsWith('/dashboard') || url.pathname.startsWith('/settings') || url.pathname.startsWith('/account');
    const isAuthRoute = url.pathname.startsWith('/login') || url.pathname.startsWith('/register');

    // Rule A: Protect Dashboard/Settings
    if (isProtectedRoute && !user) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect_to', url.pathname); // Friendly redirect
        return NextResponse.redirect(loginUrl);
    }


    // Rule B: Redirect Logged-in Users away from Login/Register
    if (isAuthRoute && user) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    // Return the response (which might have updated cookies)
    return response;
}

export const config = {
    // Matcher excluding static assets and APIs
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
