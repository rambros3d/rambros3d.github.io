import { renderHtml, renderMarkdown, sourceRewriteContext } from './hardware.ts';
import { loadModelSnapshot } from './model-snapshots.ts';
import { models, type ModelEntry } from '../data/models.ts';

export { formatOshwlabDate as formatModelDate } from './hardware.ts';
export type FetchLike = (input: string | URL, init?: RequestInit) => Promise<Response>;

export interface ResolvedModel {
  model_id: string;
  model_name: string;
  summary: string;
  thumbnail: string;
  /** Full-resolution model images from configured sources. */
  images: string[];
  /** Sanitized description HTML. */
  description: string;
  license: string;
  createdAt: string;
  updatedAt: string;
  /** Access level derived from source pricing: free or supporter. */
  access: 'free' | 'supporter';
  printables?: string;
  cults3d?: string;
  makerworld?: string;
  thingiverse?: string;
  sourceUrl: string;
  sourceKind: 'printables' | 'cults3d' | 'snapshot';
  fetchedAt?: string;
}

type RawObject = Record<string, unknown>;

const USER_AGENT = 'rambros3d-models-portfolio/1.0';
const GALLERY_CLASS = 'models-gallery';
const CULTS3D_ENDPOINT = 'https://cults3d.com/graphql';
const CULTS3D_QUERY = 'query { user(nick: "RamBros") { creationsCount creations(limit: 100) { name(locale: EN) slug url(locale: EN) description(locale: EN) illustrationImageUrl illustrations { imageUrl } publishedAt updatedAt license { spdxId } likesCount downloadsCount price(currency: EUR) { value } openPriced } } }';

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function nested(value: unknown, key: string): unknown {
  return value && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined;
}

function normalize(value: string): string {
  return value.toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, ' ').trim();
}

let warnedAboutCredentials = false;

/** Build Basic auth headers from environment variables. Values are never logged. */
function cults3dHeaders(): Record<string, string> | null {
  const username = process.env.CULTS3D_USERNAME;
  const apiKey = process.env.CULTS3D_API_KEY;
  if (!username || !apiKey) {
    if (!warnedAboutCredentials) {
      warnedAboutCredentials = true;
      console.warn('[models] Cults3D credentials unavailable; Cults3D sources are skipped.');
    }
    return null;
  }
  const encoded = Buffer.from(`${username}:${apiKey}`).toString('base64');
  return {
    'Content-Type': 'application/json',
    'User-Agent': USER_AGENT,
    Authorization: `Basic ${encoded}`,
  };
}

async function postCults3d(query: string, fetchImpl: FetchLike): Promise<RawObject | null> {
  const headers = cults3dHeaders();
  if (!headers) return null;
  try {
    const response = await fetchImpl(CULTS3D_ENDPOINT, {
      method: 'POST',
      headers,
      body: JSON.stringify({ query }),
    });
    if (!response.ok) {
      console.warn(`[models] Cults3D request failed with HTTP ${response.status}.`);
      return null;
    }
    const payload = (await response.json()) as { data?: Record<string, unknown>; errors?: unknown };
    if (payload.errors) {
      console.warn('[models] Cults3D response contained errors.');
      return null;
    }
    return payload.data ?? null;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(`[models] Cults3D request failed: ${detail}.`);
    return null;
  }
}

export function cults3dSlug(url: string): string {
  try {
    return new URL(url).pathname.split('/').filter(Boolean).pop() ?? '';
  } catch {
    return '';
  }
}

const cults3dBySlug = new Map<string, RawObject>();

/** Fetch all RamBros Cults3D creations with one batched query. */
export async function fetchCults3dCreations(fetchImpl: FetchLike = fetch): Promise<RawObject[]> {
  const data = await postCults3d(CULTS3D_QUERY, fetchImpl);
  const creations = nested(nested(data, 'user'), 'creations');
  const list = Array.isArray(creations) ? (creations as RawObject[]) : [];
  for (const creation of list) {
    const slug = asText(creation.slug);
    if (slug) cults3dBySlug.set(slug, creation);
  }
  return list;
}

/** Reuse the batched discovery payload instead of issuing per-model API calls. */
export function cachedCults3dCreation(url: string): RawObject | null {
  return cults3dBySlug.get(cults3dSlug(url)) ?? null;
}

/** Fetch a single Cults3D creation by slug from its canonical URL. */
export async function fetchCults3dCreation(
  url: string,
  fetchImpl: FetchLike = fetch,
): Promise<RawObject | null> {
  const slug = cults3dSlug(url);
  if (!slug) return null;
  const query = `query { creation(slug: "${slug}") { name(locale: EN) description(locale: EN) publishedAt updatedAt license { spdxId } illustrationImageUrl(version: DEFAULT) illustrations { imageUrl } likesCount downloadsCount price(currency: EUR) { value } openPriced url(locale: EN) } }`;
  const data = await postCults3d(query, fetchImpl);
  const creation = nested(data, 'creation');
  return creation && typeof creation === 'object' ? (creation as RawObject) : null;
}

/** Extract the numeric Printables id from a canonical model URL. */
export function parsePrintablesUrl(url: string): { id: string; url: string } {
  const match = url.match(/\/model\/(\d+)-/);
  if (!match) throw new Error(`Invalid Printables model URL: ${url}`);
  return { id: match[1], url };
}

const printQuery = (id: string) => `query { print(id: "${id}") { id name slug summary description firstPublish datePublished modified license { name } image { filePath } images { filePath } likesCount downloadCount user { handle } } }`;

export async function loadPrintablesPrint(
  url: string,
  fetchImpl: FetchLike = fetch,
): Promise<RawObject | null> {
  const { id } = parsePrintablesUrl(url);
  try {
    const response = await fetchImpl('https://api.printables.com/graphql/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'User-Agent': USER_AGENT },
      body: JSON.stringify({ query: printQuery(id) }),
    });
    if (!response.ok) {
      console.warn(`[models] Printables metadata unavailable for ${url}: HTTP ${response.status}.`);
      return null;
    }
    const payload = (await response.json()) as { data?: { print?: unknown }; errors?: unknown };
    const print = nested(payload.data, 'print');
    if (!print || typeof print !== 'object') {
      console.warn(`[models] Printables response had no print object for ${url}.`);
      return null;
    }
    return print as RawObject;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(`[models] Printables fetch failed for ${url}: ${detail}.`);
    return null;
  }
}

/** Attach Cults3D URLs to matched entries and add Cults3D-only entries. */
export function matchCults3dCreations(creations: RawObject[]): ModelEntry[] {
  const entries: ModelEntry[] = models.map((entry) => ({ ...entry }));
  const byName = new Map<string, ModelEntry>();
  const bySlug = new Map<string, ModelEntry>();
  for (const entry of entries) {
    byName.set(normalize(entry.model_name), entry);
    bySlug.set(normalize(entry.model_id), entry);
  }
  const used = new Set(entries.map((entry) => entry.model_id));

  for (const creation of creations) {
    const name = asText(creation.name) || asText(nested(creation.name, 'name'));
    const slug = asText(creation.slug);
    const url = asText(creation.url) || asText(nested(creation.url, 'url'));
    if (!slug || !url) continue;

    const match = byName.get(normalize(name)) || bySlug.get(normalize(slug));
    if (match) {
      match.cults3d = url;
      continue;
    }
    let model_id = slug;
    let suffix = 2;
    while (used.has(model_id)) {
      model_id = `${slug}-${suffix}`;
      suffix += 1;
    }
    used.add(model_id);
    const entry: ModelEntry = { model_id, model_name: name || slug, cults3d: url };
    entries.push(entry);
    byName.set(normalize(entry.model_name), entry);
    bySlug.set(normalize(model_id), entry);
  }
  return entries;
}

async function discoverModelEntries(fetchImpl: FetchLike): Promise<ModelEntry[]> {
  const creations = await fetchCults3dCreations(fetchImpl);
  return creations.length > 0 ? matchCults3dCreations(creations) : models;
}

let discovery: Promise<ModelEntry[]> | null = null;

/** Build-time registry: static entries plus discovered Cults3D-only entries. */
export async function loadModelEntries(fetchImpl: FetchLike = fetch): Promise<ModelEntry[]> {
  if (fetchImpl !== fetch || !discovery) {
    const promise = discoverModelEntries(fetchImpl);
    if (fetchImpl === fetch) discovery = promise;
    return promise;
  }
  return discovery;
}

function summaryFromMarkdown(markdown: string, fallback: string): string {
  const first = markdown.split(/\n\s*\n/).map((part) => part.trim()).find(Boolean) ?? '';
  return first
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`>#]/g, '')
    .replace(/\s+/g, ' ')
    .slice(0, 180)
    .trim() || fallback;
}

function absoluteImage(value: string): string {
  if (!value) return '';
  if (value.startsWith('//')) return `https:${value}`;
  if (/^https?:\/\//i.test(value)) return value;
  return `https://cults3d.com/${value.replace(/^\/+/, '')}`;
}

interface DerivedFields {
  summary: string;
  thumbnail: string;
  images: string[];
  description: string;
  markdown: boolean;
  license: string;
  createdAt: string;
  updatedAt: string;
  access: 'free' | 'supporter';
  url: string;
}

function mapPrint(raw: RawObject, url: string): DerivedFields {
  const filePath = asText(nested(nested(raw, 'image'), 'filePath'));
  const images = Array.isArray(raw.images)
    ? raw.images
        .map((item) => asText(nested(item, 'filePath')))
        .filter(Boolean)
        .map((item) => `https://media.printables.com/${item}`)
    : [];
  return {
    summary: asText(raw.summary),
    thumbnail: filePath ? `https://media.printables.com/${filePath}` : '',
    images,
    description: asText(raw.description),
    markdown: false,
    license: asText(nested(nested(raw, 'license'), 'name')),
    createdAt: asText(raw.firstPublish) || asText(raw.datePublished),
    updatedAt: asText(raw.modified),
    access: 'free',
    url,
  };
}

function mapCults(raw: RawObject, url: string): DerivedFields {
  const description = asText(raw.description);
  const price = Number(nested(nested(raw, 'price'), 'value')) || 0;
  const openPriced = raw.openPriced === true;
  const images = Array.isArray(raw.illustrations)
    ? raw.illustrations
        .map((item) => absoluteImage(asText(nested(item, 'imageUrl'))))
        .filter(Boolean)
    : [];
  return {
    summary: summaryFromMarkdown(description, asText(raw.name)),
    thumbnail: absoluteImage(asText(raw.illustrationImageUrl)),
    images,
    description,
    markdown: true,
    license: asText(nested(nested(raw, 'license'), 'spdxId')),
    createdAt: asText(raw.publishedAt),
    updatedAt: asText(raw.updatedAt),
    access: price > 0 || openPriced ? 'supporter' : 'free',
    url,
  };
}

/** Fetch and resolve one model, using snapshots when live sources fail. */
export async function resolveModel(
  entry: ModelEntry,
  fetchImpl: FetchLike = fetch,
  snapshotDir?: string,
): Promise<ResolvedModel> {
  const printables = entry.printables?.trim() || '';
  const cults3d = entry.cults3d?.trim() || '';
  let printRaw: RawObject | null = printables ? await loadPrintablesPrint(printables, fetchImpl) : null;
  let cultRaw: RawObject | null = cults3d ? (cachedCults3dCreation(cults3d) ?? await fetchCults3dCreation(cults3d, fetchImpl)) : null;
  let fetchedAt: string | undefined;

  if (!printRaw && !cultRaw && (printables || cults3d)) {
    const snapshot = snapshotDir
      ? await loadModelSnapshot(entry.model_id, printables || cults3d, snapshotDir)
      : await loadModelSnapshot(entry.model_id, printables || cults3d);
    if (snapshot) {
      printRaw = snapshot.print ?? null;
      cultRaw = snapshot.cults3d ?? null;
      fetchedAt = snapshot.fetchedAt;
      console.warn(
        `[models] Using snapshot for "${entry.model_name}" (${entry.model_id}); fetchedAt=${snapshot.fetchedAt}.`,
      );
    }
  }

  const printFields = printRaw ? mapPrint(printRaw, printables) : null;
  const cultFields = cultRaw ? mapCults(cultRaw, cults3d) : null;
  const primary = printFields ?? cultFields;

  if (!primary) {
    const attempted = [printables && `Printables ${printables}`, cults3d && `Cults3D ${cults3d}`]
      .filter(Boolean)
      .join('; ') || 'no configured source';
    throw new Error(
      `Failed to load description for model "${entry.model_name}" (${entry.model_id}): attempted ${attempted} yielded no content.`,
    );
  }

  const context = sourceRewriteContext(`${primary.url.replace(/\/$/, '')}/`);
  const explicitDescription = entry.description?.trim();
  const description = explicitDescription
    ? renderHtml(explicitDescription, context, GALLERY_CLASS)
    : primary.description
      ? primary.markdown
        ? renderMarkdown(primary.description, context, GALLERY_CLASS)
        : renderHtml(primary.description, context, GALLERY_CLASS)
      : '';

  const thumbnail = entry.thumbnail?.trim() || printFields?.thumbnail || cultFields?.thumbnail || '';
  const images = [...new Set([
    thumbnail,
    ...(printFields?.images ?? []),
    ...(cultFields?.images ?? []),
  ])].filter(Boolean);

  return {
    model_id: entry.model_id,
    model_name: entry.model_name,
    summary: entry.summary?.trim() || printFields?.summary || cultFields?.summary || '',
    thumbnail,
    images,
    description,
    license: printFields?.license || cultFields?.license || '',
    createdAt: printFields?.createdAt || cultFields?.createdAt || '',
    updatedAt: printFields?.updatedAt || cultFields?.updatedAt || '',
    access: primary.access,
    printables: entry.printables,
    cults3d: entry.cults3d,
    makerworld: entry.makerworld,
    thingiverse: entry.thingiverse,
    sourceUrl: primary.url,
    sourceKind: fetchedAt ? 'snapshot' : printFields ? 'printables' : cultFields ? 'cults3d' : 'snapshot',
    fetchedAt,
  };
}

/** Resolve every registered and discovered model. */
export async function loadModels(fetchImpl: FetchLike = fetch): Promise<ResolvedModel[]> {
  const entries = await loadModelEntries(fetchImpl);
  return Promise.all(entries.map((entry) => resolveModel(entry, fetchImpl)));
}
