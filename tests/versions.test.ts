// @vitest-environment jsdom
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const repository = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const pages = ['v1', 'v2', 'v3', 'v4', 'v5'];

beforeEach(() => {
  vi.resetModules();
  document.head.innerHTML = '';
  document.body.innerHTML = '<div id="app"></div>';
  window.matchMedia = ((query: string) => ({ matches: query.includes('reduce'), media: query, addEventListener() {}, removeEventListener() {} })) as unknown as typeof window.matchMedia;
  HTMLCanvasElement.prototype.getContext = (() => null) as unknown as typeof HTMLCanvasElement.prototype.getContext;
  window.requestAnimationFrame = (() => 0) as typeof window.requestAnimationFrame;
  window.open = vi.fn() as unknown as typeof window.open;
  Element.prototype.scrollIntoView = vi.fn();
});

afterEach(() => {
  delete document.documentElement.dataset.theme;
  delete document.documentElement.dataset.stain;
});

async function mount(page: string) {
  await import(`../versions/${page}/main.ts`);
  await new Promise((done) => setTimeout(done, 0));
  return document.getElementById('app')!;
}

function type(input: HTMLInputElement, value: string) {
  input.value = value;
  input.dispatchEvent(new Event('input', { bubbles: true }));
}

describe('portfolio versions', () => {
  it.each(pages)('%s has an entry page wired into the build', (page) => {
    const html = readFileSync(resolve(repository, page, 'index.html'), 'utf8');
    expect(html).toContain(`/versions/${page}/main.ts`);
    expect(html).toContain('noindex');
    expect(readFileSync(resolve(repository, 'vite.config.ts'), 'utf8')).toContain(`'${page}'`);
  });

  it('keeps a frozen copy of the original site at v0', () => {
    const html = readFileSync(resolve(repository, 'public', 'v0', 'index.html'), 'utf8');
    const assets = [...html.matchAll(/\/portfolio\/v0\/(assets\/[^"]+)/g)].map((match) => match[1]);
    expect(assets.length).toBeGreaterThan(0);
    assets.forEach((asset) => expect(existsSync(resolve(repository, 'public', 'v0', asset))).toBe(true));
  });

  it.each(pages)('%s mounts with the name and a version switcher', async (page) => {
    const app = await mount(page);
    expect(app.textContent).toContain('Harsh Dave');
    const switcher = document.querySelector('.vswitch')!;
    expect(switcher.querySelectorAll('a')).toHaveLength(6);
    expect(switcher.querySelector('[aria-current="page"]')!.textContent).toContain(page);
  });

  it('v1 aligns a query against the genome', async () => {
    const app = await mount('v1');
    type(app.querySelector<HTMLInputElement>('input[type=search]')!, 'bayesian');
    expect(app.querySelectorAll('.hits button').length).toBeGreaterThan(0);
    expect(app.querySelector('.peptide')!.textContent).toContain('valid peptide');
  });

  it('v2 updates the Beta posterior when a role is marked', async () => {
    const app = await mount('v2');
    const before = app.querySelector('.cell-body .stats:last-of-type');
    expect(app.textContent).toContain('Beta(1, 1)');
    app.querySelector<HTMLButtonElement>('.vote')!.click();
    expect(app.textContent).toContain('Beta(2, 1)');
    expect(before).not.toBeNull();
    expect(app.textContent).toMatch(/P\(ωA > ωB\) = 0\.\d{3}/);
  });

  it('v3 runs shell commands', async () => {
    const app = await mount('v3');
    const input = app.querySelector<HTMLInputElement>('.input')!;
    input.value = 'ls projects';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(app.textContent).toContain('mtbscope.md');
    input.value = 'sacct';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(app.textContent).toContain('JOBID');
    input.value = 'nonsense';
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));
    expect(app.textContent).toContain('command not found');
  });

  it('v4 builds a shareable slip', async () => {
    const app = await mount('v4');
    app.querySelector<HTMLButtonElement>('[data-add]')!.click();
    expect(app.querySelector('.slip-count')!.textContent).toBe('1');
    expect(location.search).toContain('slip=');
    history.replaceState(null, '', location.pathname);
  });

  it('v5 opens a colony from the list', async () => {
    const app = await mount('v5');
    const buttons = app.querySelectorAll<HTMLButtonElement>('.colony-list button');
    buttons[2].click();
    expect(app.querySelector('.card h3')!.textContent).toBe(buttons[2].textContent!.slice(2));
  });
});
