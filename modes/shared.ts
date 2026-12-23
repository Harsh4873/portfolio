import {
  coursework,
  experiences,
  manuscript,
  news,
  profile,
  projects,
  researchCode,
  researchStudies,
  sports,
  teamProjects,
} from '../src/content';

export { coursework, experiences, manuscript, news, profile, researchCode, researchStudies, sports };

export type Group = 'Research' | 'Models' | 'Campus' | 'Team builds';

export interface Work {
  id: string;
  title: string;
  href?: string;
  image?: string;
  imageAlt?: string;
  summary: string;
  detail: string;
  tools: string[];
  group: Group;
}

const groupOf: Record<string, Group> = {
  MtbScope: 'Research',
  'Paper reader': 'Research',
  Simulator: 'Models',
  PickLedger: 'Models',
  ShotLab: 'Models',
  Radar: 'Campus',
};

function slug(text: string) {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
}

const groupRank: Record<Group, number> = { Research: 0, Models: 1, Campus: 2, 'Team builds': 3 };

// Ordered by area so research leads; the sort is stable inside each area.
export const works: Work[] = [
  ...projects.map((item) => ({
    id: slug(item.title),
    title: item.title,
    href: item.href,
    image: item.image,
    imageAlt: item.imageAlt,
    summary: item.summary,
    detail: item.detail,
    tools: item.tools,
    group: groupOf[item.title] ?? 'Models',
  })),
  ...teamProjects.map((item) => ({
    id: slug(item.title),
    title: item.title,
    href: item.link,
    summary: item.summary,
    detail: item.kicker,
    tools: item.tools,
    group: 'Team builds' as Group,
  })),
].sort((a, b) => groupRank[a.group] - groupRank[b.group]);

export const groups: Group[] = ['Research', 'Models', 'Campus', 'Team builds'];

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
