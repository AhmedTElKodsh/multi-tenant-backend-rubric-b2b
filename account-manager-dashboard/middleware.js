"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.config = void 0;
exports.middleware = middleware;
const server_1 = require("next/server");
function middleware(request) {
    const hostname = request.headers.get('host') || '';
    const host = hostname.replace(/^www\./, ''); // Remove www. prefix
    // Extract subdomain
    const parts = host.split('.');
    const subdomain = parts.length > 2 ? parts[0] : null;
    // List of paths that should NOT be rewritten (e.g., login, API routes)
    const excludedPaths = ['/login', '/api', '/_next'];
    const pathname = request.nextUrl.pathname;
    // Skip rewriting for excluded paths
    if (excludedPaths.some(path => pathname.startsWith(path))) {
        return server_1.NextResponse.next();
    }
    // If there's a subdomain, rewrite to /_sites/[subdomain]/path
    if (subdomain && subdomain !== 'www' && subdomain !== 'localhost') {
        const newUrl = new URL(`/_sites/${subdomain}${pathname}`, request.url);
        return server_1.NextResponse.rewrite(newUrl);
    }
    // If no subdomain, redirect to login or show landing page
    // For MVP, we'll redirect to login
    if (pathname === '/') {
        return server_1.NextResponse.redirect(new URL('/login', request.url));
    }
    return server_1.NextResponse.next();
}
exports.config = {
    matcher: [
        /*
         * Match all request paths except:
         * - api routes
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public files
         */
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\..*|.*\\..*).*)',
    ],
};
//# sourceMappingURL=middleware.js.map