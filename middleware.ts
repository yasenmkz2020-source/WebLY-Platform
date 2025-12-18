import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    // Basic route protection/redirect logic
    const path = request.nextUrl.pathname;

    // Redirect root to dashboard if needed, or handle auth checks
    // For this context, we ensure / connects well or redirects.
    // Assuming the user wants to ensure authenticated users go to dashboard.
    // Since we don't have real auth logic here (mock), we'll just implement a simple
    // redirect rule if they hit a specific "login" path or root.

    // Example: Redirect root '/' to '/dashboard' for platform users
    if (path === '/') {
        return NextResponse.redirect(new URL('/dashboard', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
};
