// Аудит EN-блога: полнота перевода, кириллица, ссылки, frontmatter.
// Запуск: node scripts/audit-en-blog.mjs
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { wikiPrerenderRoutes } from '../wiki/build-routes.mjs';

const ROOT = process.cwd();
const RU_DIR = join(ROOT, 'content', 'blog');
const EN_DIR = join(RU_DIR, 'en');
const wikiManifest = JSON.parse(readFileSync(join(ROOT, 'wiki', 'seo-manifest.json'), 'utf8'));
const wikiRoutes = new Set(wikiPrerenderRoutes(wikiManifest));

const ruFiles = readdirSync(RU_DIR).filter((f) => f.endsWith('.md')).sort();
const enFiles = readdirSync(EN_DIR).filter((f) => f.endsWith('.md')).sort();

// Слаги каталога, которые существуют под /en/ (проверено по сборке)
const EN_DIRS = new Set([
  'chronicle', 'rate', 'low-rate', 'mid-rate', 'pvp', 'gve', 'rating',
  'multiprof', 'multicraft', 'foreign', 'placement', 'new', 'today',
  'tomorrow', 'this-week', 'top', 'blog',
]);

const errors = [];
const warnings = [];

// 1. Обратный маппинг translationKey -> EN slug (для проверки ссылок)
const enSlugByRuSlug = new Map();
for (const f of enFiles) {
  const text = readFileSync(join(EN_DIR, f), 'utf8');
  const m = text.match(/^translationKey: '([^']+)'/m);
  if (m) enSlugByRuSlug.set(m[1], f.replace(/\.md$/, ''));
}

// 2. Полезная нагрузка: каждый RU-слаг должен иметь EN-пару
for (const f of ruFiles) {
  const ruSlug = f.replace(/\.md$/, '');
  if (!enSlugByRuSlug.has(ruSlug)) {
    errors.push(`RU article without EN pair: ${ruSlug}`);
  }
}
const pairs = ruFiles.length;
if (pairs !== enFiles.length) {
  warnings.push(`RU articles: ${pairs}, EN articles: ${enFiles.length} (check for standalone EN files)`);
}

// 3. Проверка каждого EN-файла
for (const f of enFiles) {
  const text = readFileSync(join(EN_DIR, f), 'utf8');
  const slug = f.replace(/\.md$/, '');

  // 3a. Кириллица
  const cyr = text.match(/[А-Яа-яЁё]/g);
  if (cyr) errors.push(`${f}: Cyrillic found (${cyr.length} chars): ...${text.slice(Math.max(0, text.search(/[А-Яа-яЁё]/) - 20), text.search(/[А-Яа-яЁё]/) + 30).replace(/\n/g, ' ')}...`);

  // 3b. Frontmatter
  const fm = text.match(/^---\n([\s\S]*?)\n---/);
  if (!fm) { errors.push(`${f}: no frontmatter`); continue; }
  const fmText = fm[1];
  if (!/^slug: '/m.test(fmText)) errors.push(`${f}: missing slug`);
  if (!/^translationKey: '/m.test(fmText)) errors.push(`${f}: missing translationKey`);
  for (const key of ['title', 'description', 'category', 'image', 'date']) {
    if (!new RegExp(`^${key}: `, 'm').test(fmText)) errors.push(`${f}: missing ${key}`);
  }
  if (!/^(Guides|News|Reviews|Articles|Fresh Starts|Classes & Professions)$/.test('' + fmText.match(/^category: '([^']*)'/m)?.[1])) {
    errors.push(`${f}: bad category "${fmText.match(/^category: '([^']*)'/m)?.[1]}"`);
  }
  // slug должен совпадать с именем файла
  const slugField = fmText.match(/^slug: '([^']+)'/m)?.[1];
  if (slugField && slugField !== slug) errors.push(`${f}: slug field "${slugField}" != filename`);

  // 3c. Ссылки
  const links = [...text.replace(/!\[[^\]]*\]\([^)]*\)/g, '').matchAll(/\]\((\/[^)#\s]*?)\)/g)].map((m) => m[1]);
  for (const link of links) {
    if (!link.startsWith('/en/')) { errors.push(`${f}: link without /en/ prefix: ${link}`); continue; }
    const rest = link.replace(/^\/en\/?/, '');
    if (!rest) continue; // /en/ сам по себе ок
    const first = rest.split('/')[0];
    if (first === 'wiki') {
      if (!wikiRoutes.has(link)) errors.push(`${f}: link to missing EN wiki page: ${link}`);
      continue;
    }
    if (EN_DIRS.has(first)) continue; // страница каталога
    if (first === 'blog') {
      const parts = rest.split('/').filter(Boolean);
      if (parts.length === 1) continue; // /en/blog/
      const target = parts[1];
      if (!enFiles.some((x) => x.replace(/\.md$/, '') === target)) {
        errors.push(`${f}: link to missing EN article: ${link}`);
      }
      continue;
    }
    errors.push(`${f}: unknown /en/ link target: ${link}`);
  }

  // 3d. Markdown-картинки
  for (const m of text.matchAll(/!\[([^\]]*)\]\(([^)]+)\)/g)) {
    if (m[1] && /[А-Яа-яЁё]/.test(m[1])) errors.push(`${f}: Cyrillic image alt: ${m[1]}`);
    if (!existsSync(join(ROOT, 'public', m[2]))) errors.push(`${f}: image file missing: ${m[2]}`);
  }

  // 3e. Категория против RU-оригинала
  const ruSlug = fmText.match(/^translationKey: '([^']+)'/m)?.[1];
  if (ruSlug && existsSync(join(RU_DIR, ruSlug + '.md'))) {
    const ruText = readFileSync(join(RU_DIR, ruSlug + '.md'), 'utf8');
    const ruImage = ruText.match(/^image: '([^']+)'/m)?.[1];
    const enImage = fmText.match(/^image: '([^']+)'/m)?.[1];
    if (ruImage && enImage && ruImage !== enImage) errors.push(`${f}: image mismatch with RU (${enImage} != ${ruImage})`);
    const ruDate = ruText.match(/^date: (.+)$/m)?.[1];
    const enDate = fmText.match(/^date: (.+)$/m)?.[1];
    if (ruDate && enDate && ruDate.trim() !== enDate.trim()) errors.push(`${f}: date mismatch with RU (${enDate} != ${ruDate})`);
    const ruPublishedAt = ruText.match(/^publishedAt: (.+)$/m)?.[1]?.trim();
    const enPublishedAt = fmText.match(/^publishedAt: (.+)$/m)?.[1]?.trim();
    if (ruPublishedAt !== enPublishedAt) errors.push(`${f}: publishedAt mismatch with RU`);
    if (enPublishedAt && !Number.isFinite(Date.parse(enPublishedAt.replace(/^['"]|['"]$/g, '')))) errors.push(`${f}: invalid publishedAt`);
  }
}

console.log(`RU: ${ruFiles.length}, EN: ${enFiles.length}`);
for (const w of warnings) console.log(`WARN: ${w}`);
if (errors.length) {
  console.log(`\nERRORS (${errors.length}):`);
  for (const e of errors) console.log(`  - ${e}`);
  process.exit(1);
} else {
  console.log('OK: audit passed');
}
