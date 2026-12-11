import './style.css';
import {
  coursework,
  experiences,
  externalAttrs,
  h,
  links,
  manuscript,
  mountSwitcher,
  news,
  profile,
  reducedMotion,
  researchCode,
  researchStudies,
  sports,
  works,
} from '../shared';

type Line = string | Node;

const slug = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');

// ---------- virtual filesystem ----------
interface FileNode { kind: 'file'; read: () => Line[]; href?: string }
interface DirNode { kind: 'dir'; children: Record<string, FileNode | DirNode> }

function link(href: string, text = href) {
  return h('a', { href, ...externalAttrs(href) }, text);
}

function wrap(text: string, width = 78) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let line = '';
  words.forEach((word) => {
    if ((line + ' ' + word).trim().length > width) {
      lines.push(line);
      line = word;
    } else {
      line = (line + ' ' + word).trim();
    }
  });
  if (line) lines.push(line);
  return lines;
}

const projectFiles: Record<string, FileNode> = {};
works.forEach((work) => {
  projectFiles[`${slug(work.title)}.md`] = {
    kind: 'file',
    href: work.href,
    read: () => [
      h('span', { class: 'hl' }, `# ${work.title}`),
      `group: ${work.group}${work.kicker ? ` · ${work.kicker}` : ''}`,
      '',
      ...wrap(work.summary),
      '',
      ...wrap(work.detail),
      '',
      `tools: ${work.tools.join(', ')}`,
      work.href ? h('span', {}, 'run: ', h('span', { class: 'cmd' }, `open ${slug(work.title)}`), '  or  ', link(work.href)) : '',
    ],
  };
});

const researchFiles: Record<string, FileNode> = {};
researchStudies.forEach((study) => {
  researchFiles[`${slug(study.heading)}.md`] = { kind: 'file', read: () => [h('span', { class: 'hl' }, `# ${study.heading}`), '', ...wrap(study.copy)] };
});
researchFiles['manuscript.txt'] = { kind: 'file', read: () => [`[${manuscript.status}]`, ...wrap(`${manuscript.authors} ${manuscript.title}`)] };
researchFiles['methods.txt'] = {
  kind: 'file',
  read: () => researchCode.flatMap((item) => [h('span', {}, h('span', { class: 'hl' }, item.name), '  ', link(item.href)), ...wrap(item.copy).map((line) => `  ${line}`), '']),
};

const fs: DirNode = {
  kind: 'dir',
  children: {
    'about.txt': {
      kind: 'file',
      read: () => [
        h('span', { class: 'hl' }, profile.name),
        `${profile.role} · ${profile.lab}`,
        '',
        ...wrap(profile.thesis),
        ...wrap(profile.summary),
        '',
        ...profile.education.map((item) => `${item.program} (${item.detail})`),
        '',
        `outside work: ${sports.join(', ')}`,
      ],
    },
    'links.txt': { kind: 'file', read: () => links.map((item) => h('span', {}, `${item.label.padEnd(10)} `, link(item.href))) },
    'resume.pdf': { kind: 'file', href: '/portfolio/resume.pdf', read: () => ['binary file. try: open resume.pdf'] },
    'cv.pdf': { kind: 'file', href: '/portfolio/cv.pdf', read: () => ['binary file. try: open cv.pdf'] },
    'changelog.txt': { kind: 'file', read: () => news.map((item) => `${item.date.padEnd(16)} ${item.title}`) },
    'courses.txt': { kind: 'file', read: () => coursework.flatMap((course) => [h('span', { class: 'hl' }, `${course.code}  ${course.title}`), ...wrap(course.description).map((line) => `  ${line}`), '']) },
    research: { kind: 'dir', children: researchFiles },
    projects: { kind: 'dir', children: projectFiles },
  },
};

let cwd: string[] = [];

function resolvePath(path = ''): { node: FileNode | DirNode; parts: string[] } | null {
  let parts = path.startsWith('~') || path.startsWith('/') ? [] : [...cwd];
  path.replace(/^~\/?|^\//, '').split('/').filter(Boolean).forEach((part) => {
    if (part === '..') parts.pop();
    else if (part !== '.') parts.push(part);
  });
  let node: FileNode | DirNode = fs;
  for (const part of parts) {
    if (node.kind !== 'dir' || !(part in node.children)) return null;
    node = node.children[part];
  }
  return { node, parts };
}

const prompt = () => `harsh@tamu:${cwd.length ? `~/${cwd.join('/')}` : '~'}$`;

// ---------- slurm queue ----------
function squeue(all: boolean) {
  const rows = experiences.map((item, index) => {
    const running = /present/i.test(item.period);
    return {
      id: String(4873000 + experiences.length - index),
      partition: item.kind.toLowerCase().replace(/[^a-z]/g, '').slice(0, 9),
      name: item.role.replace(/[^A-Za-z0-9]+/g, '_').slice(0, 18),
      state: running ? 'R' : 'CD',
      time: item.period,
      org: item.organization,
    };
  });
  const shown = all ? rows : rows.filter((row) => row.state === 'R');
  const header = `${'JOBID'.padEnd(9)}${'PARTITION'.padEnd(11)}${'NAME'.padEnd(20)}${'ST'.padEnd(4)}TIME`;
  return [
    h('span', { class: 'dim' }, header),
    ...shown.map((row) => h('span', {},
      row.id.padEnd(9), row.partition.padEnd(11), row.name.padEnd(20),
      h('span', { class: row.state === 'R' ? 'ok' : 'dim' }, row.state.padEnd(4)), row.time)),
    all ? '' : h('span', { class: 'dim' }, `${rows.length - shown.length} completed jobs hidden. try: sacct`),
  ];
}

function scontrol(id: string): Line[] {
  const index = experiences.length - (Number(id) - 4873000);
  const item = experiences[index];
  if (!item) return [`slurm_load_jobs error: Invalid job id specified: ${id}`];
  return [
    h('span', { class: 'hl' }, `JobId=${id} JobName=${item.role}`),
    `   Organization=${item.organization}`,
    `   Period=${item.period} Partition=${item.kind}`,
    '',
    ...wrap(item.summary).map((line) => `   ${line}`),
    '',
    ...item.highlights.flatMap((line) => wrap(`- ${line}`, 74).map((part, partIndex) => `   ${partIndex ? '  ' : ''}${part}`)),
    '',
    `   Gres=${item.tools.join(',')}`,
  ];
}

// ---------- neofetch ----------
const art = [
  '  ██╗  ██╗██████╗ ',
  '  ██║  ██║██╔══██╗',
  '  ███████║██║  ██║',
  '  ██╔══██║██║  ██║',
  '  ██║  ██║██████╔╝',
  '  ╚═╝  ╚═╝╚═════╝ ',
];
function neofetch(): Line[] {
  const info: [string, string][] = [
    ['', `harsh@tamu`],
    ['', '──────────'],
    ['Role', profile.role],
    ['Lab', profile.lab],
    ['Degree', profile.degree],
    ['Organism', 'M. tuberculosis H37Rv'],
    ['Methods', 'Bayesian dN/dS, TnSeq, codeml'],
    ['Projects', `${works.length} (ls projects)`],
    ['Latest', news[0] ? `${news[0].title} (${news[0].date})` : ''],
  ];
  return info.map(([key, value], index) => h('span', {},
    h('span', { class: 'art' }, (art[index] ?? '').padEnd(22)),
    key ? h('span', { class: 'hl' }, `${key}: `) : '',
    value));
}

// ---------- commands ----------
const themes = ['phosphor', 'amber', 'maroon', 'paper'] as const;
const manual: Record<string, string> = {
  help: 'list commands',
  ls: 'list a directory · ls projects',
  cd: 'change directory · cd research',
  cat: 'print a file · cat about.txt',
  open: 'open a project or file · open mtbscope',
  grep: 'search everything · grep bayesian',
  tree: 'show the whole filesystem',
  squeue: 'jobs running now (current roles)',
  sacct: 'all jobs, including completed ones',
  scontrol: 'job details · scontrol show job 4873006',
  neofetch: 'system summary',
  theme: `switch colours · theme ${themes.join('|')}`,
  history: 'previous commands',
  clear: 'clear the screen',
  whoami: 'who you are, as far as this shell knows',
};

function listDir(dir: DirNode): Line[] {
  const names = Object.entries(dir.children).map(([name, child]) => child.kind === 'dir'
    ? h('button', { type: 'button', class: 'dir', 'data-run': `cd ${name} && ls` }, `${name}/`)
    : h('button', { type: 'button', class: 'file', 'data-run': name.endsWith('.pdf') ? `open ${name}` : `cat ${name}` }, name));
  return [h('span', { class: 'ls' }, ...names)];
}

function tree(dir: DirNode, depth = 0): Line[] {
  return Object.entries(dir.children).flatMap(([name, child]) => [
    `${'│   '.repeat(depth)}├── ${name}${child.kind === 'dir' ? '/' : ''}`,
    ...(child.kind === 'dir' ? tree(child, depth + 1) : []),
  ]);
}

function grep(term: string): Line[] {
  if (!term) return ['usage: grep <term>'];
  const needle = term.toLowerCase();
  const hits: Line[] = [];
  const walk = (dir: DirNode, path: string) => {
    Object.entries(dir.children).forEach(([name, child]) => {
      const full = `${path}${name}`;
      if (child.kind === 'dir') return walk(child, `${full}/`);
      child.read().forEach((line) => {
        const text = typeof line === 'string' ? line : line.textContent ?? '';
        const at = text.toLowerCase().indexOf(needle);
        if (at === -1) return;
        hits.push(h('span', {},
          h('button', { type: 'button', class: 'file', 'data-run': `cat ${full}` }, full), ': ',
          text.slice(0, at), h('mark', {}, text.slice(at, at + term.length)), text.slice(at + term.length)));
      });
    });
  };
  walk(fs, '~/');
  return hits.length ? hits.slice(0, 30) : [`grep: no matches for "${term}"`];
}

const history: string[] = [];

function run(raw: string): Line[] {
  const [command, ...args] = raw.trim().split(/\s+/);
  const arg = args.join(' ');
  switch (command) {
    case '': return [];
    case 'help': return [
      ...Object.entries(manual).map(([name, copy]) => h('span', {}, h('button', { type: 'button', class: 'cmd', 'data-run': name }, name.padEnd(10)), ` ${copy}`)),
      '',
      h('span', { class: 'dim' }, 'Tab completes, ↑ ↓ walk history, && chains commands.'),
    ];
    case 'ls': {
      const target = resolvePath(arg);
      if (!target) return [`ls: cannot access '${arg}': No such file or directory`];
      return target.node.kind === 'dir' ? listDir(target.node) : [arg];
    }
    case 'cd': {
      const target = resolvePath(arg || '~');
      if (!target || target.node.kind !== 'dir') return [`cd: ${arg}: Not a directory`];
      cwd = target.parts;
      return [];
    }
    case 'cat': case 'less': case 'more': {
      if (!arg) return [`usage: ${command} <file>`];
      const target = resolvePath(arg) ?? resolvePath(`projects/${arg}`) ?? resolvePath(`projects/${arg}.md`);
      if (!target) return [`${command}: ${arg}: No such file or directory`];
      if (target.node.kind === 'dir') return [`${command}: ${arg}: Is a directory`];
      return target.node.read();
    }
    case 'open': case 'xdg-open': {
      const match = works.find((work) => slug(work.title) === slug(arg.replace(/\.md$/, '')));
      const file = resolvePath(arg);
      const href = match?.href ?? (file?.node.kind === 'file' ? file.node.href : undefined);
      if (!href) return [`open: nothing to open for "${arg}". try: ls projects`];
      window.open(href, href.startsWith('http') ? '_blank' : '_self', 'noopener');
      return [h('span', {}, 'opening ', link(href))];
    }
    case 'grep': case 'rg': return grep(arg);
    case 'tree': return ['~', ...tree(fs)];
    case 'pwd': return [cwd.length ? `/home/harsh/${cwd.join('/')}` : '/home/harsh'];
    case 'squeue': return squeue(false);
    case 'sacct': return squeue(true);
    case 'scontrol': return scontrol(args[args.length - 1] ?? '');
    case 'sbatch': return [`Submitted batch job ${4873000 + Math.floor(Math.random() * 900 + 100)} (it will wait in the queue behind the research)`];
    case 'neofetch': case 'fastfetch': return neofetch();
    case 'whoami': return ['visitor (uid=1000). the owner is harsh: cat about.txt'];
    case 'theme': {
      if (!themes.includes(arg as (typeof themes)[number])) return [`themes: ${themes.join(', ')}`];
      document.documentElement.dataset.theme = arg;
      localStorage.setItem('v3-theme', arg);
      return [`theme set to ${arg}`];
    }
    case 'history': return history.map((item, index) => `${String(index + 1).padStart(4)}  ${item}`);
    case 'echo': return [arg];
    case 'date': return [new Date().toString()];
    case 'man': return manual[arg] ? [`${arg}: ${manual[arg]}`] : [`No manual entry for ${arg || 'nothing'}`];
    case 'sudo': return ['harsh is not in the sudoers file. This incident will be reported to Dr. Ioerger.'];
    case 'rm': return ['rm: refusing to remove anything from a portfolio'];
    case 'exit': case 'logout': return [h('span', {}, 'bye. the plain site is at ', link('/portfolio/'))];
    case 'vim': case 'nano': case 'emacs': return [`${command}: read-only filesystem. try: cat ${arg || 'about.txt'}`];
    case 'clear': screen.replaceChildren(); return [];
    default: return [`${command}: command not found. try: help`];
  }
}

// ---------- terminal UI ----------
const screen = h('div', { class: 'screen', role: 'log', 'aria-live': 'polite' });
const promptLabel = h('span', { class: 'prompt' }, prompt());
const input = h('input', { class: 'input', type: 'text', autocomplete: 'off', autocapitalize: 'off', spellcheck: 'false', 'aria-label': 'Shell command' });
const inputRow = h('label', { class: 'input-row' }, promptLabel, input);
const scroller = h('div', { class: 'term', role: 'application' }, screen, inputRow);

function print(lines: Line[]) {
  lines.forEach((line) => screen.append(h('div', { class: 'line' }, line)));
}

function execute(raw: string, echo = true) {
  if (echo) print([h('span', {}, h('span', { class: 'prompt' }, prompt()), ` ${raw}`)]);
  if (raw.trim()) history.push(raw.trim());
  raw.split('&&').forEach((part) => print(run(part)));
  promptLabel.textContent = prompt();
  scroller.scrollTop = scroller.scrollHeight;
}

let historyIndex = -1;
input.addEventListener('keydown', (event) => {
  if (event.key === 'Enter') {
    execute(input.value);
    input.value = '';
    historyIndex = -1;
  } else if (event.key === 'ArrowUp' && history.length) {
    event.preventDefault();
    historyIndex = historyIndex === -1 ? history.length - 1 : Math.max(0, historyIndex - 1);
    input.value = history[historyIndex];
  } else if (event.key === 'ArrowDown' && historyIndex !== -1) {
    event.preventDefault();
    historyIndex = historyIndex + 1 >= history.length ? -1 : historyIndex + 1;
    input.value = historyIndex === -1 ? '' : history[historyIndex];
  } else if (event.key === 'Tab') {
    event.preventDefault();
    complete();
  } else if (event.key === 'l' && event.ctrlKey) {
    event.preventDefault();
    screen.replaceChildren();
  }
});

function complete() {
  const value = input.value;
  const parts = value.split(' ');
  const last = parts[parts.length - 1];
  let options: string[];
  if (parts.length === 1) {
    options = Object.keys(manual).concat(['open', 'pwd', 'echo', 'sbatch']);
  } else if (parts[0] === 'open') {
    options = works.filter((work) => work.href).map((work) => slug(work.title)).concat(['resume.pdf', 'cv.pdf']);
  } else if (parts[0] === 'theme') {
    options = [...themes];
  } else {
    const slash = last.lastIndexOf('/');
    const base = slash === -1 ? '' : last.slice(0, slash + 1);
    const dir = resolvePath(base || '.');
    options = dir && dir.node.kind === 'dir'
      ? Object.entries(dir.node.children).map(([name, child]) => `${base}${name}${child.kind === 'dir' ? '/' : ''}`)
      : [];
  }
  const matches = options.filter((option) => option.startsWith(last));
  if (matches.length === 1) {
    parts[parts.length - 1] = matches[0];
    input.value = parts.join(' ') + (matches[0].endsWith('/') ? '' : ' ');
  } else if (matches.length > 1) {
    print([h('span', {}, h('span', { class: 'prompt' }, prompt()), ` ${value}`), matches.join('   ')]);
    let prefix = matches[0];
    matches.forEach((match) => {
      while (!match.startsWith(prefix)) prefix = prefix.slice(0, -1);
    });
    parts[parts.length - 1] = prefix;
    input.value = parts.join(' ');
    scroller.scrollTop = scroller.scrollHeight;
  }
}

scroller.addEventListener('click', (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-run]');
  if (target) {
    execute(target.dataset.run!);
    input.focus();
    return;
  }
  if (!window.getSelection()?.toString() && !(event.target as HTMLElement).closest('a')) input.focus();
});

const quick = h('nav', { class: 'quick', 'aria-label': 'Quick commands' },
  ['help', 'neofetch', 'ls projects', 'cat about.txt', 'squeue', 'sacct', 'tree', 'theme amber'].map((command) =>
    h('button', { type: 'button', 'data-run': command }, command)));
quick.addEventListener('click', (event) => {
  const target = (event.target as HTMLElement).closest<HTMLElement>('[data-run]');
  if (target) execute(target.dataset.run!);
});

const app = document.getElementById('app')!;
app.append(
  h('div', { class: 'window' },
    h('div', { class: 'titlebar' }, h('span', { class: 'dots' }, h('i', {}), h('i', {}), h('i', {})), h('span', {}, `harsh@tamu: ~ — ${profile.name}`)),
    scroller,
  ),
  quick,
  h('p', { class: 'foot' }, 'Prefer a normal page? ', h('a', { href: '/portfolio/' }, 'harsh.bet/portfolio')),
);

const saved = localStorage.getItem('v3-theme');
if (saved && themes.includes(saved as (typeof themes)[number])) document.documentElement.dataset.theme = saved;

// boot sequence
const boot = [
  '[    0.000000] Booting harsh-os (x86_64) on tamu-grace',
  '[    0.104211] Mounting /home/harsh/research ... ok',
  '[    0.211907] Loading GenomegaMap posterior samples ... ok',
  `[    0.318450] Indexing ${works.length} projects ... ok`,
  '[    0.402113] slurmd: ready',
];
async function start() {
  if (!reducedMotion()) {
    for (const line of boot) {
      print([h('span', { class: 'dim' }, line)]);
      await new Promise((resolve) => setTimeout(resolve, 140));
    }
  }
  print(neofetch());
  print(['', h('span', {}, 'Type ', h('button', { type: 'button', class: 'cmd', 'data-run': 'help' }, 'help'), ' or tap a command below. Everything is clickable.')]);
  input.focus({ preventScroll: true });
}
void start();
mountSwitcher('v3');
