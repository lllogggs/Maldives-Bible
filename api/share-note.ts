import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import type { ApiRequest, ApiResponse } from '../server/api-http';

type RawResort = {
  id?: number;
  name?: string;
  name_en?: string;
  price?: number;
  transportation?: string;
  travelTime?: number;
  snorkelingQuality?: number;
  imageUrls?: string[];
};

const slugify = (value: string): string =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .trim();

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

const getQueryString = (value: string | string[] | undefined): string =>
  Array.isArray(value) ? (value[0] ?? '') : (value ?? '');

let cachedResorts: RawResort[] | null = null;

const RESORT_FILES = [
  'resorts.json',
  'resorts2.json',
  'resorts3.json',
  'resorts4.json',
  'resorts5.json',
  'resorts6.json',
  'resorts7.json',
  'resorts8.json',
  'resorts9.json',
];

async function loadResorts(): Promise<RawResort[]> {
  if (cachedResorts) return cachedResorts;
  const baseDirs = [
    resolve(process.cwd(), 'public', 'api'),
    resolve(process.cwd(), 'dist', 'api'),
  ];
  for (const baseDir of baseDirs) {
    const collected: RawResort[] = [];
    for (const fileName of RESORT_FILES) {
      try {
        const raw = await readFile(resolve(baseDir, fileName), 'utf8');
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          collected.push(...parsed);
        }
      } catch {
        // Ignore missing shard and continue.
      }
    }
    if (collected.length > 0) {
      cachedResorts = collected;
      return collected;
    }
  }
  return [];
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  const rawSlugs = getQueryString(req.query?.r).slice(0, 400);
  const rawCriteria = getQueryString(req.query?.c).slice(0, 260);
  const slugs = Array.from(
    new Set(
      rawSlugs
        .split(',')
        .map(slugify)
        .filter(Boolean)
        .slice(0, 3),
    ),
  );

  const resorts = await loadResorts();
  const bySlug = new Map<string, RawResort>();
  for (const item of resorts) {
    const slug = slugify(item.name_en || item.name || '');
    if (slug) bySlug.set(slug, item);
  }

  const matched = slugs
    .map(slug => bySlug.get(slug))
    .filter((item): item is RawResort => Boolean(item));

  const criteriaList = rawCriteria
    .split('|')
    .map(item => item.trim())
    .filter(Boolean)
    .slice(0, 3);

  const names = matched.map(item => item.name || item.name_en || '').filter(Boolean);
  const title =
    names.length >= 2
      ? `${names.join(' vs ')} 선택 노트 | 몰디브 바이블`
      : '몰디브 리조트 선택 노트 | 몰디브 바이블';

  const criteriaPrefix =
    criteriaList.length > 0 ? `${criteriaList.join(', ')} 기준 · ` : '';

  let diffSnippet = '후보 리조트의 참고가, 이동시간, 수중환경과 실후기를 나란히 비교해 보세요.';
  if (matched.length >= 2) {
    const byTravel = [...matched].sort((a, b) => (a.travelTime ?? 999) - (b.travelTime ?? 999));
    const bySnorkel = [...matched].sort((a, b) => (b.snorkelingQuality ?? 0) - (a.snorkelingQuality ?? 0));
    const parts: string[] = [];
    if (byTravel[0]?.name && byTravel[0].travelTime !== byTravel[byTravel.length - 1]?.travelTime) {
      parts.push(`${byTravel[0].name} 이동 ${byTravel[0].travelTime}분`);
    }
    if (bySnorkel[0]?.name && bySnorkel[0].snorkelingQuality !== bySnorkel[bySnorkel.length - 1]?.snorkelingQuality) {
      parts.push(`${bySnorkel[0].name} 수중 ${bySnorkel[0].snorkelingQuality}/5`);
    }
    if (parts.length > 0) {
      diffSnippet = `${criteriaPrefix}${parts.join(' · ')}. 4박 2인 참고가와 확인점을 함께 살펴보세요.`;
    } else if (criteriaPrefix) {
      diffSnippet = `${criteriaPrefix}${names.join(', ')} 비교 노트입니다.`;
    }
  }

  const host = Array.isArray(req.headers.host)
    ? req.headers.host[0]
    : (req.headers.host || 'www.maldivesbible.com');
  const origin = host.startsWith('localhost') ? `http://${host}` : `https://${host}`;

  const redirectParams = new URLSearchParams();
  if (slugs.length > 0) redirectParams.set('r', slugs.join(','));
  if (rawCriteria) redirectParams.set('c', rawCriteria);
  redirectParams.set('shared', '1');
  const targetUrl = `/maldives-resort-comparison/?${redirectParams.toString()}${
    slugs.length >= 2 ? `#/compare/${slugs.join(',')}` : ''
  }`;
  const ogImage = `${origin}/brand/resort-comparison-preview.jpg`;
  const shareUrl = `${origin}/share/?${new URLSearchParams({
    ...(slugs.length > 0 ? { r: slugs.join(',') } : {}),
    ...(rawCriteria ? { c: rawCriteria } : {}),
  }).toString()}`;

  const html = `<!DOCTYPE html>
<html lang="ko-KR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex,nofollow" />
  <title>${escapeHtml(title)}</title>
  <meta name="description" content="${escapeHtml(diffSnippet)}" />
  <meta property="og:type" content="website" />
  <meta property="og:site_name" content="몰디브 바이블" />
  <meta property="og:locale" content="ko_KR" />
  <meta property="og:title" content="${escapeHtml(title)}" />
  <meta property="og:description" content="${escapeHtml(diffSnippet)}" />
  <meta property="og:url" content="${escapeHtml(shareUrl)}" />
  <meta property="og:image" content="${escapeHtml(ogImage)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${escapeHtml(title)}" />
  <meta name="twitter:description" content="${escapeHtml(diffSnippet)}" />
  <meta name="twitter:image" content="${escapeHtml(ogImage)}" />
  <script>window.location.replace(${JSON.stringify(targetUrl)});</script>
</head>
<body style="font-family:system-ui,-apple-system,sans-serif;background:#faf9f6;color:#0b253a;padding:32px;text-align:center;">
  <h1 style="font-size:20px;margin:0 0 12px;">${escapeHtml(title)}</h1>
  <p style="font-size:14px;color:#4d5e6f;margin:0 0 20px;">${escapeHtml(diffSnippet)}</p>
  <a href="${escapeHtml(targetUrl)}" style="display:inline-block;padding:12px 20px;border-radius:12px;background:#0a6c74;color:#fff;font-weight:700;text-decoration:none;">선택 노트 열기</a>
</body>
</html>`;

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'public, max-age=300');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  return res.status(200).send(html);
}
