// ─────────────────────────────────────────────────────────────
// Google search setup, built from src/shared/config.js so the
// details are typed once.
//  - adds the gym's details in the format Google reads (schema.org
//    ExerciseGym: name, area, opening hours, social pages)
//  - adds share tags, so a link posted on WhatsApp or Facebook
//    shows a title, text and picture
//  - writes robots.txt (keeps the dashboard out of Google) and,
//    once GYM.url is set, sitemap.xml
//
// DEMO=1 npm run build makes the public showcase copy instead:
// Google is told not to list it, the gym's details are left out,
// and every page carries a small "concept demo" label, so it can
// never pass for the gym's official site.
// ─────────────────────────────────────────────────────────────
import { GYM } from './src/shared/config.js'

const DEMO = process.env.DEMO === '1'
// On phones it sits above the dashboard's bottom tab bar, centred.
const BADGE = `<style>.demo-badge{position:fixed;left:16px;bottom:16px;z-index:2147483647;margin:0;padding:8px 16px;border-radius:999px;background:rgba(10,14,21,.82);color:#eaf2f8;font:600 13px/1.4 system-ui,sans-serif;pointer-events:none;white-space:nowrap}@media (max-width:900px){.demo-badge{left:50%;transform:translateX(-50%);bottom:calc(92px + env(safe-area-inset-bottom));font-size:11px;padding:6px 12px}}</style>
<p class="demo-badge" lang="ar" dir="rtl">نسخة تجريبية للعرض، وليست موقع النادي الرسمي</p>`

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
const hh = (h) => `${String(h).padStart(2, '0')}:00`
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

// Days that share the same hours go in one entry.
function openingHours() {
  const groups = new Map()
  DAYS.forEach((day, i) => {
    const h = GYM.hours[i]
    if (!h) return
    const key = h.join('-')
    if (!groups.has(key)) groups.set(key, { '@type': 'OpeningHoursSpecification', dayOfWeek: [], opens: hh(h[0]), closes: hh(h[1]) })
    groups.get(key).dayOfWeek.push(day)
  })
  return [...groups.values()]
}

function gymData(description) {
  const data = {
    '@context': 'https://schema.org',
    '@type': 'ExerciseGym',
    name: 'نادي المالكي الرياضي',
    alternateName: ['Malki Gym', GYM.name],
    description,
    address: { '@type': 'PostalAddress', addressLocality: 'دمشق', addressRegion: 'المالكي', addressCountry: 'SY' },
    openingHoursSpecification: openingHours(),
    sameAs: [GYM.instagram, GYM.facebook].filter(Boolean),
  }
  if (GYM.phone) data.telephone = GYM.phone
  if (GYM.url) Object.assign(data, { url: `${GYM.url}/`, image: `${GYM.url}/hero.jpg` })
  return data
}

export default function seo() {
  return {
    name: 'malki-seo',
    transformIndexHtml: {
      order: 'post',
      handler(html, ctx) {
        if (DEMO) {
          if (!html.includes('name="robots"')) html = html.replace('</head>', `  <meta name="robots" content="noindex, nofollow">\n</head>`)
          return html.replace('</body>', `${BADGE}\n</body>`)
        }
        if (!/index\.html$/.test(ctx.filename)) return html // the dashboard keeps its noindex and nothing else
        const title = html.match(/<title>([^<]*)<\/title>/)[1]
        const description = html.match(/<meta name="description" content="([^"]*)"/)[1]
        const tags = [
          `<meta property="og:type" content="website">`,
          `<meta property="og:locale" content="ar_SY">`,
          `<meta property="og:site_name" content="نادي المالكي الرياضي">`,
          `<meta property="og:title" content="${esc(title)}">`,
          `<meta property="og:description" content="${esc(description)}">`,
          `<meta name="twitter:card" content="summary_large_image">`,
        ]
        if (GYM.url) tags.push(
          `<link rel="canonical" href="${GYM.url}/">`,
          `<meta property="og:url" content="${GYM.url}/">`,
          `<meta property="og:image" content="${GYM.url}/hero.jpg">`,
        )
        const json = JSON.stringify(gymData(description), null, 2).replace(/</g, '\\u003c')
        tags.push(`<script type="application/ld+json">\n${json}\n</script>`)
        return html.replace('</head>', `  ${tags.join('\n  ')}\n</head>`)
      },
    },
    generateBundle() {
      if (DEMO) {
        this.emitFile({ type: 'asset', fileName: 'robots.txt', source: 'User-agent: *\nDisallow: /\n' })
        return
      }
      const robots = ['User-agent: *', 'Disallow: /dashboard.html', 'Allow: /']
      if (GYM.url) robots.push('', `Sitemap: ${GYM.url}/sitemap.xml`)
      this.emitFile({ type: 'asset', fileName: 'robots.txt', source: robots.join('\n') + '\n' })
      if (GYM.url) {
        const today = new Date().toISOString().slice(0, 10)
        this.emitFile({
          type: 'asset',
          fileName: 'sitemap.xml',
          source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${GYM.url}/</loc><lastmod>${today}</lastmod></url>\n</urlset>\n`,
        })
      }
    },
  }
}
