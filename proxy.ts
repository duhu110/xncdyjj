import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

// 1. 升级配置：将每个受保护区域映射到它的登录页和专属 Token 名称
const PROTECTED_ZONES: Record<string, { loginUrl: string; cookieName: string }> = {
  '/man': { 
    loginUrl: '/man/auth', 
    cookieName: 'man_access_token' // MAN 模块专属 Token
  },
  '/crop': { 
    loginUrl: '/crop/auth', 
    cookieName: 'crop_access_token' // CROP 模块专属 Token
  },
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // 2. 匹配当前路径所在的 Zone
  const activeZoneKey = Object.keys(PROTECTED_ZONES).find(zone => pathname.startsWith(zone))

  // 如果不在受保护区域（如 /blog），直接放行
  if (!activeZoneKey) {
    return NextResponse.next()
  }

  const { loginUrl, cookieName } = PROTECTED_ZONES[activeZoneKey]

  // 防止重定向死循环
  if (pathname === loginUrl) {
    return NextResponse.next()
  }

  // 3. 动态读取该区域专属的 Token
  const zoneToken = request.cookies.get(cookieName)?.value

  if (!zoneToken) {
    // 4. 未拿到对应模块的 Token，踢回对应模块的登录页
    const url = request.nextUrl.clone()
    url.pathname = loginUrl
    url.searchParams.set('callbackUrl', pathname)
    return NextResponse.redirect(url)
  }

  // 5. 拥有专属 Token，正常放行
  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
}