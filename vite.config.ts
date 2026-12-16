import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv, type Plugin } from 'vite'
import { pageMeta, type PageMeta } from './src/content/meta.ts'

const escapeHtml = (s: string) =>
  s.replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')

/**
 * Per-page meta without a server. index.html carries __PAGE_TITLE__, __PAGE_DESCRIPTION__,
 * __PAGE_URL__ and __SITE_URL__, filled for "/" in dev and build. The build then writes one more
 * HTML file per other page (menu.html: the same app and assets, with its own title, description,
 * canonical and og/twitter tags; Vercel serves it at /menu through cleanUrls), plus robots.txt and
 * sitemap.xml. Absolute URLs come from VITE_SITE_URL (.env).
 */
function pageMetaPlugin(siteUrl: string): Plugin {
  const home = pageMeta['/']
  const pageUrl = (path: string) => `${siteUrl}${path}`

  return {
    name: 'page-meta',
    // 'pre': Vite's own HTML pass rewrites relative URLs in meta[og:image] etc. (in dev, on
    // non-root pages it prefixes "/"), so it must see the finished absolute URLs, not placeholders.
    transformIndexHtml: {
      order: 'pre',
      handler: (html) =>
        html
          .replaceAll('__PAGE_TITLE__', escapeHtml(home.title))
          .replaceAll('__PAGE_DESCRIPTION__', escapeHtml(home.description))
          .replaceAll('__PAGE_URL__', pageUrl('/'))
          .replaceAll('__SITE_URL__', siteUrl),
    },
    // Last, so index.html in the bundle is final (asset URLs resolved): other pages copy it and
    // swap Home's values for their own.
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const index = bundle['index.html']
        if (index?.type !== 'asset') throw new Error('page-meta: no index.html in the bundle')
        const homeHtml = String(index.source)
        for (const [path, meta] of Object.entries(pageMeta) as [string, PageMeta][]) {
          if (path === '/') continue
          const html = homeHtml
            .replaceAll(escapeHtml(home.title), escapeHtml(meta.title))
            .replaceAll(escapeHtml(home.description), escapeHtml(meta.description))
            .replaceAll(`"${pageUrl('/')}"`, `"${pageUrl(path)}"`)
          this.emitFile({ type: 'asset', fileName: `${path.slice(1)}.html`, source: html })
        }

        this.emitFile({
          type: 'asset',
          fileName: 'robots.txt',
          source: `User-agent: *\nAllow: /\n\nSitemap: ${siteUrl}/sitemap.xml\n`,
        })
        const today = new Date().toISOString().slice(0, 10)
        const urls = Object.keys(pageMeta)
          .map((path) => `  <url>\n    <loc>${pageUrl(path)}</loc>\n    <lastmod>${today}</lastmod>\n  </url>`)
          .join('\n')
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
        })
      },
    },
  }
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const siteUrl = (loadEnv(mode, process.cwd(), 'VITE_').VITE_SITE_URL ?? '').replace(/\/$/, '')
  if (!siteUrl) throw new Error('VITE_SITE_URL is not set (see .env)')

  return {
    plugins: [react(), tailwindcss(), pageMetaPlugin(siteUrl)],
    build: {
      // Images stay files, never base64 in the JS: the smallest srcset variants are only 1–2 KB.
      assetsInlineLimit: (file) => (file.endsWith('.webp') ? false : undefined),
    },
  }
})
