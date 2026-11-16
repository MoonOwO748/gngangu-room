import { notFound } from 'next/navigation'
import { Noto_Sans_KR, Noto_Sans_SC, Noto_Sans_JP } from 'next/font/google'

interface LayoutProps {
  children: React.ReactNode
  params: Promise<{ lang: string }>
}
import { hasLocale, locales, getDictionary } from './dictionaries'
import { AnnouncementBar } from '@/components/layout/AnnouncementBar'
import { Header } from '@/components/layout/Header'
import { Footer } from '@/components/layout/Footer'
import { FloatingCta } from '@/components/layout/FloatingCta'
import { ScrollReveal } from '@/components/ui/ScrollReveal'

// 굵기별 정적 폰트 5종 대신 가변 폰트 하나를 써서 @font-face 규칙 수와 CSS 크기를 줄인다.
// 중국어·일본어 폰트는 한글 페이지에서 쓰이지 않으므로 미리 불러오지 않는다.
const notoKR = Noto_Sans_KR({ subsets: ['latin'], variable: '--font-noto-kr', display: 'swap' })
const notoSC = Noto_Sans_SC({ subsets: ['latin'], variable: '--font-noto-sc', display: 'swap', preload: false })
const notoJP = Noto_Sans_JP({ subsets: ['latin'], variable: '--font-noto-jp', display: 'swap', preload: false })


import { siteConfig } from '@/config/site'

const BASE_URL = siteConfig.url

export async function generateStaticParams() {
  return locales.map((lang) => ({ lang }))
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)

  const businessJsonLd = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': `${BASE_URL}/#website`,
        url: BASE_URL,
        name: siteConfig.name,
        alternateName: siteConfig.altName,
        inLanguage: ['ko', 'en', 'zh-CN', 'ja'],
      },
      // 매장 업체 정보(NightClub)는 공식 사이트(ak-dalto.com)에서만 선언한다.
      // 같은 주소에 다른 이름·전화번호로 업체를 하나 더 선언하면 Google이 같은 업체의 정보가 엇갈린다고 판단한다.
    ],
  }

  return (
    <html lang={lang} className="scroll-smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(businessJsonLd).replace(/</g, '\\u003c') }}
        />
      </head>
      <body className={`flex min-h-screen flex-col bg-ink text-bone ${notoKR.variable} ${notoSC.variable} ${notoJP.variable}`}>
        <ScrollReveal />
        <div className="sticky top-0 z-50">
          <AnnouncementBar dict={dict} lang={lang} />
          <Header dict={dict} lang={lang} />
        </div>
        <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
          <main className="flex-1">{children}</main>
        </div>
        <Footer dict={dict} lang={lang} />
        <FloatingCta lang={lang} />
      </body>
    </html>
  )
}
