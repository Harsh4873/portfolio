// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';

beforeEach(() => {
  vi.resetModules();
  document.body.innerHTML = '<div id="app"></div>';
  window.history.replaceState(null, '', '/portfolio/');
  window.matchMedia = ((query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  Element.prototype.scrollIntoView = vi.fn();
});

function type(input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('mode designs', () => {
  it('research aligns a query against the genome and lists every project', async () => {
    const { mount } = await import('../modes/research/app');
    const app = document.getElementById('app')!;
    mount(app);
    type(app.querySelector<HTMLInputElement>('input[type=search]')!, 'bayesian');
    expect(app.querySelectorAll('.hits button').length).toBeGreaterThan(0);
    expect(app.querySelector('.peptide')!.textContent).toContain('valid peptide');
    const { works } = await import('../modes/shared');
    expect(app.querySelectorAll('.gene-pick')).toHaveLength(works.length);
  });

  it('sports builds a shareable slip and shows the courts', async () => {
    const { mount } = await import('../modes/sports/app');
    const app = document.getElementById('app')!;
    mount(app);
    app.querySelector<HTMLButtonElement>('[data-add]')!.click();
    expect(app.querySelector('.slip-count')!.textContent).toBe('1');
    expect(window.location.search).toContain('slip=');
    expect(app.textContent).toContain('Badminton');
  });
});
