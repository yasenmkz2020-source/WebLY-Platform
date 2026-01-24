import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export async function proxy(request: NextRequest) {
    console.log(">> PROXY LIVE:", request.nextUrl.pathname);

    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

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
    let hostname = request.headers.get('host')!;

    // IP Fix: Treat 102.203.200.95 as webly.ly
    if (hostname === '102.203.200.95') {
        hostname = 'webly.ly';
    }

    const isDev = hostname.includes('localhost');
    const rootDomain = isDev ? 'localhost:3000' : 'webly.ly';
    const isMainDomain = hostname === rootDomain || hostname === `www.${rootDomain}`;

    // Maintenance Bypass Checks
    const isStaticAsset = /\.(png|jpg|jpeg|gif|svg|ico|css|js|woff|woff2|ttf|eot)$/i.test(url.pathname);
    const isNextInternal = url.pathname.startsWith('/_next');
    const isAuthRoute = url.pathname.startsWith('/login') || url.pathname.startsWith('/register') || url.pathname.startsWith('/auth');
    const isMaintenancePage = url.pathname === '/maintenance';
    const isAdminRoute = url.pathname.startsWith('/admin');

    // Maintenance Check
    if (!isStaticAsset && !isNextInternal && !isAuthRoute && !isMaintenancePage && !isAdminRoute) {
        try {
            const { data: settings } = await supabase
                .from('system_settings')
                .select('value')
                .eq('key', 'maintenance_mode')
                .single();

            if (settings?.value === true) {
                const { data: { user } } = await supabase.auth.getUser();
                const userEmail = user?.email?.toLowerCase();
                const isAdmin = 
                    userEmail === 'yasinzlitni@gmail.com' || 
                    (user as any)?.emailAddresses?.[0]?.emailAddress?.toLowerCase() === 'yasinzlitni@gmail.com';

                if (!isAdmin) {
                    console.log(`[Proxy] Blocking ${userEmail || 'Guest'} -> Redirecting to /maintenance`);
                    return NextResponse.redirect(new URL('/maintenance', request.url));
                }
            }
        } catch (error) {
            console.error('[Proxy] Maintenance Check Error:', error);
        }
    }

    // Subdomain Logic
    if (!isMainDomain) {
        return NextResponse.rewrite(new URL(`/sites/${hostname}${url.pathname}`, request.url));
    }

    // Protected Routes Logic
    const { data: { user } } = await supabase.auth.getUser();
    
    // Billing Redirect Loop Killer
    if (url.pathname === '/billing' && url.searchParams.get('expired') === 'true') {
        return NextResponse.next();
    }

    const isProtectedRoute = url.pathname.startsWith('/dashboard') || url.pathname.startsWith('/settings') || url.pathname.startsWith('/account');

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
