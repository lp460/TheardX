/** Experimental packaged Bergamot provider. No post text is sent over the network. */
import models from './local-models.json';

type ModelFiles = { model: string; lex: string; vocabs: string[] };
const catalog: Record<string, ModelFiles> = models;
const MODEL_REVISION = '6f6acd72c26975a06a8e61b72d1fbacbd184c23f';
const MODEL_ROOT = `https://huggingface.co/midudev/firefox-translations/resolve/${MODEL_REVISION}/`;
const MODEL_CACHE = `theardx-models-v1-${MODEL_REVISION}`;

type ModelAsset = { size: number; sha256: string };
type ModelManifest = { revision?: unknown; pairs?: unknown; files?: Record<string, ModelAsset>; bundled?: boolean };

async function validBytes(bytes: ArrayBuffer, asset: ModelAsset): Promise<boolean> {
  if (bytes.byteLength !== asset.size) return false;
  const digest = new Uint8Array(await crypto.subtle.digest('SHA-256', bytes));
  const actual = Array.from(digest, (byte) => byte.toString(16).padStart(2, '0')).join('');
  return actual === asset.sha256;
}

async function loadModelAsset(root: URL, path: string, manifest: ModelManifest, signal: AbortSignal): Promise<ArrayBuffer> {
  const asset = manifest.files?.[path];
  if (!asset || !Number.isSafeInteger(asset.size) || asset.size <= 0 || asset.size > 120_000_000 ||
    !/^[a-f0-9]{64}$/.test(asset.sha256)) throw new Error('Métadonnées du modèle invalides.');
  const url = new URL(path, manifest.bundled ? root : MODEL_ROOT).href;
  const cache = typeof caches === 'undefined' ? null : await caches.open(MODEL_CACHE).catch(() => null);
  const hit = await cache?.match(url).catch(() => undefined);
  if (hit) {
    const bytes = await hit.arrayBuffer();
    if (await validBytes(bytes, asset)) return bytes;
    await cache?.delete(url).catch(() => false);
  }
  // Only immutable public binary weights are fetched; no article text, cookies or credentials.
  const response = await fetch(url, { credentials: 'omit', signal, referrerPolicy: 'no-referrer' });
  if (!response.ok) throw new Error(`Téléchargement du modèle impossible (HTTP ${response.status}).`);
  const bytes = await response.arrayBuffer();
  if (!await validBytes(bytes, asset)) throw new Error('Intégrité du modèle invalide.');
  await cache?.put(url, new Response(bytes, { headers: { 'Content-Type': 'application/octet-stream' } })).catch(() => undefined);
  return bytes;
}

/** Measure cached local translation model files without touching library data. */
export async function localModelCacheStats(): Promise<{ files: number; bytes: number }> {
  if (typeof caches === 'undefined') return { files: 0, bytes: 0 };
  try {
    const names = (await caches.keys()).filter((name) => name.startsWith('theardx-models-v1-'));
    let files = 0;
    let bytes = 0;
    for (const name of names) {
      const cache = await caches.open(name);
      const keys = await cache.keys();
      for (const req of keys) {
        const res = await cache.match(req);
        if (!res) continue;
        files += 1;
        const len = Number(res.headers.get('content-length'));
        if (Number.isFinite(len) && len > 0) bytes += len;
        else bytes += (await res.clone().arrayBuffer()).byteLength;
      }
    }
    return { files, bytes };
  } catch {
    return { files: 0, bytes: 0 };
  }
}

/** Delete only TheardX translation weights, never the saved library or annotations. */
export async function clearLocalModelCache(): Promise<void> {
  if (typeof caches === 'undefined') return;
  const names = await caches.keys();
  await Promise.all(names.filter((name) => name.startsWith('theardx-models-v1-')).map((name) => caches.delete(name)));
}
export function localTranslationEnabled(): boolean {
  return import.meta.env.VITE_THEARDX_LOCAL_TRANSLATION === '1' &&
    typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined';
}

export function localRoute(source: string, target: string): string[] | null {
  if (source === target) return [];
  const direct = `${source}-${target}`;
  if (Object.hasOwn(catalog, direct)) return [direct];
  const first = `${source}-en`;
  const second = `en-${target}`;
  return Object.hasOwn(catalog, first) && Object.hasOwn(catalog, second) ? [first, second] : null;
}

type Pending = { resolve: (value: unknown) => void; reject: (error: Error) => void };
type Progress = (fraction: number) => void;

export async function createLocalTranslator(
  source: string,
  target: string,
  onProgress?: Progress,
  timeoutMs = 120_000,
): Promise<{ translate(text: string): Promise<string>; destroy(): void }> {
  const route = localRoute(source, target);
  if (!route?.length) throw new Error(`Modèle local indisponible : ${source} → ${target}.`);
  const root = new URL('/translation/', location.href);
  const worker = new Worker(new URL('worker.js', root));
  const pending = new Map<number, Pending>();
  const controller = new AbortController();
  let nextId = 0;
  let closed = false;
  const destroy = () => {
    if (closed) return;
    closed = true;
    controller.abort();
    worker.terminate();
    for (const p of pending.values()) p.reject(new Error('Traduction locale interrompue.'));
    pending.clear();
  };
  worker.addEventListener('message', (event: MessageEvent) => {
    const { id, result, error } = event.data as { id: number; result?: unknown; error?: { message?: string } };
    const p = pending.get(id);
    if (!p) return;
    pending.delete(id);
    if (error) p.reject(new Error(error.message ?? 'Erreur du moteur local.'));
    else p.resolve(result);
  });
  worker.addEventListener('error', destroy);
  const call = (name: string, args: Record<string, unknown>, transfer: Transferable[] = []) =>
    new Promise<unknown>((resolve, reject) => {
      if (closed) { reject(new Error('Moteur local arrêté.')); return; }
      const id = ++nextId;
      pending.set(id, { resolve, reject });
      try { worker.postMessage({ id, name, args }, transfer); }
      catch (error) { pending.delete(id); reject(error); }
    });
  const timer = setTimeout(destroy, timeoutMs);
  try {
    const manifestResponse = await fetch(new URL('manifest.json', root), { credentials: 'omit', signal: controller.signal });
    if (!manifestResponse.ok) throw new Error('Modèles locaux non installés.');
    const manifest: ModelManifest = await manifestResponse.json();
    if (manifest.revision !== MODEL_REVISION) throw new Error('Version des modèles non reconnue.');
    const pairs = manifest.pairs;
    if (!Array.isArray(pairs) || !route.every((key) => pairs.includes(key)))
      throw new Error(`Modèle non installé : ${source} → ${target}.`);
    await call('init', { runtimePath: new URL('runtime/', root).href });
    const total = route.reduce((n, key) => n + 2 + catalog[key]!.vocabs.length, 0);
    let loaded = 0;
    for (const key of route) {
      const entry = catalog[key]!;
      const read = async (file: string) => {
        const bytes = await loadModelAsset(root, `${key}/${file}`, manifest, controller.signal);
        onProgress?.(++loaded / total);
        return bytes;
      };
      const model = await read(entry.model);
      const lex = await read(entry.lex);
      const vocabs: ArrayBuffer[] = [];
      for (const file of entry.vocabs) vocabs.push(await read(file));
      await call('loadModel', { key, modelName: entry.model, model, lex, vocabs }, [model, lex, ...vocabs]);
    }
  } catch (error) {
    destroy();
    throw error;
  } finally {
    clearTimeout(timer);
  }
  return {
    destroy,
    async translate(text) {
      const timer = setTimeout(destroy, timeoutMs);
      try {
        const output = await call('translate', { route, texts: [text], html: false });
        if (!Array.isArray(output) || typeof output[0] !== 'string' || !output[0].trim())
          throw new Error('Résultat du moteur local invalide.');
        return output[0];
      } finally { clearTimeout(timer); }
    },
  };
}
