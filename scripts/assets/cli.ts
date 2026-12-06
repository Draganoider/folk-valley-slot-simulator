import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';
import { DEFAULT_MANIFEST, runAssets } from './run';

/**
 * `npm run assets [-- options]`: prepares the shipped assets from the originals in
 * `art-source/`. docs/art/README.md is the how-to.
 */

export const USAGE = `Usage: npm run assets [-- options]

  --check            write nothing; fail when a file, the lock or a provenance entry is out of date
  --force            rebuild even what the lock says is up to date
  --prune            delete the files of assets no longer in the manifest, with their lock and provenance entries
  --only ID[,ID]     only these asset ids
  --manifest FILE    the manifest, relative to the repository root   (default ${DEFAULT_MANIFEST})
  --help             this text`;

async function main(): Promise<number> {
  const { values } = parseArgs({
    options: {
      check: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      prune: { type: 'boolean', default: false },
      only: { type: 'string' },
      manifest: { type: 'string' },
      help: { type: 'boolean', default: false },
    },
    strict: true,
  });
  if (values.help) {
    console.log(USAGE);
    return 0;
  }
  const root = resolve(fileURLToPath(new URL('../..', import.meta.url)));
  const report = await runAssets({
    root,
    check: values.check,
    force: values.force,
    prune: values.prune,
    ...(values.only === undefined ? {} : { only: values.only.split(',').map((s) => s.trim()).filter((s) => s !== '') }),
    ...(values.manifest === undefined ? {} : { manifest: values.manifest }),
  });
  const counts = `${report.built.length} built, ${report.upToDate.length} up to date, ${report.skipped.length} skipped (no original here)`;
  if (report.ok) {
    console.log(`${values.check ? 'Check passed' : 'Done'}: ${counts}.`);
    return 0;
  }
  for (const problem of report.problems) console.error(`error ${problem}`);
  console.error(`${values.check ? 'Check failed' : 'Failed'}: ${report.problems.length} problem(s); ${counts}.`);
  return 1;
}

main().then(
  (code) => {
    process.exitCode = code;
  },
  (error: unknown) => {
    console.error(error instanceof Error ? error.message : error);
    console.error(USAGE);
    process.exitCode = 2;
  },
);
