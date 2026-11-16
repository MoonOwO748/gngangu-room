import { createPageMetadata } from '@/lib/seo'
import { notFound } from 'next/navigation'
import Link from 'next/link'
import { hasLocale, getDictionary } from '../dictionaries'
import { getBlogPosts } from '@/lib/wordpress'
import { siteConfig } from '@/config/site'

const baseMetadata = createPageMetadata('blog')

// 발행된 글이 없으면 빈 목록 페이지가 색인되지 않도록 noindex로 둔다.
export async function generateMetadata(props: { params: Promise<{ lang: string }> }) {
  const metadata = await baseMetadata(props)
  const posts = await getBlogPosts()
  return posts.length > 0 ? metadata : { ...metadata, robots: { index: false, follow: true } }
}

const blogCopy: Record<string, { h1: string; intro: string; empty: string }> = {
  ko: {
    h1: '강남 하퍼 소식 & 블로그',
    intro: '강남 하이퍼블릭 이용 정보부터 주대 할인 혜택, 비즈니스 접대 노하우까지 강남 하퍼의 소식을 확인해 보세요.',
    empty: '새 글을 준비하고 있습니다. 요금과 예약은 전화나 카카오톡으로 바로 문의해 주세요.',
  },
  en: {
    h1: 'Gangnam Hyper Public Blog & News',
    intro: 'Guides to Gangnam hyper public karaoke, table charge discounts and business hosting tips.',
    empty: 'New articles are on the way. For prices and reservations, please call or message us.',
  },
  zh: {
    h1: '江南高级KTV 博客与资讯',
    intro: '江南高级KTV消费攻略、酒水费优惠和商务接待技巧。',
    empty: '新文章正在准备中。价格与预约请直接致电或发送消息咨询。',
  },
  ja: {
    h1: '江南ハイパーパブリック ブログ・お知らせ',
    intro: '江南ハイパーパブリックの利用ガイド、飲み代割引、接待のコツをお届けします。',
    empty: '新しい記事を準備中です。料金・ご予約はお電話またはメッセージでお問い合わせください。',
  },
}

interface Props {
  params: Promise<{ lang: string }>
}

export default async function BlogPage({ params }: Props) {
  const { lang } = await params
  if (!hasLocale(lang)) notFound()

  const dict = await getDictionary(lang)
  const posts = await getBlogPosts()
  const c = blogCopy[lang] ?? blogCopy.ko

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-10 sm:px-8 md:px-12 lg:px-16 md:py-16">
      {/* Page Header Hero */}
      <section className="glass-card relative overflow-hidden rounded-3xl p-8 md:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-20 -top-20 h-[300px] w-[300px] rounded-full opacity-20 blur-[80px]"
          style={{ background: 'var(--accent)' }}
        />

        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-3">
            <span className="accent-line" />
            <span className="text-xs font-semibold uppercase tracking-[0.2em]" style={{ color: 'var(--accent)' }}>
              BLOG & NEWS
            </span>
          </div>

          <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl md:text-5xl lg:text-6xl" style={{ color: 'var(--bone)' }}>
            {c.h1}
          </h1>

          <p className="mt-4 text-sm leading-relaxed md:text-base" style={{ color: 'var(--bone-dim)' }}>
            {c.intro}
          </p>
        </div>
      </section>

      {posts.length === 0 && (
        <p className="mt-6 text-sm text-bone-dim">{c.empty}</p>
      )}

      {/* Blog Cards Grid */}
      <section className="mt-12 md:mt-16">
        <div className="grid gap-6 md:grid-cols-3">
          {posts.map((post) => (
            <article
              key={post.id}
              className="glass-card group flex flex-col justify-between overflow-hidden rounded-2xl p-6 md:p-8"
            >
              <div>
                <div className="flex items-center justify-between">
                  <span
                    className="rounded-lg px-3 py-1 text-[11px] font-bold uppercase tracking-wider"
                    style={{
                      background: 'rgba(212,149,106,0.12)',
                      color: 'var(--accent-bright)',
                      border: '1px solid rgba(212,149,106,0.2)',
                    }}
                  >
                    {post.category || '가이드'}
                  </span>
                  <span className="text-xs text-bone-mute">{post.date}</span>
                </div>

                <h2 className="mt-4 text-xl font-bold tracking-tight text-bone group-hover:text-accent transition-colors">
                  {post.title}
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-bone-dim line-clamp-3">
                  {post.excerpt}
                </p>
              </div>

              <div className="mt-6 border-t pt-4 border-white/5 flex items-center justify-between">
                {post.url ? (
                  <a href={post.url} className="text-xs font-semibold text-accent" aria-label={`${post.title} 자세히 읽기`}>
                    자세히 읽기 →
                  </a>
                ) : (
                  <span className="text-xs text-bone-dim">요약 안내</span>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>


      {/* CTA Box */}
      <section
        className="glass-card mt-16 overflow-hidden rounded-3xl p-8 text-center md:mt-20 md:p-12"
        style={{ borderColor: 'rgba(212,149,106,0.3)', background: 'linear-gradient(135deg, rgba(212,149,106,0.08), rgba(155,122,173,0.08))' }}
      >
        <h2 className="text-2xl font-extrabold md:text-4xl" style={{ color: 'var(--bone)' }}>
          {dict.cta.title}
        </h2>
        <p className="mt-3 text-sm" style={{ color: 'var(--bone-dim)' }}>
          {dict.cta.subtitle}
        </p>

        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={`tel:${siteConfig.phoneRaw}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl px-8 py-4 text-sm font-semibold transition-all hover:scale-[1.02] hover:brightness-110 sm:min-w-[180px]"
            style={{
              background: 'linear-gradient(135deg, var(--accent), var(--accent-bright))',
              color: 'var(--ink)',
              boxShadow: '0 8px 24px -8px rgba(212,149,106,0.35)',
            }}
          >
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.13 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 3.07 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z" />
            </svg>
            {siteConfig.phone}
          </a>
          <Link
            href={`/${lang}/reserve`}
            className="inline-flex items-center justify-center rounded-xl border px-8 py-4 text-sm font-medium transition-all hover:scale-[1.02] hover:border-white/20 hover:bg-white/5 sm:min-w-[180px]"
            style={{ borderColor: 'var(--border)', color: 'var(--bone)' }}
          >
            {dict.cta.online} ➔
          </Link>
        </div>
      </section>
    </div>
  )
}
