import { createLocalTranslator, localTranslationEnabled } from '../../src/translate/local';

let active: Awaited<ReturnType<typeof createLocalTranslator>> | undefined;
const smoke = {
  enabled: localTranslationEnabled(),
  async start(source: string) {
    active?.destroy();
    active = await createLocalTranslator(source, 'fr', undefined, 180_000);
  },
  async translate(text: string) {
    if (!active) throw new Error('No translator');
    return active.translate(text);
  },
  stop() { active?.destroy(); active = undefined; },
};
Object.assign(window, { theardxTranslationSmoke: smoke });
