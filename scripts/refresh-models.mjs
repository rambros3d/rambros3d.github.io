import { refreshModelsSnapshots } from '../src/lib/model-snapshots.ts';

const written = await refreshModelsSnapshots((input, init) => fetch(input, init));
for (const file of written) {
  console.log(`Updated ${file}`);
}
