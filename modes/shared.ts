import {
  coursework,
  experiences,
  labProjects,
  manuscript,
  news,
  profile,
  projects,
  researchCode,
  researchStudies,
  sports,
} from '../src/content';

export { coursework, experiences, manuscript, news, profile, researchCode, researchStudies, sports };

export type Group = 'Research' | 'Models' | 'Study' | 'Everyday' | 'Team builds';

export interface Work {
  id: string;
  title: string;
  href?: string;
  image: string;
  summary: string;
  detail: string;
  tools: string[];
  group: Group;
  kicker?: string;
}

const groupOf: Record<string, Group> = {
  MtbScope: 'Research',
  Research: 'Research',
  Radar: 'Research',
  Simplfy: 'Study',
  Quizlet: 'Study',
  'Degree Canvas': 'Study',
  PickLedger: 'Models',
  ShotLab: 'Models',
};

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const groupRank: Record<Group, number> = { Research: 0, Models: 1, Study: 2, Everyday: 3, 'Team builds': 4 };

// Ordered by area so research leads; the sort is stable inside each area.
export const works: Work[] = [
  ...labProjects.map((item) => ({
    id: slug(item.title),
    title: item.title,
    href: item.href,
    image: item.image,
    summary: item.summary,
    detail: item.question,
    tools: item.tools,
    group: groupOf[item.title] ?? 'Everyday',
  })),
  ...projects.map((item) => ({
    id: slug(item.title),
    title: item.title,
    href: item.link,
    image: item.capture,
    summary: item.summary,
    detail: item.proof,
    tools: item.tools,
    group: 'Team builds' as Group,
    kicker: item.kicker,
  })),
].sort((a, b) => groupRank[a.group] - groupRank[b.group]);

export const groups: Group[] = ['Research', 'Models', 'Study', 'Everyday', 'Team builds'];

export const links = profile.links;
export const emailLink = links.find((link) => link.href.startsWith('mailto:'));

type Child = Node | string | null | undefined | false;

export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number | boolean | EventListener | undefined> = {},
  ...children: (Child | Child[])[]
): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(attrs)) {
    if (value === undefined || value === false) continue;
    if (key.startsWith('on') && typeof value === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), value as EventListener);
    } else if (key === 'class') {
      node.className = String(value);
    } else if (key === 'html') {
      node.innerHTML = String(value);
    } else {
      node.setAttribute(key, value === true ? '' : String(value));
    }
  }
  for (const child of children.flat()) {
    if (child === null || child === undefined || child === false) continue;
    node.append(child);
  }
  return node;
}

export function externalAttrs(href: string) {
  return href.startsWith('http') ? { target: '_blank', rel: 'noreferrer' } : {};
}

export function reducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function hash(text: string) {
  let value = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}
