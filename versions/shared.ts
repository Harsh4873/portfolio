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

/** Deterministic pseudo-random numbers, so generated art looks the same on every visit. */
export function rng(seed: number) {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = state;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function hash(text: string) {
  let value = 2166136261;
  for (let index = 0; index < text.length; index += 1) {
    value ^= text.charCodeAt(index);
    value = Math.imul(value, 16777619);
  }
  return value >>> 0;
}

export const versions = [
  { id: 'v0', label: 'Original', href: '/portfolio/v0/' },
  { id: 'v1', label: 'Genome', href: '/portfolio/v1/' },
  { id: 'v2', label: 'Posterior', href: '/portfolio/v2/' },
  { id: 'v3', label: 'Terminal', href: '/portfolio/v3/' },
  { id: 'v4', label: 'Sportsbook', href: '/portfolio/v4/' },
  { id: 'v5', label: 'Acid-fast', href: '/portfolio/v5/' },
];

/** A small floating switcher so the versions can be compared side by side. */
export function mountSwitcher(current: string) {
  const style = h('style', {}, `
    .vswitch{position:fixed;left:50%;bottom:14px;transform:translateX(-50%);z-index:9999;display:flex;gap:2px;padding:4px;border-radius:999px;background:rgba(20,20,22,.86);backdrop-filter:blur(8px);font:500 12px/1 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.25)}
    .vswitch a{color:#cfcfd4;text-decoration:none;padding:7px 10px;border-radius:999px;white-space:nowrap}
    .vswitch a:hover,.vswitch a:focus-visible{color:#fff;background:rgba(255,255,255,.12);outline:none}
    .vswitch a[aria-current]{background:#fff;color:#111}
    .vswitch .vs-label{display:none}
    @media (min-width:760px){.vswitch .vs-label{display:inline}}
    @media print{.vswitch{display:none}}
  `);
  const nav = h('nav', { class: 'vswitch', 'aria-label': 'Portfolio versions' },
    versions.map((version) => h('a', {
      href: version.href,
      'aria-current': version.id === current ? 'page' : undefined,
      title: version.label,
    }, version.id, h('span', { class: 'vs-label' }, ` ${version.label}`))),
  );
  document.head.append(style);
  document.body.append(nav);
}
