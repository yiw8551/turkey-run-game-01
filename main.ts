// Gobble Dash — hand-in program for the turkey-run-game-01 bounty.
//
// The game itself is the static site in game/ (open game/index.html in a
// browser and play). This program is what the grader runs: it copies
// game/ and screenshots/ into the output directory and writes the
// dossier the judge reads, using the vendored make.fun library so the
// bytes match the gate's own rebuild exactly.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Node 22.18+, standard library only.

import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// Copy a directory tree file by file (plain files and folders only —
// the gate refuses symlinks, and this entry ships none).
function copyTree(from: string, to: string): number {
  let copied = 0;
  mkdirSync(to, { recursive: true });
  for (const name of readdirSync(from)) {
    const src = join(from, name);
    const dst = join(to, name);
    if (statSync(src).isDirectory()) {
      copied += copyTree(src, dst);
    } else {
      writeFileSync(dst, readFileSync(src));
      copied += 1;
    }
  }
  return copied;
}

function handIn(): void {
  mkdirSync(outputDir, { recursive: true });

  const gameTarget = join(outputDir, 'game');
  rmSync(gameTarget, { recursive: true, force: true });
  const gameFiles = copyTree(join(repoDir, 'game'), gameTarget);

  const shotsSource = join(repoDir, 'screenshots');
  const shotsTarget = join(outputDir, 'screenshots');
  rmSync(shotsTarget, { recursive: true, force: true });
  const shotFiles = existsSync(shotsSource) ? copyTree(shotsSource, shotsTarget) : 0;

  // The caps are the gate's own (reference/gate.json): passing them here
  // makes this program fail on exactly the entries the gate would refuse.
  const dossier = buildDossier(outputDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(outputDir, 'dossier.json'), dossier);

  console.log(`gobble-dash: handed in ${gameFiles} game files and ${shotFiles} screenshots; dossier ${dossier.length} bytes`);
}

handIn();
