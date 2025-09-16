import { verifyTokenEdgeRuntime } from '@utility';
import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// This function can be marked `async` if using `await` inside
export async function middleware(request: NextRequest) {
    let cookie = request.cookies.get('token');

    try {
        if (cookie && await verifyTokenEdgeRuntime(cookie.value)) {

            // Allow authenticated users to access the requested URL
            return NextResponse.next();
        }
    } catch (error) {
        console.log('Error validate token: ', error);
        return NextResponse.redirect(new URL('/login', request.url));
    }

    // Redirect unauthenticated users to login
    return NextResponse.redirect(new URL('/login', request.url));
}

// See "Matching Paths" below to learn more
export const config = {
    matcher: ['/((?!api|_next/static|_next/image|login|/|.*\\.png$).*)'],
}