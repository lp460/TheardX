/**
 * Translation of saved posts and X Articles with the browser's built-in, on-device Translator API
 * (Chrome 138+): free, private — no text leaves the computer. Translations are cached per post.
 */
import type { EntryBundle, Segment, Tweet } from '@/types/model';
import { segmentsToPlain } from '@/utils/text';
import { base, guessLanguage, isUsableCode } from './languages';
import { translateFields, type RichBlock } from './structure';
import { createLocalTranslator, localRoute, localTranslationEnabled } from './local';

export interface PostTranslation {
  /** `${tweetId}:${target}` */
  key: string;
  tweetId: string;
  target: string;
  source: string;
  /** Translated post text ('' when the post text is empty or already in the target language). */
  text: string;
  /** Aligned with `tweet.article.blocks`: translated text for text blocks, null for code / images / dividers. List items are joined with "\n". */
  blocks: (string | null)[];
  articleTitle?: string;
  provider: 'on-device' | 'cloud';
  /** Optional rich data; old cached translations are still readable. */
  segments?: Segment[];
  richBlocks?: (RichBlock | null)[];
  createdAt: number;
}

export class TranslationUnavailableError extends Error {}

interface TranslatorLike {
  translate(text: string): Promise<string>;
  destroy?: () => void;
}

interface TranslatorStatic {
  availability(o: {
    sourceLanguage: string;
    targetLanguage: string;
  }): Promise<'available' | 'downloadable' | 'downloading' | 'unavailable'>;
  create(o: {
    sourceLanguage: string;
    targetLanguage: string;
    monitor?: (m: EventTarget) => void;
  }): Promise<TranslatorLike>;
}

function api(): TranslatorStatic | null {
  const g = globalThis as unknown as { Translator?: TranslatorStatic };
  return g.Translator ?? null;
}

export function translationSupported(): boolean {
  return localTranslationEnabled() || !!api();
}

/** Source language of a post: X's lang attribute when usable, else a script/keyword guess. */
export function sourceLanguage(t: Tweet): string {
  if (isUsableCode(t.lang)) return base(t.lang);
  const sample = [
    segmentsToPlain(t.text),
    t.article?.title ?? '',
    ...(t.article?.blocks ?? [])
      .slice(0, 12)
      .map((b) => ('text' in b ? segmentsToPlain(b.text) : '')),
  ].join('\n');
  return guessLanguage(sample);
}

export interface TranslateProgress {
  done: number;
  total: number;
  /** Model download progress (0–1) the first time a language pair is used. */
  download?: number;
}

/**
 * Translates every post of the bundle that is not already in `target`. Must be started from a user
 * gesture the first time (the browser may need to download the language model).
 */
export async function translateBundle(
  bundle: EntryBundle,
  target: string,
  opts: {
    onProgress?: (p: TranslateProgress) => void;
    timeoutMs?: number;
    existing?: Record<string, PostTranslation>;
    sourceOverride?: string;
  } = {},
): Promise<PostTranslation[]> {
  const T = api();
  const tgt = base(target);
  const forcedSource = opts.sourceOverride ? base(opts.sourceOverride) : '';
  const resolveSource = (t: Tweet) => forcedSource || sourceLanguage(t);
  const ids = [...new Set([
    ...bundle.entry.tweetIds,
    ...bundle.entry.contextTweetIds,
    ...bundle.entry.referenceTweetIds,
  ])];
  const posts = ids.map((id) => bundle.tweets[id]).filter((t): t is Tweet => !!t);
  const work = posts.filter((t) => {
    const src = resolveSource(t);
    if (src === tgt) return false;
    const cached = opts.existing?.[`${t.id}:${tgt}`];
    if (!cached) return true;
    return Boolean(forcedSource && base(cached.source) !== forcedSource);
  });
  if (!work.length) return [];
  if (!T && !localTranslationEnabled()) throw new TranslationUnavailableError(
    'La traduction intégrée n’est pas disponible dans ce navigateur.',
  );
  const units = work.reduce((n, t) => n + 1 + (t.article?.blocks.length ?? 0), 0);
  let done = 0;
  const progress = (download?: number) =>
    opts.onProgress?.({ done, total: units, ...(download !== undefined ? { download } : {}) });
  progress();

  const translators = new Map<string, TranslatorLike>();
  const getTranslator = async (src: string): Promise<TranslatorLike> => {
    const cached = translators.get(src);
    if (cached) return cached;
    // Prefer Chrome's built-in Translator API when available for this pair; fall back to
    // local Bergamot WASM on Safari, Firefox, Brave, Arc, Edge, or unsupported Chrome pairs.
    const nativeAvailability = T
      ? await T.availability({ sourceLanguage: src, targetLanguage: tgt }).catch(() => 'unavailable' as const)
      : ('unavailable' as const);
    if (T && nativeAvailability !== 'unavailable') {
      const create = T.create({
        sourceLanguage: src,
        targetLanguage: tgt,
        monitor: (m) =>
          m.addEventListener('downloadprogress', (e) =>
            progress((e as Event & { loaded?: number }).loaded ?? 0),
          ),
      });
      let timer: ReturnType<typeof setTimeout> | undefined;
      let expired = false;
      const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => {
          expired = true;
          reject(new TranslationUnavailableError('Le téléchargement du modèle de traduction a expiré.'));
        }, opts.timeoutMs ?? 120_000);
      });
      const guarded = create.then((value) => {
        if (expired) value.destroy?.();
        return value;
      });
      let translator: TranslatorLike;
      try {
        translator = await Promise.race([guarded, timeout]);
      } finally {
        clearTimeout(timer);
      }
      translators.set(src, translator);
      return translator;
    }
    if (localTranslationEnabled() && localRoute(src, tgt)?.length) {
      // Keep at most one WASM worker in memory; mobile browsers have tight limits.
      translators.forEach((value) => value.destroy?.());
      translators.clear();
      const translator = await createLocalTranslator(src, tgt, progress, opts.timeoutMs);
      translators.set(src, translator);
      return translator;
    }
    if (!T) throw new TranslationUnavailableError(`Modèle local indisponible : ${src} → ${tgt}.`);
    throw new TranslationUnavailableError(
      `La traduction ${src} → ${tgt} n’est pas proposée par ce navigateur.`,
    );
  };

  const results: PostTranslation[] = [];
  try {
    for (const t of work) {
      const src = resolveSource(t);
      const tr = await getTranslator(src);
      const fields = await translateFields(t, async (texts) => {
        const output: string[] = [];
        for (const text of texts) output.push(await tr.translate(text));
        return output;
      });
      done += 1 + (t.article?.blocks.length ?? 0);
      progress();
      const rec: PostTranslation = {
        key: `${t.id}:${tgt}`,
        tweetId: t.id,
        target: tgt,
        source: src,
        ...fields,
        provider: 'on-device',
        createdAt: Date.now(),
      };
      results.push(rec);
    }
  } finally {
    translators.forEach((tr) => tr.destroy?.());
  }
  return results;
}

/** Copy of the bundle where posts show their translation (for the reader, copy and exports). */
export function applyTranslations(
  bundle: EntryBundle,
  records: Record<string, PostTranslation>,
  target: string,
): EntryBundle {
  const tgt = base(target);
  const tweets: Record<string, Tweet> = {};
  for (const [id, t] of Object.entries(bundle.tweets)) {
    const rec = records[`${id}:${tgt}`];
    if (!rec) {
      tweets[id] = t;
      continue;
    }
    const next: Tweet = { ...t, text: rec.segments ?? (rec.text ? [{ t: 'text', v: rec.text }] : t.text) };
    if (t.article) {
      next.article = {
        ...t.article,
        ...(rec.articleTitle ? { title: rec.articleTitle } : {}),
        blocks: t.article.blocks.map((b, i) => {
          const rich = rec.richBlocks?.[i];
          if (rich?.t === 'list' && b.t === 'list') return { ...b, items: rich.items };
          if (rich?.t === 'text' && (b.t === 'heading' || b.t === 'paragraph' || b.t === 'quote'))
            return { ...b, text: rich.segments };
          const tr = rec.blocks[i];
          if (!tr) return b;
          if (b.t === 'list')
            return { ...b, items: tr.split('\n').map((v) => [{ t: 'text' as const, v }]) };
          if (b.t === 'heading' || b.t === 'paragraph' || b.t === 'quote')
            return { ...b, text: [{ t: 'text' as const, v: tr }] };
          return b;
        }),
      };
    }
    tweets[id] = next;
  }
  const first = tweets[bundle.entry.tweetIds[0] ?? ''];
  const title =
    first?.article?.title && records[`${bundle.entry.tweetIds[0]}:${tgt}`]?.articleTitle
      ? first.article.title
      : bundle.entry.title;
  return { ...bundle, entry: { ...bundle.entry, title }, tweets };
}

/** Google Translate web page for the given text — only opened on an explicit click (fallback). */
export function googleTranslateUrl(text: string, target: string): string {
  const q = text.length > 4_500 ? `${text.slice(0, 4_500)}…` : text;
  return `https://translate.google.com/?sl=auto&tl=${encodeURIComponent(base(target))}&op=translate&text=${encodeURIComponent(q)}`;
}
