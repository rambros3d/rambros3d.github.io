import { renderHtml, sourceRewriteContext } from './hardware.ts';
import { loadModelSnapshot } from './model-snapshots.ts';
import { models, type ModelEntry } from '../data/models.ts';

export { formatOshwlabDate as formatModelDate } from './hardware.ts';
export type FetchLike = (input: string | URL, init?: RequestInit) => Promise<Response>;

export interface ResolvedModel {
  model_id: string;
  model_name: string;
  summary: string;
  thumbnail: string;
  /** Sanitized description HTML. */
  description: string;
  license: string;
  createdAt: string;
  updatedAt: string;
  printables?: string;
  makerworld?: string;
  thingiverse?: string;
  sourceUrl: string;
  sourceKind: 'printables' | 'snapshot';
  fetchedAt?: string;
}

type RawPrint = Record<string, unknown>;

const USER_AGENT = 'rambros3d-models-portfolio/1.0';
const GALLERY_CLASS = 'models-gallery';

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function nested(value: unknown, key: string): unknown {
  return value && typeof value === 'object' ? (value as Record<string, unknown>)[key] : undefined;
}

/** Extract the numeric Printables model id from a canonical model URL. */
export function parsePrintablesUrl(url: string): { id: string; url: string } {
  const match = url.match(/\/model\/(\d+)-/);
  if (!match) {
    throw new Error(`Invalid Printables model URL: ${url}`);
  }
  return { id: match[1], url };
}

const printQuery = (id: string) => `query { print(id: "${id}") { id name slug summary description firstPublish datePublished modified license { name } image { filePath } images { filePath } likesCount downloadCount user { handle } } }`;

/** Fetch the raw Printables print object. Failures are non-fatal warnings. */
export async function loadPrintablesPrint(
  url: string,
  fetchImpl: FetchLike = fetch,
): Promise<RawPrint | null> {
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
    return print as RawPrint;
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(`[models] Printables fetch failed for ${url}: ${detail}.`);
    return null;
  }
}

/** Map raw Printables fields into display values. All fields are optional. */
function mapPrint(raw: RawPrint, url: string) {
  const image = nested(raw, 'image');
  const filePath = asText(nested(image, 'filePath'));
  return {
    summary: asText(raw.summary),
    thumbnail: filePath ? `https://media.printables.com/${filePath}` : '',
    description: asText(raw.description),
    license: asText(nested(nested(raw, 'license'), 'name')),
    createdAt: asText(raw.firstPublish) || asText(raw.datePublished),
    updatedAt: asText(raw.modified),
    sourceUrl: url,
  };
}

/** Fetch and resolve one model, falling back to its committed snapshot. */
export async function resolveModel(
  entry: ModelEntry,
  fetchImpl: FetchLike = fetch,
): Promise<ResolvedModel> {
  const printables = entry.printables?.trim() || '';
  let raw: RawPrint | null = null;
  let sourceKind: 'printables' | 'snapshot' = 'printables';
  let fetchedAt: string | undefined;

  if (printables) {
    raw = await loadPrintablesPrint(printables, fetchImpl);
  }

  if (!raw && printables) {
    const snapshot = await loadModelSnapshot(entry.model_id, printables);
    if (snapshot) {
      raw = snapshot.print;
      fetchedAt = snapshot.fetchedAt;
      sourceKind = 'snapshot';
      console.warn(
        `[models] Using snapshot for "${entry.model_name}" (${entry.model_id}); fetchedAt=${snapshot.fetchedAt}.`,
      );
    }
  }

  if (!raw) {
    const attempted = printables || 'no Printables URL configured';
    throw new Error(
      `Failed to load description for model "${entry.model_name}" (${entry.model_id}): attempted source ${attempted} yielded no content.`,
    );
  }

  const derived = mapPrint(raw, printables);
  const descriptionHtml = entry.description?.trim() || derived.description;
  const description = descriptionHtml
    ? renderHtml(descriptionHtml, sourceRewriteContext(`${derived.sourceUrl.replace(/\/$/, '')}/`), GALLERY_CLASS)
    : '';

  return {
    model_id: entry.model_id,
    model_name: entry.model_name,
    summary: entry.summary?.trim() || derived.summary,
    thumbnail: entry.thumbnail?.trim() || derived.thumbnail,
    description,
    license: derived.license,
    createdAt: derived.createdAt,
    updatedAt: derived.updatedAt,
    printables: entry.printables,
    makerworld: entry.makerworld,
    thingiverse: entry.thingiverse,
    sourceUrl: derived.sourceUrl,
    sourceKind,
    fetchedAt,
  };
}

/** Resolve every registered model from the single data source. */
export async function loadModels(fetchImpl: FetchLike = fetch): Promise<ResolvedModel[]> {
  return Promise.all(models.map((entry) => resolveModel(entry, fetchImpl)));
}
