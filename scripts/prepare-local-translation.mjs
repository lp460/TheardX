#!/usr/bin/env node
/** Development-only: build-time download of pinned, verified assets; never fetch executable code at runtime. */
import { createHash } from 'node:crypto';
import { mkdir, readFile, writeFile, copyFile, rm, rename } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(root, 'public/translation');
const revision = '6f6acd72c26975a06a8e61b72d1fbacbd184c23f';
const repo = 'midudev/firefox-translations';
const modelFiles = JSON.parse(await readFile(resolve(root, 'src/translate/local-models.json'), 'utf8'));
const defaults = ['zh-en', 'zh-Hant-en', 'ja-en', 'ko-en', 'en-fr'];
const pairs = process.argv.slice(2).length ? process.argv.slice(2) : defaults;
if (pairs.some((key) => !Object.hasOwn(modelFiles, key))) throw new Error('Unknown language pair.');
const sha = (data, algorithm = 'sha256') => createHash(algorithm).update(data).digest('hex');
const staging = out + '.tmp';
await rm(staging, { recursive: true, force: true });
await mkdir(staging, { recursive: true });
async function download(dir, names) {
  const listUrl = `https://huggingface.co/api/models/${repo}/tree/${revision}/${dir}`;
  const listing = await fetch(listUrl, { signal: AbortSignal.timeout(60_000) });
  if (!listing.ok) throw new Error(`Registry HTTP ${listing.status}: ${dir}`);
  const entries = await listing.json();
  for (const name of names) {
    const path = `${dir}/${name}`;
    const entry = entries.find((item) => item.path === path && item.type === 'file');
    if (!entry || !Number.isSafeInteger(entry.size) || entry.size <= 0 || entry.size > 120_000_000)
      throw new Error(`Missing/oversize pinned file: ${path}`);
    const url = `https://huggingface.co/${repo}/resolve/${revision}/${path}`;
    const response = await fetch(url, { signal: AbortSignal.timeout(180_000) });
    if (!response.ok) throw new Error(`Asset HTTP ${response.status}: ${path}`);
    const bytes = Buffer.from(await response.arrayBuffer());
    const expected = entry.lfs?.oid ?? entry.oid;
    const actual = entry.lfs
      ? sha(bytes)
      : sha(Buffer.concat([Buffer.from(`blob ${bytes.length}\0`), bytes]), 'sha1');
    if (!expected || expected !== actual || bytes.length !== entry.size)
      throw new Error(`Integrity mismatch: ${path}`);
    const dest = resolve(staging, path);
    await mkdir(dirname(dest), { recursive: true });
    await writeFile(dest, bytes);
    console.log(`Verified ${path} (${bytes.length} bytes)`);
  }
}
try {
  await download('runtime', ['bergamot-translator-worker.js', 'bergamot-translator-worker.wasm']);
  for (const key of new Set(pairs)) {
    const record = modelFiles[key];
    await download(key, [record.model, record.lex, ...record.vocabs]);
  }
  await copyFile(resolve(root, 'scripts/bergamot-worker.template.txt'), resolve(staging, 'worker.js'));
  await writeFile(resolve(staging, 'manifest.json'), JSON.stringify({ revision, pairs: [...new Set(pairs)] }));
  await rm(out, { recursive: true, force: true });
  await mkdir(dirname(out), { recursive: true });
  await rename(staging, out);
  console.log('Prepared local translation assets; build with VITE_THEARDX_LOCAL_TRANSLATION=1.');
} catch (error) {
  await rm(staging, { recursive: true, force: true });
  throw error;
}
