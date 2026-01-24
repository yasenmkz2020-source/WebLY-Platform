import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createServerClient } from '@supabase/ssr';

export default async function middleware(request: NextRequest) {
    // THIS LOG MUST APPEAR IN PM2 LOGS
    console.log("!!! MIDDLEWARE TRIGGERED !!! Path:", request.nextUrl.pathname);

    const url = request.nextUrl;
    let response = NextResponse.next({ request: { headers: request.headers } });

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

    try {
        const { data: settings } = await supabase
            .from('system_settings')
            .select('value')
            .eq('key', 'maintenance_mode')
            .single();

        if (settings?.value === true) {
            const { data: { user } } = await supabase.auth.getUser();
            const userEmail = user?.email?.toLowerCase();
            const isAdmin = userEmail === 'yasinzlitni@gmail.com';
            
            if (!isAdmin && url.pathname !== '/maintenance' && !url.pathname.startsWith('/admin') && !url.pathname.startsWith('/_next')) {
                return NextResponse.redirect(new URL('/maintenance', request.url));
            }
        }
    } catch (e) {
        console.error("Middleware Error:", e);
    }

    return response;
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};