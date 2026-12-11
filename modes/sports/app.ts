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
  researchStudies,
  sports,
  works,
  type Group,
} from '../shared';

// Odds on this page are decoration derived from each title. Nothing here takes a wager.
function oddsFor(title: string) {
  const value = hash(title) % 900;
  return value < 300 ? `-${110 + value}` : `+${value - 150 > 100 ? value - 150 : 105 + value % 60}`;
}

const leagueCode: Record<Group, string> = {
  Research: 'RSRCH',
  Models: 'MODEL',
  Study: 'STUDY',
  Everyday: 'DAILY',
  'Team builds': 'TEAM',
};

// ---------- ticker ----------
const tickerItems = news.map((item, index) => h('span', { class: 'tick' },
  h('b', { class: index === 0 ? 'live' : 'final' }, index === 0 ? 'NEW' : 'FINAL'), ` ${item.title} `, h('span', { class: 'dim' }, `· ${item.date}`)));
const ticker = h('div', { class: 'ticker', 'aria-label': 'Latest updates' },
  h('div', { class: 'ticker-track' }, ...tickerItems, ...tickerItems.map((node) => node.cloneNode(true))));

// ---------- slip ----------
const slip = new Set<string>();
const slipList = h('ol', { class: 'slip-legs' });
const slipCount = h('span', { class: 'slip-count' }, '0');
const slipNote = h('p', { class: 'slip-note' });
const shareButton = h('button', { type: 'button', class: 'btn' }, 'Copy slip link');
const clearButton = h('button', { type: 'button', class: 'btn ghost' }, 'Clear');

function syncSlip() {
  slipCount.textContent = String(slip.size);
  slipList.replaceChildren(...[...slip].map((id) => {
    const work = works.find((item) => item.id === id)!;
    const remove = h('button', { type: 'button', class: 'x', 'aria-label': `Remove ${work.title}` }, '×');
    remove.addEventListener('click', () => toggle(id));
    return h('li', {},
      h('div', {}, h('b', {}, work.title), h('span', { class: 'dim' }, ` ${leagueCode[work.group]} · ${oddsFor(work.title)}`)),
      work.href ? h('a', { href: work.href, ...externalAttrs(work.href) }, 'Open') : h('span', { class: 'dim' }, 'no link'),
      remove);
  }));
  slipNote.textContent = slip.size
    ? `${slip.size}-leg parlay. Payout: ${slip.size} project${slip.size > 1 ? 's' : ''} worth opening. Copy the link to send this exact slip to someone.`
    : 'Tap + on any line to build a slip of projects to look at later.';
  document.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((button) => {
    const on = slip.has(button.dataset.add!);
    button.setAttribute('aria-pressed', String(on));
    button.textContent = on ? '✓' : '+';
  });
  const url = new URL(location.href);
  if (slip.size) url.searchParams.set('slip', [...slip].join(','));
  else url.searchParams.delete('slip');
  history.replaceState(null, '', url);
}

function toggle(id: string) {
  if (slip.has(id)) slip.delete(id);
  else slip.add(id);
  syncSlip();
}

shareButton.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(location.href);
    shareButton.textContent = 'Link copied';
  } catch {
    shareButton.textContent = 'Copy failed: use the address bar';
  }
  setTimeout(() => { shareButton.textContent = 'Copy slip link'; }, 1800);
});
clearButton.addEventListener('click', () => {
  slip.clear();
  syncSlip();
});

// ---------- board ----------
let league: Group | 'All' = 'All';
let query = '';
const board = h('div', { class: 'board', role: 'table', 'aria-label': 'Projects board' });
const detail = h('dialog', { class: 'detail' });

function openDetail(id: string) {
  const work = works.find((item) => item.id === id)!;
  const close = h('button', { type: 'button', class: 'btn ghost close' }, 'Close');
  close.addEventListener('click', () => detail.close());
  detail.replaceChildren(
    h('p', { class: 'eyebrow' }, `${leagueCode[work.group]}${work.kicker ? ` · ${work.kicker}` : ''}`),
    h('h3', {}, work.title),
    h('img', { src: work.image, alt: `${work.title} screenshot`, loading: 'lazy' }),
    h('p', {}, work.summary),
    h('p', { class: 'dim' }, work.detail),
    h('p', { class: 'mono' }, work.tools.join(' · ')),
    h('div', { class: 'row' }, ...(work.href ? [h('a', { class: 'btn', href: work.href, ...externalAttrs(work.href) }, 'Open project')] : []), close),
  );
  if (typeof detail.showModal === 'function') detail.showModal();
}
detail.addEventListener('click', (event) => {
  if (event.target === detail) detail.close();
});

function renderBoard() {
  const shown = works.filter((work) => (league === 'All' || work.group === league)
    && `${work.title} ${work.summary} ${work.tools.join(' ')}`.toLowerCase().includes(query));
  board.replaceChildren(
    h('div', { class: 'board-head', role: 'row' },
      h('span', { role: 'columnheader' }, 'Line'), h('span', { role: 'columnheader' }, 'League'),
      h('span', { role: 'columnheader' }, 'Odds'), h('span', { role: 'columnheader' }, 'Slip')),
    ...shown.map((work, index) => {
      const add = h('button', { type: 'button', class: 'add', 'data-add': work.id, 'aria-label': `Add ${work.title} to slip`, 'aria-pressed': String(slip.has(work.id)) }, slip.has(work.id) ? '✓' : '+');
      add.addEventListener('click', () => toggle(work.id));
      const name = h('button', { type: 'button', class: 'line-name' }, h('b', {}, work.title), h('span', {}, work.summary));
      name.addEventListener('click', () => openDetail(work.id));
      return h('div', { class: 'board-row', role: 'row', style: `--i:${index}` },
        h('span', { role: 'cell' }, name),
        h('span', { role: 'cell', class: 'league' }, leagueCode[work.group]),
        h('span', { role: 'cell', class: 'odds' }, oddsFor(work.title)),
        h('span', { role: 'cell' }, add));
    }),
    shown.length ? '' : h('p', { class: 'dim empty' }, 'No lines match.'),
  );
}

const tabs = h('div', { class: 'tabs', role: 'tablist', 'aria-label': 'Leagues' },
  (['All', ...groups] as const).map((name) => {
    const tab = h('button', { type: 'button', role: 'tab', 'aria-selected': String(name === 'All') }, name === 'All' ? 'All' : leagueCode[name]);
    tab.addEventListener('click', () => {
      league = name;
      tabs.querySelectorAll('[role=tab]').forEach((node) => node.setAttribute('aria-selected', String(node === tab)));
      renderBoard();
    });
    return tab;
  }));
const search = h('input', { type: 'search', placeholder: 'Search lines', 'aria-label': 'Search projects' });
search.addEventListener('input', () => {
  query = search.value.trim().toLowerCase();
  renderBoard();
});

// ---------- stat leaders (numbers already published on the site) ----------
const leaders = [
  { value: '922', label: 'clinical isolates compared', note: 'TB and diabetes study' },
  { value: '4,018', label: 'H37Rv genes catalogued', note: 'MtbScope' },
  { value: '288', label: 'stats and TB lessons', note: 'Simplfy' },
  { value: '1st', label: 'Tidal Hackathon', note: 'Alpha' },
  { value: '2nd / 50', label: 'TAMU Datathon', note: 'AI investigation' },
  { value: `${works.length}`, label: 'projects shipped', note: 'on this board' },
];

// ---------- box score ----------
const boxScore = h('table', { class: 'box' },
  h('caption', {}, 'Career box score'),
  h('thead', {}, h('tr', {}, h('th', {}, 'Season'), h('th', {}, 'Team'), h('th', {}, 'Position'), h('th', {}, 'Key line'))),
  h('tbody', {}, experiences.map((item) => {
    const row = h('tr', { tabindex: 0 },
      h('td', { class: 'mono' }, item.period), h('td', {}, item.organization), h('td', {}, item.role), h('td', { class: 'dim' }, item.highlights[0]));
    return row;
  })),
);

// ---------- courts ----------
const regulars = ['Basketball', 'Badminton'].filter((name) => sports.includes(name));
const others = sports.filter((name) => !regulars.includes(name));
const shotLab = works.find((work) => work.title === 'ShotLab');
const still = reducedMotion();

const hoopCourt = h('div', { class: 'court-art', html: `
<svg viewBox="0 0 240 140" role="img" aria-label="A basketball arcing into the hoop on a half court">
  <rect x="2" y="2" width="236" height="136" rx="6" class="floor"/>
  <path d="M238 30h-58v80h58M180 70a24 24 0 0 1 0 0" class="paint"/>
  <rect x="180" y="45" width="58" height="50" class="key"/>
  <path d="M238 8 A 96 96 0 0 0 238 132" class="line"/>
  <circle cx="180" cy="70" r="20" class="line"/>
  <path d="M2 2v136" class="line"/>
  <line x1="222" y1="56" x2="222" y2="84" class="board"/>
  <circle cx="213" cy="70" r="6" class="rim"/>
  <g class="ball">
    <circle r="7" fill="#e8762b" stroke="#5a2a0c" stroke-width="1.2"/>
    <path d="M-7 0h14M0-7v14" stroke="#5a2a0c" stroke-width="1"/>
    ${still ? '' : '<animateMotion dur="2.8s" repeatCount="indefinite" path="M40 112 Q 130 -30 213 66 L 213 76" keyPoints="0;0.92;1;1" keyTimes="0;0.7;0.78;1" calcMode="linear"/>'}
  </g>
  ${still ? '<g transform="translate(150 30)"><circle r="7" fill="#e8762b" stroke="#5a2a0c" stroke-width="1.2"/></g>' : ''}
</svg>` });

const shuttleCourt = h('div', { class: 'court-art', html: `
<svg viewBox="0 0 240 140" role="img" aria-label="A shuttlecock going back and forth over a badminton net">
  <rect x="2" y="2" width="236" height="136" rx="6" class="floor alt"/>
  <rect x="12" y="14" width="216" height="112" class="line"/>
  <path d="M12 26h216M12 114h216M64 14v112M176 14v112M12 70h52M176 70h52" class="line thin"/>
  <line x1="120" y1="6" x2="120" y2="134" class="net"/>
  <g class="shuttle">
    <path d="M0 0 L-12 -6 L-12 6 Z" fill="#fff" stroke="#9aa3ad" stroke-width=".8"/>
    <circle cx="2" r="3.4" fill="#f4efe3" stroke="#9aa3ad" stroke-width=".8"/>
    ${still ? '' : '<animateMotion dur="2.4s" repeatCount="indefinite" path="M40 96 Q 120 10 200 50" keyPoints="0;1;0" keyTimes="0;0.5;1" calcMode="linear" rotate="auto"/>'}
  </g>
  ${still ? '<g transform="translate(120 40)"><circle r="4" fill="#f4efe3" stroke="#9aa3ad"/></g>' : ''}
</svg>` });

const courts = h('section', { class: 'courts', 'aria-labelledby': 'courts' },
  h('h2', { id: 'courts' }, 'Off the clock'),
  h('p', { class: 'dim' }, `I play ${regulars.join(' and ').toLowerCase()} a lot.`),
  h('div', { class: 'court-grid' },
    h('figure', { class: 'court-card' }, hoopCourt,
      h('figcaption', {}, h('b', {}, 'Basketball'),
        shotLab?.href ? h('span', {}, ' · Related build: ', h('a', { href: shotLab.href, ...externalAttrs(shotLab.href) }, 'ShotLab'), `, ${shotLab.summary.charAt(0).toLowerCase()}${shotLab.summary.slice(1)}`) : null)),
    h('figure', { class: 'court-card' }, shuttleCourt,
      h('figcaption', {}, h('b', {}, 'Badminton'), h('span', {}, ' · The other one I play a lot.'))),
  ),
);

// ---------- layout ----------
export interface MountOptions {
  /** Called instead of following the plain-version link, when the page is one mode of the main portfolio. */
  onPlain?: () => void;
}

export function mount(app: HTMLElement, options: MountOptions = {}) {
  const plain = h('a', { href: '/portfolio/' }, options.onPlain ? 'Boring mode' : 'Plain version');
  if (options.onPlain) plain.addEventListener('click', (event) => { event.preventDefault(); options.onPlain?.(); });
  app.append(
    h('header', { class: 'mast' },
      h('a', { class: 'logo', href: '/' }, 'harsh', h('span', {}, '.bet')),
      h('nav', {}, links.map((link) => h('a', { href: link.href, ...externalAttrs(link.href) }, link.label))),
    ),
    ticker,
    h('section', { class: 'hero' },
      h('div', {},
        h('p', { class: 'eyebrow' }, 'Featured matchup'),
        h('h1', {}, profile.name, h('span', { class: 'vs' }, 'vs.'), 'M. tuberculosis'),
        h('p', { class: 'lede' }, profile.thesis),
        h('p', { class: 'dim' }, `${profile.role} · ${profile.lab}`),
      ),
      h('div', { class: 'scorebug', 'aria-label': 'Research summary' },
        h('p', { class: 'eyebrow' }, h('span', { class: 'live-dot' }), 'In progress'),
        ...researchStudies.map((study) => h('div', { class: 'bug-row' }, h('b', {}, study.heading), h('span', {}, study.copy.split('. ')[0].replace(/\.?$/, '.')))),
        h('p', { class: 'mono small' }, `${manuscript.status}: ${manuscript.title}`),
      ),
    ),
    h('section', { class: 'leaders', 'aria-label': 'Stat leaders' },
      leaders.map((item) => h('div', { class: 'leader' }, h('b', {}, item.value), h('span', {}, item.label), h('small', {}, item.note)))),
    h('div', { class: 'main-grid' },
      h('section', { 'aria-labelledby': 'lines' },
        h('div', { class: 'board-top' }, h('h2', { id: 'lines' }, 'Today’s lines'), search),
        tabs, board,
        h('p', { class: 'fine' }, 'Odds are decoration made from each project’s name. Nothing on this page takes a bet.'),
      ),
      h('aside', { class: 'slip', 'aria-labelledby': 'slip' },
        h('h2', { id: 'slip' }, 'Slip ', slipCount),
        slipNote, slipList,
        h('div', { class: 'row' }, shareButton, clearButton),
      ),
    ),
    h('section', {}, boxScore),
  courts,
    h('section', { class: 'scouting' },
      h('h2', {}, 'Scouting report'),
      h('div', { class: 'scout-grid' },
        h('div', {}, h('h3', {}, 'Education'), ...profile.education.map((item) => h('p', {}, item.program, h('br', {}), h('span', { class: 'dim' }, item.detail)))),
        h('div', {}, h('h3', {}, 'Plays'), h('p', {}, h('b', {}, regulars.join(' · ')), others.length ? ` · ${others.join(' · ')}` : '')),
        h('div', {}, h('h3', {}, 'Contact'), h('p', {}, profile.contact), h('p', { class: 'row' }, links.map((link) => h('a', { href: link.href, ...externalAttrs(link.href) }, link.label)))),
      ),
    ),
    h('footer', {}, plain, ' · ', h('a', { href: '/apps/' }, 'All apps'), ' · ', h('a', { href: '/' }, 'harsh.bet')),
    detail,
  );

  new URL(location.href).searchParams.get('slip')?.split(',').forEach((id) => {
    if (works.some((work) => work.id === id)) slip.add(id);
  });
  renderBoard();
  syncSlip();
}
