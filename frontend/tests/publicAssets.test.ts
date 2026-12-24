import { describe, expect, it } from 'vitest';
import indexHtml from '../index.html?raw';

describe('Metadata HTML (index.html)', () => {
  it('memiliki lang="id", meta description, theme-color, dan tautan favicon.svg', () => {
    expect(indexHtml).toContain('<html lang="id">');
    expect(indexHtml).toMatch(/<meta[\s\S]*name="description"/);
    expect(indexHtml).toContain('<meta name="theme-color" content="#566689" />');
    expect(indexHtml).toContain(
      '<link rel="icon" type="image/svg+xml" href="/favicon.svg" />'
    );
  });
});
