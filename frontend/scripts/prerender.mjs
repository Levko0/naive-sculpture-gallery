import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const toAbsolute = (p) => path.resolve(__dirname, '..', p);

const template = fs.readFileSync(toAbsolute('dist/index.html'), 'utf-8');
const { render } = await import(toAbsolute('dist-ssr/entry-server.js'));

// Public site URL. Override with SITE_URL env var if needed.
const DOMAIN = (process.env.SITE_URL || 'https://zhurayev.com').replace(/\/$/, '');

// Read sculptures from live API if available (optional, falls back to mockData.ts)
let sculptures = [];
if (process.env.API_URL || process.env.SYNC_LIVE_API === '1') {
  const apiUrl = (process.env.API_URL || `${DOMAIN}/api/sculptures`).replace(/\/$/, '');
  try {
    const resp = await fetch(apiUrl, { signal: AbortSignal.timeout(5000) });
    if (resp.ok) {
      const liveData = await resp.json();
      if (Array.isArray(liveData) && liveData.length > 0) {
        sculptures = liveData;
        console.log(`✓ Loaded ${sculptures.length} sculptures from live API (${apiUrl})`);
      }
    }
  } catch (err) {
    console.warn(`Could not fetch live sculptures from ${apiUrl}, falling back to mockData.ts:`, err.message);
  }
}

if (sculptures.length === 0) {
  const mockFile = fs.readFileSync(toAbsolute('src/services/mockData.ts'), 'utf-8');
  const jsonMatch = mockFile.match(/INITIAL_MOCK_SCULPTURES:\s*Sculpture\[\]\s*=\s*(\[[\s\S]*?\]);/);
  if (jsonMatch) {
    try {
      sculptures = JSON.parse(jsonMatch[1]);
    } catch {
      console.warn('Failed to parse mockData as JSON, using fallback regex');
    }
  }
}

// Read event posts from eventsData.ts
let eventPosts = [];
try {
  const eventsFile = fs.readFileSync(toAbsolute('src/data/eventsData.ts'), 'utf-8');
  const eventsMatch = eventsFile.match(/EVENT_POSTS:\s*EventPost\[\]\s*=\s*(\[[\s\S]*?\]);/);
  if (eventsMatch) {
    eventPosts = JSON.parse(eventsMatch[1]);
  }
} catch (err) {
  console.warn('Could not parse eventsData.ts:', err.message);
}

// Parse JPEG width/height from file buffer (SOF0/SOF2 markers)
function getJpegDimensions(filePath) {
  try {
    const buf = fs.readFileSync(filePath);
    let i = 2; // skip 0xFFD8
    while (i + 9 < buf.length) {
      if (buf[i] !== 0xff) {
        i++;
        continue;
      }
      const marker = buf[i + 1];
      if (marker === 0xc0 || marker === 0xc2) {
        const height = buf.readUInt16BE(i + 5);
        const width = buf.readUInt16BE(i + 7);
        return { width, height };
      }
      if (marker === 0xd9 || marker === 0xda) break;
      const len = buf.readUInt16BE(i + 2);
      i += 2 + len;
    }
  } catch {
    // ignore
  }
  return null;
}

// Social preview image: prefer a JPEG from /og/ (universally supported by Telegram, Viber, WhatsApp, Facebook)
function toOgImage(imagePath) {
  if (!imagePath) imagePath = '/sculptures/anhelyk.webp';
  if (imagePath.startsWith('http')) return { url: imagePath, type: null, width: null, height: null };
  const base = path.basename(imagePath).replace(/\.(webp|png|jpe?g)$/i, '');
  const ogRel = `/og/${base}.jpg`;
  const ogAbs = toAbsolute(`dist${ogRel}`);
  if (fs.existsSync(ogAbs)) {
    const dims = getJpegDimensions(ogAbs);
    return {
      url: `${DOMAIN}${ogRel}`,
      type: 'image/jpeg',
      width: dims?.width || null,
      height: dims?.height || null,
    };
  }
  return { url: `${DOMAIN}${imagePath}`, type: null, width: null, height: null };
}

const routes = [
  {
    url: '/',
    title: "Рустам Жураєв | Галерея наївної кам'яної скульптури",
    description: "Онлайн-галерея оригінальних кам'яних скульптур Рустама Жураєва у традиції українського наїву. Пісковик, мармур, базальт, габро — унікальні авторські екземпляри.",
    image: '/sculptures/anhelyk.webp',
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": "Рустам Жураєв",
      "jobTitle": "Скульптор",
      "description": "Скульптор у традиції українського наївного мистецтва. Оригінальна авторська кам'яна пластика ручної роботи.",
      "url": `${DOMAIN}/`,
      "sameAs": [
        "https://t.me/zhsculptures",
        "https://www.youtube.com/watch?v=2qI5Dl5ZJ5o"
      ]
    }
  },
  {
    url: '/archive',
    title: "Колекційний архів робіт | Рустам Жураєв",
    description: "Архів кам'яних скульптур Рустама Жураєва, що знайшли свій дім у приватних колекціях. Можливість замовити авторську варіацію твору.",
    image: '/sculptures/anhelyk.webp',
  },
  {
    url: '/events',
    title: "Події та проєкти | Рустам Жураєв",
    description: "Події, виставки, різдвяні вертепи та нові проєкти скульптурної майстерні Рустама Жураєва у Львові.",
    image: eventPosts[0]?.photos?.[0]?.url || '/sculptures/anhelyk.webp',
  },
  {
    url: '/about',
    title: "Про автора — Рустам Жураєв | Наївна скульптура",
    description: "Біографія та творчий шлях скульптора Рустама Жураєва. Праця з диким каменем, виставка «Першообрази» у Львові, філософія наївного мистецтва.",
    image: '/author/rustam-zhuraiev.webp',
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Person",
      "name": "Рустам Жураєв",
      "jobTitle": "Скульптор",
      "description": "Український скульптор у стилі наївного мистецтва. Персональні кам'яні скульптури, виставка Першообрази у Львові.",
      "url": `${DOMAIN}/about`,
      "image": `${DOMAIN}/author/rustam-zhuraiev.webp`,
      "sameAs": [
        "https://t.me/zhsculptures",
        "https://www.youtube.com/watch?v=2qI5Dl5ZJ5o",
        "https://risu.ua/pershoobrazi-u-lvovi-predstavlena-vistavka-skulptur-rustama-zhurayeva_n165335",
        "https://lvivskansen.org/skulptor-i-likar-art-balachka-na-bambetli-pro-dva-mystecztva-rustama-zhurayeva/",
        "https://www.youtube.com/watch?v=EaZwdiVL7Tg"
      ]
    }
  },
  {
    url: '/contact',
    title: "Контакти майстерні | Рустам Жураєв",
    description: "Зв'яжіться зі скульптором Рустамом Жураєвим у Telegram або електронною поштою для придбання та узгодження доставки кам'яних скульптур.",
    image: '/sculptures/anhelyk.webp',
  },
  {
    url: '/404',
    title: "Сторінку не знайдено (404) | Рустам Жураєв",
    description: "Сторінку не знайдено в онлайн-галереї Рустама Жураєва.",
    noindex: true,
  }
];

// Add each sculpture
for (const s of sculptures) {
  const sculptureUrl = `${DOMAIN}/sculpture/${s.slug}`;
  routes.push({
    url: `/sculpture/${s.slug}`,
    title: `${s.title_ua} | Рустам Жураєв`,
    description: `${s.title_ua} (${s.year}) — ${s.edition_ua || 'унікальний оригінал'}. ${s.material_ua}.`,
    image: s.photos?.[0]?.url || '/sculptures/anhelyk.webp',
    type: 'article',
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "VisualArtwork",
          "name": s.title_ua,
          "alternateName": s.title_en,
          "url": sculptureUrl,
          "artist": {
            "@type": "Person",
            "name": "Рустам Жураєв",
            "url": `${DOMAIN}/about`
          },
          "artMedium": s.material_ua,
          "artform": "Sculpture",
          "image": s.photos?.[0]?.url ? (s.photos[0].url.startsWith('http') ? s.photos[0].url : `${DOMAIN}${s.photos[0].url}`) : undefined,
          "width": {
            "@type": "Distance",
            "name": `${s.dimensions?.width_cm || ''} см`
          },
          "height": {
            "@type": "Distance",
            "name": `${s.dimensions?.height_cm || ''} см`
          },
          "depth": {
            "@type": "Distance",
            "name": `${s.dimensions?.depth_cm || ''} см`
          }
        },
        {
          "@type": "BreadcrumbList",
          "itemListElement": [
            {
              "@type": "ListItem",
              "position": 1,
              "name": "Галерея",
              "item": `${DOMAIN}/`
            },
            {
              "@type": "ListItem",
              "position": 2,
              "name": s.title_ua,
              "item": sculptureUrl
            }
          ]
        }
      ]
    }
  });
}

// Add each event post
for (const post of eventPosts) {
  const postUrl = `${DOMAIN}/events/${post.slug}`;
  routes.push({
    url: `/events/${post.slug}`,
    title: `${post.title_ua} | Рустам Жураєв`,
    description: post.excerpt_ua,
    image: post.photos?.[0]?.url || '/sculptures/anhelyk.webp',
    type: 'article',
    jsonLd: {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": post.title_ua,
      "description": post.excerpt_ua,
      "datePublished": post.date,
      "url": postUrl,
      "author": {
        "@type": "Person",
        "name": "Рустам Жураєв",
        "url": `${DOMAIN}/about`
      },
      "image": post.photos?.[0]?.url ? `${DOMAIN}${post.photos[0].url}` : undefined
    }
  });
}

// Clean template from default static meta tags to avoid duplication
let cleanTemplate = template
  .replace(/<title>.*?<\/title>/, '<!--TITLE-->')
  .replace(/<meta name="description".*?\/>/g, '')
  .replace(/<link rel="canonical".*?\/>/g, '')
  .replace(/<meta property="og:.*?\/>/g, '')
  .replace(/<meta name="twitter:.*?\/>/g, '')
  .replace(/<script type="application\/ld\+json">.*?<\/script>/gs, '');

console.log(`Starting SSG Pre-rendering for ${routes.length} pages...`);

for (const route of routes) {
  const { html: appHtml } = render(route.url);

  let pageHtml = cleanTemplate.replace(
    '<div id="root"></div>',
    `<div id="root">${appHtml}</div>`
  );

  // Replace Title
  pageHtml = pageHtml.replace('<!--TITLE-->', `<title>${route.title}</title>`);

  // Build Head tags
  const canonicalUrl = `${DOMAIN}${route.url === '/' ? '' : route.url}`;
  const og = toOgImage(route.image);
  const imageUrl = og.url;

  let headTags = `
    <link rel="canonical" href="${canonicalUrl}" />
    <meta name="description" content="${route.description.replace(/"/g, '&quot;')}" />
    <meta property="og:title" content="${route.title.replace(/"/g, '&quot;')}" />
    <meta property="og:description" content="${route.description.replace(/"/g, '&quot;')}" />
    <meta property="og:image" content="${imageUrl}" />${og.type ? `
    <meta property="og:image:type" content="${og.type}" />` : ''}${og.width && og.height ? `
    <meta property="og:image:width" content="${og.width}" />
    <meta property="og:image:height" content="${og.height}" />` : ''}
    <meta property="og:locale" content="uk_UA" />
    <meta property="og:url" content="${canonicalUrl}" />
    <meta property="og:type" content="${route.type || 'website'}" />
    <meta property="og:site_name" content="Рустам Жураєв | Галерея наївного мистецтва" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${route.title.replace(/"/g, '&quot;')}" />
    <meta name="twitter:description" content="${route.description.replace(/"/g, '&quot;')}" />
    <meta name="twitter:image" content="${imageUrl}" />
  `;

  if (route.noindex) {
    headTags += `\n    <meta name="robots" content="noindex, nofollow" />`;
  }

  if (route.jsonLd) {
    headTags += `\n    <script id="seo-structured-data" type="application/ld+json">${JSON.stringify(route.jsonLd)}</script>`;
  }

  // Inject before </head>
  pageHtml = pageHtml.replace('</head>', `${headTags}\n  </head>`);

  // Target path
  let filePath;
  if (route.url === '/') {
    filePath = toAbsolute('dist/index.html');
  } else if (route.url === '/404') {
    filePath = toAbsolute('dist/404.html');
  } else {
    const routeDir = toAbsolute(`dist${route.url}`);
    if (!fs.existsSync(routeDir)) {
      fs.mkdirSync(routeDir, { recursive: true });
    }
    filePath = path.join(routeDir, 'index.html');
  }

  fs.writeFileSync(filePath, pageHtml, 'utf-8');
  console.log(`✓ Pre-rendered: ${route.url} -> ${path.relative(toAbsolute('dist'), filePath)} (${(pageHtml.length / 1024).toFixed(1)} KB)`);
}

// Generate sitemap.xml and robots.txt for the current DOMAIN
const today = new Date().toISOString().slice(0, 10);
const sitemapEntries = routes
  .filter((r) => !r.noindex)
  .map((r) => {
    const loc = `${DOMAIN}${r.url === '/' ? '/' : r.url}`;
    const priority = r.url === '/' ? '1.0' : r.url.startsWith('/sculpture/') ? '0.9' : '0.8';
    return `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <priority>${priority}</priority>\n  </url>`;
  })
  .join('\n');
fs.writeFileSync(
  toAbsolute('dist/sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries}\n</urlset>\n`,
  'utf-8'
);
fs.writeFileSync(
  toAbsolute('dist/robots.txt'),
  `User-agent: *\nAllow: /\nDisallow: /admin\n\nSitemap: ${DOMAIN}/sitemap.xml\n`,
  'utf-8'
);
console.log(`✓ Generated sitemap.xml and robots.txt for ${DOMAIN}`);

console.log('SSG Pre-rendering completed successfully!');
