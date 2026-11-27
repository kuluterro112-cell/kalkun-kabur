// Entry program for the Kalkun Kabur turkey escape game (make.fun turkey-run-game-01).
// Node 22, standard library only. It assembles the submission output: the static game
// files, the screenshots, and a dossier.json describing them for the judge.
// Run locally with:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
// In the grader the output directory is /output.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

function copyTree(source: string, target: string): void {
  mkdirSync(target, { recursive: true });
  cpSync(source, target, { recursive: true });
}

function failEarly(message: string): never {
  throw new Error(message);
}

function main(): void {
  const gameDir = join(repoRoot, 'game');
  if (!existsSync(join(gameDir, 'index.html'))) {
    failEarly('game/index.html is missing; the game cannot be handed in');
  }
  // Entrypoint sanity: the bootstrap and its tuning data must be present.
  for (const needed of ['src/main.js', 'src/config.js', 'src/session.js']) {
    if (!existsSync(join(gameDir, needed))) {
      failEarly(`game/${needed} is missing; the game cannot be handed in`);
    }
  }
  mkdirSync(outDir, { recursive: true });
  copyTree(gameDir, join(outDir, 'game'));

  const shotsDir = join(repoRoot, 'screenshots');
  if (existsSync(shotsDir)) {
    // Fail early with a clear message if a screenshot breaks the cap, so a
    // bad take is caught here instead of being refused by the scorer.
    for (const name of readdirSync(shotsDir)) {
      const size = statSync(join(shotsDir, name)).size;
      if (size > 262144) {
        failEarly(`screenshots/${name} is ${size} bytes, over the 256 KiB cap`);
      }
    }
    copyTree(shotsDir, join(outDir, 'screenshots'));
  }

  // Caps from the scorer's reference/gate.json: text_max_bytes shapes the dossier
  // bytes, while the other caps refuse an entry the scorer would refuse outright
  // (more than 4 screenshots or one over 256 KiB; more than 993 files in game/ or
  // 48 MiB of game files in all; a path under game/ over 1000 bytes).
  const dossier = buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  const dossierPath = join(outDir, 'dossier.json');
  writeFileSync(dossierPath, dossier);
  const size = statSync(dossierPath).size;
  console.log(`wrote ${dossierPath} (${size} bytes)`);
}

main();
