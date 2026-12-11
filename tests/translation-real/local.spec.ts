import { test, expect } from '@playwright/test';

interface Smoke {
  enabled: boolean;
  start(source: string): Promise<void>;
  translate(text: string): Promise<string>;
  stop(): void;
}
const samples = [
  { source: 'zh', text: '今天天气很好。' },
  { source: 'zh-Hant', text: '今天天氣很好。' },
  { source: 'ja', text: '今日は天気がいいです。' },
  { source: 'ko', text: '오늘은 날씨가 좋습니다.' },
  { source: 'en', text: 'The weather is beautiful today.' },
];

test('actual WASM translates Asian languages to French and runs offline after loading', async ({ page, context }) => {
  const externalPosts: string[] = [];
  context.on('request', (request) => {
    if (request.method() !== 'GET' && request.method() !== 'HEAD') externalPosts.push(request.url());
  });
  await page.goto('/translation-smoke.html');
  await expect.poll(() => page.evaluate(() =>
    (window as unknown as { theardxTranslationSmoke?: Smoke }).theardxTranslationSmoke?.enabled
  )).toBe(true);
  for (const sample of samples) {
    const output = await page.evaluate(async ({ source, text }) => {
      const smoke = (window as unknown as { theardxTranslationSmoke: Smoke }).theardxTranslationSmoke;
      await smoke.start(source);
      return smoke.translate(text);
    }, sample);
    expect(output.trim()).not.toBe(sample.text);
    expect(output).toMatch(/aujourd|temps|beau|météo|journée/i);
    await context.setOffline(true);
    try {
      const offline = await page.evaluate(async (text) =>
        (window as unknown as { theardxTranslationSmoke: Smoke }).theardxTranslationSmoke.translate(text),
        sample.text);
      expect(offline).toBe(output);
    } finally { await context.setOffline(false); }
    await page.evaluate(() => (window as unknown as { theardxTranslationSmoke: Smoke }).theardxTranslationSmoke.stop());
  }
  expect(externalPosts).toEqual([]);
});
