import { createHash } from 'node:crypto';
import { readFile, writeFile, readdir, unlink } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { loadSiteContent, replaceSearchMetadata, revisedOn, languageTags } from './site-content.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (file) => readFile(path.join(root, file), 'utf8');
const { copy, product, metadata, guides } = await loadSiteContent(root);
const tokens = JSON.parse(await read('design-system/tokens.json'));
const locales = Object.keys(copy);
const localeNames = ['English', '简体中文', '繁體中文', 'Deutsch', 'Español', 'Русский', 'العربية', 'हिन्दी'];
const routeFor = (locale, file = 'index.html') => `${locale === 'en' ? '/' : `/${locale}/`}${file === 'index.html' ? '' : file.replace(/\.html$/, '')}`;
const e = (value) => String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

// Verified 31x31 CoreImage QR code path for https://apps.apple.com/app/id6504264474 (level M).
const appStoreQrPath = 'M1 1h1v1h-1zM2 1h1v1h-1zM3 1h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM6 1h1v1h-1zM7 1h1v1h-1zM16 1h1v1h-1zM17 1h1v1h-1zM18 1h1v1h-1zM19 1h1v1h-1zM20 1h1v1h-1zM23 1h1v1h-1zM24 1h1v1h-1zM25 1h1v1h-1zM26 1h1v1h-1zM27 1h1v1h-1zM28 1h1v1h-1zM29 1h1v1h-1zM1 2h1v1h-1zM7 2h1v1h-1zM10 2h1v1h-1zM12 2h1v1h-1zM13 2h1v1h-1zM18 2h1v1h-1zM21 2h1v1h-1zM23 2h1v1h-1zM29 2h1v1h-1zM1 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM9 3h1v1h-1zM11 3h1v1h-1zM15 3h1v1h-1zM17 3h1v1h-1zM21 3h1v1h-1zM23 3h1v1h-1zM25 3h1v1h-1zM26 3h1v1h-1zM27 3h1v1h-1zM29 3h1v1h-1zM1 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM7 4h1v1h-1zM9 4h1v1h-1zM11 4h1v1h-1zM12 4h1v1h-1zM13 4h1v1h-1zM18 4h1v1h-1zM20 4h1v1h-1zM23 4h1v1h-1zM25 4h1v1h-1zM26 4h1v1h-1zM27 4h1v1h-1zM29 4h1v1h-1zM1 5h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM7 5h1v1h-1zM9 5h1v1h-1zM11 5h1v1h-1zM12 5h1v1h-1zM14 5h1v1h-1zM15 5h1v1h-1zM16 5h1v1h-1zM19 5h1v1h-1zM20 5h1v1h-1zM21 5h1v1h-1zM23 5h1v1h-1zM25 5h1v1h-1zM26 5h1v1h-1zM27 5h1v1h-1zM29 5h1v1h-1zM1 6h1v1h-1zM7 6h1v1h-1zM9 6h1v1h-1zM11 6h1v1h-1zM14 6h1v1h-1zM15 6h1v1h-1zM16 6h1v1h-1zM19 6h1v1h-1zM21 6h1v1h-1zM23 6h1v1h-1zM29 6h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM4 7h1v1h-1zM5 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM9 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM15 7h1v1h-1zM17 7h1v1h-1zM19 7h1v1h-1zM21 7h1v1h-1zM23 7h1v1h-1zM24 7h1v1h-1zM25 7h1v1h-1zM26 7h1v1h-1zM27 7h1v1h-1zM28 7h1v1h-1zM29 7h1v1h-1zM9 8h1v1h-1zM11 8h1v1h-1zM13 8h1v1h-1zM14 8h1v1h-1zM16 8h1v1h-1zM17 8h1v1h-1zM20 8h1v1h-1zM21 8h1v1h-1zM1 9h1v1h-1zM3 9h1v1h-1zM4 9h1v1h-1zM5 9h1v1h-1zM6 9h1v1h-1zM7 9h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM15 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM20 9h1v1h-1zM23 9h1v1h-1zM24 9h1v1h-1zM25 9h1v1h-1zM26 9h1v1h-1zM27 9h1v1h-1zM2 10h1v1h-1zM3 10h1v1h-1zM6 10h1v1h-1zM9 10h1v1h-1zM10 10h1v1h-1zM13 10h1v1h-1zM17 10h1v1h-1zM20 10h1v1h-1zM21 10h1v1h-1zM22 10h1v1h-1zM23 10h1v1h-1zM25 10h1v1h-1zM29 10h1v1h-1zM1 11h1v1h-1zM3 11h1v1h-1zM7 11h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1zM11 11h1v1h-1zM12 11h1v1h-1zM13 11h1v1h-1zM17 11h1v1h-1zM19 11h1v1h-1zM21 11h1v1h-1zM23 11h1v1h-1zM24 11h1v1h-1zM1 12h1v1h-1zM11 12h1v1h-1zM12 12h1v1h-1zM13 12h1v1h-1zM15 12h1v1h-1zM19 12h1v1h-1zM20 12h1v1h-1zM22 12h1v1h-1zM23 12h1v1h-1zM25 12h1v1h-1zM26 12h1v1h-1zM28 12h1v1h-1zM2 13h1v1h-1zM6 13h1v1h-1zM7 13h1v1h-1zM8 13h1v1h-1zM9 13h1v1h-1zM10 13h1v1h-1zM11 13h1v1h-1zM17 13h1v1h-1zM18 13h1v1h-1zM24 13h1v1h-1zM26 13h1v1h-1zM27 13h1v1h-1zM1 14h1v1h-1zM2 14h1v1h-1zM3 14h1v1h-1zM4 14h1v1h-1zM8 14h1v1h-1zM10 14h1v1h-1zM11 14h1v1h-1zM12 14h1v1h-1zM14 14h1v1h-1zM15 14h1v1h-1zM16 14h1v1h-1zM20 14h1v1h-1zM21 14h1v1h-1zM22 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM25 14h1v1h-1zM29 14h1v1h-1zM1 15h1v1h-1zM5 15h1v1h-1zM6 15h1v1h-1zM7 15h1v1h-1zM11 15h1v1h-1zM13 15h1v1h-1zM14 15h1v1h-1zM15 15h1v1h-1zM19 15h1v1h-1zM22 15h1v1h-1zM25 15h1v1h-1zM26 15h1v1h-1zM27 15h1v1h-1zM1 16h1v1h-1zM2 16h1v1h-1zM6 16h1v1h-1zM9 16h1v1h-1zM12 16h1v1h-1zM14 16h1v1h-1zM19 16h1v1h-1zM20 16h1v1h-1zM21 16h1v1h-1zM25 16h1v1h-1zM28 16h1v1h-1zM1 17h1v1h-1zM2 17h1v1h-1zM3 17h1v1h-1zM4 17h1v1h-1zM5 17h1v1h-1zM7 17h1v1h-1zM8 17h1v1h-1zM10 17h1v1h-1zM12 17h1v1h-1zM15 17h1v1h-1zM18 17h1v1h-1zM19 17h1v1h-1zM20 17h1v1h-1zM24 17h1v1h-1zM26 17h1v1h-1zM27 17h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM3 18h1v1h-1zM11 18h1v1h-1zM17 18h1v1h-1zM18 18h1v1h-1zM19 18h1v1h-1zM20 18h1v1h-1zM23 18h1v1h-1zM24 18h1v1h-1zM25 18h1v1h-1zM27 18h1v1h-1zM29 18h1v1h-1zM1 19h1v1h-1zM3 19h1v1h-1zM6 19h1v1h-1zM7 19h1v1h-1zM11 19h1v1h-1zM13 19h1v1h-1zM16 19h1v1h-1zM18 19h1v1h-1zM21 19h1v1h-1zM22 19h1v1h-1zM25 19h1v1h-1zM27 19h1v1h-1zM1 20h1v1h-1zM3 20h1v1h-1zM4 20h1v1h-1zM6 20h1v1h-1zM9 20h1v1h-1zM11 20h1v1h-1zM13 20h1v1h-1zM15 20h1v1h-1zM21 20h1v1h-1zM22 20h1v1h-1zM25 20h1v1h-1zM28 20h1v1h-1zM1 21h1v1h-1zM4 21h1v1h-1zM6 21h1v1h-1zM7 21h1v1h-1zM10 21h1v1h-1zM11 21h1v1h-1zM18 21h1v1h-1zM21 21h1v1h-1zM22 21h1v1h-1zM23 21h1v1h-1zM24 21h1v1h-1zM25 21h1v1h-1zM27 21h1v1h-1zM28 21h1v1h-1zM29 21h1v1h-1zM9 22h1v1h-1zM10 22h1v1h-1zM11 22h1v1h-1zM14 22h1v1h-1zM15 22h1v1h-1zM16 22h1v1h-1zM18 22h1v1h-1zM19 22h1v1h-1zM21 22h1v1h-1zM25 22h1v1h-1zM26 22h1v1h-1zM27 22h1v1h-1zM28 22h1v1h-1zM29 22h1v1h-1zM1 23h1v1h-1zM2 23h1v1h-1zM3 23h1v1h-1zM4 23h1v1h-1zM5 23h1v1h-1zM6 23h1v1h-1zM7 23h1v1h-1zM11 23h1v1h-1zM13 23h1v1h-1zM14 23h1v1h-1zM15 23h1v1h-1zM19 23h1v1h-1zM20 23h1v1h-1zM21 23h1v1h-1zM23 23h1v1h-1zM25 23h1v1h-1zM26 23h1v1h-1zM27 23h1v1h-1zM1 24h1v1h-1zM7 24h1v1h-1zM9 24h1v1h-1zM13 24h1v1h-1zM14 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM25 24h1v1h-1zM1 25h1v1h-1zM3 25h1v1h-1zM4 25h1v1h-1zM5 25h1v1h-1zM7 25h1v1h-1zM9 25h1v1h-1zM10 25h1v1h-1zM11 25h1v1h-1zM15 25h1v1h-1zM18 25h1v1h-1zM21 25h1v1h-1zM22 25h1v1h-1zM23 25h1v1h-1zM24 25h1v1h-1zM25 25h1v1h-1zM27 25h1v1h-1zM29 25h1v1h-1zM1 26h1v1h-1zM3 26h1v1h-1zM4 26h1v1h-1zM5 26h1v1h-1zM7 26h1v1h-1zM9 26h1v1h-1zM10 26h1v1h-1zM12 26h1v1h-1zM13 26h1v1h-1zM14 26h1v1h-1zM19 26h1v1h-1zM24 26h1v1h-1zM26 26h1v1h-1zM27 26h1v1h-1zM1 27h1v1h-1zM3 27h1v1h-1zM4 27h1v1h-1zM5 27h1v1h-1zM7 27h1v1h-1zM9 27h1v1h-1zM11 27h1v1h-1zM12 27h1v1h-1zM13 27h1v1h-1zM15 27h1v1h-1zM16 27h1v1h-1zM20 27h1v1h-1zM21 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM25 27h1v1h-1zM26 27h1v1h-1zM27 27h1v1h-1zM28 27h1v1h-1zM1 28h1v1h-1zM7 28h1v1h-1zM10 28h1v1h-1zM11 28h1v1h-1zM12 28h1v1h-1zM14 28h1v1h-1zM16 28h1v1h-1zM19 28h1v1h-1zM21 28h1v1h-1zM22 28h1v1h-1zM24 28h1v1h-1zM25 28h1v1h-1zM26 28h1v1h-1zM28 28h1v1h-1zM1 29h1v1h-1zM2 29h1v1h-1zM3 29h1v1h-1zM4 29h1v1h-1zM5 29h1v1h-1zM6 29h1v1h-1zM7 29h1v1h-1zM9 29h1v1h-1zM10 29h1v1h-1zM16 29h1v1h-1zM17 29h1v1h-1zM19 29h1v1h-1zM20 29h1v1h-1zM22 29h1v1h-1zM25 29h1v1h-1zM27 29h1v1h-1z';

const androidApkUrl = 'https://dl.qr-video.luopeike.com/SecretVideoMessage-1.6.2.apk';
// Verified 35x35 CoreImage QR code path for https://dl.qr-video.luopeike.com/SecretVideoMessage-1.6.2.apk (level M).
const androidApkQrPath = 'M1 1h1v1h-1zM2 1h1v1h-1zM3 1h1v1h-1zM4 1h1v1h-1zM5 1h1v1h-1zM6 1h1v1h-1zM7 1h1v1h-1zM9 1h1v1h-1zM10 1h1v1h-1zM13 1h1v1h-1zM15 1h1v1h-1zM18 1h1v1h-1zM23 1h1v1h-1zM25 1h1v1h-1zM27 1h1v1h-1zM28 1h1v1h-1zM29 1h1v1h-1zM30 1h1v1h-1zM31 1h1v1h-1zM32 1h1v1h-1zM33 1h1v1h-1zM1 2h1v1h-1zM7 2h1v1h-1zM9 2h1v1h-1zM11 2h1v1h-1zM12 2h1v1h-1zM13 2h1v1h-1zM15 2h1v1h-1zM19 2h1v1h-1zM20 2h1v1h-1zM21 2h1v1h-1zM23 2h1v1h-1zM25 2h1v1h-1zM27 2h1v1h-1zM33 2h1v1h-1zM1 3h1v1h-1zM3 3h1v1h-1zM4 3h1v1h-1zM5 3h1v1h-1zM7 3h1v1h-1zM9 3h1v1h-1zM14 3h1v1h-1zM15 3h1v1h-1zM20 3h1v1h-1zM21 3h1v1h-1zM22 3h1v1h-1zM24 3h1v1h-1zM25 3h1v1h-1zM27 3h1v1h-1zM29 3h1v1h-1zM30 3h1v1h-1zM31 3h1v1h-1zM33 3h1v1h-1zM1 4h1v1h-1zM3 4h1v1h-1zM4 4h1v1h-1zM5 4h1v1h-1zM7 4h1v1h-1zM10 4h1v1h-1zM11 4h1v1h-1zM13 4h1v1h-1zM15 4h1v1h-1zM16 4h1v1h-1zM17 4h1v1h-1zM18 4h1v1h-1zM19 4h1v1h-1zM20 4h1v1h-1zM22 4h1v1h-1zM25 4h1v1h-1zM27 4h1v1h-1zM29 4h1v1h-1zM30 4h1v1h-1zM31 4h1v1h-1zM33 4h1v1h-1zM1 5h1v1h-1zM3 5h1v1h-1zM4 5h1v1h-1zM5 5h1v1h-1zM7 5h1v1h-1zM9 5h1v1h-1zM10 5h1v1h-1zM12 5h1v1h-1zM15 5h1v1h-1zM17 5h1v1h-1zM18 5h1v1h-1zM19 5h1v1h-1zM20 5h1v1h-1zM21 5h1v1h-1zM24 5h1v1h-1zM27 5h1v1h-1zM29 5h1v1h-1zM30 5h1v1h-1zM31 5h1v1h-1zM33 5h1v1h-1zM1 6h1v1h-1zM7 6h1v1h-1zM10 6h1v1h-1zM11 6h1v1h-1zM12 6h1v1h-1zM14 6h1v1h-1zM17 6h1v1h-1zM18 6h1v1h-1zM21 6h1v1h-1zM24 6h1v1h-1zM27 6h1v1h-1zM33 6h1v1h-1zM1 7h1v1h-1zM2 7h1v1h-1zM3 7h1v1h-1zM4 7h1v1h-1zM5 7h1v1h-1zM6 7h1v1h-1zM7 7h1v1h-1zM9 7h1v1h-1zM11 7h1v1h-1zM13 7h1v1h-1zM15 7h1v1h-1zM17 7h1v1h-1zM19 7h1v1h-1zM21 7h1v1h-1zM23 7h1v1h-1zM25 7h1v1h-1zM27 7h1v1h-1zM28 7h1v1h-1zM29 7h1v1h-1zM30 7h1v1h-1zM31 7h1v1h-1zM32 7h1v1h-1zM33 7h1v1h-1zM13 8h1v1h-1zM14 8h1v1h-1zM20 8h1v1h-1zM23 8h1v1h-1zM24 8h1v1h-1zM1 9h1v1h-1zM4 9h1v1h-1zM5 9h1v1h-1zM6 9h1v1h-1zM7 9h1v1h-1zM8 9h1v1h-1zM9 9h1v1h-1zM10 9h1v1h-1zM12 9h1v1h-1zM13 9h1v1h-1zM15 9h1v1h-1zM16 9h1v1h-1zM17 9h1v1h-1zM18 9h1v1h-1zM24 9h1v1h-1zM26 9h1v1h-1zM29 9h1v1h-1zM31 9h1v1h-1zM32 9h1v1h-1zM33 9h1v1h-1zM2 10h1v1h-1zM4 10h1v1h-1zM5 10h1v1h-1zM6 10h1v1h-1zM8 10h1v1h-1zM10 10h1v1h-1zM12 10h1v1h-1zM13 10h1v1h-1zM14 10h1v1h-1zM15 10h1v1h-1zM16 10h1v1h-1zM17 10h1v1h-1zM18 10h1v1h-1zM19 10h1v1h-1zM20 10h1v1h-1zM24 10h1v1h-1zM29 10h1v1h-1zM30 10h1v1h-1zM31 10h1v1h-1zM32 10h1v1h-1zM33 10h1v1h-1zM1 11h1v1h-1zM2 11h1v1h-1zM3 11h1v1h-1zM5 11h1v1h-1zM6 11h1v1h-1zM7 11h1v1h-1zM8 11h1v1h-1zM9 11h1v1h-1zM12 11h1v1h-1zM14 11h1v1h-1zM16 11h1v1h-1zM17 11h1v1h-1zM21 11h1v1h-1zM22 11h1v1h-1zM23 11h1v1h-1zM24 11h1v1h-1zM26 11h1v1h-1zM27 11h1v1h-1zM29 11h1v1h-1zM30 11h1v1h-1zM31 11h1v1h-1zM32 11h1v1h-1zM33 11h1v1h-1zM1 12h1v1h-1zM2 12h1v1h-1zM4 12h1v1h-1zM5 12h1v1h-1zM6 12h1v1h-1zM8 12h1v1h-1zM11 12h1v1h-1zM13 12h1v1h-1zM14 12h1v1h-1zM18 12h1v1h-1zM19 12h1v1h-1zM20 12h1v1h-1zM21 12h1v1h-1zM24 12h1v1h-1zM25 12h1v1h-1zM28 12h1v1h-1zM31 12h1v1h-1zM32 12h1v1h-1zM33 12h1v1h-1zM2 13h1v1h-1zM4 13h1v1h-1zM5 13h1v1h-1zM6 13h1v1h-1zM7 13h1v1h-1zM11 13h1v1h-1zM12 13h1v1h-1zM13 13h1v1h-1zM14 13h1v1h-1zM16 13h1v1h-1zM19 13h1v1h-1zM21 13h1v1h-1zM24 13h1v1h-1zM25 13h1v1h-1zM27 13h1v1h-1zM1 14h1v1h-1zM2 14h1v1h-1zM8 14h1v1h-1zM9 14h1v1h-1zM11 14h1v1h-1zM12 14h1v1h-1zM14 14h1v1h-1zM15 14h1v1h-1zM16 14h1v1h-1zM17 14h1v1h-1zM18 14h1v1h-1zM21 14h1v1h-1zM23 14h1v1h-1zM24 14h1v1h-1zM27 14h1v1h-1zM28 14h1v1h-1zM31 14h1v1h-1zM2 15h1v1h-1zM3 15h1v1h-1zM5 15h1v1h-1zM6 15h1v1h-1zM7 15h1v1h-1zM8 15h1v1h-1zM12 15h1v1h-1zM13 15h1v1h-1zM16 15h1v1h-1zM18 15h1v1h-1zM20 15h1v1h-1zM21 15h1v1h-1zM27 15h1v1h-1zM29 15h1v1h-1zM30 15h1v1h-1zM1 16h1v1h-1zM2 16h1v1h-1zM4 16h1v1h-1zM5 16h1v1h-1zM8 16h1v1h-1zM10 16h1v1h-1zM12 16h1v1h-1zM14 16h1v1h-1zM17 16h1v1h-1zM23 16h1v1h-1zM26 16h1v1h-1zM28 16h1v1h-1zM29 16h1v1h-1zM30 16h1v1h-1zM31 16h1v1h-1zM33 16h1v1h-1zM2 17h1v1h-1zM5 17h1v1h-1zM6 17h1v1h-1zM7 17h1v1h-1zM9 17h1v1h-1zM10 17h1v1h-1zM12 17h1v1h-1zM16 17h1v1h-1zM21 17h1v1h-1zM23 17h1v1h-1zM24 17h1v1h-1zM26 17h1v1h-1zM27 17h1v1h-1zM28 17h1v1h-1zM29 17h1v1h-1zM30 17h1v1h-1zM1 18h1v1h-1zM2 18h1v1h-1zM5 18h1v1h-1zM6 18h1v1h-1zM9 18h1v1h-1zM10 18h1v1h-1zM14 18h1v1h-1zM15 18h1v1h-1zM16 18h1v1h-1zM18 18h1v1h-1zM20 18h1v1h-1zM23 18h1v1h-1zM27 18h1v1h-1zM29 18h1v1h-1zM31 18h1v1h-1zM33 18h1v1h-1zM1 19h1v1h-1zM5 19h1v1h-1zM7 19h1v1h-1zM9 19h1v1h-1zM10 19h1v1h-1zM13 19h1v1h-1zM14 19h1v1h-1zM15 19h1v1h-1zM16 19h1v1h-1zM20 19h1v1h-1zM23 19h1v1h-1zM24 19h1v1h-1zM25 19h1v1h-1zM27 19h1v1h-1zM28 19h1v1h-1zM30 19h1v1h-1zM31 19h1v1h-1zM32 19h1v1h-1zM33 19h1v1h-1zM2 20h1v1h-1zM5 20h1v1h-1zM10 20h1v1h-1zM12 20h1v1h-1zM15 20h1v1h-1zM16 20h1v1h-1zM19 20h1v1h-1zM23 20h1v1h-1zM24 20h1v1h-1zM26 20h1v1h-1zM29 20h1v1h-1zM30 20h1v1h-1zM31 20h1v1h-1zM33 20h1v1h-1zM4 21h1v1h-1zM5 21h1v1h-1zM6 21h1v1h-1zM7 21h1v1h-1zM8 21h1v1h-1zM12 21h1v1h-1zM13 21h1v1h-1zM15 21h1v1h-1zM17 21h1v1h-1zM18 21h1v1h-1zM19 21h1v1h-1zM24 21h1v1h-1zM25 21h1v1h-1zM28 21h1v1h-1zM30 21h1v1h-1zM33 21h1v1h-1zM1 22h1v1h-1zM3 22h1v1h-1zM5 22h1v1h-1zM6 22h1v1h-1zM9 22h1v1h-1zM12 22h1v1h-1zM15 22h1v1h-1zM16 22h1v1h-1zM19 22h1v1h-1zM20 22h1v1h-1zM22 22h1v1h-1zM24 22h1v1h-1zM28 22h1v1h-1zM29 22h1v1h-1zM30 22h1v1h-1zM31 22h1v1h-1zM1 23h1v1h-1zM4 23h1v1h-1zM6 23h1v1h-1zM7 23h1v1h-1zM9 23h1v1h-1zM10 23h1v1h-1zM11 23h1v1h-1zM13 23h1v1h-1zM14 23h1v1h-1zM16 23h1v1h-1zM18 23h1v1h-1zM19 23h1v1h-1zM22 23h1v1h-1zM24 23h1v1h-1zM25 23h1v1h-1zM26 23h1v1h-1zM27 23h1v1h-1zM28 23h1v1h-1zM29 23h1v1h-1zM31 23h1v1h-1zM32 23h1v1h-1zM33 23h1v1h-1zM1 24h1v1h-1zM4 24h1v1h-1zM6 24h1v1h-1zM12 24h1v1h-1zM13 24h1v1h-1zM15 24h1v1h-1zM16 24h1v1h-1zM18 24h1v1h-1zM19 24h1v1h-1zM20 24h1v1h-1zM21 24h1v1h-1zM24 24h1v1h-1zM29 24h1v1h-1zM31 24h1v1h-1zM32 24h1v1h-1zM1 25h1v1h-1zM2 25h1v1h-1zM3 25h1v1h-1zM4 25h1v1h-1zM6 25h1v1h-1zM7 25h1v1h-1zM10 25h1v1h-1zM13 25h1v1h-1zM14 25h1v1h-1zM15 25h1v1h-1zM17 25h1v1h-1zM20 25h1v1h-1zM21 25h1v1h-1zM24 25h1v1h-1zM25 25h1v1h-1zM26 25h1v1h-1zM27 25h1v1h-1zM28 25h1v1h-1zM29 25h1v1h-1zM30 25h1v1h-1zM9 26h1v1h-1zM13 26h1v1h-1zM14 26h1v1h-1zM15 26h1v1h-1zM16 26h1v1h-1zM17 26h1v1h-1zM18 26h1v1h-1zM19 26h1v1h-1zM25 26h1v1h-1zM29 26h1v1h-1zM31 26h1v1h-1zM32 26h1v1h-1zM1 27h1v1h-1zM2 27h1v1h-1zM3 27h1v1h-1zM4 27h1v1h-1zM5 27h1v1h-1zM6 27h1v1h-1zM7 27h1v1h-1zM9 27h1v1h-1zM12 27h1v1h-1zM16 27h1v1h-1zM18 27h1v1h-1zM20 27h1v1h-1zM21 27h1v1h-1zM23 27h1v1h-1zM24 27h1v1h-1zM25 27h1v1h-1zM27 27h1v1h-1zM29 27h1v1h-1zM31 27h1v1h-1zM1 28h1v1h-1zM7 28h1v1h-1zM9 28h1v1h-1zM15 28h1v1h-1zM17 28h1v1h-1zM19 28h1v1h-1zM25 28h1v1h-1zM29 28h1v1h-1zM30 28h1v1h-1zM31 28h1v1h-1zM32 28h1v1h-1zM1 29h1v1h-1zM3 29h1v1h-1zM4 29h1v1h-1zM5 29h1v1h-1zM7 29h1v1h-1zM9 29h1v1h-1zM12 29h1v1h-1zM13 29h1v1h-1zM14 29h1v1h-1zM15 29h1v1h-1zM19 29h1v1h-1zM21 29h1v1h-1zM23 29h1v1h-1zM24 29h1v1h-1zM25 29h1v1h-1zM26 29h1v1h-1zM27 29h1v1h-1zM28 29h1v1h-1zM29 29h1v1h-1zM32 29h1v1h-1zM1 30h1v1h-1zM3 30h1v1h-1zM4 30h1v1h-1zM5 30h1v1h-1zM7 30h1v1h-1zM9 30h1v1h-1zM10 30h1v1h-1zM11 30h1v1h-1zM12 30h1v1h-1zM13 30h1v1h-1zM16 30h1v1h-1zM17 30h1v1h-1zM18 30h1v1h-1zM20 30h1v1h-1zM21 30h1v1h-1zM23 30h1v1h-1zM24 30h1v1h-1zM25 30h1v1h-1zM26 30h1v1h-1zM28 30h1v1h-1zM30 30h1v1h-1zM31 30h1v1h-1zM32 30h1v1h-1zM33 30h1v1h-1zM1 31h1v1h-1zM3 31h1v1h-1zM4 31h1v1h-1zM5 31h1v1h-1zM7 31h1v1h-1zM10 31h1v1h-1zM12 31h1v1h-1zM13 31h1v1h-1zM16 31h1v1h-1zM17 31h1v1h-1zM18 31h1v1h-1zM20 31h1v1h-1zM22 31h1v1h-1zM26 31h1v1h-1zM28 31h1v1h-1zM29 31h1v1h-1zM32 31h1v1h-1zM33 31h1v1h-1zM1 32h1v1h-1zM7 32h1v1h-1zM13 32h1v1h-1zM16 32h1v1h-1zM20 32h1v1h-1zM21 32h1v1h-1zM26 32h1v1h-1zM28 32h1v1h-1zM29 32h1v1h-1zM30 32h1v1h-1zM31 32h1v1h-1zM32 32h1v1h-1zM33 32h1v1h-1zM1 33h1v1h-1zM2 33h1v1h-1zM3 33h1v1h-1zM4 33h1v1h-1zM5 33h1v1h-1zM6 33h1v1h-1zM7 33h1v1h-1zM9 33h1v1h-1zM10 33h1v1h-1zM11 33h1v1h-1zM14 33h1v1h-1zM16 33h1v1h-1zM17 33h1v1h-1zM18 33h1v1h-1zM20 33h1v1h-1zM24 33h1v1h-1zM25 33h1v1h-1zM28 33h1v1h-1zM29 33h1v1h-1zM30 33h1v1h-1z';

const qrSvg = (cls = 'qr-matrix') => `<svg class="${cls}" viewBox="0 0 31 31" shape-rendering="crispEdges" aria-hidden="true"><rect width="31" height="31" fill="#ffffff" rx="2"/><path d="${appStoreQrPath}" fill="#141b26"/></svg>`;
const androidQrSvg = (cls = 'qr-matrix') => `<svg class="${cls}" viewBox="0 0 35 35" shape-rendering="crispEdges" aria-hidden="true"><rect width="35" height="35" fill="#ffffff" rx="2"/><path d="${androidApkQrPath}" fill="#141b26"/></svg>`;

const icon = (kind) => {
  const lines = {
    arrow: '<path d="M5 12h14m-6-6 6 6-6 6"/>',
    down: '<path d="M12 5v14m-6-6 6 6 6-6"/>',
    up: '<path d="M12 19V5m-6 6 6-6 6 6"/>',
    check: '<path d="m5 12 4 4L19 6"/>',
    note: '<path d="M7 3h8l4 4v14H5V3h2Zm8 0v5h5M8 12h8m-8 4h6"/>',
    gift: '<path d="M3 8h18v4H3Zm2 4v9h14v-9M12 8v13m0-13H8a3 3 0 1 1 3-3l1 3Zm0 0h4a3 3 0 1 0-3-3l-1 3Z"/>',
    clue: '<circle cx="10" cy="10" r="6"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
    heart: '<path d="M20 5c-3-3-7-1-8 1-1-2-5-4-8-1-4 4 0 9 8 15 8-6 12-11 8-15Z"/>',
    palette: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 14l3-3 3 3 4-4"/><circle cx="8.5" cy="8.5" r="1"/>',
    import: '<path d="M12 3v12m0 0-4-4m4 4 4-4"/><path d="M4 15v3a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-3"/>',
    film: '<rect x="3" y="5" width="18" height="14" rx="2.5"/><path d="M8 5v14M16 5v14M3 10h5M16 10h5M3 14h5M16 14h5"/>',
    sparkle: '<path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9L12 3Z"/><path d="M19 16l.8 2.2 2.2.8-2.2.8L19 22l-.8-2.2-2.2-.8 2.2-.8L19 16Z"/>',
    qr: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zm4 4h3v3h-3zm-4 3h2m5-7h0"/>',
    devices: '<rect x="3" y="5" width="13" height="10" rx="2"/><path d="M7 19h5"/><rect x="16" y="10" width="5" height="9" rx="1.2"/>',
    apple: '<path fill="currentColor" stroke="none" d="M16.37 12.74c-.02-2.07 1.69-3.07 1.77-3.12-.97-1.41-2.47-1.6-3-1.62-1.26-.13-2.48.75-3.12.75-.65 0-1.64-.73-2.7-.71-1.39.02-2.68.81-3.39 2.06-1.46 2.53-.37 6.27 1.04 8.32.69 1.01 1.52 2.13 2.61 2.09 1.05-.04 1.45-.68 2.71-.68 1.26 0 1.62.68 2.72.66 1.13-.02 1.84-1.02 2.53-2.03.8-1.16 1.12-2.29 1.14-2.35-.03-.01-2.29-.88-2.31-3.37ZM14.32 6.67c.58-.7.97-1.68.86-2.67-.83.03-1.85.56-2.45 1.26-.53.61-.99 1.6-.87 2.56.93.07 1.88-.47 2.46-1.15Z"/>',
    android: '<path fill="currentColor" stroke="none" d="M17.53 15.11a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm-11.06 0a.9.9 0 1 1 0-1.8.9.9 0 0 1 0 1.8Zm11.38-5.41 1.81-3.13a.38.38 0 0 0-.14-.52.38.38 0 0 0-.52.14l-1.83 3.17A11.3 11.3 0 0 0 12 8.1a11.3 11.3 0 0 0-5.17 1.26L5 6.19a.38.38 0 0 0-.52-.14.38.38 0 0 0-.14.52l1.81 3.13C3.11 11.34 1.15 14.37.9 18h22.2c-.25-3.63-2.21-6.66-5.25-8.3Z"/>',
    play: '<path fill="currentColor" stroke="none" d="M8 6.5v11l9-5.5-9-5.5Z"/>',
    pause: '<path fill="currentColor" stroke="none" d="M7 6h3.5v12H7zm6.5 0H17v12h-3.5z"/>',
    copy: '<rect x="9" y="9" width="11" height="11" rx="2.2"/><path d="M5 15V6.2A2.2 2.2 0 0 1 7.2 4H16"/>'
  };
  const cls = kind === 'arrow' ? ' class="icon-arrow"' : '';
  return `<svg${cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${lines[kind]}</svg>`;
};

const iconStack = (a, b) => `<span class="icon-stack" aria-hidden="true"><span class="icon-slot icon-a">${icon(a)}</span><span class="icon-slot icon-b">${icon(b)}</span></span>`;

const themeRules = (theme) => tokens.color.tokens.map((token) => {
  const value = typeof token.value === 'string' ? token.value : token.value[theme];
  return `--${token.name}:${value.replace(/^\{(.+)\}$/, 'var(--$1)')};`;
}).join('');
let generated = `/* Generated from design-system/tokens.json and style/base.css. */\n:root{${themeRules('light')}--font-sans:${tokens.type.families.sans};`;
for (const family of ['spacing', 'radius']) {
  for (const token of tokens[family].tokens) generated += `--${token.name}:${token.value};`;
}
generated += `}\n@media(prefers-color-scheme:dark){:root{${themeRules('dark')}}}\n${await read('style/base.css')}`;
const fingerprint = (source) => createHash('sha256').update(source).digest('hex').slice(0, 12);
const imageVersions = new Map();
for (const locale of locales) {
  for (const scene of ['create', 'reveal', 'history']) {
    const image = `/images/app/${locale}-${scene}.webp`;
    imageVersions.set(image, fingerprint(await readFile(path.join(root, image))));
  }
}
const cssFile = `style/site.${fingerprint(generated)}.css`;
const js = await read('script/site.js');
const jsFile = `script/site.${fingerprint(js)}.js`;
await writeFile(path.join(root, cssFile), generated);
await writeFile(path.join(root, jsFile), js);

function header(locale, current = 'index.html', guide = false) {
  const text = copy[locale];
  const pages = ['index.html', 'help.html', 'support.html', 'privacy-policy.html'];
  const isHome = current === 'index.html' && !guide;
  const navLinks = pages.map((file, i) => `<a${file === current ? ' class="active" aria-current="page"' : ''} href="${routeFor(locale, file)}">${e(text.nav[i])}</a>`).join('');
  return `<a class="skip-link" href="#content">${e(text.skip)}</a>
  <div class="topbar-shell">
    <header class="topbar">
      <a class="brand" href="${routeFor(locale)}"><img src="/favicon/android-chrome-192x192.png" alt="" width="36" height="36"><span>${e(text.brand)}</span></a>
      <nav class="site-nav" aria-label="${e(text.nav[0])}">${navLinks}</nav>
      <div class="topbar-end">
        <div class="language-switcher"><select id="locale-select" name="locale" class="lang-select" aria-label="${e(text.language)}" onchange="if(this.value)window.location.href=this.value">${locales.map((lang, i) => `<option value="${routeFor(lang, guide ? 'index.html' : current)}"${lang === locale ? ' selected' : ''}>${localeNames[i]}</option>`).join('')}</select></div>
        ${isHome ? `<a class="nav-cta" href="https://apps.apple.com/app/id6504264474" target="_blank" rel="noopener noreferrer">${icon('apple')}<span>App Store</span></a>` : ''}
      </div>
    </header>
  </div>`;
}

function footer(locale) {
  const text = copy[locale];
  return `<footer class="footer-bar"><div class="footer-meta"><span class="footer-brand"><img src="/favicon/android-chrome-192x192.png" alt="" width="24" height="24">${e(text.brand)}</span><span class="footer-note">${e(text.footer)}</span></div><nav class="footer-links" aria-label="${e(text.nav[2])}"><a href="${routeFor(locale, 'help.html')}">${e(text.nav[1])}</a><a href="${routeFor(locale, 'support.html')}">${e(text.nav[2])}</a><a href="${routeFor(locale, 'privacy-policy.html')}">${e(text.nav[3])}</a><a href="mailto:cameoshell09@gmail.com">cameoshell09@gmail.com</a></nav></footer>`;
}

function downloadWithQr(text, labelOverride) {
  const label = labelOverride || text.download;
  return `<span class="cta-wrap"><a class="button primary" href="https://apps.apple.com/app/id6504264474" target="_blank" rel="noopener noreferrer">${icon('apple')}<span>${e(label)}</span>${icon('arrow')}</a><span class="cta-qr-panel" aria-hidden="true">${qrSvg('cta-qr-svg')}<span class="cta-qr-caption">${e(text.demo.qrHint)}</span></span></span>`;
}

function androidDownloadWithQr(text) {
  return `<span class="cta-wrap"><a class="button android-dl" href="${androidApkUrl}" target="_blank" rel="noopener noreferrer">${icon('android')}<span>${e(text.androidDownload)}</span>${icon('down')}</a><span class="cta-qr-panel" aria-hidden="true">${androidQrSvg('cta-qr-svg')}<span class="cta-qr-caption">${e(text.demo.androidQrHint)}</span></span></span>`;
}

function home(locale) {
  const text = copy[locale];
  const demo = text.demo;
  const shot = (scene) => {
    const image = `/images/app/${locale}-${scene}.webp`;
    return `${image}?v=${imageVersions.get(image)}`;
  };
  const featureIcons = ['palette', 'import', 'film', 'sparkle'];
  const tileHues = ['#4f6f9f', '#6b66d6', '#2e8b8b', '#c97856'];
  const tileSpans = ['bento-wide', 'bento-narrow', 'bento-narrow', 'bento-wide'];
  const sectionCount = text.tabs.length;

  const titleSep = /[\s，。、；：]$/.test(text.title) ? '' : ' ';

  return `<body class="home">
  ${header(locale)}
  <main id="content">
    <section class="home-hero wrapper" aria-labelledby="hero-title">
      <div class="hero-copy">
        <p class="eyebrow hero-stagger" style="--stagger-i:0"><span class="eyebrow-dot" aria-hidden="true"></span>${e(text.eyebrow)}</p>
        <h1 id="hero-title"><span class="hero-title-text hero-stagger" style="--stagger-i:1">${e(text.title)}</span>${titleSep}<span class="accent-line hero-stagger" style="--stagger-i:2">${e(text.accent)}<svg class="accent-swoosh" viewBox="0 0 260 14" fill="none" aria-hidden="true"><path pathLength="1" d="M3 10.5C68 3.2 186 2.6 257 9.5" stroke="currentColor" stroke-width="3.2" stroke-linecap="round"/></svg></span></h1>
        <p class="hero-lead hero-stagger" style="--stagger-i:3">${e(text.lead)}</p>
        <div class="actions hero-stagger" style="--stagger-i:4">
          ${downloadWithQr(text)}
          ${androidDownloadWithQr(text)}
          <a class="button ghost" href="#how-it-works"><span>${e(text.how)}</span>${icon('down')}</a>
        </div>
        <div class="compatibility hero-stagger" style="--stagger-i:5">
          <span class="compat-pill">${icon('check')}${e(text.noAccount)}</span>
          <span class="compat-pill" dir="ltr">${icon('devices')}${e(text.platforms)}</span>
        </div>
      </div>

      <figure class="hero-stage" aria-label="${e(text.screenLabel)}">
        <div class="hero-ambient" aria-hidden="true"></div>
        <div class="hero-phone-frame">
          <div class="hero-shot" dir="ltr">
            <img src="${shot('create')}" alt="${e(text.screenAlt)}" width="660" height="1434" fetchpriority="high" decoding="async">
          </div>
        </div>
        <div class="note-card" aria-hidden="true">
          <div class="note-card-head">${icon('note')}<span class="note-label">${e(text.noteLabel)}</span></div>
          <p>${e(text.noteText)}</p>
        </div>
        <div class="signal-chip" aria-hidden="true">
          <span class="signal-icon">${icon('qr')}</span>
          <span class="signal-copy"><strong>${e(demo.stages[1])}</strong><span>${e(demo.fileNote)}</span></span>
        </div>
      </figure>
    </section>

    <section class="demo-band" id="how-it-works" aria-labelledby="steps-title">
      <div class="wrapper">
        <div class="section-heading reveal-up">
          <div>
            <p class="section-kicker">${e(demo.kicker)}</p>
            <h2 id="steps-title">${e(text.stepsTitle)}</h2>
          </div>
          <p>${e(text.stepsLead)}</p>
        </div>

        <div class="demo-grid" data-demo-root data-demo-step="0" data-demo-format="landscape">
          <div class="demo-rail">
            <ol class="workflow">
              ${text.steps.map(([title, body], i) => `<li class="workflow-step${i === 0 ? ' is-active' : ''}" data-demo-step-trigger="${i}" tabindex="0" role="button" aria-pressed="${i === 0}"><span class="step-badge" aria-hidden="true">0${i + 1}</span><div class="step-body"><h3>${e(title)}</h3><p>${e(body)}</p></div></li>`).join('')}
            </ol>
            <div class="scrubber-row">
              <div class="scrubber-track" aria-hidden="true">
                ${demo.stages.map((label, i) => `<button type="button" class="scrubber-seg${i === 0 ? ' is-active' : ''}" data-demo-seg="${i}" tabindex="-1"><span>${e(label)}</span><i class="scrubber-bar"></i></button>`).join('')}
              </div>
              <button type="button" class="demo-toggle" data-demo-autoplay aria-pressed="true" data-label-play="${e(demo.play)}" data-label-pause="${e(demo.pause)}">${iconStack('pause', 'play')}<span data-autoplay-label>${e(demo.pause)}</span></button>
            </div>
          </div>

          <div class="demo-stage-shell" aria-live="polite">
            <div class="demo-toolbar">
              <div class="demo-stage-pills" role="tablist" aria-label="${e(demo.kicker)}">
                <span class="sliding-pill" aria-hidden="true"></span>
                ${demo.stages.map((label, i) => `<button type="button" role="tab" aria-selected="${i === 0}" data-demo-tab="${i}">${e(label)}</button>`).join('')}
              </div>
              <div class="demo-format-toggle" role="group" aria-label="${e(demo.landscape)} / ${e(demo.portrait)}">
                <span class="sliding-pill" aria-hidden="true"></span>
                <button type="button" data-demo-format-btn="landscape" aria-pressed="true">${e(demo.landscape)}</button>
                <button type="button" data-demo-format-btn="portrait" aria-pressed="false">${e(demo.portrait)}</button>
              </div>
            </div>

            <div class="demo-canvas">
              <div class="demo-panel is-active" data-demo-panel="0">
                <div class="demo-cover-card" data-demo-cover>
                  <span class="cover-orb cover-orb-a" aria-hidden="true"></span>
                  <span class="cover-orb cover-orb-b" aria-hidden="true"></span>
                  <span class="cover-brand">${e(text.brand)}</span>
                  <div class="cover-center">
                    <strong class="cover-title">${e(demo.coverTitle)}</strong>
                    <span class="cover-subtitle">${e(demo.coverSubtitle)}</span>
                  </div>
                  <span class="cover-foot">${e(demo.coverFoot)}</span>
                </div>
                <label class="demo-note-field" for="demo-note-input">
                  <span class="demo-note-head"><span>${e(demo.tryLabel)}</span><span class="demo-note-count" data-note-counter dir="ltr">0 / 90</span></span>
                  <input id="demo-note-input" name="demo-note" type="text" data-demo-input data-default-note="${e(text.noteText)}" placeholder="${e(text.noteText)}" maxlength="90" autocomplete="off">
                </label>
              </div>

              <div class="demo-panel" data-demo-panel="1">
                <div class="filmstrip" aria-hidden="true">
                  <div class="film-frame film-cover">
                    <span class="film-tag">00:00</span>
                    <strong>${e(demo.stages[0])}</strong>
                  </div>
                  <div class="film-frame film-qr">
                    <span class="film-tag">00:01</span>
                    ${qrSvg('film-qr-svg')}
                  </div>
                  <div class="film-frame film-qr film-qr-alt">
                    <span class="film-tag">00:02</span>
                    ${qrSvg('film-qr-svg')}
                    <span class="scan-beam"></span>
                  </div>
                </div>
                <div class="file-pill">
                  <span class="file-pill-icon">${icon('film')}</span>
                  <div>
                    <strong dir="ltr">message-video.mp4</strong>
                    <span>${e(demo.fileNote)}</span>
                  </div>
                </div>
              </div>

              <div class="demo-panel" data-demo-panel="2">
                <div class="reveal-card">
                  <div class="reveal-card-head">
                    <span class="reveal-badge">${icon('check')}${e(demo.revealedBadge)}</span>
                    <button type="button" class="reveal-copy-btn" data-demo-copy data-label-copy="${e(demo.copy)}" data-label-copied="${e(demo.copied)}">${iconStack('copy', 'check')}<span data-copy-label>${e(demo.copy)}</span></button>
                  </div>
                  <blockquote class="reveal-quote" data-demo-output>${e(text.noteText)}</blockquote>
                  <div class="reveal-meta"><span>${e(text.platforms)}</span></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <section class="tour-band wrapper" id="app-tour" aria-labelledby="preview-title">
      <div class="app-tour-track" data-tour-track>
        <div class="app-tour" data-tour-scene="create">
          <div class="tour-ambient" aria-hidden="true"></div>
          <div class="tour-copy">
            <p class="section-kicker">${e(text.screenLabel)}</p>
            <h2 id="preview-title">${e(text.previewTitle)}</h2>
            <p class="tour-lead">${e(text.previewLead)}</p>
            <div class="preview-controls" role="group" aria-label="${e(text.screenLabel)}">
              <span class="sliding-pill" aria-hidden="true"></span>
              ${text.tabs.map((label, i) => {
                const scene = ['create', 'reveal', 'history'][i];
                return `<button type="button" data-preview-button data-preview-scene="${scene}" data-preview-index="${i}" data-preview-src="${shot(scene)}" data-preview-alt="${e(text.previewAlt + ' · ' + label)}" aria-pressed="${i === 0}" aria-controls="app-preview"><span class="tab-num">0${i + 1}</span><span>${e(label)}</span></button>`;
              }).join('')}
            </div>
            <div class="tour-progress" aria-hidden="true">
              ${text.tabs.map((_, i) => `<span class="tour-progress-seg${i === 0 ? ' is-active' : ''}" data-tour-seg="${i}"><i></i></span>`).join('')}
            </div>
            <p class="preview-note">${e(text.previewNote)}</p>
          </div>

          <figure class="preview-figure">
            <div class="tour-shot-card">
              <img id="app-preview" src="${shot('create')}" alt="${e(text.previewAlt + ' · ' + text.tabs[0])}" width="660" height="1434" loading="lazy" decoding="async">
            </div>
            <figcaption id="preview-status" aria-live="polite">
              <span class="status-dot" aria-hidden="true"></span>
              <span data-preview-caption>${e(text.tabs[0])}</span>
              <span class="status-index" data-preview-counter>01 / 0${sectionCount}</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>

    <section class="pull-band wrapper reveal-up" aria-labelledby="uses-title">
      <p class="section-kicker">${e(demo.usesKicker)}</p>
      <h2 id="uses-title" class="pull-statement">${e(text.usesTitle)}</h2>
      <div class="use-grid">
        ${text.uses.map(([title, body], i) => `<article class="use-card use-card-${i + 1}"><span class="card-icon" aria-hidden="true">${icon(['gift', 'heart', 'clue'][i])}</span><h3>${e(title)}</h3><p>${e(body)}</p></article>`).join('')}
      </div>
    </section>

    <section class="product-facts wrapper reveal-up" id="features" aria-labelledby="features-title">
      <div class="section-heading">
        <div>
          <p class="section-kicker">${e(demo.featuresKicker)}</p>
          <h2 id="features-title">${e(product[locale].featuresTitle)}</h2>
        </div>
        <span class="compat-pill" dir="ltr">${icon('devices')}${e(text.platforms)}</span>
      </div>
      <div class="feature-grid">
        ${metadata.locales[locale].sections.map(([title, body], i) => `<article class="bento-tile ${tileSpans[i]}" style="--tile-hue:${tileHues[i]}"><div class="bento-head"><span class="bento-icon" aria-hidden="true">${icon(featureIcons[i])}</span><span class="bento-tag" aria-hidden="true">0${i + 1}</span></div><h3>${e(title)}</h3><p>${e(body)}</p></article>`).join('')}
      </div>
    </section>

    <section class="dark-anchor-band wrapper reveal-up" aria-labelledby="anchor-title">
      <div class="dark-anchor">
        <div class="dark-anchor-copy">
          <p class="anchor-kicker">${e(demo.anchorKicker)}</p>
          <h2 id="anchor-title">${e(demo.anchorTitle)}</h2>
          <p>${e(demo.anchorBody)}</p>
          <div class="anchor-actions">
            <a class="button anchor-btn" href="${routeFor(locale, 'help.html')}"><span>${e(demo.anchorAction)}</span>${icon('arrow')}</a>
            <a class="anchor-link" href="${routeFor(locale, 'support.html')}">${e(text.nav[2])}</a>
          </div>
          ${locale === 'en' ? '<nav class="guide-links anchor-guides" aria-label="Message video guides"><a href="/hide-message-in-video">How to hide a message in a video</a><a href="/reveal-hidden-message-video">How to reveal a hidden message</a><a href="/private-video-message-app">Ideas for message videos</a></nav>' : ''}
        </div>
        <div class="dark-anchor-visual" aria-hidden="true">
          <div class="anchor-chip-stack">
            <div class="anchor-chip"><span>${icon('check')}</span><strong>${e(text.noAccount)}</strong></div>
            <div class="anchor-chip"><span>${icon('devices')}</span><strong dir="ltr">${e(text.platforms)}</strong></div>
            <div class="anchor-chip"><span>${icon('film')}</span><strong>${e(demo.fileNote)}</strong></div>
          </div>
        </div>
      </div>
    </section>

    <section class="faq wrapper reveal-up" id="questions" aria-labelledby="faq-title">
      <div class="faq-intro">
        <p class="section-kicker">${e(demo.faqKicker)}</p>
        <h2 id="faq-title">${e(text.faqTitle)}</h2>
        <p class="faq-lead">${e(demo.faqLead)}</p>
        <a class="text-link" href="${routeFor(locale, 'help.html')}">${e(demo.anchorAction)}${icon('arrow')}</a>
      </div>
      <div class="faq-list">${text.faqs.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</div>
    </section>

    <section class="cta-band wrapper reveal-up">
      <div class="download-panel">
        <div class="download-glow" aria-hidden="true"></div>
        <p class="section-kicker">${e(text.brand)}</p>
        <h2>${e(text.ctaTitle)}</h2>
        <p>${e(text.ctaLead)}</p>
        <div class="download-actions">${downloadWithQr(text)}${androidDownloadWithQr(text)}</div>
        <div class="download-meta"><span>${icon('check')}${e(text.noAccount)}</span><span dir="ltr">${e(text.platforms)}</span></div>
      </div>
    </section>
  </main>
  <div class="wrapper">${footer(locale)}</div>
  <button type="button" class="back-to-top" data-back-to-top aria-label="${e(demo.backToTop)}" title="${e(demo.backToTop)}">
    <span class="scroll-pct-badge" data-scroll-pct aria-hidden="true" dir="ltr">0%</span>
    <svg class="progress-ring" viewBox="0 0 44 44" aria-hidden="true"><circle class="progress-track" cx="22" cy="22" r="19"/><circle class="progress-bar" cx="22" cy="22" r="19" data-scroll-ring/></svg>
    ${icon('up')}
  </button>
  <script src="/${jsFile}" defer></script>
</body>`;
}

function faq(locale) {
  return `<section id="questions"><h2>${e(copy[locale].faqTitle)}</h2>${product[locale].faqs.map(([q, a]) => `<details><summary>${e(q)}</summary><p>${e(a)}</p></details>`).join('')}</section>`;
}

function documentBody(locale, file) {
  const text = copy[locale];
  const details = product[locale];
  const app = metadata.locales[locale];
  const title = `${text.brand} · ${text.nav[file === 'help.html' ? 1 : 2]}`;
  const list = (steps, id) => `<ol class="steps">${steps.map((step, index) => `<li id="${id}-${index + 1}">${e(step)}</li>`).join('')}</ol>`;
  const main = file === 'help.html'
    ? `<p class="lead">${e(details.helpSummary)}</p><section><h2>${e(text.tabs[0])}</h2>${list(details.creationSteps, 'create')}</section><section><h2>${e(text.tabs[1])}</h2>${list(details.revealSteps, 'reveal')}</section><section><h2>${e(details.shareHeading)}</h2><p>${e(details.shareHelp)}</p></section><section><h2>${e(app.sections[2][0])}</h2><p>${e(app.sections[2][1])}</p></section>${faq(locale)}`
    : `<p class="lead">${e(details.supportSummary)}</p><section><h2>${e(text.nav[2])}</h2><p><a href="mailto:cameoshell09@gmail.com">cameoshell09@gmail.com</a></p><p>${e(details.supportHelp)}</p></section><section><h2>${e(app.sections[2][0])}</h2><p>${e(app.sections[2][1])}</p></section><section><h2>${e(app.sections[3][0])}</h2><p>${e(app.sections[3][1])}</p></section>`;
  return `<body>${header(locale, file)}<div class="wrapper"><main id="content" class="article"><h1>${e(title)}</h1>${main}<section class="guide-links"><a href="${routeFor(locale)}">${e(text.nav[0])}</a><a href="${routeFor(locale, file === 'help.html' ? 'support.html' : 'help.html')}">${e(text.nav[file === 'help.html' ? 2 : 1])}</a><a href="${routeFor(locale, 'privacy-policy.html')}">${e(text.nav[3])}</a><a href="https://apps.apple.com/app/id6504264474" target="_blank" rel="noopener noreferrer">${e(text.download)}</a><a href="${androidApkUrl}" target="_blank" rel="noopener noreferrer">${e(text.androidDownload)}</a></section></main>${footer(locale)}</div></body>`;
}

function guideBody(file, guide) {
  const steps = guide.steps ? `<section><h2>Steps</h2><ol class="steps">${guide.steps.map((text, index) => `<li id="step-${index + 1}">${e(text)}</li>`).join('')}</ol></section>` : '';
  return `<body>${header('en', file, true)}<div class="wrapper"><main id="content" class="article"><h1>${e(guide.heading)}</h1><p class="lead">${e(guide.lead)}</p>${steps}${guide.sections.map(([title, body]) => `<section><h2>${e(title)}</h2><p>${e(body)}</p></section>`).join('')}<section><h2>Continue</h2><nav class="guide-links">${Object.entries(guides).filter(([slug]) => `${slug}.html` !== file).map(([slug, item]) => `<a href="/${slug}">${e(item.heading)}</a>`).join('')}<a href="/help">Help guide</a><a href="/support">Support</a><a href="https://apps.apple.com/app/id6504264474" target="_blank" rel="noopener noreferrer">Download on the App Store</a><a href="${androidApkUrl}" target="_blank" rel="noopener noreferrer">Download Android APK</a></nav></section><p class="meta">Updated ${revisedOn}</p></main>${footer('en')}</div></body>`;
}

function matchingTagEnd(html, start, tag) {
  const pattern = new RegExp(`<\\/?${tag}\\b[^>]*>`, 'gi');
  pattern.lastIndex = start;
  let depth = 0;
  for (let match; (match = pattern.exec(html));) {
    depth += match[0].startsWith('</') ? -1 : 1;
    if (!depth) return pattern.lastIndex;
  }
  throw new Error(`Unclosed ${tag}`);
}

const files = (await readdir(root)).filter((name) => name.endsWith('.html') && !name.startsWith('google') && name !== '404.html');
for (const locale of locales.filter((item) => item !== 'en')) {
  for (const file of await readdir(path.join(root, locale))) if (file.endsWith('.html')) files.push(`${locale}/${file}`);
}
for (const file of files) {
  const locale = file.includes('/') ? file.split('/')[0] : 'en';
  const basename = path.basename(file);
  const guide = locale === 'en' ? guides[basename.replace(/\.html$/, '')] : undefined;
  let html = await read(file);
  html = html.replace(/<html\b[^>]*>/, `<html lang="${languageTags[locale]}"${locale === 'ar' ? ' dir="rtl"' : ''}>`);
  html = replaceSearchMetadata(html, { locale, file: basename, copy: copy[locale], product: product[locale], metadata: metadata.locales[locale], guide });
  html = html.replace(/<style>[\s\S]*?<\/style>\s*/g, '');
  html = html.replace(/<link rel="stylesheet" href="[^"]+">/, `<link rel="stylesheet" href="/${cssFile}">`);
  html = html.replace(/(<meta name="theme-color" content=")[^"]+(" media="\(prefers-color-scheme: light\)">)/, '$1#4f6f9f$2');
  html = html.replace(/(<meta name="theme-color" content=")[^"]+(" media="\(prefers-color-scheme: dark\)">)/, '$1#0f1218$2');
  if (basename === 'index.html') {
    html = html.slice(0, html.indexOf('<body')) + home(locale) + '\n</html>\n';
  } else if (['help.html', 'support.html'].includes(basename) || guide) {
    html = html.slice(0, html.indexOf('<body')) + (guide ? guideBody(basename, guide) : documentBody(locale, basename)) + '\n</html>\n';
  } else {
    for (const hidden of ['zh-Hans', 'zh-Hant']) {
      const start = html.indexOf(`<div id="${hidden}" class="lang-section`);
      if (start !== -1) html = html.slice(0, start) + html.slice(matchingTagEnd(html, start, 'div'));
    }
    const shellStart = html.indexOf('<div class="topbar-shell">');
    const headerStart = shellStart !== -1 ? shellStart : html.search(/<(?:div|header) class="topbar">/);
    if (headerStart !== -1) {
      const tag = html.startsWith('<header', headerStart) ? 'header' : 'div';
      const skipStart = html.lastIndexOf('<a class="skip-link"', headerStart);
      const start = skipStart !== -1 && html.slice(skipStart, headerStart).trim().endsWith('</a>') ? skipStart : headerStart;
      html = html.slice(0, start) + header(locale, basename, !['help.html', 'support.html', 'privacy-policy.html'].includes(basename)) + html.slice(matchingTagEnd(html, headerStart, tag));
    }
    if (html.includes('<main')) html = html.replace(/<main(?![^>]*\bid=)/, '<main id="content"');
    else {
      const start = html.indexOf('<div id="en" class="lang-section active');
      if (start !== -1) {
        const end = matchingTagEnd(html, start, 'div');
        html = html.slice(0, start) + html.slice(start, end).replace(/^<div id="en"/, '<main id="content"').replace(/<\/div>$/, '</main>') + html.slice(end);
      }
    }
  }
  await writeFile(path.join(root, file), html.replace(/[ \t]+$/gm, '').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n');
}

// Only product/help/support/guide content changed; privacy policy dates stay intact.
const sitemap = await read('sitemap.xml');
await writeFile(path.join(root, 'sitemap.xml'), sitemap.replace(/<url>[\s\S]*?<\/url>/g, (entry) => entry.includes('/privacy-policy</loc>') ? entry : entry.replace(/<lastmod>[^<]+<\/lastmod>/, `<lastmod>${revisedOn}</lastmod>`)));

let notFound = await read('404.html');
notFound = notFound.replace(/href="\/style\/[^"]+"/, `href="/${cssFile}"`);
await writeFile(path.join(root, '404.html'), notFound);
for (const directory of ['style', 'script']) {
  for (const file of await readdir(path.join(root, directory))) {
    if (/^site\.[0-9a-f]{12}\.(css|js)$/.test(file) && ![cssFile, jsFile].includes(`${directory}/${file}`)) await unlink(path.join(root, directory, file));
  }
}
console.log(`Built ${files.length} pages with ${cssFile} and ${jsFile}.`);
