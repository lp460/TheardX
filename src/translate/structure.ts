import type { Segment, Tweet } from '@/types/model';
import { segmentsToPlain } from '@/utils/text';

export type RichBlock = { t: 'text'; segments: Segment[] } | { t: 'list'; items: Segment[][] };
export interface TranslatedFields {
  text: string;
  segments: Segment[];
  articleTitle?: string;
  blocks: (string | null)[];
  richBlocks: (RichBlock | null)[];
}

/** Translate each styled text run/list item; never translate link targets, handles or code. */
export async function translateFields(
  tweet: Tweet,
  translateMany: (texts: string[]) => Promise<string[]>,
): Promise<TranslatedFields> {
  const units: string[] = [];
  const add = (value: string): (() => string) => {
    if (!value.trim()) return () => value;
    const prefix = value.match(/^\s*/)?.[0] ?? '';
    const suffix = value.match(/\s*$/)?.[0] ?? '';
    const index = units.push(value.trim()) - 1;
    return () => prefix + translated[index]!.trim() + suffix;
  };
  const prepareSegments = (segments: Segment[]) => {
    const getters = segments.map((segment) => {
      if (segment.t !== 'text') return () => segment;
      const get = add(segment.v);
      return (): Segment => ({ ...segment, v: get() });
    });
    return () => getters.map((get) => get());
  };
  const own = prepareSegments(tweet.text);
  const title = tweet.article?.title ? add(tweet.article.title) : undefined;
  const blocks = (tweet.article?.blocks ?? []).map((block) => {
    if (block.t === 'list') {
      const items = block.items.map(prepareSegments);
      return (): RichBlock => ({ t: 'list', items: items.map((item) => item()) });
    }
    if (block.t === 'heading' || block.t === 'paragraph' || block.t === 'quote') {
      const get = prepareSegments(block.text);
      return (): RichBlock => ({ t: 'text', segments: get() });
    }
    return () => null;
  });
  const translated = units.length ? await translateMany(units) : [];
  if (translated.length !== units.length || translated.some((value) => typeof value !== 'string' || !value.trim()))
    throw new Error('Traduction incomplète : le texte original reste intact.');
  const segments = own();
  const richBlocks = blocks.map((get) => get());
  const onlyLink = tweet.text.every((s) => s.t === 'link' || (s.t === 'text' && !s.v.trim()));
  return {
    text: onlyLink ? '' : segmentsToPlain(segments),
    segments,
    articleTitle: title?.(),
    blocks: richBlocks.map((block) => block?.t === 'list'
      ? block.items.map(segmentsToPlain).join('\n')
      : block?.t === 'text' ? segmentsToPlain(block.segments) : null),
    richBlocks,
  };
}
