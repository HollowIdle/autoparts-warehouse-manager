import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { jwtVerify } from 'jose';

const secret = new TextEncoder().encode('random_secret_key');

async function verifyJWT(token: string) {
    try {
        const { payload } = await jwtVerify(token, secret);
        return payload;
    } catch {
        return null;
    }
}

export async function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;
    const tokenFromCookie = request.cookies.get('accessToken');
    const token = tokenFromCookie?.value;

    const publicPaths = ['/auth', '/403'];
    const apiPath = '/api/';

    if (publicPaths.some(path => pathname.startsWith(path)) || pathname.startsWith(apiPath)) {
        return NextResponse.next();
    }

    if (!token) {
        const loginUrl = new URL('/auth', request.url);
        loginUrl.searchParams.set('redirect_to', pathname);
        return NextResponse.redirect(loginUrl);
    }

    const decoded = await verifyJWT(token);

    if (!decoded) {
        const loginUrl = new URL('/auth', request.url);
        loginUrl.searchParams.set('reason', 'invalid_token');
        loginUrl.searchParams.set('redirect_to', pathname);

        const response = NextResponse.redirect(loginUrl);
        response.cookies.delete('accessToken');
        return response;
    }

    const adminOnlyPaths = ['/part-types', '/users', '/suppliers'];
    const isAdminOnly = adminOnlyPaths.some((path) => pathname.startsWith(path));

    if (isAdminOnly && decoded.role !== 'admin') {
        return NextResponse.redirect(new URL('/403', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        '/((?!_next/static|_next/image|favicon.ico|auth|403|api/v1/auth/login|api/v1/auth/refresh).*)',
        // '/',
        // '/upload/:path*',
        // '/part-types/:path*',
        // '/users/:path*',
        // '/suppliers/:path*',
        // '/parts/:path*',
    ],
};
