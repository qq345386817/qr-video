import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const metadataRoot = path.resolve(root, process.argv.find((arg) => arg.startsWith('--source='))?.slice(9) || '../fastlane');
const localeMap = { en: 'en-US', 'zh-Hans': 'zh-Hans', 'zh-Hant': 'zh-Hant', 'de-DE': 'de-DE', 'es-ES': 'es-ES', ru: 'ru', ar: 'ar-SA', hi: 'hi' };
const result = { schemaVersion: 1, source: 'Reviewed local Fastlane copy; not a claim that App Store Connect has been updated.', appStoreId: '6504264474', formerName: 'QR Video Creator & Reader', locales: {} };
for (const [locale, storeLocale] of Object.entries(localeMap)) {
  const platforms = {};
  for (const [platform, folder] of [['ios', 'metadata_ios'], ['macos', 'metadata_osx']]) {
    const fields = {};
    for (const field of ['name', 'subtitle', 'description']) {
      fields[field] = (await readFile(path.join(metadataRoot, folder, storeLocale, `${field}.txt`), 'utf8')).trim();
    }
    const paragraphs = fields.description.split(/\n\s*\n/);
    assert.equal(paragraphs.length, 7, `${platform}/${storeLocale}: review the new description structure before syncing`);
    const sections = paragraphs.slice(1, 5).map((paragraph) => {
      const [title, ...body] = paragraph.split('\n');
      assert.ok(title && body.length, `${platform}/${storeLocale}: missing section body`);
      return [title, body.join(' ')];
    });
    platforms[platform] = { name: fields.name, subtitle: fields.subtitle, sections, formerNameCopy: paragraphs[5], sourceSha256: createHash('sha256').update(JSON.stringify(fields)).digest('hex') };
  }
  for (const field of ['name', 'subtitle', 'sections', 'formerNameCopy']) {
    assert.deepEqual(platforms.ios[field], platforms.macos[field], `${storeLocale}: platform differences in ${field} require editorial review`);
  }
  result.locales[locale] = { ...platforms.ios, sourceSha256: { ios: platforms.ios.sourceSha256, macos: platforms.macos.sourceSha256 } };
}
const target = path.join(root, 'content/app-metadata.json');
const output = JSON.stringify(result, null, 2) + '\n';
if (process.argv.includes('--check')) {
  assert.equal(await readFile(target, 'utf8'), output, 'Website metadata snapshot is stale. Run npm run sync:metadata and review the changes.');
  console.log('Website snapshot matches all 16 local Fastlane name/subtitle/description inputs.');
} else {
  await writeFile(target, output);
  console.log('Synced 8 reviewed locale snapshots from 16 local Fastlane descriptions. No keywords, analytics or credentials are copied.');
}
