import './style.css';
import {
  experiences,
  externalAttrs,
  groups,
  h,
  links,
  manuscript,
  mountSwitcher,
  profile,
  reducedMotion,
  researchCode,
  researchStudies,
  rng,
  works,
} from '../shared';

const random = rng(4873);

function gaussian() {
  let u = 0;
  let v = 0;
  while (u === 0) u = random();
  while (v === 0) v = random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

function setupCanvas(canvas: HTMLCanvasElement, height: number) {
  const ratio = window.devicePixelRatio || 1;
  const width = canvas.clientWidth || 640;
  canvas.width = width * ratio;
  canvas.height = height * ratio;
  canvas.style.height = `${height}px`;
  const context = canvas.getContext('2d');
  context?.setTransform(ratio, 0, 0, ratio, 0, 0);
  return { context, width, height };
}

const INK = '#1f1d1a';
const RED = '#a3262a';
const BLUE = '#28508f';
const GRID = '#d9d3c4';

let cellCount = 0;
function cell(title: string, ...body: (Node | string)[]) {
  cellCount += 1;
  return h('section', { class: 'cell' },
    h('div', { class: 'gutter' }, `In [${cellCount}]:`),
    h('div', { class: 'cell-body' }, h('h2', {}, title), ...body),
  );
}

// ---------- 1. Metropolis-Hastings sampler ----------
// Target: a two-humped density, the kind a posterior over a selection parameter can have.
function target(x: number) {
  return 0.65 * Math.exp(-((x - 0.8) ** 2) / (2 * 0.18 ** 2)) + 0.35 * Math.exp(-((x - 1.9) ** 2) / (2 * 0.3 ** 2));
}
const XMIN = -0.2;
const XMAX = 3.2;
const mcmcCanvas = h('canvas', { class: 'plot', 'aria-label': 'Live Metropolis-Hastings trace and histogram' });
const stepInput = h('input', { type: 'range', min: 0.02, max: 2, step: 0.02, value: 0.4, 'aria-label': 'Proposal width' });
const stepOut = h('output', {}, '0.40');
const mcmcStats = h('p', { class: 'stats' });
const playButton = h('button', { type: 'button', class: 'btn' }, 'Pause');
const resetButton = h('button', { type: 'button', class: 'btn ghost' }, 'Reset chain');
let chain: number[] = [];
let current = 0.2;
let accepted = 0;
let proposals = 0;
let running = !reducedMotion();
playButton.textContent = running ? 'Pause' : 'Run';

function stepChain(count: number) {
  const width = Number(stepInput.value);
  for (let index = 0; index < count; index += 1) {
    const proposal = current + gaussian() * width;
    proposals += 1;
    if (proposal > XMIN && proposal < XMAX && random() < target(proposal) / target(current)) {
      current = proposal;
      accepted += 1;
    }
    chain.push(current);
  }
  if (chain.length > 6000) chain = chain.slice(-6000);
}

function drawMcmc() {
  const { context, width, height } = setupCanvas(mcmcCanvas, 260);
  if (!context) return;
  const traceWidth = width * 0.62;
  context.clearRect(0, 0, width, height);
  const y = (value: number) => height - 20 - ((value - XMIN) / (XMAX - XMIN)) * (height - 40);
  context.strokeStyle = GRID;
  context.lineWidth = 1;
  for (let tick = 0; tick <= 3; tick += 1) {
    context.beginPath();
    context.moveTo(0, y(tick));
    context.lineTo(width, y(tick));
    context.stroke();
    context.fillStyle = '#8a8475';
    context.font = '11px ui-monospace, Menlo, monospace';
    context.fillText(String(tick), 2, y(tick) - 3);
  }
  const recent = chain.slice(-400);
  context.strokeStyle = BLUE;
  context.lineWidth = 1.2;
  context.beginPath();
  recent.forEach((value, index) => {
    const x = 24 + (index / 400) * (traceWidth - 30);
    if (index) context.lineTo(x, y(value));
    else context.moveTo(x, y(value));
  });
  context.stroke();
  // histogram on the right, drawn sideways next to the trace
  const bins = 48;
  const counts = new Array(bins).fill(0);
  chain.forEach((value) => {
    const bin = Math.min(bins - 1, Math.max(0, Math.floor(((value - XMIN) / (XMAX - XMIN)) * bins)));
    counts[bin] += 1;
  });
  const max = Math.max(1, ...counts);
  const left = traceWidth + 10;
  const span = width - left - 6;
  counts.forEach((count, bin) => {
    const top = y(XMIN + ((bin + 1) / bins) * (XMAX - XMIN));
    const bottom = y(XMIN + (bin / bins) * (XMAX - XMIN));
    context.fillStyle = 'rgba(40,80,143,.35)';
    context.fillRect(left, top, (count / max) * span, bottom - top - 0.5);
  });
  // true density for comparison
  let peak = 0;
  for (let x = XMIN; x < XMAX; x += 0.01) peak = Math.max(peak, target(x));
  context.strokeStyle = RED;
  context.lineWidth = 1.6;
  context.beginPath();
  for (let x = XMIN; x <= XMAX; x += 0.02) {
    const px = left + (target(x) / peak) * span;
    if (x === XMIN) context.moveTo(px, y(x));
    else context.lineTo(px, y(x));
  }
  context.stroke();
  context.fillStyle = INK;
  context.font = '12px Georgia, serif';
  context.fillText('trace (last 400 steps)', 26, 14);
  context.fillText('histogram vs. target', left, 14);
  const rate = proposals ? accepted / proposals : 0;
  mcmcStats.textContent = `${chain.length.toLocaleString()} samples kept · acceptance ${(rate * 100).toFixed(0)}% · ${rate > 0.6 ? 'steps too small: the chain crawls' : rate < 0.15 ? 'steps too big: most proposals are rejected' : 'a healthy mix'}`;
}

function tick() {
  if (running) {
    stepChain(12);
    drawMcmc();
  }
  requestAnimationFrame(tick);
}
stepInput.addEventListener('input', () => {
  stepOut.textContent = Number(stepInput.value).toFixed(2);
});
playButton.addEventListener('click', () => {
  running = !running;
  playButton.textContent = running ? 'Pause' : 'Run';
});
resetButton.addEventListener('click', () => {
  chain = [];
  current = 0.2;
  accepted = 0;
  proposals = 0;
  stepChain(1);
  drawMcmc();
});

// ---------- 2. Difference in posterior distributions ----------
function dpdSlider(label: string, min: number, max: number, step: number, value: number) {
  const input = h('input', { type: 'range', min, max, step, value, 'aria-label': label });
  const out = h('output', {}, String(value));
  input.addEventListener('input', () => {
    out.textContent = Number(input.value).toFixed(2);
    drawDpd();
  });
  return { input, row: h('label', { class: 'slider' }, h('span', {}, label), input, out) };
}
const meanA = dpdSlider('ω, cohort A (median)', 0.3, 2.5, 0.01, 1.35);
const meanB = dpdSlider('ω, cohort B (median)', 0.3, 2.5, 0.01, 0.95);
const spreadA = dpdSlider('uncertainty, A', 0.05, 0.8, 0.01, 0.35);
const spreadB = dpdSlider('uncertainty, B', 0.05, 0.8, 0.01, 0.2);
const dpdCanvas = h('canvas', { class: 'plot', 'aria-label': 'Two posterior densities and their difference' });
const dpdOut = h('p', { class: 'verdict' });
const draws = Array.from({ length: 6000 }, () => [gaussian(), gaussian()]);

function lognormalPdf(x: number, median: number, sigma: number) {
  if (x <= 0) return 0;
  const mu = Math.log(median);
  return Math.exp(-((Math.log(x) - mu) ** 2) / (2 * sigma * sigma)) / (x * sigma * Math.sqrt(2 * Math.PI));
}

function drawDpd() {
  const a = Number(meanA.input.value);
  const b = Number(meanB.input.value);
  const sa = Number(spreadA.input.value);
  const sb = Number(spreadB.input.value);
  const diffs = draws.map(([za, zb]) => a * Math.exp(sa * za) - b * Math.exp(sb * zb));
  const probability = diffs.filter((value) => value > 0).length / diffs.length;
  const { context, width, height } = setupCanvas(dpdCanvas, 240);
  if (context) {
    context.clearRect(0, 0, width, height);
    const half = width / 2 - 10;
    const xmax = 4;
    let peak = 0;
    for (let x = 0.01; x < xmax; x += 0.01) peak = Math.max(peak, lognormalPdf(x, a, sa), lognormalPdf(x, b, sb));
    const base = height - 24;
    const plotDensity = (median: number, sigma: number, color: string) => {
      context.beginPath();
      context.moveTo(0, base);
      for (let x = 0.01; x < xmax; x += 0.01) context.lineTo((x / xmax) * half, base - (lognormalPdf(x, median, sigma) / peak) * (base - 20));
      context.lineTo(half, base);
      context.fillStyle = `${color}33`;
      context.fill();
      context.strokeStyle = color;
      context.lineWidth = 1.6;
      context.stroke();
    };
    plotDensity(a, sa, RED);
    plotDensity(b, sb, BLUE);
    const oneX = (1 / xmax) * half;
    context.setLineDash([4, 4]);
    context.strokeStyle = '#8a8475';
    context.beginPath();
    context.moveTo(oneX, 16);
    context.lineTo(oneX, base);
    context.stroke();
    context.setLineDash([]);
    context.fillStyle = INK;
    context.font = '12px Georgia, serif';
    context.fillText('posteriors of ω (red A, blue B)', 4, 12);
    context.fillText('ω = 1', oneX + 4, base - 4);
    // difference histogram
    const left = half + 20;
    const span = width - left;
    const lo = -3;
    const hi = 3;
    const bins = 60;
    const counts = new Array(bins).fill(0);
    diffs.forEach((value) => {
      const bin = Math.floor(((value - lo) / (hi - lo)) * bins);
      if (bin >= 0 && bin < bins) counts[bin] += 1;
    });
    const max = Math.max(1, ...counts);
    counts.forEach((count, bin) => {
      const x = left + (bin / bins) * span;
      const barHeight = (count / max) * (base - 20);
      context.fillStyle = lo + ((bin + 0.5) / bins) * (hi - lo) > 0 ? RED : '#b9b2a2';
      context.fillRect(x, base - barHeight, span / bins - 1, barHeight);
    });
    const zero = left + ((0 - lo) / (hi - lo)) * span;
    context.strokeStyle = INK;
    context.beginPath();
    context.moveTo(zero, 16);
    context.lineTo(zero, base);
    context.stroke();
    context.fillStyle = INK;
    context.fillText('ωA − ωB, paired draws', left, 12);
    context.fillText('0', zero + 3, base + 14);
  }
  dpdOut.replaceChildren(
    h('b', {}, `P(ωA > ωB) = ${probability.toFixed(3)}`),
    probability >= 0.9 ? ' · past a 0.9 cut-off, this gene would be flagged' : ' · below a 0.9 cut-off, not flagged',
  );
}

// ---------- 3. Beta-binomial evidence log ----------
let successes = 0;
let failures = 0;
const betaCanvas = h('canvas', { class: 'plot small', 'aria-label': 'Beta posterior of how useful the reader finds this page' });
const betaOut = h('p', { class: 'stats' });

function logGamma(z: number): number {
  const coefficients = [676.5203681218851, -1259.1392167224028, 771.3234287776531, -176.6150291621406, 12.507343278686905, -0.13857109526572012, 9.984369578019572e-6, 1.5056327351493116e-7];
  if (z < 0.5) return Math.log(Math.PI / Math.sin(Math.PI * z)) - logGamma(1 - z);
  const shifted = z - 1;
  let sum = 0.9999999999998099;
  coefficients.forEach((coefficient, index) => {
    sum += coefficient / (shifted + index + 1);
  });
  const t = shifted + coefficients.length - 0.5;
  return 0.5 * Math.log(2 * Math.PI) + (shifted + 0.5) * Math.log(t) - t + Math.log(sum);
}

function betaPdf(x: number, alpha: number, beta: number) {
  if (x <= 0 || x >= 1) return 0;
  return Math.exp((alpha - 1) * Math.log(x) + (beta - 1) * Math.log(1 - x) + logGamma(alpha + beta) - logGamma(alpha) - logGamma(beta));
}

function drawBeta() {
  const alpha = 1 + successes;
  const beta = 1 + failures;
  const { context, width, height } = setupCanvas(betaCanvas, 150);
  const grid = Array.from({ length: 199 }, (_, index) => (index + 1) / 200);
  const values = grid.map((x) => betaPdf(x, alpha, beta));
  // 95% interval from the numeric CDF
  const total = values.reduce((sum, value) => sum + value, 0);
  let running = 0;
  let low = 0;
  let high = 1;
  grid.forEach((x, index) => {
    const before = running;
    running += values[index] / total;
    if (before < 0.025 && running >= 0.025) low = x;
    if (before < 0.975 && running >= 0.975) high = x;
  });
  if (context) {
    context.clearRect(0, 0, width, height);
    const peak = Math.max(...values, 1.2);
    const base = height - 18;
    context.beginPath();
    context.moveTo(0, base);
    grid.forEach((x, index) => context.lineTo(x * width, base - (values[index] / peak) * (base - 10)));
    context.lineTo(width, base);
    context.fillStyle = 'rgba(163,38,42,.18)';
    context.fill();
    context.strokeStyle = RED;
    context.lineWidth = 1.6;
    context.stroke();
    context.fillStyle = '#8a8475';
    context.font = '11px ui-monospace, Menlo, monospace';
    ['0', '0.5', '1'].forEach((label, index) => context.fillText(label, index === 2 ? width - 12 : index * (width / 2), height - 4));
  }
  betaOut.textContent = `Beta(${alpha}, ${beta}) · mean ${(alpha / (alpha + beta)).toFixed(2)} · 95% interval ${low.toFixed(2)}–${high.toFixed(2)} · ${successes + failures} observation${successes + failures === 1 ? '' : 's'}`;
}

const evidence = h('ol', { class: 'evidence' }, experiences.map((item) => {
  const yes = h('button', { type: 'button', class: 'vote' }, 'Relevant');
  const no = h('button', { type: 'button', class: 'vote ghost' }, 'Not for me');
  const row = h('li', {},
    h('details', {},
      h('summary', {}, h('span', { class: 'period' }, item.period), h('b', {}, item.role), h('span', { class: 'org' }, item.organization)),
      h('p', {}, item.summary),
      h('ul', {}, item.highlights.map((line) => h('li', {}, line))),
      h('p', { class: 'tools' }, item.tools.join(' · ')),
    ),
    h('div', { class: 'votes' }, yes, no),
  );
  const vote = (useful: boolean) => {
    if (row.dataset.vote === 'yes') successes -= 1;
    if (row.dataset.vote === 'no') failures -= 1;
    row.dataset.vote = useful ? 'yes' : 'no';
    if (useful) successes += 1;
    else failures += 1;
    yes.setAttribute('aria-pressed', String(useful));
    no.setAttribute('aria-pressed', String(!useful));
    drawBeta();
  };
  yes.addEventListener('click', () => vote(true));
  no.addEventListener('click', () => vote(false));
  return row;
}));

// ---------- 4. Projects as draws ----------
const dotCanvas = h('div', { class: 'dots', role: 'list' });
const drawCard = h('div', { class: 'draw-card', 'aria-live': 'polite' });
function showWork(index: number) {
  const work = works[index];
  dotCanvas.querySelectorAll('button').forEach((node, position) => node.classList.toggle('hit', position === index));
  drawCard.replaceChildren(
    h('p', { class: 'stats' }, `${work.group}${work.kicker ? ` · ${work.kicker}` : ''}`),
    h('h3', {}, work.title),
    h('p', {}, work.summary),
    h('p', { class: 'muted' }, work.detail),
    h('p', { class: 'tools' }, work.tools.join(' · ')),
    ...(work.href ? [h('a', { href: work.href, ...externalAttrs(work.href) }, `Open ${work.title} →`)] : []),
  );
}
groups.forEach((group) => {
  const column = h('div', { class: 'dot-col', role: 'listitem' }, h('span', { class: 'dot-label' }, group));
  works.forEach((work, index) => {
    if (work.group !== group) return;
    const dot = h('button', { type: 'button', class: 'dot', 'aria-label': work.title, title: work.title });
    dot.addEventListener('click', () => showWork(index));
    column.append(dot);
  });
  dotCanvas.append(column);
});
const sampleButton = h('button', { type: 'button', class: 'btn' }, 'Draw a project at random');
sampleButton.addEventListener('click', () => showWork(Math.floor(random() * works.length)));

// ---------- 5. Annotated Bayes rule ----------
const terms = [
  { key: 'posterior', tex: 'p(ω | data)', copy: 'What GenomegaMap returns: thousands of MCMC samples of ω for every codon, not one number.' },
  { key: 'likelihood', tex: 'p(data | ω)', copy: 'How probable the observed substitutions across clinical isolates are under a given selection strength.' },
  { key: 'prior', tex: 'p(ω)', copy: 'What we believe before seeing the alignment. Most genes are conserved, so most prior mass sits below 1.' },
  { key: 'evidence', tex: 'p(data)', copy: 'The normalising constant nobody can compute directly, which is exactly why MCMC exists.' },
];
const termNote = h('p', { class: 'term-note', 'aria-live': 'polite' }, 'Hover or tap a term.');
const eq = h('p', { class: 'equation' },
  ...terms.flatMap((term, index) => {
    const button = h('button', { type: 'button', class: `term t-${term.key}` }, term.tex);
    const show = () => {
      termNote.replaceChildren(h('b', {}, `${term.key}: `), term.copy);
    };
    button.addEventListener('mouseenter', show);
    button.addEventListener('focus', show);
    button.addEventListener('click', show);
    const joiner = index === 0 ? ' = ' : index === 1 ? ' × ' : index === 2 ? ' / ' : '';
    return [button, joiner];
  }),
);

// ---------- layout ----------
const app = document.getElementById('app')!;
app.append(
  h('header', { class: 'top' },
    h('p', { class: 'kernel' }, h('span', { class: 'led' }), 'kernel: idle · notebook posterior.ipynb'),
    h('h1', {}, profile.name),
    h('p', { class: 'lede' }, profile.thesis),
    h('p', {}, `${profile.role}, ${profile.lab}. ${profile.summary}`),
    h('nav', { class: 'links' }, links.map((link) => h('a', { href: link.href, ...externalAttrs(link.href) }, link.label))),
  ),
  h('main', {},
    cell('A sampler, running live',
      h('p', {}, 'My analyses live on MCMC output, so here is one: a Metropolis–Hastings chain exploring a two-humped density. Change the proposal width and watch the acceptance rate and the histogram respond.'),
      mcmcCanvas,
      h('div', { class: 'controls' }, h('label', { class: 'slider inline' }, h('span', {}, 'proposal width'), stepInput, stepOut), playButton, resetButton),
      mcmcStats,
    ),
    cell('Bayes, annotated for TB', eq, termNote),
    cell('Difference in posterior distributions',
      h('p', {}, 'The TB–diabetes study compared 922 clinical isolates, 178 from patients with diabetes and 744 without. For each gene, the DPD pipeline asks how probable it is that selection is stronger in one cohort. Toy numbers below; the method is the same.'),
      meanA.row, spreadA.row, meanB.row, spreadB.row,
      dpdCanvas, dpdOut,
    ),
    cell('Research',
      h('p', {}, profile.researchLead),
      ...researchStudies.map((study) => h('div', { class: 'study' }, h('h3', {}, study.heading), h('p', {}, study.copy))),
      h('p', { class: 'ms' }, h('span', { class: 'pill' }, manuscript.status), ` ${manuscript.authors} ${manuscript.title}`),
      h('ul', { class: 'code' }, researchCode.map((item) => h('li', {}, h('a', { href: item.href, ...externalAttrs(item.href) }, item.name), ` — ${item.copy}`))),
    ),
    cell('Update on the evidence',
      h('p', {}, 'Start from a flat Beta(1, 1) prior on how useful this page is to you. Each role you mark updates the posterior. Your marks stay in this tab.'),
      betaCanvas, betaOut, evidence,
    ),
    cell(`${works.length} projects, one draw at a time`,
      h('p', {}, 'Every dot is something I built, grouped by area. Pick one, or let the random number generator choose.'),
      dotCanvas, sampleButton, drawCard,
    ),
  ),
  h('footer', {}, h('a', { href: '/portfolio/' }, 'Plain version'), ' · ', h('a', { href: '/apps/' }, 'All apps'), ' · ', h('a', { href: '/' }, 'harsh.bet')),
);

stepChain(200);
drawMcmc();
drawDpd();
drawBeta();
showWork(0);
requestAnimationFrame(tick);
window.addEventListener('resize', () => {
  drawMcmc();
  drawDpd();
  drawBeta();
});
mountSwitcher('v2');
