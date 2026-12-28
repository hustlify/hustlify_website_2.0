// Runs after the Vite builds: writes one HTML file per page, a real 404 page and the sitemap.
import { mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { pathToFileURL } from 'node:url';

const dist = path.resolve('dist');
const server = path.resolve('dist-ssr/entry-server.js');
const { render, SITE, PAGES, NOT_FOUND, NEXT_BATCH, GOOGLE_LISTING, faqData, schema } = await import(pathToFileURL(server).href);

schema.find((node) => node['@type'] === 'Course').hasCourseInstance.startDate = NEXT_BATCH.iso;

const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
const ofType = (...types) => schema.filter((node) => types.includes(node['@type']));

function schemaFor(page) {
  if (page.noindex) return null;
  if (page.path === '/sales-training-companies-india/') return schema;
  if (page.article) {
    const url = SITE + page.path;
    return [
      ...ofType('EducationalOrganization'),
      {
        '@type': 'BlogPosting',
        '@id': `${url}#article`,
        headline: page.article.title,
        description: page.description,
        image: `${SITE}/images/hustlify-banner.jpg`,
        datePublished: page.article.date,
        dateModified: page.article.updated ?? page.article.date,
        inLanguage: 'en-IN',
        author: { '@id': `${SITE}/#organization` },
        publisher: { '@id': `${SITE}/#organization` },
        mainEntityOfPage: url,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [['Home', '/'], ['Blog', '/blog/'], [page.article.title, page.path]].map(([name, path], i) => ({
          '@type': 'ListItem',
          position: i + 1,
          name,
          item: SITE + path,
        })),
      },
    ];
  }
  const graph = structuredClone(ofType('EducationalOrganization', 'Course', 'LocalBusiness', 'Product'));
  if (page.path === '/') {
    const [faq] = structuredClone(ofType('FAQPage'));
    faq.mainEntity.push(
      ...faqData.map(({ question, answer }) => ({
        '@type': 'Question',
        name: question,
        acceptedAnswer: { '@type': 'Answer', text: answer },
      })),
    );
    graph.push(faq);
  }
  if (page.path === '/about/') {
    Object.assign(graph.find((node) => node['@type'] === 'LocalBusiness'), {
      geo: { '@type': 'GeoCoordinates', latitude: GOOGLE_LISTING.latitude, longitude: GOOGLE_LISTING.longitude },
      hasMap: GOOGLE_LISTING.url,
      openingHours: 'Mo-Sa 10:00-18:00',
    });
  }
  return graph;
}

function head(page) {
  const url = SITE + page.path;
  const image = `${SITE}/images/hustlify-banner.jpg`;
  const [title, description] = [esc(page.title), esc(page.description)];
  const graph = schemaFor(page);
  return [
    `<title>${title}</title>`,
    `<meta name="description" content="${description}" />`,
    `<meta name="robots" content="${page.noindex ? 'noindex, follow' : 'index, follow'}" />`,
    page !== NOT_FOUND && `<link rel="canonical" href="${url}" />`,
    `<meta property="og:title" content="${title}" />`,
    `<meta property="og:description" content="${description}" />`,
    `<meta property="og:type" content="${page.article ? 'article' : 'website'}" />`,
    `<meta property="og:url" content="${url}" />`,
    '<meta property="og:site_name" content="Hustlify Sales School" />',
    `<meta property="og:image" content="${image}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${title}" />`,
    `<meta name="twitter:description" content="${description}" />`,
    `<meta name="twitter:image" content="${image}" />`,
    graph &&
      `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')}</script>`,
  ]
    .filter(Boolean)
    .join('\n    ');
}

const template = await readFile(path.join(dist, 'index.html'), 'utf8');
for (const marker of ['<!--seo-head-->', '<!--app-html-->']) {
  if (!template.includes(marker)) throw new Error(`index.html is missing ${marker}`);
}

for (const page of [...PAGES, NOT_FOUND]) {
  const body = await render(page.path);
  const html = template.replace('<!--seo-head-->', () => head(page)).replace('<!--app-html-->', () => body);
  const file = page === NOT_FOUND ? path.join(dist, '404.html') : path.join(dist, page.path, 'index.html');
  await mkdir(path.dirname(file), { recursive: true });
  await writeFile(file, html);
}

const urls = PAGES.filter((page) => !page.noindex).map((page) => {
  const lastmod = page.article && (page.article.updated ?? page.article.date);
  return `  <url><loc>${SITE}${page.path}</loc>${lastmod ? `<lastmod>${lastmod}</lastmod>` : ''}</url>`;
});
await writeFile(
  path.join(dist, 'sitemap.xml'),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`,
);
await rm(path.resolve('dist-ssr'), { recursive: true, force: true });
console.log(`Prerendered ${PAGES.length} pages, 404.html and sitemap.xml (${urls.length} URLs)`);
process.exit(0);
