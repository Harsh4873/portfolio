// @vitest-environment jsdom
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ModeController } from '../src/modes';

beforeEach(() => {
  vi.resetModules();
  document.head.innerHTML = '<style id="base">body{color:#222}</style><meta name="theme-color" content="#450c18">';
  document.body.innerHTML = '<div id="root"><p>boring page</p></div>';
  window.history.replaceState(null, '', '/portfolio/');
  window.localStorage.clear();
  window.matchMedia = ((query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  window.scrollTo = vi.fn() as unknown as typeof window.scrollTo;
  Element.prototype.scrollIntoView = vi.fn();
});

async function start(): Promise<ModeController> {
  const { initModes } = await import('../src/modes');
  return initModes();
}

function shadow() {
  return document.getElementById('mode-switch')!.shadowRoot!;
}

function pane(mode: string) {
  return document.querySelector<HTMLElement>(`.mode-pane[data-mode="${mode}"]`)!;
}

describe('portfolio modes', () => {
  it('switches between boring, research and sports in place', async () => {
    const modes = await start();
    const base = document.getElementById('base')!;
    const root = document.getElementById('root')!;
    expect(shadow().querySelector('.fab')!.textContent).toContain('Boring mode');

    (shadow().querySelector('.fab') as HTMLButtonElement).click();
    expect((shadow().querySelector('.menu') as HTMLElement).hidden).toBe(false);
    (shadow().querySelector('.opt[data-mode="research"]') as HTMLButtonElement).click();
    await vi.waitFor(() => expect(modes.current).toBe('research'));

    expect(root.hidden).toBe(true);
    expect(base.getAttribute('media')).toBe('not all');
    expect(document.querySelector('style[data-portfolio-mode="research"]')!.getAttribute('media')).toBe('all');
    expect(window.location.search).toBe('?mode=research');
    expect(pane('research').hidden).toBe(false);
    expect(pane('research').textContent).toMatch(/All \d+ projects/);

    const radar = Array.from(pane('research').querySelectorAll<HTMLButtonElement>('.gene-pick')).find((button) => button.textContent!.startsWith('Radar'))!;
    radar.click();
    expect(pane('research').querySelector('.locus-card h3')!.textContent).toBe('Radar');

    const boringLink = Array.from(pane('research').querySelectorAll('footer a')).find((link) => link.textContent === 'Boring mode') as HTMLAnchorElement;
    boringLink.click();
    await vi.waitFor(() => expect(modes.current).toBe('boring'));
    expect(root.hidden).toBe(false);
    expect(base.hasAttribute('media')).toBe(false);
    expect(pane('research').hidden).toBe(true);
    expect(window.location.search).toBe('');

    window.dispatchEvent(new CustomEvent('portfolio:mode', { detail: { mode: 'sports', x: 10, y: 10 } }));
    await vi.waitFor(() => expect(modes.current).toBe('sports'));
    expect(pane('sports').textContent).toContain('Off the clock');
    expect(pane('sports').textContent).toContain('Basketball');
    expect(pane('sports').textContent).toContain('Badminton');
    expect(document.querySelector('meta[name="theme-color"]')!.getAttribute('content')).toBe('#07100b');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'm', bubbles: true }));
    await vi.waitFor(() => expect(modes.current).toBe('boring'));
  });

  it('opens straight into the mode named in the address', async () => {
    window.history.replaceState(null, '', '/portfolio/?mode=sports');
    const modes = await start();
    expect(document.getElementById('root')!.hidden).toBe(true);
    await vi.waitFor(() => expect(modes.current).toBe('sports'));
    expect(pane('sports').hidden).toBe(false);
  });
});
