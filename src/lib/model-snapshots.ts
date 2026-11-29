import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import type { FetchLike } from './models.ts';
import { cachedCults3dCreation, fetchCults3dCreation, loadModelEntries, loadPrintablesPrint } from './models.ts';

type RawObject = Record<string, unknown>;

/** Committed raw source payloads. Rendered HTML is never stored. */
export interface ModelSnapshotData {
  fetchedAt: string;
  url: string;
  print?: RawObject;
  cults3d?: RawObject;
  cults3dUrl?: string;
}

export interface ModelSnapshotResult extends ModelSnapshotData {
  model_id: string;
}

export interface RefreshOptions {
  outputDir?: string;
  fetchedAt?: string;
}

// During Astro prerendering this module runs from dist/.prerender, so anchor
// snapshot reads and writes to the repository root instead of import.meta.url.
const DEFAULT_SNAPSHOT_DIR = path.resolve(process.cwd(), 'src/data/model-snapshots');

function validateId(model_id: string): void {
  if (!/^[\w.-]+$/.test(model_id)) {
    throw new Error(`Invalid model snapshot id: ${model_id}`);
  }
}

export function modelSnapshotPath(model_id: string, outputDir = DEFAULT_SNAPSHOT_DIR): string {
  validateId(model_id);
  return path.join(outputDir, `${model_id}.json`);
}

export function hasModelSnapshot(model_id: string, outputDir = DEFAULT_SNAPSHOT_DIR): boolean {
  try {
    return fsSync.existsSync(modelSnapshotPath(model_id, outputDir));
  } catch {
    return false;
  }
}

/** Read one committed snapshot. A missing or malformed file is non-fatal. */
export async function loadModelSnapshot(
  model_id: string,
  url: string,
  outputDir = DEFAULT_SNAPSHOT_DIR,
): Promise<ModelSnapshotResult | null> {
  try {
    const raw = await fs.readFile(modelSnapshotPath(model_id, outputDir), 'utf8');
    const data = JSON.parse(raw) as ModelSnapshotData;
    if (typeof data.fetchedAt !== 'string') {
      throw new Error('snapshot is missing fetchedAt');
    }
    if (!data.print && !data.cults3d) {
      throw new Error('snapshot has no source payload');
    }
    return {
      ...data,
      url: typeof data.url === 'string' && data.url ? data.url : url,
      model_id,
    };
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    console.warn(`[models] Snapshot unavailable for ${model_id}: ${detail}`);
    return null;
  }
}

/** Refresh raw snapshots for every registered or discovered model. */
export async function refreshModelsSnapshots(
  fetchImpl: FetchLike,
  options: RefreshOptions = {},
): Promise<string[]> {
  const outputDir = options.outputDir ?? DEFAULT_SNAPSHOT_DIR;
  const written: string[] = [];
  await fs.mkdir(outputDir, { recursive: true });
  const entries = await loadModelEntries(fetchImpl);

  for (const entry of entries) {
    const print = entry.printables ? await loadPrintablesPrint(entry.printables, fetchImpl) : null;
    const cults = entry.cults3d ? (cachedCults3dCreation(entry.cults3d) ?? await fetchCults3dCreation(entry.cults3d, fetchImpl)) : null;
    if (!print && !cults) {
      console.warn(`[models] Snapshot refresh skipped for ${entry.model_id}: no live source available.`);
      continue;
    }

    const snapshot: ModelSnapshotData = {
      fetchedAt: options.fetchedAt ?? new Date().toISOString(),
      url: entry.printables || entry.cults3d || '',
    };
    if (print) snapshot.print = print;
    if (cults) {
      snapshot.cults3d = cults;
      snapshot.cults3dUrl = entry.cults3d;
    }

    const target = modelSnapshotPath(entry.model_id, outputDir);
    await fs.writeFile(target, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    written.push(target);
  }
  return written;
}
