#!/usr/bin/env node
/**
 * SONO WORLD user-facing Traditional Chinese copy lint.
 * This is a targeted colloquial-marker guard, not a grammar checker.
 * Scope intentionally excludes source docs, tests, fixtures and licence quotations.
 */
import { readFileSync } from 'node:fs';

const files = [
  '404.html',
  'index.html',
  'worlds.html',
  'ambience.html',
  'wallpapers.html',
  'my-space.html',
  'js/app.js',
  'js/router.js',
  'js/audio.js',
  'js/content.js',
  'js/home.js',
  'js/worlds.js',
  'js/ambience.js',
  'js/wallpapers.js',
  'js/my-space.js',
  'data/worlds.json',
  'data/scenes.json',
  'data/wallpapers.json',
  'data/audio.json',
  'manifest.webmanifest',
  'README.md'
];

const markers = [
  ['粵語口語助詞／否定詞', /(?:唔|冇|嘅|喺|咗|喎|喇|啦)/u],
  ['粵語口語動詞／句式', /(?:揀(?:選)?|撳(?:入|下)?|搵唔到|仲未|點樣|呢(?:個|度|一頁)|佢哋|跳去|睇(?:全部|收藏|桌布))/u],
  ['待審核口語句式或不一致用語', /(?:行到盡頭|部機|這部裝置|留喺|見到就)/u]
];

// Contextual exceptions must be exact, documented and reviewed.
// Keep this list empty unless a user-visible phrase is intentionally retained.
const exceptions = [];

let failures = 0;
for (const file of files) {
  const lines = readFileSync(file, 'utf8').split(/\r?\n/u);
  lines.forEach((line, index) => {
    for (const [label, pattern] of markers) {
      const match = line.match(pattern);
      if (!match) continue;
      const exact = match[0];
      const exception = exceptions.find(item => item.file === file && item.text === exact && item.reason);
      if (exception) continue;
      failures += 1;
      process.stderr.write(`[copy-lint] ${file}:${index + 1} ${label}: 「${exact}」\n`);
    }
  });
}

if (failures) {
  process.stderr.write(`\n找到 ${failures} 項待修訂文案。請按語境重寫，不要直接逐字替換。\n`);
  process.exitCode = 1;
} else {
  process.stdout.write(`Traditional Chinese copy marker scan passed (${files.length} files).\n`);
  process.stdout.write('This scan does not certify grammar, semantics or brand tone; manual editorial review remains required.\n');
}
