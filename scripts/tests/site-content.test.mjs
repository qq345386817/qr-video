import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile, readdir } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSiteContent, escapeHTML, replaceSearchMetadata, routeFor, languageTags, revisedOn } from '../site-content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const { copy, product, metadata, guides } = await loadSiteContent(root);
const read = (file) => readFile(path.join(root, file), 'utf8');
const fileFor = (locale, page) => locale === 'en' ? page : `${locale}/${page}`;
const graphFor = (html) => JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];

test('all eight localized homepages use the reviewed product facts and store identity', async () => {
  for (const locale of Object.keys(copy)) {
    const html = await read(fileFor(locale, 'index.html'));
    const app = metadata.locales[locale];
    assert.ok(html.includes(`<title>${escapeHTML(`${app.name} | ${app.subtitle}`)}</title>`));
    assert.ok(html.includes(escapeHTML(product[locale].summary)));
    assert.ok(html.includes(escapeHTML(app.formerNameCopy)));
    for (const [title, body] of app.sections) {
      assert.ok(html.includes(`<h3>${escapeHTML(title)}</h3><p>${escapeHTML(body)}</p>`));
    }
    const graph = graphFor(html);
    const application = graph.find((node) => node['@type'] === 'SoftwareApplication');
    assert.equal(application.name, app.name);
    assert.equal(application.description, product[locale].summary);
    assert.equal(application.alternateName, 'QR Video Creator & Reader');
    assert.equal(application.identifier, '6504264474');
    assert.equal(application.inLanguage, languageTags[locale]);
    assert.deepEqual(application.featureList, app.sections.map(([, body]) => body));
    for (const field of ['offers', 'aggregateRating', 'review', 'softwareVersion']) assert.equal(application[field], undefined);
  }
});

test('FAQ markup matches visible answers, without duplicating markup on help pages', async () => {
  for (const locale of Object.keys(copy)) {
    for (const file of ['index.html', 'help.html']) {
      const html = await read(fileFor(locale, file));
      const faq = graphFor(html).find((node) => node['@type'] === 'FAQPage');
      assert.ok(html.includes('id="questions"'));
      if (file === 'index.html') {
        assert.equal(faq['@id'], `https://qr-video.luopeike.com${routeFor(locale, file)}#questions`);
        assert.equal(faq.mainEntity.length, 6);
        assert.deepEqual(faq.mainEntity.map((question) => [question.name, question.acceptedAnswer.text]), product[locale].faqs);
      } else assert.equal(faq, undefined);
      assert.equal((html.match(/<details>/g) || []).length, 6);
      for (const [question, answer] of product[locale].faqs) {
        assert.ok(html.includes(`<summary>${escapeHTML(question)}</summary><p>${escapeHTML(answer)}</p>`));
      }
    }
  }
});

test('localized help and support cover native import paths and safe troubleshooting', async () => {
  for (const locale of Object.keys(copy)) {
    const help = await read(fileFor(locale, 'help.html'));
    const support = await read(fileFor(locale, 'support.html'));
    for (const step of [...product[locale].creationSteps, ...product[locale].revealSteps]) assert.ok(help.includes(escapeHTML(step)));
    assert.ok(help.includes(escapeHTML(product[locale].shareHelp)));
    assert.ok(support.includes(escapeHTML(product[locale].supportHelp)));
    assert.ok(support.includes('mailto:cameoshell09@gmail.com'));
    assert.ok(!support.includes('FAQPage'));
  }
});

test('the three guide pages derive HowTo steps and visible copy from one source', async () => {
  for (const [slug, guide] of Object.entries(guides)) {
    const html = await read(`${slug}.html`);
    assert.ok(html.includes(`<h1>${escapeHTML(guide.heading)}</h1>`));
    assert.ok(html.includes(`<title>${escapeHTML(guide.title)}</title>`));
    assert.ok(html.includes(`Updated ${revisedOn}`));
    const howTo = graphFor(html).find((node) => node['@type'] === 'HowTo');
    if (guide.steps) {
      assert.deepEqual(howTo.step.map((step) => step.text), guide.steps);
      howTo.step.forEach((step, index) => {
        assert.ok(html.includes(`<li id="step-${index + 1}">${escapeHTML(step.text)}</li>`));
        assert.ok(step.url.endsWith(`#step-${index + 1}`));
      });
    } else assert.equal(howTo, undefined);
  }
});

test('home, help and support descriptions are distinct across all locales', async () => {
  const descriptions = [];
  const titles = [];
  for (const locale of Object.keys(copy)) for (const file of ['index.html', 'help.html', 'support.html']) {
    const html = await read(fileFor(locale, file));
    descriptions.push(html.match(/<meta name="description" content="([^"]+)">/)[1]);
    titles.push(html.match(/<title>([^<]+)<\/title>/)[1]);
  }
  assert.equal(new Set(descriptions).size, 24);
  assert.equal(new Set(titles).size, 24);
});

test('JSON-LD and head copy safely escape HTML/script-like text', () => {
  const injection = '</script><script>alert("x")</script>';
  const details = { ...product.en, summary: injection, faqs: [[injection, injection]] };
  const app = { ...metadata.locales.en, name: injection };
  const html = replaceSearchMetadata('<html><head><title>Old</title></head><body></body></html>', { locale: 'en', file: 'index.html', copy: copy.en, product: details, metadata: app });
  assert.equal((html.match(/<script\b/g) || []).length, 1);
  assert.ok(!html.includes('<script>alert'));
  assert.equal(graphFor(html).find((node) => node['@type'] === 'SoftwareApplication').description, injection);
});

test('sitemap revisions match changed content and do not rewrite privacy policy dates', async () => {
  const sitemap = await read('sitemap.xml');
  for (const entry of sitemap.match(/<url>[\s\S]*?<\/url>/g)) {
    const date = entry.match(/<lastmod>([^<]+)/)[1];
    assert.equal(date, entry.includes('/privacy-policy</loc>') ? '2026-10-25' : revisedOn);
  }
});

test('a repeat build is byte-for-byte idempotent', async () => {
  const files = ['sitemap.xml'];
  for (const locale of Object.keys(copy)) for (const file of ['index.html', 'help.html', 'support.html', 'privacy-policy.html']) files.push(fileFor(locale, file));
  files.push(...Object.keys(guides).map((slug) => `${slug}.html`));
  for (const directory of ['style', 'script']) for (const file of await readdir(path.join(root, directory))) if (/^site\.[0-9a-f]{12}\.(css|js)$/.test(file)) files.push(`${directory}/${file}`);
  const checksums = async () => Promise.all(files.map(async (file) => [file, createHash('sha256').update(await read(file)).digest('hex')]));
  const before = await checksums();
  const result = spawnSync(process.execPath, ['scripts/build.mjs'], { cwd: root, encoding: 'utf8' });
  assert.equal(result.status, 0, result.stderr);
  assert.deepEqual(await checksums(), before);
});
