import { refreshHardwareSnapshots } from '../src/lib/hardware-snapshots.ts';

const written = await refreshHardwareSnapshots((input, init) => fetch(input, init));
for (const file of written) {
  console.log(`Updated ${file}`);
}
