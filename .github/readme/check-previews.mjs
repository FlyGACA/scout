#!/usr/bin/env node
// Checks that the README previews listed in previews.json still match their sources.
// A preview is stale when a source file changed since it was captured, or when it is
// older than max_age_days. No dependencies. Run from the repository root:
//   node .github/readme/check-previews.mjs            check; exit 1 when stale
//   node .github/readme/check-previews.mjs --update   after retaking a capture: record hashes and today's date
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, existsSync, statSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..', '..');
const manifestPath = path.join(here, 'previews.json');

export function listFiles(abs) {
  if (!existsSync(abs)) return null;
  if (statSync(abs).isFile()) return [abs];
  return readdirSync(abs, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .flatMap(e => listFiles(path.join(abs, e.name)) ?? []);
}

export function hashSources(repoRoot, sources) {
  const hash = createHash('sha256');
  const missing = [];
  for (const source of sources) {
    const files = listFiles(path.join(repoRoot, source));
    if (!files) { missing.push(source); continue; }
    for (const file of files) {
      hash.update(path.relative(repoRoot, file).split(path.sep).join('/'));
      hash.update('\0');
      hash.update(readFileSync(file));
      hash.update('\0');
    }
  }
  return { sha256: hash.digest('hex'), missing };
}

export function ageInDays(captured, today) {
  return Math.floor((Date.parse(today) - Date.parse(captured)) / 86400000);
}

export function check(repoRoot, manifest, today) {
  const problems = [];
  for (const preview of manifest.previews ?? []) {
    if (!existsSync(path.join(repoRoot, preview.image))) problems.push(`${preview.image}: image is missing`);
    const { sha256, missing } = hashSources(repoRoot, preview.sources ?? []);
    for (const source of missing) problems.push(`${preview.image}: source ${source} is missing`);
    if ((preview.sources ?? []).length && sha256 !== preview.sources_sha256) {
      problems.push(`${preview.image}: a source changed since the capture of ${preview.captured}; retake it, then run with --update`);
    }
    const age = ageInDays(preview.captured, today);
    if (!(age <= (manifest.max_age_days ?? 120))) {
      problems.push(`${preview.image}: captured ${preview.captured}, ${age} days ago (limit ${manifest.max_age_days ?? 120})`);
    }
  }
  return problems;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const today = new Date().toISOString().slice(0, 10);
  if (process.argv.includes('--update')) {
    for (const preview of manifest.previews ?? []) {
      preview.sources_sha256 = hashSources(root, preview.sources ?? []).sha256;
      preview.captured = today;
    }
    writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + '\n');
    console.log(`previews.json updated for ${manifest.previews.length} preview(s), captured ${today}`);
  } else {
    const problems = check(root, manifest, today);
    for (const problem of problems) console.error('✖ ' + problem);
    console.log(problems.length ? `README previews: ${problems.length} problem(s)` : `README previews: ${manifest.previews.length} current`);
    process.exit(problems.length ? 1 : 0);
  }
}
