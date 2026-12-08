import './rabbit-hole.css';

import { showToast } from '@devvit/web/client';
import { samplePuzzle } from '../shared/puzzle';

type RoundResult = 'hit' | 'close' | 'miss';

type TileState = 'idle' | 'correct' | 'picked' | 'other';

type TileInfo = {
  state: TileState;
  tag: string;
};

const puzzle = samplePuzzle;

const roundNames = ['Subreddit', 'Post', 'Upvotes', 'Word'];
const depthColors = ['#2c2f4a', '#23263d', '#1b1d30', '#141523', '#0e0f19'];
const resultSymbols: Record<RoundResult, string> = {
  hit: '🟧',
  close: '🟨',
  miss: '⬛',
};
const upArrow =
  '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5"/><path d="M5 12l7-7 7 7"/></svg>';

const htmlEscapes: Record<string, string> = {
  '&': '&amp;',
  '<': '&lt;',
  '>': '&gt;',
  '"': '&quot;',
  "'": '&#39;',
};

const escapeHtml = (text: string) =>
  text.replace(/[&<>"']/g, (c) => htmlEscapes[c] ?? c);

const indexOfMax = (values: number[]) =>
  values.reduce(
    (best, value, index) => (value > (values[best] ?? -Infinity) ? index : best),
    0
  );

const formatCount = (n: number) => {
  if (n < 1000) return String(Math.round(n));
  if (n < 10000) return `${(n / 1000).toFixed(1)}k`;
  if (n < 1000000) return `${Math.round(n / 1000)}k`;
  return `${(n / 1000000).toFixed(1)}M`;
};

const guessRatio = (guess: number, actual: number) =>
  actual <= 0 ? Infinity : Math.max(guess, actual) / Math.min(guess, actual);

const gradeGuess = (ratio: number): RoundResult => {
  if (ratio <= 1.5) return 'hit';
  if (ratio <= 4) return 'close';
  return 'miss';
};

const msUntilNextUtcDay = () => {
  const now = new Date();
  return (
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1) -
    now.getTime()
  );
};

const formatDuration = (ms: number) => {
  const total = Math.max(0, Math.floor(ms / 1000));
  return [Math.floor(total / 3600), Math.floor((total % 3600) / 60), total % 60]
    .map((value) => String(value).padStart(2, '0'))
    .join(':');
};

const getElement = (id: string) => {
  const element = document.getElementById(id);
  if (!element) throw new Error(`Missing #${id}`);
  return element;
};

const subredditAnswer = indexOfMax(puzzle.subreddits.map((s) => s.subscribers));
const postAnswer = indexOfMax(puzzle.posts.map((p) => p.score));
const topPost = puzzle.posts[postAnswer];
const actualScore = topPost?.score ?? 0;
const wordAnswer =
  puzzle.words.cloud[indexOfMax(puzzle.words.cloud.map((w) => w.weight))]
    ?.word ?? '';
const answers = [
  subredditAnswer,
  postAnswer,
  -1,
  puzzle.words.options.indexOf(wordAnswer),
];
const optionCounts = [
  puzzle.subreddits.length,
  puzzle.posts.length,
  0,
  puzzle.words.options.length,
];
const maxExponent = Math.max(
  5,
  Math.ceil(Math.log10(Math.max(actualScore, 1) * 3))
);

const state: {
  round: number;
  picked: number | null;
  revealed: boolean;
  results: RoundResult[];
  guessExponent: number;
} = { round: 0, picked: null, revealed: false, results: [], guessExponent: 3 };

const app = getElement('app');
let countdownTimer: number | undefined;

const finished = () => state.round >= roundNames.length;

const tileInfo = (index: number): TileInfo => {
  if (!state.revealed) return { state: 'idle', tag: '' };
  const isAnswer = index === answers[state.round];
  const isPicked = index === state.picked;
  if (isAnswer) {
    return {
      state: 'correct',
      tag: isPicked ? 'Your pick · correct' : 'Correct',
    };
  }
  if (isPicked) return { state: 'picked', tag: 'Your pick' };
  return { state: 'other', tag: '' };
};

const tagHtml = (info: TileInfo) =>
  info.tag
    ? `<span class="tag ${info.state === 'correct' ? 'correct' : ''}">${info.tag}</span>`
    : '';

const tile = (index: number, fill: number, body: (info: TileInfo) => string) => {
  const info = tileInfo(index);
  return `<li><button type="button" class="tile ${info.state}" data-pick="${index}"><div class="fill" data-fill="${fill}"></div><div class="tile-body">${body(info)}</div></button></li>`;
};

const headerHtml = () => {
  const steps = roundNames
    .map((name, i) => {
      const done = i < state.round || (i === state.round && state.revealed);
      const bar = done ? 'done' : i === state.round ? 'current' : '';
      return `<li class="step ${i <= state.round ? 'reached' : ''}"><div class="bar ${bar}"></div><span>${name}</span></li>`;
    })
    .join('');
  return `<div class="header"><div class="brand"><span class="logo">RABBIT HOLE</span><span class="small muted">Daily #${puzzle.number}</span></div><ol class="steps">${steps}</ol></div>`;
};

const questionHtml = () => {
  const focus = escapeHtml(puzzle.focus);
  const questions = [
    'Which subreddit is the biggest?',
    'Which post has the most upvotes?',
    'How many upvotes did it get?',
    `Which word sets r/${focus} apart?`,
  ];
  const kicker = `Round ${state.round + 1} of ${roundNames.length}${state.round > 0 ? ` · r/${focus}` : ''}`;
  return `<div class="question"><span class="kicker">${kicker}</span><h1>${questions[state.round] ?? ''}</h1></div>`;
};

const subredditRound = () => {
  const max = Math.max(...puzzle.subreddits.map((s) => s.subscribers), 1);
  const tiles = puzzle.subreddits
    .map((s, i) =>
      tile(
        i,
        state.revealed ? (s.subscribers / max) * 100 : 0,
        (info) =>
          `<div class="grow"><span class="name">r/${escapeHtml(s.name)}</span><span class="desc">${escapeHtml(s.description)}</span></div><div class="side">${state.revealed ? `<span class="count">${formatCount(s.subscribers)}</span>` : ''}${tagHtml(info)}</div>`
      )
    )
    .join('');
  return `<ul class="grid">${tiles}</ul>`;
};

const postRound = () => {
  const max = Math.max(...puzzle.posts.map((p) => p.score), 1);
  const tiles = puzzle.posts
    .map((p, i) =>
      tile(
        i,
        state.revealed ? (p.score / max) * 100 : 0,
        (info) =>
          `<div class="vote ${info.state === 'correct' ? 'correct' : ''}">${upArrow}<span>?</span></div><div class="grow"><span class="title">${escapeHtml(p.title)}</span>${info.tag ? tagHtml(info) : `<span class="tiny muted">u/${escapeHtml(p.author)}</span>`}</div>`
      )
    )
    .join('');
  return `<ul class="grid">${tiles}</ul>`;
};

const upvoteRound = () => {
  const ratio = guessRatio(10 ** state.guessExponent, actualScore);
  const offText = !Number.isFinite(ratio)
    ? 'Way off'
    : ratio < 1.1
      ? 'Spot on'
      : `${ratio.toFixed(1)}× off`;
  const ticks = Array.from(
    { length: maxExponent },
    (_, i) => `<span>${formatCount(10 ** (i + 1))}</span>`
  ).join('');
  const outcome = state.revealed
    ? `<div class="answer"><div><div class="small soft">Actual upvotes</div><div class="answer-value">${formatCount(actualScore)}</div></div><span class="off">${offText}</span></div>`
    : '<button type="button" class="primary" data-action="lock">Lock in guess</button>';
  return `<div class="stack"><div class="card"><div class="small muted">r/${escapeHtml(puzzle.focus)} · u/${escapeHtml(topPost?.author ?? '')}</div><div class="name wrap">${escapeHtml(topPost?.title ?? '')}</div></div><div class="guess-row"><div class="guess"><label for="guess" class="small muted">Your guess</label><span class="guess-value" id="guess-value">${formatCount(10 ** state.guessExponent)}</span></div><div class="slider"><input id="guess" type="range" min="1" max="${maxExponent}" step="0.01" value="${state.guessExponent}"><div class="ticks">${ticks}</div></div></div>${outcome}</div>`;
};

const wordRound = () => {
  const maxWeight = Math.max(...puzzle.words.cloud.map((w) => w.weight), 1e-9);
  const tiles = puzzle.words.options
    .map((word, i) =>
      tile(
        i,
        0,
        (info) =>
          `<span class="word ${info.state === 'correct' ? 'correct' : ''}">${escapeHtml(word)}</span>`
      )
    )
    .join('');
  const cloud = state.revealed
    ? `<div class="cloud">${puzzle.words.cloud
        .map(
          (w) =>
            `<span class="${w.word === wordAnswer ? 'correct' : ''}" data-size="${12 + (w.weight / maxWeight) * 22}">${escapeHtml(w.word)}</span>`
        )
        .join('')}</div>`
    : '';
  return `<div class="stack"><ul class="words">${tiles}</ul>${cloud}</div>`;
};

const resultsHtml = () => {
  const hits = state.results.filter((r) => r === 'hit').length;
  const squares = roundNames
    .map(
      (name, i) =>
        `<li><div class="square ${state.results[i] ?? 'miss'}"></div>${name}</li>`
    )
    .join('');
  return `<div class="results"><div class="stack gap16"><div class="question"><span class="kicker">You hit the bottom</span><h1>${hits} of 4 right</h1></div><ol class="squares">${squares}</ol></div><div class="stack gap8"><div class="timer"><span class="small soft">Next hole in</span><strong id="countdown">${formatDuration(msUntilNextUtcDay())}</strong></div><button type="button" class="primary" data-action="post">Post my result as a comment</button><button type="button" class="secondary" data-action="copy">Copy result</button></div></div>`;
};

const footerHtml = () => {
  if (state.revealed) {
    const label =
      state.round === roundNames.length - 1 ? 'See results' : 'Go deeper';
    return `<div class="footer"><button type="button" class="primary" data-action="next">${label}</button></div>`;
  }
  if (state.round === 2) return '';
  return `<div class="footer"><span class="hint"><span class="mobile">Tap one to dig deeper</span><span class="desktop">Click one, or press 1–${optionCounts[state.round] ?? 0}</span></span></div>`;
};

const roundRenderers = [subredditRound, postRound, upvoteRound, wordRound];

const render = () => {
  app.style.backgroundColor =
    depthColors[Math.min(state.round, depthColors.length - 1)] ?? '';
  const body = finished()
    ? resultsHtml()
    : questionHtml() + (roundRenderers[state.round]?.() ?? '') + footerHtml();
  app.innerHTML = headerHtml() + body;

  app.querySelectorAll<HTMLElement>('[data-size]').forEach((element) => {
    element.style.fontSize = `${element.dataset.size ?? 12}px`;
  });
  requestAnimationFrame(() =>
    requestAnimationFrame(() => {
      app.querySelectorAll<HTMLElement>('.fill').forEach((element) => {
        element.style.width = `${element.dataset.fill ?? 0}%`;
      });
    })
  );

  window.clearInterval(countdownTimer);
  if (finished()) {
    countdownTimer = window.setInterval(() => {
      const countdown = document.getElementById('countdown');
      if (countdown) countdown.textContent = formatDuration(msUntilNextUtcDay());
    }, 1000);
  }
};

const reveal = (result: RoundResult) => {
  state.revealed = true;
  state.results.push(result);
  render();
};

const pick = (index: number) => {
  if (
    state.revealed ||
    finished() ||
    index >= (optionCounts[state.round] ?? 0)
  ) {
    return;
  }
  state.picked = index;
  reveal(index === answers[state.round] ? 'hit' : 'miss');
};

const lockGuess = () => {
  if (state.revealed) return;
  reveal(gradeGuess(guessRatio(10 ** state.guessExponent, actualScore)));
};

const next = () => {
  if (!state.revealed) return;
  state.round += 1;
  state.picked = null;
  state.revealed = false;
  render();
};

const copyResult = async () => {
  const hits = state.results.filter((r) => r === 'hit').length;
  const symbols = state.results.map((r) => resultSymbols[r]).join('');
  try {
    await navigator.clipboard.writeText(
      `Rabbit Hole #${puzzle.number} ${symbols} ${hits}/4`
    );
    showToast('Result copied');
  } catch {
    showToast('Could not copy result');
  }
};

app.addEventListener('click', (event) => {
  if (!(event.target instanceof Element)) return;
  const target = event.target.closest<HTMLElement>('[data-pick], [data-action]');
  if (!target) return;
  if (target.dataset.pick !== undefined) {
    pick(Number(target.dataset.pick));
    return;
  }
  const action = target.dataset.action;
  if (action === 'next') next();
  if (action === 'lock') lockGuess();
  if (action === 'copy') void copyResult();
  if (action === 'post') showToast('Posting results is coming soon');
});

app.addEventListener('input', (event) => {
  const input = event.target;
  if (!(input instanceof HTMLInputElement) || input.id !== 'guess') return;
  if (state.revealed) {
    input.value = String(state.guessExponent);
    return;
  }
  state.guessExponent = Number(input.value);
  const value = document.getElementById('guess-value');
  if (value) value.textContent = formatCount(10 ** state.guessExponent);
});

document.addEventListener('keydown', (event) => {
  if (event.key === 'Enter' && state.revealed && !finished()) {
    event.preventDefault();
    next();
    return;
  }
  const index = Number(event.key) - 1;
  if (Number.isInteger(index) && index >= 0) pick(index);
});

render();
