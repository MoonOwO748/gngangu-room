/**
 * WordPress Headless API Integration Module
 *
 * Supports both REST API (WP v2) and WPGraphQL endpoints.
 * Add NEXT_PUBLIC_WORDPRESS_URL in .env.local to activate live WP integration.
 */

export interface WPPost {
  id: string
  slug: string
  title: string
  excerpt: string
  content?: string
  date: string
  author?: string
  category?: string
  featuredImage?: string
  url?: string
  isDemo?: boolean
}

export interface WPReview {
  id: string
  authorName: string
  rating: number // 1 ~ 5
  date: string
  content: string
  visitType?: string
  isDemo?: boolean
}

const WP_URL = process.env.NEXT_PUBLIC_WORDPRESS_URL

interface WPRestPost {
  link?: string
  id: number
  slug: string
  title?: { rendered?: string }
  excerpt?: { rendered?: string }
  content?: { rendered?: string }
  date?: string
  _embedded?: {
    'wp:term'?: { name?: string }[][]
    'wp:featuredmedia'?: { source_url?: string }[]
  }
}

interface WPRestReview extends WPRestPost {
  acf?: { rating?: number | string; visit_type?: string }
}

/**
 * Fetch Blog Posts from WordPress REST API (Fast 3s timeout with fallback)
 */
export async function getBlogPosts(): Promise<WPPost[]> {
  if (WP_URL) {
    try {
      const res = await fetch(`${WP_URL}/wp-json/wp/v2/posts?_embed&per_page=10`, {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(3000), // 3s timeout to prevent page delay
      })
      if (res.ok) {
        const posts = await res.json()
        if (Array.isArray(posts) && posts.length > 0) {
          return posts.map((p: WPRestPost) => ({
            id: String(p.id),
            slug: p.slug,
            url: p.link && /^https?:\/\//i.test(p.link) ? p.link : undefined,
            title: p.title?.rendered || '',
            excerpt: p.excerpt?.rendered?.replace(/<[^>]+>/g, '') || '',
            content: p.content?.rendered || '',
            date: p.date?.split('T')[0] || '',
            category: p._embedded?.['wp:term']?.[0]?.[0]?.name || '가이드',
            featuredImage: p._embedded?.['wp:featuredmedia']?.[0]?.source_url || undefined,
          }))
        }
      }
    } catch {
      // Fallback to demo content on error or timeout
    }
  }

  // 워드프레스 글이 없으면 빈 목록을 돌려준다. 예시 글은 실제 콘텐츠로 오인될 수 있어 노출하지 않는다.
  return []
}

/**
 * Fetch Customer Reviews from WordPress or Fallback
 */
export async function getCustomerReviews(): Promise<WPReview[]> {
  if (WP_URL) {
    try {
      const res = await fetch(`${WP_URL}/wp-json/wp/v2/reviews?per_page=10`, {
        next: { revalidate: 60 },
        signal: AbortSignal.timeout(3000), // 3s timeout
      })
      if (res.ok) {
        const reviews = await res.json()
        if (Array.isArray(reviews) && reviews.length > 0) {
          return reviews.map((r: WPRestReview) => ({
            id: String(r.id),
            authorName: r.title?.rendered || '고객님',
            rating: Number(r.acf?.rating || 5),
            date: r.date?.split('T')[0] || '',
            content: r.content?.rendered?.replace(/<[^>]+>/g, '') || '',
            visitType: r.acf?.visit_type || '방문 고객',
          }))
        }
      }
    } catch {
      // Fallback to demo content on error or timeout
    }
  }

  // 실제 후기가 없으면 빈 목록을 돌려준다. 예시 후기는 방문자와 검색엔진의 신뢰를 떨어뜨린다.
  return []
}
