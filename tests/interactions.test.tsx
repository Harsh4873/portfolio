// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import ProjectGallery from '../src/components/ProjectGallery';
import { projects, teamProjects } from '../src/content';
import ResearchExplorer from '../src/components/ResearchExplorer';
import Contact from '../src/components/Contact';

let container: HTMLDivElement;
let root: Root;
Object.defineProperty(globalThis, 'IS_REACT_ACT_ENVIRONMENT', { value: true, configurable: true });

beforeEach(() => {
  container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
});

afterEach(() => {
  act(() => root.unmount());
  container.remove();
  vi.restoreAllMocks();
});

describe('Projects', () => {
  it('shows every project with its picture, a link, and what the picture says', () => {
    act(() => root.render(<ProjectGallery />));
    const cards = [...container.querySelectorAll('.project')];
    expect(cards.map((card) => card.querySelector('h3')?.textContent)).toEqual(projects.map(({ title }) => title));
    cards.forEach((card, index) => {
      expect(card.querySelector('a')?.getAttribute('href')).toBe(projects[index].href);
      expect(card.querySelector('img')?.getAttribute('alt')).toBe(projects[index].imageAlt);
    });
  });

  it('lists team projects and points to the smaller apps', () => {
    act(() => root.render(<ProjectGallery />));
    expect([...container.querySelectorAll('.team-list h4')].map((node) => node.textContent)).toEqual(teamProjects.map(({ title }) => title));
    expect(container.querySelector('.project-note a')?.getAttribute('href')).toBe('/apps/');
  });
});

describe('Research', () => {
  it('shows the manuscript, the analysis repositories, and coursework', () => {
    act(() => root.render(<ResearchExplorer />));
    expect(container.textContent).toContain('Preprint, under review');
    expect(container.textContent).toContain('Shatby, A., Smith, M., and Ioerger, T.');
    const links = [...container.querySelectorAll('a')].map((link) => link.getAttribute('href'));
    expect(links).toContain('https://doi.org/10.64898/2026.12.06.771756');
    expect(links).toContain('https://github.com/ioerger/TB_diabetes_positive_selection');
    expect(links).toContain('https://orca2.tamu.edu/U19/');
    expect(links).toContain('https://harsh.bet/genes/');
    expect(links).toContain('https://github.com/danny-wilson/genomegaMap');
    expect(links).toContain('https://github.com/abacus-gene/paml');
    expect(container.querySelector('.coursework')?.textContent).toContain('Computer-Human Interaction');
  });
});

describe('Contact', () => {
  it('confirms successful copying and leaves the email link usable after failure', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText } });
    act(() => root.render(<Contact />));
    await act(async () => container.querySelector<HTMLButtonElement>('.contact-actions button')!.click());
    expect(writeText).toHaveBeenCalledWith(expect.any(String));
    expect(container.querySelector('[role="status"]')?.textContent).toBe('Email copied');
    writeText.mockRejectedValueOnce(new Error('Unavailable'));
    await act(async () => container.querySelector<HTMLButtonElement>('.contact-actions button')!.click());
    expect(container.querySelector('[role="status"]')?.textContent).toContain('Could not copy');
    expect(container.querySelector('a[href^="mailto:"]')).not.toBeNull();
  });
});
