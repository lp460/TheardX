/** Experimental packaged Bergamot provider. No post text is sent over the network. */
import models from './local-models.json';

type ModelFiles = { model: string; lex: string; vocabs: string[] };
const catalog: Record<string, ModelFiles> = models;
export function localTranslationEnabled(): boolean {
  return import.meta.env.VITE_THEARDX_LOCAL_TRANSLATION === '1' &&
    typeof Worker !== 'undefined' && typeof WebAssembly !== 'undefined';
}

export function localRoute(source: string, target: string): string[] | null {
  if (source === target) return [];
  const direct = `${source}-${target}`;
  if (catalog[direct]) return [direct];
  const first = `${source}-en`;
  const second = `en-${target}`;
  return catalog[first] && catalog[second] ? [first, second] : null;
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
    const manifest: { pairs?: unknown } = await manifestResponse.json();
    const pairs = manifest.pairs;
    if (!Array.isArray(pairs) || !route.every((key) => pairs.includes(key)))
      throw new Error(`Modèle non installé : ${source} → ${target}.`);
    await call('init', { runtimePath: new URL('runtime/', root).href });
    const total = route.reduce((n, key) => n + 2 + catalog[key]!.vocabs.length, 0);
    let loaded = 0;
    for (const key of route) {
      const entry = catalog[key]!;
      const read = async (file: string) => {
        const response = await fetch(new URL(`${key}/${file}`, root), {
          credentials: 'omit', signal: controller.signal,
        });
        if (!response.ok) throw new Error(`Fichier du modèle local manquant : ${key}/${file}.`);
        const bytes = await response.arrayBuffer();
        onProgress?.(++loaded / total);
        return bytes;
      };
      const [model, lex, ...vocabs] = await Promise.all(
        [entry.model, entry.lex, ...entry.vocabs].map(read),
      );
      await call('loadModel', { key, modelName: entry.model, model, lex, vocabs }, [model!, lex!, ...vocabs]);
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
