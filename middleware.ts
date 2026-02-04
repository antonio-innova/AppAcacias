import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export default async function middleware(request: NextRequest) {
    let supabaseResponse = NextResponse.next({
        request,
    })

    // EXCLUIR TODAS LAS RUTAS API - No procesar middleware para APIs
    // Debe retornar después de crear supabaseResponse para Edge Runtime
    if (request.nextUrl.pathname.startsWith('/api/')) {
        return supabaseResponse;
    }

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                getAll() {
                    return request.cookies.getAll()
                },
                setAll(cookiesToSet) {
                    cookiesToSet.forEach(({ name, value, options }) => request.cookies.set(name, value))
                    supabaseResponse = NextResponse.next({
                        request,
                    })
                    cookiesToSet.forEach(({ name, value, options }) =>
                        supabaseResponse.cookies.set(name, value, options)
                    )
                },
            },
        }
    )

    // IMPORTANT: Avoid writing any logic between createServerClient and
    // supabase.auth.getUser(). A simple mistake could make it very hard to debug
    // issues with users being randomly logged out.

    let user = null;
    try {
        const {
            data: { user: authUser },
            error: authError
        } = await supabase.auth.getUser();

        // Si hay un error de refresh token, limpiar cookies y redirigir
        if (authError && (authError.message.includes('refresh_token_not_found') || authError.message.includes('Invalid Refresh Token'))) {
            // Limpiar todas las cookies de autenticación
            const response = NextResponse.redirect(new URL('/welcome', request.url));
            response.cookies.delete('sb-access-token');
            response.cookies.delete('sb-refresh-token');
            response.cookies.delete('sb-provider-token');
            response.cookies.delete('sb-provider-refresh-token');
            // Limpiar cookies de Supabase SSR
            const allCookies = request.cookies.getAll();
            allCookies.forEach(cookie => {
                if (cookie.name.includes('supabase') || cookie.name.includes('sb-')) {
                    response.cookies.delete(cookie.name);
                }
            });
            return response;
        }

        user = authUser;
    } catch (error: any) {
        // Si hay un error, limpiar cookies y redirigir
        if (error.message?.includes('refresh_token_not_found') || error.message?.includes('Invalid Refresh Token')) {
            const response = NextResponse.redirect(new URL('/welcome', request.url));
            response.cookies.delete('sb-access-token');
            response.cookies.delete('sb-refresh-token');
            const allCookies = request.cookies.getAll();
            allCookies.forEach(cookie => {
                if (cookie.name.includes('supabase') || cookie.name.includes('sb-')) {
                    response.cookies.delete(cookie.name);
                }
            });
            return response;
        }
    }

    // Protect all routes matched by the config (which excludes public auth routes)
    if (!user && !request.nextUrl.pathname.startsWith('/login') && !request.nextUrl.pathname.startsWith('/register') && !request.nextUrl.pathname.startsWith('/welcome') && !request.nextUrl.pathname.startsWith('/diagnostico') && !request.nextUrl.pathname.startsWith('/renovar-matricula') && !request.nextUrl.pathname.startsWith('/pendiente-aprobacion')) {
        const url = request.nextUrl.clone()
        url.pathname = '/welcome'
        return NextResponse.redirect(url)
    }

    // IMPORTANT: You *must* return the supabaseResponse object as it is. If you're
    // creating a new response object with NextResponse.next() make sure to:
    // 1. Pass the request in it, like so:
    //    const myNewResponse = NextResponse.next({ request })
    // 2. Copy over the cookies, like so:
    //    myNewResponse.cookies.setAll(supabaseResponse.cookies.getAll())
    // 3. Change the myNewResponse object to fit your needs, but avoid changing
    //    the cookies!
    // 4. Finally:
    //    return myNewResponse
    // If this is not done, you may be causing the browser and server to go out
    // of sync and terminate the user's session prematurely!

    return supabaseResponse
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - api/ (all API routes)
         * - login
         * - register
         * - welcome (welcome page)
         * - diagnostico (diagnostic page)
         * - public assets (svg files)
         * Feel free to modify this pattern to include more paths.
         */
        '/((?!_next/static|_next/image|favicon.ico|manifest.json|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$|api/|login|register|welcome|diagnostico|renovar-matricula|pendiente-aprobacion).*)',
    ],
}
