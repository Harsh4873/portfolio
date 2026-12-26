export interface Experience {
  period: string;
  role: string;
  organization: string;
  kind: string;
  summary: string;
  highlights: string[];
  tools: string[];
}

export interface Topic {
  heading: string;
  copy: string;
}

export interface TeamProject {
  title: string;
  kicker: string;
  summary: string;
  tools: string[];
  link?: string;
}

export interface Education {
  program: string;
  detail: string;
}

export interface ProfileLink {
  label: string;
  href: string;
}

export interface Project {
  title: string;
  href: string;
  image: string;
  imageAlt: string;
  summary: string;
  detail: string;
  tools: string[];
}

export interface NewsItem {
  date: string;
  kind: string;
  title: string;
  copy: string;
}

export interface Course {
  code: string;
  title: string;
  term: string;
}

export const profile = {
  name: 'Harsh Dave',
  mark: 'HD',
  kicker: 'Computational genomics and software',
  role: 'Graduate research assistant',
  degree: 'M.S. student in Computer Science at Texas A&M. Research assistant in the Ioerger Lab.',
  thesis:
    'I use statistical models and genomic data to study how tuberculosis bacteria evolve and respond to antibiotics.',
  summary:
    'I also build software: a browser for tuberculosis genes, a paper reader, and sports forecasts that get graded in public.',
  advisor: 'Thomas R. Ioerger',
  lab: 'Ioerger Lab, Texas A&M University',
  labHref: 'https://people.engr.tamu.edu/ioerger/index.html',
  education: [
    {
      program: 'B.S. in Computer Science and B.S. in Statistics, 2026',
      detail: 'Summa Cum Laude',
    },
    {
      program: 'M.S. in Computer Science',
      detail: 'Expected May 2028',
    },
  ] satisfies Education[],
  links: [
    { label: 'Resume', href: '/portfolio/resume.pdf' },
    { label: 'CV', href: '/portfolio/cv.pdf' },
    { label: 'LinkedIn', href: 'https://www.linkedin.com/in/hdav' },
    { label: 'GitHub', href: 'https://github.com/Harsh4873' },
    { label: 'Devpost', href: 'https://devpost.com/hdav3228' },
    { label: 'Email', href: 'mailto:hdav4873@gmail.com' },
  ] satisfies ProfileLink[],
  portrait: '/portfolio/portrait.jpg',
  portraitFallback: '/portfolio/portrait.svg',
  researchLead:
    'My work in the Ioerger Lab focuses on positive selection and antibiotic response in Mycobacterium tuberculosis. I build analysis pipelines to compare selection across bacterial lineages and patient cohorts, and model gene fitness under rifampicin treatment.',
  contact: 'Email is the best way to reach me.',
};

export const news: NewsItem[] = [
  {
    date: 'Dec 2026',
    kind: 'Research',
    title: 'Tuberculosis and diabetes preprint',
    copy: 'First-author paper with Shatby, Smith, and Ioerger, posted to bioRxiv and under review.',
  },
  {
    date: 'Jun 2026',
    kind: 'Lab',
    title: 'Joined the Ioerger Lab',
    copy: 'Graduate research assistant in computational genomics.',
  },
  {
    date: 'May 2026',
    kind: 'Degree',
    title: 'B.S. degrees in Computer Science and Statistics',
    copy: 'Summa Cum Laude. Started the M.S. in Computer Science afterward.',
  },
  {
    date: 'Spring 2026',
    kind: 'Teaching',
    title: 'Teaching assistant, CSCE 111',
    copy: 'Java and object-oriented programming.',
  },
  {
    date: 'Aug – Dec 2025',
    kind: 'Engineering',
    title: 'Amazon-sponsored capstone',
    copy: 'A breach-data platform built with two teammates.',
  },
  {
    date: '2025',
    kind: 'Hackathon',
    title: 'Alpha, 1st place at Tidal Hackathon',
    copy: 'A math-learning app that calls several AI models and math tools.',
  },
  {
    date: '2024',
    kind: 'Hackathon',
    title: '2nd of 50 teams at TAMU Datathon',
    copy: 'A prompt-engineering challenge using web scraping and AI tools.',
  },
];

export const manuscript = {
  status: 'Preprint, under review',
  authors: 'Dave, H., Shatby, A., Smith, M., and Ioerger, T. R.',
  title: 'Differential Bayesian analysis of genomic sequences identifies M. tuberculosis genes under positive selection in TB patients with diabetes.',
  link: { label: 'Read it on bioRxiv', href: 'https://doi.org/10.64898/2026.12.06.771756' },
};

export interface ResearchCode {
  name: string;
  href: string;
  copy: string;
  source?: { label: string; href: string };
}

export const researchStudies: Topic[] = [
  {
    heading: 'Selection across lineages',
    copy: 'Compare lineages L1–L4 using Bayesian estimates of dN/dS, a measure of evolutionary selection. GenomegaMap posterior samples capture uncertainty in each estimate.',
  },
  {
    heading: 'TB and diabetes',
    copy: 'Developed a Bayesian comparison pipeline using DPD (difference in posterior distributions) to estimate the probability of higher gene-level dN/dS in one patient cohort than the other. Compared 922 clinical isolates: 178 from patients with diabetes and 744 without. PAML/codeml and pN/pS analyses produced concordant findings.',
  },
  {
    heading: 'Rifampicin response',
    copy: 'Fit gene-level linear models to transposon-sequencing (TnSeq) fitness data and use likelihood-ratio tests to assess gene responses to rifampicin treatment.',
  },
];

export const researchCode: ResearchCode[] = [
  {
    name: 'MtbScope',
    href: 'https://harsh.bet/genes/',
    copy: 'Search by Rv number, symbol, or product, and compare up to eight genes. The catalog, annotations, operons, membrane topology, and selection plots are assembled from the TB Genome Portal.',
    source: { label: 'TB Genome Portal', href: 'https://orca2.tamu.edu/U19/' },
  },
  {
    name: 'GenomegaMap',
    href: 'https://github.com/danny-wilson/genomegaMap',
    copy: 'Bayesian inference of dN/dS. I use its MCMC posterior samples for comparisons across lineages and patient cohorts.',
  },
  {
    name: 'PAML / codeml',
    href: 'https://github.com/abacus-gene/paml',
    copy: 'An independent comparison for the genomic selection analysis, using codon models and likelihood-ratio tests.',
  },
  {
    name: 'pN/pS and codeml inputs',
    href: 'https://github.com/ioerger/TB_diabetes_positive_selection',
    copy: 'Analysis code for the diabetes comparison: counts nonsynonymous and synonymous variants and prepares alignments and trees for codeml.',
  },
  {
    name: 'TTN-Fitness',
    href: 'https://github.com/ioerger/TTN-Fitness',
    copy: 'Fitness analysis of Himar1 transposon-sequencing data, used in the rifampicin work.',
  },
  {
    name: 'TRANSIT',
    href: 'https://github.com/ioerger/transit',
    copy: 'The Ioerger Lab toolkit for TnSeq and related sequencing experiments.',
  },
];

export const coursework: Course[] = [
  { code: 'CSCE 671', title: 'Computer-Human Interaction', term: 'Fall 2026' },
  { code: 'CSCE 627', title: 'Theory of Computability', term: 'Fall 2026' },
];

export const experiences: Experience[] = [
  {
    period: 'Jun 2026 - present',
    role: 'Graduate Assistant Research (Computational Genomics)',
    organization: 'Ioerger Lab, Texas A&M University',
    kind: 'Research',
    summary:
      'I compare M. tuberculosis genomes across lineages and patient groups, and model how genes respond to rifampicin.',
    highlights: [
      'Built Python pipelines for Bayesian dN/dS analysis with GenomegaMap across M. tuberculosis lineages L1–L4.',
      'Developed a Bayesian comparison pipeline using DPD (difference in posterior distributions) to estimate the probability of higher gene-level dN/dS in one cohort than the other, comparing 922 clinical isolates (178 from patients with diabetes; 744 without).',
      'Corroborated selection findings through PAML/codeml and pN/pS analyses, obtaining concordant results across all three methods.',
      'Modeled gene-level fitness under rifampicin treatment using TnSeq data, linear models, and likelihood-ratio tests.',
    ],
    tools: ['Python', 'Slurm', 'TnSeq', 'GenomegaMap', 'PAML / codeml'],
  },
  {
    period: 'Aug - Dec 2025',
    role: 'Software Engineering Capstone',
    organization: 'Amazon-sponsored, Texas A&M University',
    kind: 'Applied AI',
    summary:
      'With two teammates, built a platform that collects breach data, pulls out entities and threats with an LLM, and lets analysts search it.',
    highlights: [
      'Ran text collected with Scrapy and Tor through a LangChain and Gemini pipeline that extracts entities and labels threats.',
      'Designed storage and search across AWS S3, MongoDB, Elasticsearch, Redis, and AWS Neptune.',
      'Built Streamlit and Kibana views for querying breach data by sector and geography.',
    ],
    tools: ['Python', 'AWS', 'LangChain', 'Elasticsearch', 'MongoDB', 'AWS Neptune'],
  },
  {
    period: 'Spring 2026',
    role: 'Teaching Assistant, CSCE 111',
    organization: 'Texas A&M University',
    kind: 'Teaching',
    summary: 'Helped students learn Java and object-oriented programming in lab, and reviewed their weekly work.',
    highlights: [
      'Worked through assignments and debugging with students.',
      'Reviewed weekly submissions and explained bugs with questions and small code examples.',
    ],
    tools: ['Java', 'Object-oriented programming'],
  },
  {
    period: 'Jan - May 2025',
    role: 'Undergraduate Researcher',
    organization: 'UrbanResilience.AI Lab, Texas A&M University',
    kind: 'Data',
    summary: 'Built Python pipelines that combine air-quality sensor data with scraped wildfire data for Los Angeles.',
    highlights: [
      'Joined air-quality APIs with scraped wildfire data ahead of the modeling stage.',
      'Handled differences in data formats, coverage, timing, and missing values.',
    ],
    tools: ['Python', 'APIs', 'Web scraping'],
  },
  {
    period: 'May - Aug 2024',
    role: 'AI Engineering Intern',
    organization: 'Videomagic, remote',
    kind: 'Industry',
    summary: 'Tested models that detect AI-generated video and built the APIs around them.',
    highlights: [
      'Evaluated PyTorch and Hugging Face video-detection models frame by frame to see where they failed.',
      'Built authenticated APIs with Feathers.js, MySQL, Knex, Auth0, and JWT.',
      'Shipped AI features associated with a 15% lift in engagement.',
    ],
    tools: ['PyTorch', 'Hugging Face', 'TypeScript', 'MySQL', 'Auth0'],
  },
  {
    period: 'Early undergraduate',
    role: 'Cloud Team Research Member',
    organization: 'SpaceCraft VR, College Station',
    kind: 'Cloud',
    summary: 'Automated cloud infrastructure for simulation work on an eight-person research team.',
    highlights: [
      'Automated setup and deployment for the research platform.',
      'Helped build a React and TypeScript sandbox and secured sign-in with Auth0.',
    ],
    tools: ['React', 'TypeScript', 'Cloud infrastructure', 'Auth0'],
  },
];

export const projects: Project[] = [
  {
    title: 'MtbScope',
    href: '/genes/',
    image: '/portfolio/project-captures/mtbscope.png',
    imageAlt: 'Map of the 4,018 genes on the circular H37Rv chromosome, with forward and reverse strands on separate rings.',
    summary: 'Look up any of the 4,018 protein-coding genes in M. tuberculosis H37Rv, read the papers on it, and compare up to eight genes side by side.',
    detail: 'Annotations, operons, membrane topology, and selection plots come from the TB Genome Portal. Papers are searched live on Europe PMC, PubMed, UniProt, and OpenAlex.',
    tools: ['React', 'TypeScript', 'Europe PMC', 'PubMed'],
  },
  {
    title: 'Paper reader',
    href: '/research/',
    image: '/portfolio/project-captures/paper-reader.png',
    imageAlt: 'For a list of 63 papers, Europe PMC alone gave full text for 23. Adding NCBI raised that to 32.',
    summary: 'Paste a PMID, DOI, or a whole reference list and read each paper with its summary, findings, tables, and references beside the text.',
    detail: 'Full text comes from Europe PMC, then NCBI, and PDFs are read in the browser. Hard passages are rewritten in simpler words on the device; a Texas A&M AI key adds answers about the paper.',
    tools: ['React', 'TypeScript', 'PDF.js', 'LLM question answering'],
  },
  {
    title: 'Simulator',
    href: '/simulator/',
    image: '/portfolio/project-captures/simulator.png',
    imageAlt: 'Simulated margin ranges and final results for 35 college basketball games on December 21 and 22, 2026. 27 finished inside the range.',
    summary: 'Plays NBA, NFL, NHL, and major-conference college basketball games 10,000 times each from this season’s box scores, then shows win chances, score ranges, and player projections.',
    detail: 'Forecasts are saved before the game and checked against the result. No betting line goes into the model.',
    tools: ['TypeScript', 'Monte Carlo simulation', 'GitHub Actions'],
  },
  {
    title: 'PickLedger',
    href: '/pickledger/',
    image: '/portfolio/project-captures/pickledger.png',
    imageAlt: 'Forecast chance against how often it happened, for 24,217 graded forecasts. The points sit close to the diagonal and fall below it above 80%.',
    summary: 'Eleven game models and five player-prop models. Game forecasts are written to a ledger before the start and graded afterward.',
    detail: 'Grading runs every 15 minutes. Forecasts are scored with Brier, log loss, and calibration error.',
    tools: ['Python', 'scikit-learn', 'TypeScript', 'GitHub Actions'],
  },
  {
    title: 'ShotLab',
    href: '/shotlab/',
    image: '/portfolio/project-captures/shotlab.png',
    imageAlt: 'Diagram of a jump shot at load and at release, marking the knee, hip, and elbow angles, torso lean, and drift that ShotLab measures.',
    summary: 'Film a jump shot and get the angles, timing, and drift. The video never leaves the phone.',
    detail: 'MediaPipe finds 33 body landmarks in each frame. ShotLab picks out the load, release, and landing, then compares makes with misses.',
    tools: ['TypeScript', 'MediaPipe'],
  },
  {
    title: 'Radar',
    href: '/radar/',
    image: '/portfolio/project-captures/radar.png',
    imageAlt: 'Guaranteed hourly pay for 54 open research studies at Texas A&M on December 22, 2026. The median is $20.',
    summary: 'What’s on at Texas A&M, and which paid research studies are worth the time.',
    detail: 'A scheduled job collects events and studies twice a day and merges duplicates. Studies rank by guaranteed pay per hour.',
    tools: ['Astro', 'TypeScript', 'GitHub Actions'],
  },
  {
    title: 'Ledger',
    href: '/ledger/',
    image: '/portfolio/project-captures/ledger.png',
    imageAlt: 'Ledger dashboard showing cashflow totals, a spending donut chart by folder, six-month income versus expense bars, and benchmark price cards.',
    summary: 'Seven-tab personal cashflow app with spending folders, grocery price book, shopping basket, gas log, and official retail benchmarks.',
    detail: 'Includes budget alerts, daily burn and safe-to-spend KPIs, quick-paste receipts, dedicated Gas & Fuel leaderboard with EIA benchmark overlays, weekday and net-trend charts, live ECB exchange rates, and Open Food Facts lookup.',
    tools: ['React', 'TypeScript', 'Firebase', 'FRED'],
  },
  {
    title: 'Stage',
    href: '/stage/',
    image: '/portfolio/project-captures/stage.png',
    imageAlt: 'Stage studio preview showing camera framing guides, a timer pill, a slide card, and a golden Star Wars style teleprompter crawl along the bottom.',
    summary: 'Five-tab camera teleprompter with a 60/40 Split Call default, Star Wars crawl, rolling captions, slide deck manager, and pacing coach.',
    detail: 'Features a readability editor with cue insertion and long-sentence warnings, local slide image attachments, PowerPoint speaker-note import, codec diagnostics, and an in-browser takes library without uploading clips.',
    tools: ['React', 'TypeScript', 'MediaRecorder', 'JSZip'],
  },
  {
    title: 'Convert',
    href: '/convert/',
    image: '/portfolio/project-captures/convert.png',
    imageAlt: 'Convert interface showing raw scientific text output on the left and a formatted multi-column Excel workbook preview with a summary sheet on the right.',
    summary: 'Five-tab zero-upload converter turning .txt, .tsv, .log, Markdown, and JSONL outputs into styled multi-sheet .xlsx workbooks.',
    detail: 'Auto-detects delimiters, offers column profiling with leading-zero safety, runs non-destructive dedupe/regex/split/merge rules, saves syncable presets, and writes Excel files completely in browser memory.',
    tools: ['React', 'TypeScript', 'ExcelJS', 'Firebase'],
  },
];

export const teamProjects: TeamProject[] = [
  {
    title: 'Alpha',
    kicker: 'Tidal Hackathon 2025, 1st place',
    summary:
      'A math-learning app that calls Gemini, Claude, and other models alongside Desmos, Manim, and Wolfram Alpha. Normalizing and validating their outputs cut tool-call failures from 25% to 6%.',
    tools: ['React', 'TypeScript', 'LLM tool calling'],
    link: 'https://devpost.com/software/alpha-ek9j1u',
  },
  {
    title: 'Statistics capstone',
    kicker: 'STAT 482, spring 2026',
    summary:
      'Modeled more than 702,000 MLB pitches with a generalized linear mixed model, using random effects and pitch-sequencing features. Team of four.',
    tools: ['Generalized linear mixed models'],
  },
  {
    title: 'Sign Sense',
    kicker: 'Hackathon',
    summary:
      'Sign-language practice with a camera. The team trained a YOLOv5 model on SageMaker and served it through FastAPI to a Svelte app.',
    tools: ['YOLOv5', 'SageMaker', 'Svelte', 'FastAPI'],
    link: 'https://devpost.com/software/sign-sensor',
  },
  {
    title: 'ProfFinder',
    kicker: 'HowdyHack',
    summary: 'Class and professor search over a Texas A&M course database put together in 24 hours.',
    tools: ['SQL', 'JavaScript'],
    link: 'https://devpost.com/software/prof-finder',
  },
  {
    title: 'Point of sale system',
    kicker: 'Scrum lead',
    summary: 'Ordering, inventory, and analytics with accessible customer screens and OAuth2 sign-in.',
    tools: ['React', 'PostgreSQL', 'AWS', 'OAuth2'],
  },
];

export const sports = [
  'Strength training',
  'Badminton',
  'Soccer',
  'Basketball',
  'Boxing',
  'Swimming',
  'Cricket',
];
