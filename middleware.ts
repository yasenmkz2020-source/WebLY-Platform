import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export default async function middleware(request: NextRequest) {
    const url = request.nextUrl;
    
    // 1. Initialize Response properly
    let response = NextResponse.next({
        request: {
            headers: request.headers,
        },
    });

    // 2. Setup Supabase SSR Client
    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll();
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value));
                    response = NextResponse.next({
                        request,
                    });
                    cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
                },
            },
        }
    );

    // 3. MAINTENANCE MODE LOGIC
    try {
        // Query the database for maintenance status
        const { data: settings } = await supabase
            .from('system_settings')
            .select('value')
            .eq('key', 'maintenance_mode')
            .single();

        const isMaintenanceMode = settings?.value === true;

        if (isMaintenanceMode) {
            // Check auth status for bypass
            const { data: { user } } = await supabase.auth.getUser();
            const userEmail = user?.email?.toLowerCase();
            
            // Bypass rules
            const isAdmin = userEmail === 'yasinzlitni@gmail.com';
            const isMaintenancePage = url.pathname === '/maintenance';
            const isAdminRoute = url.pathname.startsWith('/admin');
            const isStatic = /\.(png|jpg|jpeg|gif|svg|ico|css|js)$/i.test(url.pathname) || url.pathname.startsWith('/_next');
            const isApi = url.pathname.startsWith('/api');

            // If Maintenance is ON and you're not an admin/on a safe path -> REDIRECT
            if (!isAdmin && !isMaintenancePage && !isAdminRoute && !isStatic && !isApi) {
                console.log(`[Gatekeeper] Maintenance ON. Redirecting: ${url.pathname}`);
                return NextResponse.redirect(new URL('/maintenance', request.url));
            }
        }
    } catch (e) {
        console.error('[Gatekeeper] DB Check Error:', e);
    }

    // 4. SUBDOMAIN LOGIC
    const hostname = request.headers.get('host')!;
    const isDev = hostname.includes('localhost');
    const rootDomain = isDev ? 'localhost:3000' : 'webly.ly';
    const isMainDomain = hostname === rootDomain || hostname === `www.${rootDomain}`;

    if (!isMainDomain) {
        return NextResponse.rewrite(new URL(`/sites/${hostname}${url.pathname}`, request.url));
    }

    // 5. PROTECTED ROUTES LOGIC
    const { data: { user } } = await supabase.auth.getUser();
    const isProtectedRoute = url.pathname.startsWith('/dashboard') || 
                             url.pathname.startsWith('/settings') || 
                             url.pathname.startsWith('/account');

    if (isProtectedRoute && !user) {
        const loginUrl = new URL('/login', request.url);
        loginUrl.searchParams.set('redirect_to', url.pathname);
        return NextResponse.redirect(loginUrl);
    }

    return response;
}

export const config = {
    matcher: [
        /*
         * Match all request paths except:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files (images in public folder)
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
};