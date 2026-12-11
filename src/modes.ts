/**
 * Three looks for one portfolio. Boring is the React page; Research and Sports
 * are the Genome and Sportsbook designs, loaded on first use. Switching swaps
 * stylesheets and panes in place, with a circular reveal from wherever the
 * switch was pressed, and keeps the choice in ?mode= so links and reloads hold it.
 */

export type Mode = 'boring' | 'research' | 'sports';

interface ModeInfo {
  id: Mode;
  label: string;
  blurb: string;
  theme: string;
  scheme: 'light' | 'dark';
  background: string;
  swatch: string;
}

export const modes: ModeInfo[] = [
  { id: 'boring', label: 'Boring', blurb: 'The plain page. Quick to read.', theme: '#450c18', scheme: 'light', background: '#f5f2eb', swatch: 'linear-gradient(90deg,#450c18 0 22%,#f5f2eb 22% 100%)' },
  { id: 'research', label: 'Research', blurb: 'Projects as genes on a TB genome.', theme: '#0b0f14', scheme: 'dark', background: '#0b0f14', swatch: 'radial-gradient(circle at 50% 50%,#0b0f14 0 26%,#f0c75e 27% 33%,#0b0f14 34% 44%,#5ad1c4 45% 51%,#0b0f14 52%)' },
  { id: 'sports', label: 'Sports', blurb: 'A game-day board, with courts.', theme: '#07100b', scheme: 'dark', background: '#07100b', swatch: 'linear-gradient(135deg,#07100b 0 45%,#2fe37a 45% 52%,#07100b 52% 70%,#ffd24a 70% 76%,#07100b 76%)' },
];

const OWNED = 'data-portfolio-mode';
const SEEN_KEY = 'portfolio-modes-seen';
const experiments = [
  { label: 'Posterior', href: '/portfolio/v2/' },
  { label: 'Terminal', href: '/portfolio/v3/' },
  { label: 'Acid-fast', href: '/portfolio/v5/' },
];

function isMode(value: string | null): value is Mode {
  return value === 'boring' || value === 'research' || value === 'sports';
}

function reduced() {
  return typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function setMeta(name: string, content: string) {
  let meta = document.querySelector<HTMLMetaElement>(`meta[name="${name}"]`);
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = name;
    document.head.append(meta);
  }
  meta.content = content;
}

/** Every stylesheet that belongs to the Boring page: everything this file did not add. */
function baseSheets() {
  return Array.from(document.querySelectorAll<HTMLLinkElement | HTMLStyleElement>(`link[rel="stylesheet"]:not([${OWNED}]), style:not([${OWNED}])`));
}

function setSheet(node: HTMLLinkElement | HTMLStyleElement, on: boolean) {
  if (!node.hasAttribute('data-media')) node.setAttribute('data-media', node.getAttribute('media') ?? '');
  const original = node.getAttribute('data-media') ?? '';
  if (on) {
    if (original) node.setAttribute('media', original);
    else node.removeAttribute('media');
  } else {
    node.setAttribute('media', 'not all');
  }
}

const transitionCss = `
::view-transition-old(root),::view-transition-new(root){animation:none;mix-blend-mode:normal}
::view-transition-old(root){z-index:1}
::view-transition-new(root){z-index:2}
#mode-switch{view-transition-name:mode-switch}
`;

const switchCss = `
:host{all:initial;position:fixed;right:16px;bottom:16px;z-index:2147483000;font:500 13px/1.3 ui-sans-serif,system-ui,-apple-system,"Segoe UI",sans-serif;color:#141414}
*{box-sizing:border-box}
button{font:inherit;color:inherit;cursor:pointer}
.wrap{display:flex;flex-direction:column;align-items:flex-end;gap:10px}
.fab{position:relative;isolation:isolate;display:flex;align-items:center;gap:10px;border:0;border-radius:999px;padding:10px 16px 10px 12px;background:none;box-shadow:0 10px 30px rgba(0,0,0,.28)}
.fab::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:inherit;background:#fffdf8}
.fab::before{content:"";position:absolute;inset:-3px;z-index:-2;border-radius:inherit;background:conic-gradient(from var(--spin,0deg),#730f24,#f0c75e,#2fe37a,#5ad1c4,#730f24);animation:spin 6s linear infinite}
@property --spin{syntax:"<angle>";inherits:false;initial-value:0deg}
@keyframes spin{to{--spin:360deg}}
.fab:hover{transform:translateY(-1px)}
.fab:focus-visible{outline:3px solid #2f6fdc;outline-offset:4px}
.dots{display:flex;gap:4px}
.dots i{width:9px;height:9px;border-radius:50%;background:#d8d2c8;transition:transform .2s,background .2s}
.dots i.on{transform:scale(1.3)}
.dots i.on[data-m=boring]{background:#730f24}.dots i.on[data-m=research]{background:#e0a92a}.dots i.on[data-m=sports]{background:#1fbf62}
.label b{font-weight:700}
.label span{color:#6d665e}
.menu{width:min(300px,calc(100vw - 32px));padding:10px;border-radius:16px;background:#fffdf8;box-shadow:0 18px 50px rgba(0,0,0,.32);transform-origin:bottom right;animation:pop .18s ease-out}
.menu[hidden]{display:none}
@keyframes pop{from{opacity:0;transform:translateY(6px) scale(.96)}}
.menu h2{margin:2px 6px 8px;font-size:11px;letter-spacing:.12em;text-transform:uppercase;color:#6d665e}
.opt{display:grid;grid-template-columns:44px 1fr;gap:10px;align-items:center;width:100%;text-align:left;border:1px solid transparent;border-radius:12px;padding:8px;background:none}
.opt:hover,.opt:focus-visible{background:#f2ede4;outline:none}
.opt[aria-pressed=true]{border-color:#d8d2c8;background:#f7f3ec}
.thumb{width:44px;height:32px;border-radius:7px;border:1px solid rgba(0,0,0,.12)}
.opt b{display:block;font-size:14px}
.opt small{display:block;color:#6d665e;font-size:12px}
.opt[aria-pressed=true] b::after{content:" · on";font-weight:500;color:#6d665e}
.foot{margin:8px 6px 2px;font-size:12px;color:#6d665e}
.foot a{color:#730f24}
kbd{font:600 11px ui-monospace,Menlo,monospace;border:1px solid #d8d2c8;border-bottom-width:2px;border-radius:4px;padding:0 4px;background:#fff}
.nudge{position:relative;max-width:240px;padding:10px 34px 10px 12px;border-radius:12px;background:#141414;color:#fff;box-shadow:0 10px 30px rgba(0,0,0,.3);animation:pop .25s ease-out}
.nudge[hidden]{display:none}
.nudge::after{content:"";position:absolute;right:28px;bottom:-6px;width:12px;height:12px;background:#141414;transform:rotate(45deg)}
.nudge button{position:absolute;top:6px;right:6px;border:0;background:none;color:#bbb;font-size:16px;line-height:1;padding:4px}
@media (max-width:520px){.label span{display:none}}
@media (prefers-reduced-motion:reduce){.fab::before,.menu,.nudge{animation:none}}
@media print{:host{display:none}}
`;

// Two things he plays a lot, drawn small enough to fly across the page after a switch to Sports.
const flyers = [
  '<svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true"><circle cx="20" cy="20" r="18" fill="#e8762b" stroke="#5a2a0c" stroke-width="1.6"/><path d="M2 20h36M20 2v36M7 7c7 6 7 20 0 26M33 7c-7 6-7 20 0 26" fill="none" stroke="#5a2a0c" stroke-width="1.6"/></svg>',
  '<svg viewBox="0 0 40 40" width="44" height="44" aria-hidden="true"><path d="M20 22 7 4h26z" fill="#fff" stroke="#9aa3ad" stroke-width="1.2"/><path d="M13 4l5 18M27 4l-5 18M20 4v18" stroke="#c9d0d6" stroke-width="1"/><circle cx="20" cy="27" r="7" fill="#f4efe3" stroke="#9aa3ad" stroke-width="1.2"/></svg>',
];
let flyerTurn = 0;

function fly(fromX: number, fromY: number) {
  if (reduced() || typeof Element.prototype.animate !== 'function') return;
  const node = document.createElement('div');
  node.setAttribute('aria-hidden', 'true');
  node.style.cssText = 'position:fixed;left:0;top:0;z-index:2147483001;pointer-events:none;will-change:transform';
  node.innerHTML = flyers[flyerTurn++ % flyers.length];
  document.body.append(node);
  const endX = -60;
  const peak = Math.max(120, fromY * 0.75);
  const frames: Keyframe[] = [];
  for (let step = 0; step <= 16; step += 1) {
    const t = step / 16;
    const x = fromX + (endX - fromX) * t - 22;
    const y = fromY - 4 * peak * t * (1 - t) + (window.innerHeight * 0.25) * t * t - 22;
    frames.push({ transform: `translate(${x}px,${y}px) rotate(${-540 * t}deg)` });
  }
  node.animate(frames, { duration: 1100, easing: 'linear' }).finished.finally(() => node.remove()).catch(() => node.remove());
}

export interface ModeController {
  readonly current: Mode;
  switchTo(mode: Mode, origin?: { x: number; y: number }): Promise<void>;
}

export function initModes(): ModeController {
  const root = document.getElementById('root');
  const panes = document.createElement('div');
  panes.id = 'mode-root';
  if (root) root.after(panes);
  else document.body.append(panes);

  const globalStyle = document.createElement('style');
  globalStyle.setAttribute(OWNED, 'global');
  globalStyle.textContent = transitionCss;
  document.head.append(globalStyle);

  const loaded = new Map<Mode, { pane: HTMLElement; style: HTMLStyleElement }>();
  let current: Mode = 'boring';
  let busy = false;

  async function load(mode: Exclude<Mode, 'boring'>) {
    const existing = loaded.get(mode);
    if (existing) return existing;
    const [design, css] = mode === 'research'
      ? await Promise.all([import('../versions/v1/app'), import('../versions/v1/style.css?inline')])
      : await Promise.all([import('../versions/v4/app'), import('../versions/v4/style.css?inline')]);
    const style = document.createElement('style');
    style.setAttribute(OWNED, mode);
    style.setAttribute('media', 'not all');
    style.textContent = css.default;
    document.head.append(style);
    const pane = document.createElement('div');
    pane.className = 'mode-pane';
    pane.dataset.mode = mode;
    pane.hidden = true;
    panes.append(pane);
    design.mount(pane, { onPlain: () => { void controller.switchTo('boring'); } });
    const entry = { pane, style };
    loaded.set(mode, entry);
    return entry;
  }

  function apply(mode: Mode) {
    current = mode;
    const info = modes.find((item) => item.id === mode)!;
    for (const sheet of baseSheets()) setSheet(sheet, mode === 'boring');
    for (const [id, entry] of loaded) {
      entry.style.setAttribute('media', id === mode ? 'all' : 'not all');
      entry.pane.hidden = id !== mode;
    }
    if (root) root.hidden = mode !== 'boring';
    document.documentElement.dataset.mode = mode;
    document.documentElement.style.background = mode === 'boring' ? '' : info.background;
    setMeta('theme-color', info.theme);
    setMeta('color-scheme', info.scheme);
    const url = new URL(window.location.href);
    if (mode === 'boring') url.searchParams.delete('mode');
    else url.searchParams.set('mode', mode);
    if (mode !== 'sports') url.searchParams.delete('slip');
    window.history.replaceState(window.history.state, '', url);
    window.scrollTo(0, 0);
    render();
  }

  async function switchTo(mode: Mode, origin?: { x: number; y: number }) {
    if (mode === current || busy) return;
    busy = true;
    try {
      if (mode !== 'boring') await load(mode);
      const box = host.getBoundingClientRect();
      const x = origin?.x ?? (box.width ? box.left + box.width / 2 : window.innerWidth / 2);
      const y = origin?.y ?? (box.height ? box.top + box.height / 2 : window.innerHeight / 2);
      const radius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));
      const doc = document as Document & { startViewTransition?: (update: () => void) => { ready: Promise<void>; finished: Promise<void> } };

      if (reduced()) {
        apply(mode);
      } else if (typeof doc.startViewTransition === 'function') {
        const transition = doc.startViewTransition(() => apply(mode));
        await transition.ready;
        document.documentElement.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 800, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' },
        );
        document.documentElement.animate(
          { transform: ['scale(1)', 'scale(.93)'], filter: ['brightness(1)', 'brightness(.55)'] },
          { duration: 800, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-old(root)' },
        );
        await transition.finished;
      } else if (typeof Element.prototype.animate === 'function') {
        const veil = document.createElement('div');
        veil.style.cssText = `position:fixed;inset:0;z-index:2147482000;pointer-events:none;background:${modes.find((item) => item.id === mode)!.background}`;
        document.body.append(veil);
        await veil.animate(
          { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
          { duration: 520, easing: 'cubic-bezier(.65,0,.35,1)' },
        ).finished;
        apply(mode);
        await veil.animate({ opacity: [1, 0] }, { duration: 320, easing: 'ease-out' }).finished;
        veil.remove();
      } else {
        apply(mode);
      }
      if (mode === 'sports') fly(x, y);
    } finally {
      busy = false;
    }
  }

  // ---------- the switch itself ----------
  const host = document.createElement('div');
  host.id = 'mode-switch';
  const shadow = host.attachShadow({ mode: 'open' });
  const style = document.createElement('style');
  style.textContent = switchCss;

  const nudge = document.createElement('div');
  nudge.className = 'nudge';
  nudge.hidden = true;
  nudge.setAttribute('role', 'status');
  nudge.textContent = 'This page has three modes. Tap to switch the whole look.';
  const nudgeClose = document.createElement('button');
  nudgeClose.type = 'button';
  nudgeClose.setAttribute('aria-label', 'Dismiss');
  nudgeClose.textContent = '×';
  nudge.append(nudgeClose);

  const menu = document.createElement('div');
  menu.className = 'menu';
  menu.id = 'mode-menu';
  menu.hidden = true;
  menu.setAttribute('role', 'group');
  menu.setAttribute('aria-label', 'Page modes');
  const heading = document.createElement('h2');
  heading.textContent = 'Pick a mode';
  menu.append(heading);
  const options = modes.map((info) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'opt';
    button.dataset.mode = info.id;
    const thumb = document.createElement('span');
    thumb.className = 'thumb';
    thumb.style.background = info.swatch;
    const text = document.createElement('span');
    const title = document.createElement('b');
    title.textContent = info.label;
    const blurb = document.createElement('small');
    blurb.textContent = info.blurb;
    text.append(title, blurb);
    button.append(thumb, text);
    button.addEventListener('click', () => {
      const box = button.getBoundingClientRect();
      close();
      void switchTo(info.id, { x: box.left + box.width / 2, y: box.top + box.height / 2 });
    });
    menu.append(button);
    return button;
  });
  const foot = document.createElement('p');
  foot.className = 'foot';
  foot.append('Press ');
  const kbd = document.createElement('kbd');
  kbd.textContent = 'M';
  foot.append(kbd, ' to cycle. More experiments: ');
  experiments.forEach((item, index) => {
    const link = document.createElement('a');
    link.href = item.href;
    link.textContent = item.label;
    foot.append(link, index < experiments.length - 1 ? ', ' : '.');
  });
  menu.append(foot);

  const fab = document.createElement('button');
  fab.type = 'button';
  fab.className = 'fab';
  fab.setAttribute('aria-expanded', 'false');
  fab.setAttribute('aria-controls', 'mode-menu');
  const dots = document.createElement('span');
  dots.className = 'dots';
  dots.setAttribute('aria-hidden', 'true');
  const dotNodes = modes.map((info) => {
    const dot = document.createElement('i');
    dot.dataset.m = info.id;
    dots.append(dot);
    return dot;
  });
  const label = document.createElement('span');
  label.className = 'label';
  fab.append(dots, label);

  const wrap = document.createElement('div');
  wrap.className = 'wrap';
  wrap.append(nudge, menu, fab);
  shadow.append(style, wrap);
  document.body.append(host);

  function render() {
    const info = modes.find((item) => item.id === current)!;
    label.replaceChildren();
    const name = document.createElement('b');
    name.textContent = `${info.label} mode`;
    const hint = document.createElement('span');
    hint.textContent = current === 'boring' ? ' · bored? switch' : ' · switch';
    label.append(name, hint);
    fab.setAttribute('aria-label', `${info.label} mode. Change page mode`);
    dotNodes.forEach((dot) => dot.classList.toggle('on', dot.dataset.m === current));
    options.forEach((button) => button.setAttribute('aria-pressed', String(button.dataset.mode === current)));
  }

  let seen = false;
  try { seen = window.localStorage.getItem(SEEN_KEY) === '1'; } catch { seen = true; }

  function markSeen() {
    seen = true;
    nudge.hidden = true;
    try { window.localStorage.setItem(SEEN_KEY, '1'); } catch { /* storage can be blocked */ }
  }
  function open() {
    markSeen();
    menu.hidden = false;
    fab.setAttribute('aria-expanded', 'true');
    options.find((button) => button.dataset.mode === current)?.focus();
  }
  function close() {
    menu.hidden = true;
    fab.setAttribute('aria-expanded', 'false');
  }

  fab.addEventListener('click', () => (menu.hidden ? open() : close()));
  nudgeClose.addEventListener('click', markSeen);
  menu.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { close(); fab.focus(); return; }
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const at = options.indexOf(shadow.activeElement as HTMLButtonElement);
    const next = (at + (event.key === 'ArrowDown' ? 1 : options.length - 1)) % options.length;
    options[next].focus();
  });
  document.addEventListener('pointerdown', (event) => {
    if (!menu.hidden && !event.composedPath().includes(host)) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key !== 'm' && event.key !== 'M') return;
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    const target = event.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    if (target === host) return;
    markSeen();
    const next = modes[(modes.findIndex((item) => item.id === current) + 1) % modes.length].id;
    void switchTo(next);
  });
  window.addEventListener('portfolio:mode', (event) => {
    const detail = (event as CustomEvent<{ mode: string; x?: number; y?: number }>).detail;
    if (!detail || !isMode(detail.mode)) return;
    markSeen();
    void switchTo(detail.mode, detail.x !== undefined && detail.y !== undefined ? { x: detail.x, y: detail.y } : undefined);
  });

  if (!seen) {
    window.setTimeout(() => { if (!seen) nudge.hidden = false; }, 1200);
    window.setTimeout(() => { nudge.hidden = true; }, 11000);
  }

  const controller: ModeController = {
    get current() { return current; },
    switchTo,
  };

  render();

  // A shared link like ?mode=research opens straight into that mode.
  const requested = new URL(window.location.href).searchParams.get('mode');
  if (isMode(requested) && requested !== 'boring') {
    if (root) root.hidden = true;
    for (const sheet of baseSheets()) setSheet(sheet, false);
    document.documentElement.style.background = modes.find((item) => item.id === requested)!.background;
    void load(requested).then(() => apply(requested));
  }

  return controller;
}
