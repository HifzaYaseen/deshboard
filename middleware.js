import { createServerSupabaseClient } from '@/lib/supabaseServer'
import { NextResponse } from 'next/server'

export async function middleware(request) {
  const { pathname } = request.nextUrl

  // Routes that don't require authentication
  const publicRoutes = ['/', '/login', '/signup']
  
  if (publicRoutes.includes(pathname)) {
    return NextResponse.next()
  }

  // Check if user is authenticated
  const supabase = await createServerSupabaseClient()
  
  const {
    data: { session },
  } = await supabase.auth.getSession()

  if (!session) {
    // Redirect to login if not authenticated
    return NextResponse.redirect(new URL('/login', request.url))
  }

  // Check role-based access
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', session.user.id)
    .single()

  const isCustomerRoute = pathname.startsWith('/customer')
  const isAgentRoute = pathname.startsWith('/agent')

  if (isCustomerRoute && profile?.role !== 'customer') {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (isAgentRoute && profile?.role !== 'agent') {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next|api|public|favicon.ico).*)'],
}
