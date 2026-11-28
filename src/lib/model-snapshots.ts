import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { models } from '../data/models.ts';
import type { FetchLike } from './models.ts';
import { loadPrintablesPrint } from './models.ts';

/** Committed raw Printables payload. Rendered HTML is never stored. */
export interface ModelSnapshotData {
  fetchedAt: string;
  url: string;
  print: Record<string, unknown>;
}

export interface ModelSnapshotResult extends ModelSnapshotData {
  model_id: string;
}

export interface RefreshOptions {
  outputDir?: string;
  fetchedAt?: string;
}

const DEFAULT_SNAPSHOT_DIR = fileURLToPath(new URL('../data/model-snapshots/', import.meta.url));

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
    if (!data.print || typeof data.print !== 'object' || typeof data.fetchedAt !== 'string') {
      throw new Error('snapshot is missing print data or fetchedAt');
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

/** Fetch each live Printables model and rewrite its raw snapshot file. */
export async function refreshModelsSnapshots(
  fetchImpl: FetchLike,
  options: RefreshOptions = {},
): Promise<string[]> {
  const outputDir = options.outputDir ?? DEFAULT_SNAPSHOT_DIR;
  const written: string[] = [];
  await fs.mkdir(outputDir, { recursive: true });

  for (const entry of models) {
    if (!entry.printables) {
      console.warn(`[models] Snapshot refresh skipped for ${entry.model_name}: no Printables URL.`);
      continue;
    }
    const print = await loadPrintablesPrint(entry.printables, fetchImpl);
    if (!print) {
      console.warn(`[models] Snapshot refresh skipped for ${entry.model_id}: live source unavailable.`);
      continue;
    }
    const target = modelSnapshotPath(entry.model_id, outputDir);
    const snapshot: ModelSnapshotData = {
      fetchedAt: options.fetchedAt ?? new Date().toISOString(),
      url: entry.printables,
      print,
    };
    await fs.writeFile(target, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
    written.push(target);
  }
  return written;
}
