import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function proxy(request: NextRequest) {
    // 1. Immediate Log
    console.log("!!! GATEKEEPER ACTIVE !!!", request.nextUrl.pathname);

    // 2. Initialize Response
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    // 3. Setup Supabase Client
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
                    });
                    response = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) => {
                        response.cookies.set(name, value, options);
                    });
                },
            },
        }
    );

    const url = request.nextUrl;
    const hostname = request.headers.get('host')!;
    const isDev = hostname.includes('localhost');
    const rootDomain = isDev ? 'localhost:3000' : 'webly.ly';
    
    // IP Handling: Treat specific IP or any IP as main domain to prevent "Site not found"
    const isIp = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(hostname);
    const isMainDomain = hostname === rootDomain || hostname === `www.${rootDomain}` || isIp;

    // Define Bypass/Exemption Flags Early
    const isStaticAsset = /\.(png|jpg|jpeg|gif|svg|ico|css|js|woff|woff2|ttf|eot)$/i.test(url.pathname);
    const isNextInternal = url.pathname.startsWith('/_next');
    const isApi = url.pathname.startsWith('/api');
    const isMaintenancePage = url.pathname === '/maintenance';
    // Auth Bypass: Critical for Admin Login during Maintenance
    const isAuthRoute = url.pathname.startsWith('/login') || url.pathname.startsWith('/register') || url.pathname.startsWith('/auth'); 
    const isAdminRoute = url.pathname.startsWith('/admin');

    // 4. MAINTENANCE MODE LOGIC
    // We only skip the check for assets/api to save DB calls, but technically we could check and just not redirect.
    // For safety and performance, we'll run the check for page visits.
    if (!isStaticAsset && !isNextInternal && !isApi) {
        try {
            const { data: settings } = await supabase
                .from('system_settings')
                .select('value')
                .eq('key', 'maintenance_mode')
                .neq('key', `cache_bust_${Date.now()}`) 
                .single();

            console.log(`[Proxy] Host: ${hostname} | Path: ${url.pathname} | Maintenance: ${settings?.value}`);

            if (settings?.value === true) {
                // If exempt route, allow through immediately (Auth, Maintenance Page)
                if (isAuthRoute || isMaintenancePage || isAdminRoute) {
                    console.log(`[Proxy] Allowing exempt route: ${url.pathname}`);
                } else {
                    // Check User Session for Admin Bypass
                    const { data: { user } } = await supabase.auth.getUser();
                    const userEmail = user?.email?.toLowerCase();
                    const isAdmin = 
                        userEmail === 'yasinzlitni@gmail.com' || 
                        (user as any)?.emailAddresses?.[0]?.emailAddress?.toLowerCase() === 'yasinzlitni@gmail.com';

                    if (!isAdmin) {
                        console.log(`[Proxy] Blocking ${userEmail || 'Guest'} -> Redirecting to /maintenance`);
                        return NextResponse.redirect(new URL('/maintenance', request.url));
                    } else {
                        console.log(`[Proxy] Admin Bypass for: ${userEmail}`);
                    }
                }
            }
        } catch (error) {
            console.error('[Proxy] Maintenance Check Error:', error);
        }
    }

    // 5. SUBDOMAIN LOGIC
    if (!isMainDomain) {
        return NextResponse.rewrite(new URL(`/sites/${hostname}${url.pathname}`, request.url));
    }

    // 6. PROTECTED ROUTES LOGIC
    // Only run if we haven't already redirected or if we are on main domain/allowed
    const { data: { user } } = await supabase.auth.getUser();
    
    // Billing Redirect Loop Killer
    if (url.pathname === '/billing' && url.searchParams.get('expired') === 'true') {
        return NextResponse.next();
    }

    const isProtectedRoute = url.pathname.startsWith('/dashboard') || url.pathname.startsWith('/settings') || url.pathname.startsWith('/account');
    
    // Re-check isAuthRoute for redirecting logged-in users
    if (isProtectedRoute && !user) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect_to', url.pathname);
        return NextResponse.redirect(loginUrl);
    }

    if (isAuthRoute && user) {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return response;
}

export const config = {
    matcher: [
        '/((?!api|_next/static|_next/image|favicon.ico).*)',
    ],
};
