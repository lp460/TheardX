import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { PrivacyPage } from '@/web/PrivacyPage';

describe('public privacy page', () => {
  it('documents local storage, minimal Google Drive scope, GitHub sync, and local translation', () => {
    const html = renderToStaticMarkup(createElement(PrivacyPage));
    expect(html).toContain('Politique de confidentialité de TheardX');
    expect(html).toContain('drive.file');
    expect(html).toContain('GitHub');
    expect(html).toContain('Bergamot WASM');
    expect(html).toContain('SHA-256');
    expect(html).toContain('href="/"');
  });
});
