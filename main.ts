// DealHound's entrypoint (Node 22, standard library only).
//
// Copies app/ and screenshots/ from beside this file into the output
// directory — /output in the grader, or MAKEFUN_OUTPUT_DIR locally — and
// writes /output/dossier.json with the vendored make.fun library. Run it
// twice and the bytes must come out identical.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps, checked here before the entry is handed in:
// at most 4 screenshots (each at most 256 KiB), app/ at most 993 files
// and directories and 16 MiB, and the dossier text at most 160 KiB.
mkdirSync(out, { recursive: true });
cpSync(join(here, 'app'), join(out, 'app'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

writeFileSync(
  join(out, 'dossier.json'),
  buildDossier(out, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
