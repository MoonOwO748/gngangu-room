import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { siteConfig } from '@/config/site'

const locales = ['ko', 'en', 'zh', 'ja']
const defaultLocale = 'ko'

function getLocale(request: NextRequest): string {
  const acceptLanguage = request.headers.get('accept-language') ?? ''
  const preferred = acceptLanguage.split(',')[0]?.split('-')[0]?.toLowerCase()
  return locales.includes(preferred ?? '') ? (preferred as string) : defaultLocale
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl

  // www 접속은 non-www 대표 도메인으로 영구 이동(308)시켜 색인 신호를 하나로 모은다
  if (request.headers.get('host')?.startsWith('www.')) {
    return NextResponse.redirect(new URL(pathname + request.nextUrl.search, siteConfig.url), 308)
  }

  const pathnameHasLocale = locales.some(
    (locale) => pathname.startsWith(`/${locale}/`) || pathname === `/${locale}`
  )

  if (pathnameHasLocale) return NextResponse.next()

  // Redirect root to default locale
  const locale = getLocale(request)
  const newUrl = request.nextUrl.clone()
  newUrl.pathname = `/${locale}${pathname === '/' ? '' : pathname}`
  // 기본 언어(Googlebot 포함)는 영구 이동(308), 브라우저 언어별 이동만 임시(307)로 둔다
  return NextResponse.redirect(newUrl, locale === defaultLocale ? 308 : 307)
}

export const config = {
  // 코드로 만든 아이콘(/icon)은 언어 경로로 보내지 않는다.
  matcher: ['/((?!_next/static|_next/image|robots\\.txt|sitemap\\.xml|favicon.ico|icon|apple-icon.png|og|images|fonts|hero.jpg).*)'],
}
