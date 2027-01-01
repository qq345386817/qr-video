import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const domain = 'https://qr-video.luopeike.com';
export const revisedOn = '2026-12-12';
export const languageTags = { en: 'en', 'zh-Hans': 'zh-CN', 'zh-Hant': 'zh-TW', 'de-DE': 'de-DE', 'es-ES': 'es-ES', ru: 'ru', ar: 'ar', hi: 'hi' };
export const ogLocales = { en: 'en_US', 'zh-Hans': 'zh_CN', 'zh-Hant': 'zh_TW', 'de-DE': 'de_DE', 'es-ES': 'es_ES', ru: 'ru_RU', ar: 'ar_SA', hi: 'hi_IN' };
export const routeFor = (locale, file = 'index.html') => `${locale === 'en' ? '/' : `/${locale}/`}${file === 'index.html' ? '' : file.replace(/\.html$/, '')}`;
export const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

export async function loadSiteContent(root) {
  const json = async (file) => JSON.parse(await readFile(path.join(root, file), 'utf8'));
  const [home, product, metadata, guides] = await Promise.all(['content/home.json', 'content/product.json', 'content/app-metadata.json', 'content/guides.json'].map(json));
  assert.deepEqual(Object.keys(product), Object.keys(metadata.locales));
  assert.deepEqual(Object.keys(home), Object.keys(product));
  const copy = Object.fromEntries(Object.entries(home).map(([locale, text]) => {
    const app = metadata.locales[locale];
    const details = product[locale];
    assert.ok(app && details, `Missing product copy ${locale}`);
    return [locale, { ...text, brand: app.name, title: details.title, accent: details.accent, lead: details.summary, faqs: details.faqs, footer: app.formerNameCopy }];
  }));
  return { copy, product, metadata, guides };
}

export function structuredData({ locale, file, title, description, copy, product, metadata, guide }) {
  const url = domain + routeFor(locale, file);
  const home = domain + routeFor(locale);
  const appId = `${domain}/#app`;
  const pageId = `${url}#webpage`;
  const isHome = file === 'index.html';
  const graph = [{ '@type': 'WebPage', '@id': pageId, url, name: title, description, inLanguage: languageTags[locale], about: { '@id': appId }, ...(file === 'privacy-policy.html' ? {} : { dateModified: revisedOn }) }];
  if (!isHome) graph.push({ '@type': 'BreadcrumbList', '@id': `${url}#breadcrumb`, itemListElement: [
    { '@type': 'ListItem', position: 1, name: copy.nav[0], item: home },
    { '@type': 'ListItem', position: 2, name: title, item: url }
  ] });
  if (isHome) {
    graph.push({ '@type': 'SoftwareApplication', '@id': appId, name: metadata.name, alternateName: 'QR Video Creator & Reader', identifier: '6504264474', applicationCategory: 'MultimediaApplication', operatingSystem: 'iOS, iPadOS, macOS, Android', inLanguage: languageTags[locale], url: home, description, image: `${domain}/favicon/android-chrome-512x512.png`, downloadUrl: 'https://apps.apple.com/app/id6504264474', sameAs: 'https://apps.apple.com/app/id6504264474', featureList: metadata.sections.map(([, body]) => body) });
    graph.push({ '@type': 'WebSite', '@id': `${domain}/#website`, name: metadata.name, url: domain + '/', inLanguage: Object.values(languageTags) });
    graph[0].isPartOf = { '@id': `${domain}/#website` };
  }
  if (isHome) {
    graph.push({ '@type': 'FAQPage', '@id': `${url}#questions`, isPartOf: { '@id': pageId }, inLanguage: languageTags[locale], mainEntity: product.faqs.map(([question, answer]) => ({ '@type': 'Question', name: question, acceptedAnswer: { '@type': 'Answer', text: answer } })) });
  }
  if (guide?.steps) {
    graph.push({ '@type': 'HowTo', '@id': `${url}#steps`, name: guide.heading, description: guide.lead, inLanguage: 'en', step: guide.steps.map((text, index) => ({ '@type': 'HowToStep', position: index + 1, text, url: `${url}#step-${index + 1}` })) });
  }
  return { '@context': 'https://schema.org', '@graph': graph };
}

export function replaceSearchMetadata(html, { locale, file, copy, product, metadata, guide }) {
  const oldTitle = html.match(/<title>([\s\S]*?)<\/title>/)?.[1];
  const oldDescription = html.match(/<meta name="description" content="([^"]*)">/)?.[1];
  const title = guide?.title || (file === 'index.html' ? `${metadata.name} | ${metadata.subtitle}` : file === 'privacy-policy.html' ? oldTitle : `${metadata.name} | ${copy.nav[file === 'help.html' ? 1 : 2]}`);
  const description = guide?.description || (file === 'index.html' ? product.summary : file === 'privacy-policy.html' ? oldDescription : file === 'help.html' ? product.helpSummary : product.supportSummary);
  assert.ok(title && description, `Missing search text ${locale}/${file}`);
  const start = html.indexOf('<head>');
  const end = html.indexOf('</head>');
  assert.ok(start >= 0 && end > start);
  let head = html.slice(start + 6, end)
    .replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>\s*/g, '')
    .replace(/<title>[\s\S]*?<\/title>\s*/g, '')
    .replace(/<meta\s+(?:name|property)="(?:description|keywords|og:(?:title|description|site_name|locale(?::alternate)?)|twitter:(?:title|description)|article:(?:published_time|modified_time))"[^>]*>\s*/g, '');
  const metas = [
    `<title>${escapeHTML(title)}</title>`,
    `<meta name="description" content="${escapeHTML(description)}">`,
    `<meta property="og:title" content="${escapeHTML(title)}">`,
    `<meta property="og:description" content="${escapeHTML(description)}">`,
    `<meta property="og:site_name" content="${escapeHTML(metadata.name)}">`,
    `<meta property="og:locale" content="${ogLocales[locale]}">`,
    ...(!guide ? Object.keys(ogLocales).filter((other) => other !== locale).map((other) => `<meta property="og:locale:alternate" content="${ogLocales[other]}">`) : []),
    `<meta name="twitter:title" content="${escapeHTML(title)}">`,
    `<meta name="twitter:description" content="${escapeHTML(description)}">`,
    ...(guide ? [`<meta property="article:modified_time" content="${revisedOn}T00:00:00+08:00">`] : []),
    `<script type="application/ld+json">\n${JSON.stringify(structuredData({ locale, file, title, description, copy, product, metadata, guide }), null, 2).replace(/</g, '\\u003c')}\n  </script>`
  ];
  head = '\n  ' + head.trim() + '\n  ' + metas.join('\n  ') + '\n';
  return html.slice(0, start + 6) + head + html.slice(end);
}
