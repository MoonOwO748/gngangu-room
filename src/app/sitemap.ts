import type { MetadataRoute } from 'next'
import { locales } from '@/app/[lang]/dictionaries'
import { siteConfig } from '@/config/site'

const BASE_URL = siteConfig.url

const staticPages = ['', '/pricing', '/events', '/howto', '/access', '/faq', '/reserve', '/blog']

export default function sitemap(): MetadataRoute.Sitemap {
  return locales.flatMap((locale) =>
    staticPages.map((page) => ({
      url: `${BASE_URL}/${locale}${page}`,
      // 배포 시점을 알려 Googlebot이 바뀐 메타데이터를 다시 수집하도록 유도
      lastModified: new Date(),
      changeFrequency: (page === '' ? 'weekly' : 'monthly') as 'weekly' | 'monthly',
      priority: page === '' ? 1.0 : 0.8,
    }))
  )
}
