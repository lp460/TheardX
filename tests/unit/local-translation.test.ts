import { describe, expect, it } from 'vitest';
import { localRoute } from '@/translate/local';
import { translateFields } from '@/translate/structure';
import type { Tweet } from '@/types/model';

describe('local model routes', () => {
  for (const source of ['zh', 'zh-Hant', 'ja', 'ko', 'th', 'vi', 'id', 'de', 'it', 'pt', 'nl', 'ru', 'ar']) {
    it(`routes ${source} to French through English`, () => {
      expect(localRoute(source, 'fr')).toEqual([`${source}-en`, 'en-fr']);
    });
  }
  for (const target of ['fr', 'es', 'de', 'it', 'pt', 'nl', 'ja', 'zh', 'ko']) {
    it(`supports direct English to ${target} translation`, () => {
      expect(localRoute('en', target)).toEqual([`en-${target}`]);
    });
  }
  it('does not silently invent a model', () => {
    expect(localRoute('xx', 'fr')).toBeNull();
    expect(localRoute('en', 'fr')).toEqual(['en-fr']);
  });
});

describe('rich translation', () => {
  it('keeps links, styled text, list boundaries and code', async () => {
    const post = {
      text: [
        { t: 'text', v: 'Hello ' }, { t: 'link', v: 'link', href: 'https://example.com' },
        { t: 'text', v: ' world', b: true },
      ],
      article: { title: 'Title', blocks: [
        { t: 'list', ordered: true, items: [[{ t: 'text', v: 'First' }], [{ t: 'text', v: 'Second' }]] },
        { t: 'code', code: 'npm install' },
      ] },
    } as Tweet;
    const result = await translateFields(post, async (values) => {
      expect(values).toEqual(['Hello', 'world', 'Title', 'First', 'Second']);
      return values.map((value) => value.toUpperCase());
    });
    expect(result.segments).toEqual([
      { t: 'text', v: 'HELLO ' }, { t: 'link', v: 'link', href: 'https://example.com' },
      { t: 'text', v: ' WORLD', b: true },
    ]);
    expect(result.richBlocks[0]).toEqual({ t: 'list', items: [[{ t: 'text', v: 'FIRST' }], [{ t: 'text', v: 'SECOND' }]] });
    expect(result.richBlocks[1]).toBeNull();
  });
});
