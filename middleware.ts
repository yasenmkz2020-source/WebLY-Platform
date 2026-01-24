import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export default async function middleware(request: NextRequest) {
    // 1. Initialize Response
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    // 2. Setup Supabase Client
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
    const isMainDomain = hostname === rootDomain || hostname === `www.${rootDomain}`;

    // 3. MAINTENANCE MODE LOGIC (At the very top)
    try {
        // Query DB explicitly with a cache-busting filter to ensure freshness
        const { data: settings } = await supabase
            .from('system_settings')
            .select('value')
            .eq('key', 'maintenance_mode')
            .neq('key', `cache_bust_${Date.now()}`) 
            .single();

        console.log(`[Middleware] Path: ${url.pathname} | Maintenance: ${settings?.value}`);

        if (settings?.value === true) {
            // Get user for bypass check
            const { data: { user } } = await supabase.auth.getUser();
            const userEmail = user?.email?.toLowerCase();
            const isAdmin = 
                userEmail === 'yasinzlitni@gmail.com' || 
                (user as any)?.emailAddresses?.[0]?.emailAddress?.toLowerCase() === 'yasinzlitni@gmail.com';

            // Define Exemptions
            const isMaintenancePage = url.pathname === '/maintenance';
            const isAdminRoute = url.pathname.startsWith('/admin');
            const isStaticAsset = /\.(png|jpg|jpeg|gif|svg|ico|css|js|woff|woff2|ttf|eot)$/i.test(url.pathname);
            const isNextInternal = url.pathname.startsWith('/_next');
            const isApi = url.pathname.startsWith('/api');

            // The Lockout Rule
            if (!isAdmin && !isMaintenancePage && !isAdminRoute && !isStaticAsset && !isNextInternal && !isApi) {
                console.log(`[Middleware] Blocking ${userEmail || 'Guest'} -> Redirecting to /maintenance`);
                return NextResponse.redirect(new URL('/maintenance', request.url));
            }
        }
    } catch (error) {
        console.error('[Middleware] Maintenance Check Error:', error);
    }

    // 4. SUBDOMAIN LOGIC
    if (!isMainDomain) {
        return NextResponse.rewrite(new URL(`/sites/${hostname}${url.pathname}`, request.url));
    }

    // 5. PROTECTED ROUTES LOGIC
    const { data: { user } } = await supabase.auth.getUser();
    
    // Billing Redirect Loop Killer
    if (url.pathname === '/billing' && url.searchParams.get('expired') === 'true') {
        return NextResponse.next();
    }

    const isProtectedRoute = url.pathname.startsWith('/dashboard') || url.pathname.startsWith('/settings') || url.pathname.startsWith('/account');
    const isAuthRoute = url.pathname.startsWith('/login') || url.pathname.startsWith('/register');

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
