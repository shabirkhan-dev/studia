import coverMesa from '@/shared/assets/cover-mesa.jpg';
import coverDunes from '@/shared/assets/cover-dunes.jpg';
import { STORAGE_KEY } from '@/shared/data/constants';
import { getMondayOfWeek, toIsoDate, formatSessionDateLabel } from '@/shared/utils/dates';
import { sanitizeLibraryState } from '@/shared/utils/state-sanitizer';

export const COVER_MESA = coverMesa;
export const COVER_DUNES = coverDunes;

function offsetIsoDate(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return toIsoDate(d);
}

function offsetDateLabel(daysFromToday) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  return formatSessionDateLabel(d);
}

export function buildDefaultCourses() {
  return [
    { id: 'cs301', name: 'Computer Science', urName: 'کمپیوٹر سائنس', code: 'CS 301', color: '#1d8cf8', eventColor: 'blue', examTitle: 'Midterm', examDate: offsetIsoDate(4), examLabel: 'Midterm · 4d left', subtitle: 'Algorithms, Data Structures & Distributed Systems', urSubtitle: 'الگورتھمز، ڈیٹا اسٹرکچرز اور ڈسٹری بیوٹڈ سسٹمز', cover: COVER_MESA, activeDot: false },
    { id: 'math204', name: 'Linear Algebra', urName: 'لینیئر الجبرا', code: 'MATH 204', color: '#8b5cf6', eventColor: 'lavender', examTitle: 'Final', examDate: offsetIsoDate(7), examLabel: 'Final · 7d left', subtitle: 'Eigenvalues, Vector Spaces & Matrix Decompositions', urSubtitle: 'آئیگن ویلیوز، ویکٹر اسپیسز اور میٹرکس تجزیہ', cover: COVER_DUNES, activeDot: false },
    { id: 'econ105', name: 'Economics', urName: 'معاشیات', code: 'ECON 105', color: '#ef4444', eventColor: 'pink', examTitle: 'Case Exam', examDate: offsetIsoDate(5), examLabel: 'Case Exam · 5d left', subtitle: 'Macroeconomics, Game Theory & Policy Case Studies', urSubtitle: 'میکرو اکنامکس، گیم تھیوری اور پالیسی کیس اسٹڈیز', cover: COVER_DUNES, activeDot: true },
    { id: 'phys210', name: 'Physics', urName: 'طبیعیات', code: 'PHYS 210', color: '#f97316', eventColor: 'orange', examTitle: 'Lab Practical', examDate: offsetIsoDate(2), examLabel: 'Lab Practical · 2d left', subtitle: 'Electromagnetism, Waves & Lab Manuals', urSubtitle: 'برقی مقناطیسیت، موجیں اور لیب مینولز', cover: COVER_MESA, activeDot: false },
    { id: 'thesis', name: 'Research & Thesis', urName: 'تحقیق اور مقالہ', code: 'RES 499', color: '#10b981', eventColor: 'green', examTitle: 'Defense', examDate: offsetIsoDate(18), examLabel: 'Defense · 18d left', subtitle: 'Literature Review, arXiv Papers & Experiment Logs', urSubtitle: 'لٹریچر ریویو، تحقیقی مقالات اور تجرباتی ریکارڈ', cover: COVER_DUNES, activeDot: false },
  ];
}

export const DEFAULT_RESOURCES = [
  { id: 'r1', title: 'MIT 6.006 Dynamic Programming Lecture Notes', courseId: 'cs301', type: 'pdf', url: 'https://ocw.mit.edu/courses/6-006-introduction-to-algorithms/', duration: '35m', pages: '18 pp', due: 'Today', dueStyle: 'blue', flag: 'red', pinned: true, mastered: false, progress: 50, tags: ['#midterm', '#algorithms'], checklist: [{ text: 'Read memoization vs tabulation', done: true }, { text: 'Solve DAG shortest path proof', done: true }, { text: 'Complete Problem Set 4', done: false }], notes: 'DP requires two properties: optimal substructure and overlapping subproblems. Bottom-up tabulation avoids recursion stack overhead.' },
  { id: 'r2', title: 'Designing Data-Intensive Applications — Ch. 5 Replication', courseId: 'cs301', type: 'book', url: 'https://dataintensive.net/', duration: '45m', pages: '32 pp', due: 'Thu, 10 Dec', dueStyle: 'gray', flag: 'orange', pinned: true, mastered: false, progress: 25, tags: ['#systems', '#reading'], checklist: [{ text: 'Leader-based replication', done: true }, { text: 'Replication lag anomalies', done: false }], notes: 'Compare single-leader, multi-leader, and leaderless replication; watch out for read-after-write consistency.' },
  { id: 'r3', title: 'Visualizing Raft Consensus Algorithm (Interactive Guide)', courseId: 'cs301', type: 'link', url: 'https://thesecretlivesofdata.com/raft/', duration: '15m', pages: '', due: '', dueStyle: '', flag: 'none', pinned: false, mastered: true, progress: 100, tags: ['#systems'], checklist: [], notes: 'Raft decomposes consensus into leader election, log replication, and safety via randomized election timeouts.' },
  { id: 'r4', title: 'Graph Traversal & Dijkstra Walkthrough', courseId: 'cs301', type: 'video', url: 'https://www.youtube.com/watch?v=GazC3A4OQTE', duration: '22m', pages: '', due: 'Fri, 11 Dec', dueStyle: 'gray', flag: 'none', pinned: false, mastered: false, progress: 0, tags: ['#midterm'], checklist: [], notes: 'Binary heap gives O((V+E) log V); fails on negative edge weights (use Bellman-Ford instead).' },
  { id: 'r5', title: 'Algorithms Reference Implementations (GitHub Repo)', courseId: 'cs301', type: 'code', url: 'https://github.com/', duration: '20m', pages: '', due: '', dueStyle: '', flag: 'none', pinned: false, mastered: false, progress: 40, tags: ['#lab', '#code'], checklist: [], notes: 'Clean Python implementations of Union-Find, Segment Trees, and Topological Sort.' },

  { id: 'r6', title: '3Blue1Brown — Essence of Linear Algebra (Eigenvectors)', courseId: 'math204', type: 'video', url: 'https://www.3blue1brown.com/topics/linear-algebra', duration: '17m', pages: '', due: 'Today', dueStyle: 'blue', flag: 'orange', pinned: true, mastered: false, progress: 60, tags: ['#exam'], checklist: [], notes: 'Eigenvectors stay on their own span during a linear transformation; eigenvalues are their scaling factors.' },
  { id: 'r7', title: 'SVD & Principal Component Analysis Problem Set 6', courseId: 'math204', type: 'pdf', url: 'https://math.mit.edu/~gs/linearalgebra/', duration: '50m', pages: '9 pp', due: 'Mon, 14 Dec', dueStyle: 'gray', flag: 'red', pinned: false, mastered: false, progress: 20, tags: ['#pset', '#exam'], checklist: [{ text: 'Q1-Q2 Eigenvalue proofs', done: true }, { text: 'Q3-Q4 SVD decomposition', done: false }], notes: 'SVD works for any m×n matrix: A = U Σ V^T where U and V are orthogonal.' },
  { id: 'r8', title: 'Orthogonal Projections Cheat Sheet', courseId: 'math204', type: 'slides', url: 'https://immersivemath.com/ila/', duration: '10m', pages: '4 pp', due: '', dueStyle: '', flag: 'none', pinned: false, mastered: true, progress: 100, tags: ['#cheatsheet'], checklist: [], notes: 'Projection matrix P = A(A^T A)^-1 A^T satisfies P^2 = P and P^T = P.' },

  { id: 'r9', title: 'Game Theory: Nash Equilibrium Case Studies', courseId: 'econ105', type: 'pdf', url: 'https://core-econ.org/', duration: '30m', pages: '14 pp', due: 'Tomorrow · 20m', dueStyle: 'gray', flag: 'orange', pinned: true, mastered: false, progress: 30, tags: ['#case-study'], checklist: [], notes: 'A Nash Equilibrium is a strategy profile where no player can gain by unilaterally deviating.' },
  { id: 'r10', title: 'Central Bank Monetary Policy Podcast Briefing', courseId: 'econ105', type: 'audio', url: 'https://www.imf.org/', duration: '18m', pages: '', due: '', dueStyle: '', flag: 'none', pinned: false, mastered: false, progress: 0, tags: ['#policy'], checklist: [], notes: 'Interest rate transmission lags take 12–18 months to affect core inflation.' },

  { id: 'r11', title: 'Maxwell Equations & Wave Optics Lab Manual', courseId: 'phys210', type: 'pdf', url: 'https://www.feynmanlectures.caltech.edu/', duration: '40m', pages: '21 pp', due: 'Wed, 9 Dec', dueStyle: 'gray', flag: 'orange', pinned: false, mastered: false, progress: 0, tags: ['#lab'], checklist: [{ text: 'Calibrate spectrometer', done: false }, { text: 'Record diffraction fringes', done: false }], notes: 'Bring diffraction grating measurements from Lab 4.' },
  { id: 'r12', title: 'PhET Wave Interference Interactive Simulation', courseId: 'phys210', type: 'link', url: 'https://phet.colorado.edu/', duration: '15m', pages: '', due: '', dueStyle: '', flag: 'none', pinned: false, mastered: true, progress: 100, tags: ['#lab'], checklist: [], notes: 'Constructive interference occurs when path difference is an integer multiple of wavelength λ.' },

  { id: 'r13', title: 'Attention Is All You Need (Annotated arXiv PDF)', courseId: 'thesis', type: 'pdf', url: 'https://arxiv.org/abs/1706.03762', duration: '60m', pages: '15 pp', due: '18 days left', dueStyle: 'countdown', flag: 'red', pinned: false, mastered: false, progress: 65, tags: ['#thesis', '#ai'], checklist: [{ text: 'Self-attention math', done: true }, { text: 'Positional encodings', done: true }, { text: 'Benchmark table notes', done: false }], notes: 'Scaled dot-product attention divides by √d_k to prevent softmax gradients from vanishing.' },
];

export const DEFAULT_NOTES = [
  { id: 'sn1', title: 'Midterm Formula & Concept Sheet', courseId: 'cs301', updated: '1h ago', body: 'Dynamic Programming Checklist:\n1. Define subproblem state clearly\n2. Write recurrence relation + base cases\n3. Verify topological ordering (no cycles)\n4. Analyze time = (# subproblems) × (work per subproblem)' },
  { id: 'sn2', title: 'Eigenvalues vs Singular Values Summary', courseId: 'math204', updated: 'Yesterday', body: '• Eigenvalues only exist for square matrices (A v = λ v).\n• Singular Value Decomposition (A = U Σ V^T) works for ANY m×n matrix.\n• Right singular vectors are eigenvectors of A^T A.' },
  { id: 'sn3', title: 'Thesis Literature Matrix Draft', courseId: 'thesis', updated: 'Dec 2', body: 'Key papers to compare in Chapter 2:\n- Vaswani et al. (2017): Transformer architecture\n- Lewis et al. (2020): Retrieval-Augmented Generation for Knowledge-Intensive NLP' },
];

export function buildDefaultSchedule() {
  const wk = toIsoDate(getMondayOfWeek(new Date(), 0));
  return [
    { id: 'se1', weekKey: wk, courseId: 'cs301', title: 'DP Lecture Notes Review', dayIdx: 0, start: 9.0, end: 10.5, color: 'blue' },
    { id: 'se2', weekKey: wk, courseId: 'math204', title: '3Blue1Brown Eigenvectors', dayIdx: 1, start: 10.0, end: 11.0, color: 'lavender' },
    { id: 'se3', weekKey: wk, courseId: 'econ105', title: 'Game Theory Case Study', dayIdx: 1, start: 14.0, end: 15.5, color: 'pink' },
    { id: 'se4', weekKey: wk, courseId: 'phys210', title: 'Maxwell Optics Lab Prep', dayIdx: 2, start: 11.0, end: 12.5, color: 'orange' },
    { id: 'se5', weekKey: wk, courseId: 'cs301', title: 'DDIA Ch.5 Reading Block', dayIdx: 3, start: 9.5, end: 11.0, color: 'blue' },
    { id: 'se6', weekKey: wk, courseId: 'thesis', title: 'Thesis Paper Annotations', dayIdx: 4, start: 13.0, end: 15.0, color: 'green' },
  ];
}

export const DEFAULT_STUDY_HOURS = [
  { id: 'cs301', name: 'Computer Science', urName: 'کمپیوٹر سائنس', color: '#0a84ff', minutes: 345 },
  { id: 'math204', name: 'Linear Algebra', urName: 'لینیئر الجبرا', color: '#6c5ce7', minutes: 195 },
  { id: 'econ105', name: 'Economics', urName: 'معاشیات', color: '#ff453a', minutes: 130 },
  { id: 'phys210', name: 'Physics', urName: 'طبیعیات', color: '#f97316', minutes: 85 },
];

export function buildDefaultStudySessions() {
  return [
    { id: 'ss1', dateIso: offsetIsoDate(0), date: offsetDateLabel(0), range: '09:00 → 10:30', duration: '1h30m', minutes: 90, courseId: 'cs301', course: 'Computer Science', color: '#0a84ff' },
    { id: 'ss2', dateIso: offsetIsoDate(-1), date: offsetDateLabel(-1), range: '14:15 → 16:00', duration: '1h45m', minutes: 105, courseId: 'math204', course: 'Linear Algebra', color: '#6c5ce7' },
    { id: 'ss3', dateIso: offsetIsoDate(-2), date: offsetDateLabel(-2), range: '11:00 → 12:15', duration: '1h15m', minutes: 75, courseId: 'econ105', course: 'Economics', color: '#ff453a' },
  ];
}

export function createDefaultState() {
  return {
    theme: 'light',
    lang: 'en',
    term: 'Fall 2026',
    terms: ['Fall 2026', 'Spring 2027'],
    studentName: '',
    activeMode: 'course',
    activeCourseId: 'cs301',
    typeFilter: 'all',
    tagFilter: 'all',
    viewLayout: 'list',
    sortBy: 'newest',
    activeNoteId: 'sn1',
    activeAgentId: 'sora',
    citationFormat: 'apa',
    selectedResourceId: null,
    sidebarCollapsed: typeof window !== 'undefined' ? window.innerWidth <= 820 : false,
    courses: buildDefaultCourses(),
    resources: JSON.parse(JSON.stringify(DEFAULT_RESOURCES)),
    notes: JSON.parse(JSON.stringify(DEFAULT_NOTES)),
    schedule: buildDefaultSchedule(),
    studyHours: JSON.parse(JSON.stringify(DEFAULT_STUDY_HOURS)),
    studySessions: buildDefaultStudySessions(),
  };
}

export function createBlankState() {
  return {
    ...createDefaultState(),
    activeCourseId: 'general',
    courses: [
      {
        id: 'general',
        name: 'General',
        urName: 'عمومی',
        code: 'VAULT',
        color: '#0386fc',
        eventColor: 'blue',
        examTitle: '',
        examDate: '',
        examLabel: '',
        subtitle: 'Your clean local-first resource library',
        urSubtitle: 'آپ کی ذاتی تعلیمی لائبریری',
        cover: COVER_MESA,
        activeDot: false,
      },
    ],
    resources: [],
    notes: [],
    schedule: [],
    studyHours: [{ id: 'general', name: 'General', urName: 'عمومی', color: '#0a84ff', minutes: 0 }],
    studySessions: [],
  };
}

/** True for the shareable blank-vault preview link (?blank=1). */
export function isBlankPreviewSearch(search) {
  try {
    return new URLSearchParams(search ?? '').get('blank') === '1';
  } catch (e) {
    return false;
  }
}

export function loadInitialState() {
  let rawStored = null;
  try {
    if (isBlankPreviewSearch(window.location.search)) return createBlankState();
    rawStored = localStorage.getItem(STORAGE_KEY);
    if (rawStored) {
      const parsed = JSON.parse(rawStored);
      return (
        sanitizeLibraryState(parsed, createDefaultState(), { trustedLocal: true }) || createDefaultState()
      );
    }
  } catch (e) {
    console.error('Studia: could not load saved library state, starting from demo data.', e);
    // Keep the original payload recoverable instead of letting the next
    // persist overwrite the only copy of a corrupt-but-maybe-fixable vault.
    if (rawStored) {
      try {
        localStorage.setItem(`${STORAGE_KEY}:corrupt-backup`, rawStored);
      } catch (backupError) {
        console.error('Studia: could not preserve corrupt saved state.', backupError);
      }
    }
  }
  return createDefaultState();
}
