import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

export async function middleware(request: NextRequest) {
  let supabaseResponse = NextResponse.next({ request })

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() { return request.cookies.getAll() },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          supabaseResponse = NextResponse.next({ request })
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()
  const path = request.nextUrl.pathname

  const isAuthRoute = path.startsWith('/login') || path.startsWith('/register') || path.startsWith('/invitacion')
  const isDashboardRoute = path.startsWith('/dashboard') || path.startsWith('/pacientes') || path.startsWith('/alertas') || path.startsWith('/configuracion')

  // Sin sesión → login (excepto rutas públicas y de auth)
  if (!user && !isAuthRoute) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Con sesión en auth routes → redirigir según rol
  if (user && (path === '/login' || path === '/register')) {
    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    const redirect = profile?.role === 'nutritionist' ? '/dashboard' : '/home'
    return NextResponse.redirect(new URL(redirect, request.url))
  }

  // Rutas del dashboard → solo nutricionista
  if (user && isDashboardRoute) {
    const { data: profile } = await supabase
      .from('profiles').select('role').eq('id', user.id).single()
    if (profile?.role !== 'nutritionist') {
      return NextResponse.redirect(new URL('/home', request.url))
    }
  }

  return supabaseResponse
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|icons|manifest.json|sw.js|api).*)'],
}
