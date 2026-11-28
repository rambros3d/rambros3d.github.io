import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { hardwareProjects } from '../data/hardware.ts';
import type { FetchLike } from './hardware.ts';
import { parseOshwlabPayload } from './hardware.ts';

/** Committed raw OSHWLab data. Rendered HTML is never stored. */
export interface HardwareSnapshotData {
  fetchedAt: string;
  url: string;
  introduction: string;
  created_at: string;
  oshwhub_publish_at: string;
  license: string;
  thumb: string;
  content: string;
  text_editor_type: string;
}

/** Scraped OSHWLab fields. Live data and snapshots share this shape. */
export interface OshwlabMetadata {
  introduction: string;
  createdAt: string;
  /** Displayed as "Update time": oshwhub_publish_at, not the last editor save. */
  updatedAt: string;
  savedAt: string;
  license: string;
  thumb: string;
  thumb3d: string;
  views: number | null;
  competition: string;
  contentRef: string;
  textEditorType: string;
  content: string;
  sourceUrl: string;
  fetchedAt?: string;
}

export interface RefreshOptions {
  outputDir?: string;
  fetchedAt?: string;
}

const DEFAULT_SNAPSHOT_DIR = fileURLToPath(new URL('../data/snapshots/', import.meta.url));

function asText(value: unknown): string {
  return typeof value === 'string' ? value.trim() : '';
}

function idForEntry(entry: (typeof hardwareProjects)[number]): string {
  if (entry.project_id) {
    return entry.project_id;
  }
  if (entry.link) {
    const segments = new URL(entry.link).pathname.split('/').filter(Boolean);
    if (segments[1]) {
      return segments[1].replace(/\.git$/, '');
    }
  }
  return new URL(entry.oshwlab ?? entry.link ?? 'https://oshwlab.com/').pathname
    .split('/').filter(Boolean).pop() ?? '';
}

function validateId(project_id: string): void {
  if (!/^[\w.-]+$/.test(project_id)) {
    throw new Error(`Invalid snapshot project id: ${project_id}`);
  }
}

export function snapshotPath(project_id: string, outputDir = DEFAULT_SNAPSHOT_DIR): string {
  validateId(project_id);
  return path.join(outputDir, `${project_id}.json`);
}

/** Convert scraped data into the committed snapshot schema. */
export function toSnapshot(metadata: OshwlabMetadata, fetchedAt: string): HardwareSnapshotData {
  return {
    fetchedAt,
    url: metadata.sourceUrl,
    introduction: metadata.introduction,
    created_at: metadata.createdAt,
    oshwhub_publish_at: metadata.updatedAt,
    license: metadata.license,
    thumb: metadata.thumb,
    content: metadata.content,
    text_editor_type: metadata.textEditorType,
  };
}

function fromSnapshot(data: HardwareSnapshotData, fallbackUrl: string): OshwlabMetadata {
  return {
    introduction: asText(data.introduction),
    createdAt: asText(data.created_at),
    updatedAt: asText(data.oshwhub_publish_at),
    savedAt: '',
    license: asText(data.license),
    thumb: asText(data.thumb),
    thumb3d: '',
    views: null,
    competition: '',
    contentRef: '',
    textEditorType: asText(data.text_editor_type) || 'markdown',
    content: typeof data.content === 'string' ? data.content : '',
    sourceUrl: asText(data.url) || fallbackUrl,
    fetchedAt: asText(data.fetchedAt),
  };
}

/** Check for a committed snapshot without reading it. */
export function hasHardwareSnapshot(project_id: string, outputDir = DEFAULT_SNAPSHOT_DIR): boolean {
  try {
    return fsSync.existsSync(snapshotPath(project_id, outputDir));
  } catch {
    return false;
  }
}

/** Read a committed snapshot. A missing or malformed file is non-fatal. */
export async function loadHardwareSnapshot(
  project_id: string,
  url: string,
  outputDir = DEFAULT_SNAPSHOT_DIR,
): Promise<OshwlabMetadata | null> {
  try {
    const raw = await fs.readFile(snapshotPath(project_id, outputDir), 'utf8');
    const data = JSON.parse(raw) as HardwareSnapshotData;
    if (typeof data.content !== 'string' || !asText(data.fetchedAt)) {
      throw new Error('snapshot is missing content or fetchedAt');
    }
    return fromSnapshot(data, url);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(`[hardware] OSHWLab snapshot unavailable for ${project_id}: ${detail}`);
    return null;
  }
}

/**
 * Fetch every configured OSHWLab page and rewrite its snapshot file.
 * Pass a stub fetch to run without network access.
 */
export async function refreshHardwareSnapshots(
  fetchImpl: FetchLike,
  options: RefreshOptions = {},
): Promise<string[]> {
  const outputDir = options.outputDir ?? DEFAULT_SNAPSHOT_DIR;
  const written: string[] = [];
  await fs.mkdir(outputDir, { recursive: true });

  for (const entry of hardwareProjects) {
    if (!entry.oshwlab) {
      continue;
    }
    const metadata = await parseLiveOshwlab(entry.oshwlab, fetchImpl);
    if (!metadata) {
      console.warn(`[hardware] Snapshot refresh skipped for ${entry.project_name}: live OSHWLab data unavailable.`);
      continue;
    }
    const project_id = idForEntry(entry);
    const target = snapshotPath(project_id, outputDir);
    const snapshot = toSnapshot(metadata, options.fetchedAt ?? new Date().toISOString());
    await fs.writeFile(target, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    written.push(target);
  }
  return written;
}

/** Fetch and parse one live page for the refresh command. */
async function parseLiveOshwlab(url: string, fetchImpl: FetchLike): Promise<OshwlabMetadata | null> {
  try {
    const response = await fetchImpl(url, { headers: { 'User-Agent': 'rambros3d-hardware-refresh' } });
    if (!response.ok) {
      console.warn(`[hardware] OSHWLab refresh HTTP ${response.status} for ${url}`);
      return null;
    }
    return parseOshwlabPayload(await response.text(), url);
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(`[hardware] OSHWLab refresh failed for ${url}: ${detail}`);
    return null;
  }
}
