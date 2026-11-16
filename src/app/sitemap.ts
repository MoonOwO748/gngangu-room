import type { MetadataRoute } from 'next'
import { locales } from '@/app/[lang]/dictionaries'
import { siteConfig } from '@/config/site'
import { getBlogPosts } from '@/lib/wordpress'

const BASE_URL = siteConfig.url

const staticPages = ['', '/pricing', '/events', '/howto', '/access', '/faq', '/reserve']

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // 블로그는 발행된 글이 있을 때만 등록한다. 글이 없으면 noindex 페이지라 사이트맵에서 뺀다.
  const posts = await getBlogPosts()
  const pages = posts.length > 0 ? [...staticPages, '/blog'] : staticPages
  return locales.flatMap((locale) =>
    pages.map((page) => ({
      url: `${BASE_URL}/${locale}${page}`,
      // 배포 시점을 알려 Googlebot이 바뀐 메타데이터를 다시 수집하도록 유도
      lastModified: new Date(),
      changeFrequency: (page === '' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
      priority: page === '' ? 1.0 : 0.8,
    }))
  )
}
