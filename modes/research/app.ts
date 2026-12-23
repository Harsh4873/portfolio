import {
  experiences,
  externalAttrs,
  groups,
  h,
  hash,
  links,
  manuscript,
  news,
  profile,
  reducedMotion,
  researchCode,
  researchStudies,
  works,
  type Group,
} from '../shared';

const GENOME = 4_411_532; // H37Rv chromosome length in base pairs
const SVG = 'http://www.w3.org/2000/svg';

const groupColor: Record<Group, string> = {
  Research: '#f0c75e',
  Models: '#5ad1c4',
  Campus: '#ff8f70',
  'Team builds': '#7cc0ff',
};

interface Locus {
  tag: string;
  kind: 'gene' | 'operon';
  title: string;
  product: string;
  note: string;
  terms: string[];
  href?: string;
  color: string;
  start: number;
  end: number;
  strand: '+' | '-';
  lane: number;
  group?: Group;
  image?: string;
  imageAlt?: string;
  period?: string;
  extra?: string;
}

const loci: Locus[] = [];
const geneSlot = GENOME / works.length;
works.forEach((work, index) => {
  const start = Math.round(index * geneSlot + geneSlot * 0.12);
  const end = Math.round(start + geneSlot * 0.74);
  loci.push({
    tag: `HD_${String(index + 1).padStart(4, '0')}${index % 2 ? 'c' : ''}`,
    kind: 'gene',
    title: work.title,
    product: work.summary,
    note: work.detail,
    terms: work.tools,
    href: work.href,
    color: groupColor[work.group],
    start,
    end,
    strand: index % 2 ? '-' : '+',
    lane: index % 2,
    group: work.group,
    image: work.image,
    imageAlt: work.imageAlt,
  });
});
const operonSlot = GENOME / experiences.length;
[...experiences].reverse().forEach((item, index) => {
  const start = Math.round(index * operonSlot + operonSlot * 0.05);
  loci.push({
    tag: `HD_op${index + 1}`,
    kind: 'operon',
    title: item.role,
    product: `${item.organization} · ${item.period}`,
    note: item.summary,
    terms: item.tools,
    color: '#e8e6e3',
    start,
    end: Math.round(start + operonSlot * 0.9),
    strand: '+',
    lane: 2,
    period: item.period,
    extra: item.highlights.join(' '),
  });
});

const radii = [252, 232, 196];
const thickness = [16, 16, 22];

function angleOf(position: number) {
  return (position / GENOME) * Math.PI * 2 - Math.PI / 2;
}

function point(radius: number, position: number) {
  const angle = angleOf(position);
  return [Math.cos(angle) * radius, Math.sin(angle) * radius];
}

function arcPath(inner: number, outer: number, start: number, end: number) {
  const large = end - start > GENOME / 2 ? 1 : 0;
  const [x1, y1] = point(outer, start);
  const [x2, y2] = point(outer, end);
  const [x3, y3] = point(inner, end);
  const [x4, y4] = point(inner, start);
  return `M${x1.toFixed(2)},${y1.toFixed(2)}A${outer},${outer} 0 ${large} 1 ${x2.toFixed(2)},${y2.toFixed(2)}L${x3.toFixed(2)},${y3.toFixed(2)}A${inner},${inner} 0 ${large} 0 ${x4.toFixed(2)},${y4.toFixed(2)}Z`;
}

function svg(tag: string, attrs: Record<string, string | number>) {
  const node = document.createElementNS(SVG, tag);
  for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, String(value));
  return node;
}

function formatBp(value: number) {
  return value >= 1e6 ? `${(value / 1e6).toFixed(1)} Mb` : `${Math.round(value / 1e3)} kb`;
}

// ---------- the map ----------
const map = svg('svg', { viewBox: '-300 -300 600 600', role: 'img', 'aria-label': 'Circular genome map of projects and work' }) as SVGSVGElement;
const spin = svg('g', { class: 'spin' });
map.append(spin);

spin.append(svg('circle', { r: 268, class: 'backbone' }));
for (let position = 0; position < GENOME; position += 100_000) {
  const major = position % 500_000 === 0;
  const [x1, y1] = point(268, position);
  const [x2, y2] = point(major ? 280 : 274, position);
  spin.append(svg('line', { x1, y1, x2, y2, class: major ? 'tick major' : 'tick' }));
  if (major) {
    const [tx, ty] = point(291, position);
    const label = svg('text', { x: tx, y: ty, class: 'tick-label', 'text-anchor': 'middle', 'dominant-baseline': 'middle' });
    label.textContent = position === 0 ? 'ori' : formatBp(position);
    spin.append(label);
  }
}

// illustrative texture track: a smooth wiggle seeded by each locus name (not data)
const wiggle: string[] = [];
const seed = hash(profile.name);
for (let step = 0; step <= 720; step += 1) {
  const position = (step / 720) * GENOME;
  const value = Math.sin(step / 9 + (seed % 7)) * 0.5 + Math.sin(step / 3.7) * 0.3 + Math.sin(step / 1.3 + 1) * 0.2;
  const [x, y] = point(160 + value * 12, position);
  wiggle.push(`${step ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`);
}
spin.append(svg('path', { d: `${wiggle.join('')}Z`, class: 'wiggle' }));

const arcNodes = new Map<string, SVGPathElement>();
loci.forEach((locus) => {
  const outer = radii[locus.lane];
  const path = svg('path', {
    d: arcPath(outer - thickness[locus.lane], outer, locus.start, locus.end),
    fill: locus.color,
    class: `arc ${locus.kind}`,
    tabindex: 0,
    role: 'button',
    'aria-label': `${locus.tag} ${locus.title}`,
    'data-group': locus.group ?? 'Work',
  }) as SVGPathElement;
  path.addEventListener('click', () => select(locus.tag, true));
  path.addEventListener('keydown', (event) => {
    if ((event as KeyboardEvent).key === 'Enter' || (event as KeyboardEvent).key === ' ') {
      event.preventDefault();
      select(locus.tag, true);
    }
  });
  path.addEventListener('pointerenter', () => showTip(locus));
  path.addEventListener('pointerleave', hideTip);
  arcNodes.set(locus.tag, path);
  spin.append(path);
});

const center = svg('g', { class: 'center' });
const centerName = svg('text', { y: -14, class: 'center-name', 'text-anchor': 'middle' });
centerName.textContent = profile.name;
const centerSub = svg('text', { y: 12, class: 'center-sub', 'text-anchor': 'middle' });
centerSub.textContent = 'M. tuberculosis H37Rv';
const centerBp = svg('text', { y: 30, class: 'center-sub dim', 'text-anchor': 'middle' });
centerBp.textContent = `${GENOME.toLocaleString()} bp · ${works.length} genes · ${experiences.length} operons`;
center.append(centerName, centerSub, centerBp);
map.append(center);

const tip = h('div', { class: 'tip', role: 'status' });
function showTip(locus: Locus) {
  tip.replaceChildren(h('b', {}, locus.tag), ` ${locus.title}`, h('span', {}, `${formatBp(locus.start)}–${formatBp(locus.end)} (${locus.strand})`));
  tip.classList.add('on');
}
function hideTip() {
  tip.classList.remove('on');
}

// ---------- annotation panel ----------
function compact(...nodes: (Node | null)[]) {
  return nodes.filter((node): node is Node => node !== null);
}
const card = h('article', { class: 'locus-card', 'aria-live': 'polite' });
let rotation = 0;

function select(tag: string, scroll = false) {
  const locus = loci.find((item) => item.tag === tag);
  if (!locus) return;
  arcNodes.forEach((node, key) => node.classList.toggle('selected', key === tag));
  const middle = (locus.start + locus.end) / 2;
  const target = -(middle / GENOME) * 360;
  const delta = ((target - rotation + 540) % 360) - 180;
  rotation += delta;
  spin.style.transform = `rotate(${rotation}deg)`;
  card.replaceChildren(...compact(
    h('p', { class: 'locus-head' },
      h('span', { class: 'swatch', style: `background:${locus.color}` }),
      `${locus.tag} · ${locus.kind === 'gene' ? locus.group : 'Work history'} · ${formatBp(locus.start)}..${formatBp(locus.end)} (${locus.strand})`),
    h('h3', {}, locus.title),
    h('dl', {},
      h('dt', {}, 'product'), h('dd', {}, locus.product),
      h('dt', {}, 'note'), h('dd', {}, locus.note),
      h('dt', {}, locus.kind === 'gene' ? 'tools' : 'GO-style terms'), h('dd', { class: 'terms' }, locus.terms.map((term) => h('span', {}, term))),
    ),
    locus.image ? h('img', { src: locus.image, alt: locus.imageAlt ?? '', loading: 'lazy' }) : null,
    locus.href ? h('a', { class: 'open', href: locus.href, ...externalAttrs(locus.href) }, `Open ${locus.title} →`) : null,
  ));
  if (scroll) card.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' });
}

// ---------- track filters ----------
const filterRow = h('div', { class: 'filters', role: 'group', 'aria-label': 'Show tracks' },
  [...groups, 'Work' as const].map((group) => {
    const color = group === 'Work' ? '#e8e6e3' : groupColor[group];
    const button = h('button', { type: 'button', 'aria-pressed': 'true', class: 'chip' },
      h('span', { class: 'swatch', style: `background:${color}` }), group);
    button.addEventListener('click', () => {
      const on = button.getAttribute('aria-pressed') !== 'true';
      button.setAttribute('aria-pressed', String(on));
      map.querySelectorAll<SVGPathElement>(`.arc[data-group="${group}"]`).forEach((node) => node.classList.toggle('muted', !on));
    });
    return button;
  }),
);

// ---------- BLAST-style search ----------
const blastInput = h('input', { type: 'search', placeholder: 'e.g. Bayesian, TnSeq, React, calibration', 'aria-label': 'Search the genome' });
const blastOut = h('ol', { class: 'hits' });
function blast() {
  const query = blastInput.value.trim().toLowerCase();
  blastOut.replaceChildren();
  if (query.length < 2) return;
  const scored = loci.map((locus) => {
    const text = `${locus.title} ${locus.product} ${locus.note} ${locus.terms.join(' ')} ${locus.extra ?? ''}`;
    const lower = text.toLowerCase();
    let count = 0;
    let index = lower.indexOf(query);
    const first = index;
    while (index !== -1) {
      count += 1;
      index = lower.indexOf(query, index + query.length);
    }
    return { locus, count, first, text };
  }).filter((hit) => hit.count > 0).sort((a, b) => b.count - a.count).slice(0, 6);
  if (!scored.length) {
    blastOut.append(h('li', { class: 'none' }, '***** No hits found *****'));
    return;
  }
  scored.forEach(({ locus, count, first, text }) => {
    const from = Math.max(0, first - 18);
    const window = text.slice(from, first + query.length + 18);
    const local = first - from;
    const bits = (count * query.length * 1.9 + 20).toFixed(1);
    const button = h('button', { type: 'button' },
      h('span', { class: 'hit-tag' }, locus.tag),
      h('span', { class: 'hit-title' }, locus.title),
      h('span', { class: 'hit-score' }, `${bits} bits · ${count} hit${count > 1 ? 's' : ''}`),
      h('code', {},
        `Query  1  ${query}  ${query.length}\n`,
        `          ${'|'.repeat(query.length)}\n`,
        `Sbjct     ${window.slice(0, local)}`, h('mark', {}, window.slice(local, local + query.length)), window.slice(local + query.length)),
    );
    button.addEventListener('click', () => select(locus.tag, true));
    blastOut.append(h('li', {}, button));
  });
}
blastInput.addEventListener('input', blast);

// ---------- codon translator ----------
const AMINO = 'ACDEFGHIKLMNPQRSTVWY';
// one GC-rich codon per amino acid, in keeping with the ~65% GC M. tuberculosis genome
const codon: Record<string, string> = {
  A: 'GCC', C: 'TGC', D: 'GAC', E: 'GAG', F: 'TTC', G: 'GGC', H: 'CAC', I: 'ATC', K: 'AAG', L: 'CTG',
  M: 'ATG', N: 'AAC', P: 'CCG', Q: 'CAG', R: 'CGC', S: 'AGC', T: 'ACC', V: 'GTG', W: 'TGG', Y: 'TAC',
};
const nameInput = h('input', { type: 'text', value: profile.name, maxlength: 40, 'aria-label': 'Text to translate' });
const peptideOut = h('div', { class: 'peptide' });
function translate() {
  const letters = nameInput.value.toUpperCase().replace(/[^A-Z]/g, '');
  const valid = letters.split('').filter((letter) => AMINO.includes(letter));
  const dna = 'ATG' + valid.map((letter) => codon[letter]).join('') + 'TGA';
  const gc = dna.length ? (dna.split('').filter((base) => base === 'G' || base === 'C').length / dna.length) * 100 : 0;
  const skipped = letters.split('').filter((letter) => !AMINO.includes(letter));
  peptideOut.replaceChildren(
    h('p', { class: 'seq' }, ...dna.split('').map((base) => h('span', { class: `b-${base}` }, base))),
    h('p', {}, h('b', {}, `M${valid.join('')}*`), ` · ${valid.length} residues · ${gc.toFixed(0)}% GC`),
    skipped.length
      ? h('p', { class: 'dim' }, `No amino acid uses the letter${skipped.length > 1 ? 's' : ''} ${[...new Set(skipped)].join(', ')}, so ${skipped.length > 1 ? 'they were' : 'it was'} left out.`)
      : h('p', { class: 'dim' }, 'Every letter is a real amino acid, so this name is a valid peptide.'),
  );
}
nameInput.addEventListener('input', translate);

// ---------- dN/dS explainer ----------
function slider(label: string, min: number, max: number, value: number) {
  const input = h('input', { type: 'range', min, max, value, 'aria-label': label });
  const out = h('output', {}, String(value));
  input.addEventListener('input', () => {
    out.textContent = input.value;
    omega();
  });
  return { input, row: h('label', { class: 'slider' }, h('span', {}, label), input, out) };
}
const nd = slider('Nonsynonymous changes (Nd)', 0, 60, 18);
const sd = slider('Synonymous changes (Sd)', 1, 60, 12);
const ns = slider('Nonsynonymous sites (N)', 100, 900, 720);
const ss = slider('Synonymous sites (S)', 50, 400, 240);
const omegaOut = h('div', { class: 'omega' });
function omega() {
  const pn = Number(nd.input.value) / Number(ns.input.value);
  const psv = Number(sd.input.value) / Number(ss.input.value);
  const value = pn / psv;
  const verdict = value > 1.05 ? 'positive selection: changes to the protein are being favoured'
    : value < 0.95 ? 'purifying selection: the protein is being conserved'
      : 'close to neutral';
  const width = Math.min(100, (value / 3) * 100);
  omegaOut.replaceChildren(
    h('p', {}, h('b', {}, `ω ≈ ${value.toFixed(2)}`), ` — ${verdict}`),
    h('div', { class: 'bar' }, h('i', { style: `width:${width}%` }), h('span', { class: 'one' })),
    h('p', { class: 'dim' }, 'pN/pS on raw counts, without the multiple-hit correction or the Bayesian model my real analysis uses. GenomegaMap estimates ω per codon with a posterior instead of one ratio.'),
  );
}

// ---------- layout ----------
export interface MountOptions {
  /** Called instead of following the plain-version link, when the page is one mode of the main portfolio. */
  onPlain?: () => void;
}

function plainLink(options: MountOptions) {
  const link = h('a', { href: '/portfolio/' }, options.onPlain ? 'Boring mode' : 'Plain version');
  if (options.onPlain) link.addEventListener('click', (event) => { event.preventDefault(); options.onPlain?.(); });
  return link;
}

// ---------- every project, listed ----------
const index = h('div', { class: 'gene-index' },
  groups.map((group) => {
    const members = loci.filter((locus) => locus.kind === 'gene' && locus.group === group);
    return h('div', { class: 'gene-group' },
      h('h3', {}, h('span', { class: 'swatch', style: `background:${groupColor[group]}` }), `${group} `, h('span', { class: 'dim' }, `(${members.length})`)),
      h('ul', {}, members.map((locus) => {
        const pick = h('button', { type: 'button', class: 'gene-pick' }, h('b', {}, locus.title), h('span', {}, locus.product));
        pick.addEventListener('click', () => select(locus.tag, true));
        return h('li', {}, pick, locus.href ? h('a', { href: locus.href, ...externalAttrs(locus.href), 'aria-label': `Open ${locus.title}` }, 'Open') : null);
      })),
    );
  }),
);

export function mount(app: HTMLElement, options: MountOptions = {}) {
  app.append(
    h('div', { class: 'layout' },
      h('div', { class: 'map-col' },
        h('div', { class: 'map-wrap' }, map, tip),
        filterRow,
        h('p', { class: 'legend dim' }, 'Outer two lanes: projects as genes on the + and − strands. Inner lane: work history as operons. The wavy track is decoration, not data. Click or tab to any arc.'),
      ),
      h('main', { class: 'panel' },
        h('header', { class: 'intro' },
          h('p', { class: 'eyebrow' }, `${profile.role} · ${profile.lab}`),
          h('h1', {}, profile.name),
          h('p', { class: 'lede' }, profile.thesis),
          h('p', {}, profile.summary),
          h('nav', { class: 'links' }, links.map((link) => h('a', { href: link.href, ...externalAttrs(link.href) }, link.label))),
        ),
        h('section', { 'aria-labelledby': 'annot' }, h('h2', { id: 'annot' }, 'Annotation'), card),
        h('section', { 'aria-labelledby': 'all-genes' },
          h('h2', { id: 'all-genes' }, `All ${works.length} projects`),
          h('p', { class: 'dim' }, 'Every gene on the map, by area. Pick one to rotate the map to it.'),
          index),
        h('section', { 'aria-labelledby': 'blast' },
          h('h2', { id: 'blast' }, 'BLAST the portfolio'),
          h('p', { class: 'dim' }, 'Align a query against every gene and operon on the map.'),
          blastInput, blastOut),
        h('section', { 'aria-labelledby': 'research' },
          h('h2', { id: 'research' }, 'Research'),
          h('p', {}, profile.researchLead),
          researchStudies.map((study) => h('div', { class: 'study' }, h('h3', {}, study.heading), h('p', {}, study.copy))),
          h('p', { class: 'ms' }, h('span', { class: 'pill' }, manuscript.status), ` ${manuscript.authors} ${manuscript.title} `, h('a', { href: manuscript.link.href, ...externalAttrs(manuscript.link.href) }, manuscript.link.label)),
          h('ul', { class: 'code' }, researchCode.map((item) => h('li', {}, h('a', { href: item.href, ...externalAttrs(item.href) }, item.name), ` — ${item.copy}`))),
        ),
        h('section', { 'aria-labelledby': 'omega' },
          h('h2', { id: 'omega' }, 'What is dN/dS?'),
          h('p', {}, 'Most of my research asks whether a gene is under positive selection. The quickest version of that question is a ratio. Move the counts and see what it says.'),
          nd.row, sd.row, ns.row, ss.row, omegaOut),
        h('section', { 'aria-labelledby': 'codon' },
          h('h2', { id: 'codon' }, 'Translate yourself'),
          h('p', {}, 'Type a name. Letters that are amino acids get a GC-rich codon, the way an M. tuberculosis gene would spell them.'),
          nameInput, peptideOut),
        h('section', { 'aria-labelledby': 'log' },
          h('h2', { id: 'log' }, 'Changelog'),
          h('ul', { class: 'log' }, news.map((item) => h('li', {}, h('span', { class: 'dim' }, item.date), ` ${item.title}`))),
        ),
        h('footer', {}, plainLink(options), ' · ', h('a', { href: '/apps/' }, 'All apps'), ' · ', h('a', { href: '/' }, 'harsh.bet')),
      ),
    ),
  );

  if (reducedMotion()) spin.style.transition = 'none';
  select(loci[0].tag);
  translate();
  omega();
}
