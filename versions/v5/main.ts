import './style.css';
import {
  experiences,
  externalAttrs,
  groups,
  h,
  hash,
  links,
  manuscript,
  mountSwitcher,
  profile,
  reducedMotion,
  researchCode,
  researchStudies,
  rng,
  works,
  type Work,
} from '../shared';

type Stain = 'zn' | 'auramine';
let stain: Stain = 'zn';

const palette = {
  zn: { agar: '#c9d6ee', field: '#7d95c9', rod: '#b3123f', rodAlt: '#d43a63', ring: '#e8eef9', label: '#1b2a55', glow: 0 },
  auramine: { agar: '#05070a', field: '#0b1410', rod: '#d6ff5c', rodAlt: '#f0ff9e', ring: '#1d2b22', label: '#d6ff5c', glow: 10 },
};

interface Rod { dx: number; dy: number; angle: number; length: number; born: number }
interface Colony { work: Work; index: number; x: number; y: number; radius: number; rods: Rod[]; resistant: boolean; alive: number }

const random = rng(hash(profile.name));
const colonies: Colony[] = works.map((work, index) => {
  const groupIndex = groups.indexOf(work.group);
  const sector = (groupIndex / groups.length) * Math.PI * 2 - Math.PI / 2;
  const angle = sector + (random() - 0.5) * (Math.PI * 2 / groups.length) * 0.8;
  const distance = 0.22 + random() * 0.56;
  const local = rng(hash(work.title));
  const count = 26 + Math.min(60, work.summary.length / 3);
  const radius = 0.045 + count / 2600;
  const rods: Rod[] = Array.from({ length: count }, (_, rodIndex) => {
    const r = Math.sqrt(local()) * radius;
    const theta = local() * Math.PI * 2;
    return { dx: Math.cos(theta) * r, dy: Math.sin(theta) * r, angle: local() * Math.PI, length: 0.009 + local() * 0.008, born: rodIndex / count };
  });
  return {
    work,
    index,
    x: Math.cos(angle) * distance * 0.5,
    y: Math.sin(angle) * distance * 0.5,
    radius,
    rods,
    resistant: work.group === 'Research',
    alive: 1,
  };
});

// background bacilli scattered across the field, purely texture
const scatter: Rod[] = Array.from({ length: 220 }, () => {
  const r = Math.sqrt(random()) * 0.47;
  const theta = random() * Math.PI * 2;
  return { dx: Math.cos(theta) * r, dy: Math.sin(theta) * r, angle: random() * Math.PI, length: 0.006 + random() * 0.006, born: random() };
});

// ---------- canvas ----------
const canvas = h('canvas', { class: 'plate', tabindex: 0, role: 'img', 'aria-label': `Agar plate with ${works.length} colonies, one per project. Use the list below the plate to open them.` });
const lens = h('canvas', { class: 'lens', 'aria-hidden': 'true' });
const plateWrap = h('div', { class: 'plate-wrap' }, canvas, lens);
let size = 600;
let growth = reducedMotion() ? 1 : 0;
let hovered: Colony | null = null;
let selected: Colony | null = null;
let microscope = false;
let pointer = { x: 0, y: 0, inside: false };
let treated = false;


const monthIndex: Record<string, number> = { jan: 0, feb: 1, mar: 2, apr: 3, may: 4, jun: 5, jul: 6, aug: 7, sep: 8, oct: 9, nov: 10, dec: 11, spring: 0, summer: 5, fall: 7, winter: 11 };

// Start of a period like "Aug - Dec 2025" or "Spring 2026", as a fractional year.
function startOf(period: string): number {
  const year = period.match(/\d{4}/);
  if (!year) return 0;
  const word = period.toLowerCase().match(/[a-z]+/);
  return Number(year[0]) + (word && word[0] in monthIndex ? monthIndex[word[0]] / 12 : 0);
}

function resize() {
  size = Math.min(plateWrap.clientWidth || 600, 720);
  const ratio = window.devicePixelRatio || 1;
  canvas.width = size * ratio;
  canvas.height = size * ratio;
  canvas.style.width = `${size}px`;
  canvas.style.height = `${size}px`;
  lens.width = 220 * ratio;
  lens.height = 220 * ratio;
  draw();
}

function drawRod(context: CanvasRenderingContext2D, x: number, y: number, angle: number, length: number, width: number) {
  const dx = Math.cos(angle) * length / 2;
  const dy = Math.sin(angle) * length / 2;
  context.lineWidth = width;
  context.beginPath();
  context.moveTo(x - dx, y - dy);
  context.lineTo(x + dx, y + dy);
  context.stroke();
}

function paint(context: CanvasRenderingContext2D, scale: number, offsetX: number, offsetY: number, zoom: number) {
  const colors = palette[stain];
  const px = (value: number) => (value * scale) * zoom;
  const cx = scale / 2 * zoom - offsetX;
  const cy = scale / 2 * zoom - offsetY;
  context.fillStyle = colors.agar;
  context.fillRect(0, 0, context.canvas.width, context.canvas.height);
  const gradient = context.createRadialGradient(cx, cy, px(0.05), cx, cy, px(0.49));
  gradient.addColorStop(0, colors.field);
  gradient.addColorStop(1, stain === 'zn' ? '#5d78b6' : '#060a08');
  context.fillStyle = gradient;
  context.beginPath();
  context.arc(cx, cy, px(0.49), 0, Math.PI * 2);
  context.fill();
  context.strokeStyle = colors.ring;
  context.lineWidth = Math.max(2, px(0.008));
  context.stroke();
  context.lineCap = 'round';
  context.shadowColor = colors.rod;
  context.shadowBlur = colors.glow * zoom;
  context.strokeStyle = colors.rod;
  context.globalAlpha = 0.55;
  scatter.forEach((rod) => {
    if (rod.born > growth) return;
    drawRod(context, cx + px(rod.dx), cy + px(rod.dy), rod.angle, px(rod.length), Math.max(1, px(0.0035)));
  });
  colonies.forEach((colony) => {
    const visible = colony.alive;
    if (visible <= 0.02) return;
    const highlight = colony === hovered || colony === selected;
    context.globalAlpha = visible * (highlight ? 1 : 0.88);
    colony.rods.forEach((rod, rodIndex) => {
      if (rod.born > growth) return;
      context.strokeStyle = rodIndex % 3 ? colors.rod : colors.rodAlt;
      const x = cx + px(colony.x + rod.dx * (0.6 + growth * 0.4));
      const y = cy + px(colony.y + rod.dy * (0.6 + growth * 0.4));
      drawRod(context, x, y, rod.angle, px(rod.length), Math.max(1.2, px(0.0045)));
    });
    if (highlight) {
      context.globalAlpha = 1;
      context.shadowBlur = 0;
      context.strokeStyle = colors.label;
      context.lineWidth = 1.5;
      context.setLineDash([4, 4]);
      context.beginPath();
      context.arc(cx + px(colony.x), cy + px(colony.y), px(colony.radius + 0.02), 0, Math.PI * 2);
      context.stroke();
      context.setLineDash([]);
      context.shadowBlur = colors.glow * zoom;
    }
  });
  context.globalAlpha = 1;
  context.shadowBlur = 0;
}

function draw() {
  const context = canvas.getContext('2d');
  if (!context) return;
  const ratio = window.devicePixelRatio || 1;
  context.setTransform(1, 0, 0, 1, 0, 0);
  paint(context, size * ratio, 0, 0, 1);
  if (hovered && !microscope) {
    const colors = palette[stain];
    context.font = `${13 * ratio}px ui-monospace, Menlo, monospace`;
    const label = hovered.work.title;
    const x = (0.5 + hovered.x) * size * ratio;
    const y = (0.5 + hovered.y - hovered.radius - 0.03) * size * ratio;
    const width = context.measureText(label).width + 12 * ratio;
    context.fillStyle = stain === 'zn' ? 'rgba(255,255,255,.92)' : 'rgba(0,0,0,.8)';
    context.fillRect(x - width / 2, y - 16 * ratio, width, 22 * ratio);
    context.fillStyle = colors.label;
    context.textAlign = 'center';
    context.fillText(label, x, y);
    context.textAlign = 'start';
  }
  drawLens();
}

function drawLens() {
  lens.classList.toggle('on', microscope && pointer.inside);
  if (!microscope || !pointer.inside) return;
  const context = lens.getContext('2d');
  if (!context) return;
  const ratio = window.devicePixelRatio || 1;
  const zoom = 4;
  const lensSize = 220 * ratio;
  context.save();
  context.clearRect(0, 0, lensSize, lensSize);
  context.beginPath();
  context.arc(lensSize / 2, lensSize / 2, lensSize / 2 - 2, 0, Math.PI * 2);
  context.clip();
  paint(context, size * ratio, pointer.x * ratio * zoom - lensSize / 2, pointer.y * ratio * zoom - lensSize / 2, zoom);
  context.restore();
  lens.style.left = `${pointer.x - 110}px`;
  lens.style.top = `${pointer.y - 110}px`;
}

function colonyAt(x: number, y: number) {
  const nx = x / size - 0.5;
  const ny = y / size - 0.5;
  let best: Colony | null = null;
  let bestDistance = Infinity;
  colonies.forEach((colony) => {
    if (colony.alive < 0.5) return;
    const distance = Math.hypot(colony.x - nx, colony.y - ny);
    if (distance < colony.radius + 0.03 && distance < bestDistance) {
      best = colony;
      bestDistance = distance;
    }
  });
  return best as Colony | null;
}

canvas.addEventListener('pointermove', (event) => {
  const rect = canvas.getBoundingClientRect();
  pointer = { x: event.clientX - rect.left, y: event.clientY - rect.top, inside: true };
  hovered = colonyAt(pointer.x, pointer.y);
  canvas.style.cursor = hovered ? 'pointer' : microscope ? 'none' : 'default';
  draw();
});
canvas.addEventListener('pointerleave', () => {
  pointer.inside = false;
  hovered = null;
  draw();
});
canvas.addEventListener('click', () => {
  if (hovered) pick(hovered);
});

// ---------- colony card ----------
const card = h('article', { class: 'card', 'aria-live': 'polite' });
const colonyList = h('ol', { class: 'colony-list' });
function pick(colony: Colony) {
  selected = colony;
  const { work } = colony;
  card.replaceChildren(
    h('p', { class: 'tag' }, `Colony ${String(colony.index + 1).padStart(2, '0')} · ${work.group}${colony.resistant ? ' · rifampicin-resistant' : ''}`),
    h('h3', {}, work.title),
    h('img', { src: work.image, alt: `${work.title} screenshot`, loading: 'lazy' }),
    h('p', {}, work.summary),
    h('p', { class: 'muted' }, work.detail),
    h('p', { class: 'tools' }, work.tools.join(' · ')),
    ...(work.href ? [h('a', { class: 'open', href: work.href, ...externalAttrs(work.href) }, `Open ${work.title} →`)] : []),
  );
  colonyList.querySelectorAll('button').forEach((button, index) => button.setAttribute('aria-current', String(index === colony.index)));
  draw();
}
colonies.forEach((colony) => {
  const button = h('button', { type: 'button' }, h('span', { class: 'n' }, String(colony.index + 1).padStart(2, '0')), colony.work.title);
  button.addEventListener('click', () => pick(colony));
  colonyList.append(h('li', {}, button));
});

// ---------- controls ----------
const stainButton = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false' }, 'Switch to auramine');
stainButton.addEventListener('click', () => {
  stain = stain === 'zn' ? 'auramine' : 'zn';
  document.documentElement.dataset.stain = stain;
  stainButton.textContent = stain === 'zn' ? 'Switch to auramine' : 'Switch to Ziehl–Neelsen';
  stainButton.setAttribute('aria-pressed', String(stain === 'auramine'));
  draw();
});
const scopeButton = h('button', { type: 'button', class: 'btn', 'aria-pressed': 'false' }, 'Microscope: off');
scopeButton.addEventListener('click', () => {
  microscope = !microscope;
  scopeButton.textContent = `Microscope: ${microscope ? 'on' : 'off'}`;
  scopeButton.setAttribute('aria-pressed', String(microscope));
  draw();
});
const rifButton = h('button', { type: 'button', class: 'btn danger' }, 'Add rifampicin');
const rifNote = h('p', { class: 'note', 'aria-live': 'polite' });
rifButton.addEventListener('click', () => {
  treated = !treated;
  rifButton.textContent = treated ? 'Wash it out' : 'Add rifampicin';
  rifNote.textContent = treated
    ? `Only ${colonies.filter((colony) => colony.resistant).length} colonies survive: the research tools. In the lab, I fit TnSeq models to ask which genes change fitness under rifampicin.`
    : '';
  animateTo();
});
function animateTo() {
  const start = performance.now();
  const from = colonies.map((colony) => colony.alive);
  const step = (now: number) => {
    const t = reducedMotion() ? 1 : Math.min(1, (now - start) / 1200);
    colonies.forEach((colony, index) => {
      const goal = treated && !colony.resistant ? 0.08 : 1;
      colony.alive = from[index] + (goal - from[index]) * t;
    });
    draw();
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

// ---------- growth curve ----------
function growthCurve() {
  const width = 640;
  const height = 220;
  const points = [...experiences].sort((a, b) => startOf(a.period) - startOf(b.period));
  const logistic = (x: number) => 1 / (1 + Math.exp(-(x - 0.55) * 9));
  const path = Array.from({ length: 101 }, (_, index) => {
    const x = index / 100;
    return `${index ? 'L' : 'M'}${(40 + x * (width - 60)).toFixed(1)},${(height - 30 - logistic(x) * (height - 60)).toFixed(1)}`;
  }).join('');
  const dots = points.map((item, index) => {
    const x = 0.08 + (index / (points.length - 1)) * 0.86;
    const cx = 40 + x * (width - 60);
    const cy = height - 30 - logistic(x) * (height - 60);
    return `<g class="pt"><circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="6"><title>${item.period}: ${item.role}</title></circle><text x="${cx.toFixed(1)}" y="${(cy - 12).toFixed(1)}" text-anchor="middle">${item.kind}</text></g>`;
  }).join('');
  return h('figure', { class: 'curve' },
    h('div', { html: `<svg viewBox="0 0 ${width} ${height}" role="img" aria-label="Growth curve with each role as a point"><line x1="40" y1="${height - 30}" x2="${width - 10}" y2="${height - 30}" class="axis"/><line x1="40" y1="20" x2="40" y2="${height - 30}" class="axis"/><text x="44" y="${height - 12}" class="phase">lag</text><text x="${width * 0.45}" y="${height - 12}" class="phase">log</text><text x="${width - 110}" y="${height - 12}" class="phase">stationary? not yet</text><path d="${path}" class="logistic"/>${dots}</svg>` }),
    h('figcaption', {}, 'Each role, earliest to latest, on a logistic growth curve. The curve is a joke; the roles are real. Hover a point for the role.'),
  );
}

// ---------- layout ----------
const app = document.getElementById('app')!;
app.append(
  h('header', { class: 'top' },
    h('p', { class: 'tape' }, `${profile.name} · H37Rv · 37 °C · ${profile.lab}`),
    h('h1', {}, profile.name),
    h('p', { class: 'lede' }, profile.thesis),
    h('p', {}, profile.summary),
    h('nav', { class: 'links' }, links.map((link) => h('a', { href: link.href, ...externalAttrs(link.href) }, link.label))),
  ),
  h('section', { class: 'bench' },
    h('div', { class: 'plate-col' },
      plateWrap,
      h('div', { class: 'controls' }, stainButton, scopeButton, rifButton),
      rifNote,
      h('p', { class: 'muted small' }, 'Ziehl–Neelsen stains acid-fast bacilli like M. tuberculosis red against a blue counterstain; auramine makes them glow. Each colony is a project, grown in sectors by area.'),
    ),
    h('div', { class: 'side' }, card, h('details', { class: 'all' }, h('summary', {}, `All ${works.length} colonies`), colonyList)),
  ),
  h('section', { class: 'research' },
    h('h2', {}, 'Research'),
    h('p', {}, profile.researchLead),
    h('div', { class: 'studies' }, researchStudies.map((study) => h('div', { class: 'study' }, h('h3', {}, study.heading), h('p', {}, study.copy)))),
    h('p', { class: 'ms' }, h('span', { class: 'pill' }, manuscript.status), ` ${manuscript.authors} ${manuscript.title}`),
    h('ul', { class: 'code' }, researchCode.map((item) => h('li', {}, h('a', { href: item.href, ...externalAttrs(item.href) }, item.name), ` — ${item.copy}`))),
  ),
  h('section', { class: 'work' },
    h('h2', {}, 'Growth phases'),
    growthCurve(),
    h('ol', { class: 'roles' }, experiences.map((item) => h('li', {}, h('span', { class: 'period' }, item.period), h('b', {}, item.role), h('span', { class: 'muted' }, ` · ${item.organization}`), h('p', {}, item.summary)))),
  ),
  h('footer', {}, h('a', { href: '/portfolio/' }, 'Plain version'), ' · ', h('a', { href: '/genes/' }, 'MtbScope'), ' · ', h('a', { href: '/apps/' }, 'All apps')),
);

window.addEventListener('resize', resize);
resize();
pick(colonies[0]);
if (!reducedMotion()) {
  const started = performance.now();
  const grow = (now: number) => {
    growth = Math.min(1, (now - started) / 2600);
    draw();
    if (growth < 1) requestAnimationFrame(grow);
  };
  requestAnimationFrame(grow);
}
mountSwitcher('v5');
