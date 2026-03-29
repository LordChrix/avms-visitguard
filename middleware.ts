import { auth } from '@/lib/auth'
import { NextResponse } from 'next/server'

const portalRoleMap: Record<string, string> = {
  admin: 'ADMIN',
  hotel: 'HOTEL_MANAGER',
  insurer: 'INSURANCE_AGENT',
  ntdc: 'NTDC_INSPECTOR',
  law: 'LAW_ENFORCEMENT',
}

export default auth((req) => {
  const { pathname } = req.nextUrl
  const session = req.auth

  const portalPaths = ['admin', 'hotel', 'insurer', 'ntdc', 'law']
  const matchedPortal = portalPaths.find((p) => pathname.startsWith(`/${p}`))

  if (matchedPortal) {
    if (!session?.user) {
      return NextResponse.redirect(new URL(`/login?portal=${matchedPortal}`, req.url))
    }

    const requiredRole = portalRoleMap[matchedPortal]
    if (session.user.role !== requiredRole) {
      const userPortal = session.user.portal || 'admin'
      return NextResponse.redirect(new URL(`/${userPortal}/dashboard`, req.url))
    }
  }

  return NextResponse.next()
})

export const config = {
  matcher: ['/admin/:path*', '/hotel/:path*', '/insurer/:path*', '/ntdc/:path*', '/law/:path*'],
}
