// The home page puzzle. Rules come from the game; the lift, arc and settle use the game's timings.
import { isComplete, isUsefulMove, isWon, moveCount, topRun } from './rules.js';
import { BOARDS, COLOURS } from './boards.js';
import { THEMES, paint } from './themes.js';

const FLY = 260, DROP = 150, BOUNCE = 120, STAGGER = 55;
const still = matchMedia('(prefers-reduced-motion: reduce)');

const root = document.querySelector('.puzzle');
const board = root.querySelector('.board');
const stage = root.closest('.stage');
const status = root.querySelector('[role=status]');
const win = root.querySelector('.win');
const restart = root.querySelector('.restart');

let level = 0, tubes, balls, buttons, selected = null, busy = false;

function el(tag, cls, vars) {
  const e = document.createElement(tag);
  e.className = cls;
  for (const k in vars) e.style.setProperty(k, vars[k]);
  return e;
}

const names = (t) => t.map((c) => COLOURS[c][0]).reverse().join(', ');

function describe() {
  buttons.forEach((b, i) => {
    const t = tubes[i];
    const holds = !t.length ? 'empty' : isComplete(t) ? `complete, four ${COLOURS[t[0]][0]}` : `top to bottom: ${names(t)}`;
    b.setAttribute('aria-label', `Tube ${i + 1}, ${holds}`);
    b.setAttribute('aria-pressed', i === selected);
    const done = isComplete(t);
    b.classList.toggle('done', done);
    if (done) b.style.setProperty('--c', COLOURS[t[0]][1]);
  });
}

function place(ball, tube, slot) {
  ball.style.setProperty('--t', tube);
  ball.style.setProperty('--k', slot);
}

function lift(i) {
  selected = i;
  balls.forEach((stack, t) => stack.forEach((ball, k) => {
    const up = t === i && k >= stack.length - topRun(tubes[t]);
    ball.style.setProperty('--len', stack.length);
    ball.classList.toggle('up', up);
  }));
  describe();
}

function load(n) {
  level = n;
  tubes = BOARDS[n].map((t) => t.slice());
  board.textContent = '';
  board.style.setProperty('--n', tubes.length);
  buttons = tubes.map((_, i) => {
    const b = el('button', 'tube', { '--t': i });
    b.type = 'button';
    b.append(el('span', 'lid', {}));
    b.addEventListener('click', () => tap(i));
    board.append(b);
    return b;
  });
  balls = tubes.map((t, i) => t.map((c, k) => {
    const ball = el('i', 'ball', { '--t': i, '--k': k, '--c': COLOURS[c][1] });
    ball.setAttribute('aria-hidden', 'true');
    board.append(ball);
    return ball;
  }));
  selected = null;
  busy = false;
  win.hidden = true;
  board.classList.remove('solved');
  describe();
}

function shake(i) {
  if (still.matches) return;
  for (const e of [buttons[i], ...balls[i]]) {
    e.animate({ translate: ['0', '-6px', '5px', '-3px', '0'] }, { duration: 320 });
  }
}

/** One ball's path from where it was to where it now sits: arc over, drop, small bounce. */
function fly(ball, before, hover, after, delay) {
  const d = after.width;
  const step = d * 1.05;
  const sx = before.x - after.x, sy = before.y - after.y, hy = hover - after.y;
  const arc = Math.min(step * 1.6, Math.abs(sx) * 0.35 + step * 0.5);
  const total = FLY + DROP + BOUNCE;
  const frames = [];
  for (let ms = 0; ms <= total; ms += 10) {
    let x = 0, y = 0, squash = 0;
    if (ms < FLY) {
      const u = ms / FLY;
      const e = u < 0.5 ? 4 * u * u * u : 1 - (-2 * u + 2) ** 3 / 2;
      x = sx * (1 - e);
      y = sy + (hy - sy) * e - Math.sin(Math.PI * u) * arc;
    } else if (ms < FLY + DROP) {
      const u = (ms - FLY) / DROP;
      y = hy * (1 - u * u);
    } else {
      const v = (ms - FLY - DROP) / BOUNCE;
      y = -Math.sin(Math.PI * v) * d * 0.1 * (1 - v);
      squash = Math.sin(Math.PI * Math.min(1, v * 2)) * (1 - v) * 0.12;
    }
    frames.push({ translate: `${x}px ${y}px`, scale: `${1 + squash} ${1 - squash}`, offset: ms / total });
  }
  return ball.animate(frames, { duration: total, delay, fill: 'backwards' }).finished;
}

async function move(from, to) {
  const n = moveCount(tubes, from, to);
  const before = balls[from].slice(-n).reverse().map((b) => b.getBoundingClientRect());
  const moved = balls[from].splice(-n).reverse(); // top ball flies first
  const colour = COLOURS[tubes[from].at(-1)][0];
  tubes[to].push(...tubes[from].splice(-n));
  busy = true;
  selected = null;
  const flights = moved.map((ball) => {
    ball.style.transition = 'none';
    ball.classList.remove('up');
    place(ball, to, balls[to].push(ball) - 1);
    return ball;
  });
  status.textContent = `Moved ${n} ${colour} ${n > 1 ? 'balls' : 'ball'} to tube ${to + 1}.`;
  if (!still.matches) {
    const tube = buttons[to].getBoundingClientRect();
    await Promise.all(flights.map((ball, j) => {
      const after = ball.getBoundingClientRect();
      // Hover height, as in the game: 0.65 of a ball step above the rim.
      const w = tube.width, rim = tube.bottom - w * 3.55;
      return fly(ball, before[j], rim - after.width * 1.05 * 0.65 - after.width / 2, after, j * STAGGER);
    }));
  }
  flights.forEach((ball) => (ball.style.transition = ''));
  busy = false;
  describe();
  if (isWon(tubes)) solved();
  else if (isComplete(tubes[to])) status.textContent += ` Tube ${to + 1} is complete.`;
}

function solved() {
  status.textContent = 'Solved. Every colour has its own tube.';
  if (!still.matches) {
    balls.forEach((stack, t) => stack.forEach((ball, k) => {
      ball.animate(
        { translate: ['0 0', '0 -26%', '0 0'] },
        { duration: 280, delay: 350 + (t * 380) / (balls.length - 1) + k * 45, easing: 'ease-in-out' },
      );
    }));
  }
  board.classList.add('solved');
  setTimeout(() => {
    if (!board.classList.contains('solved')) return;
    const hadFocus = board.contains(document.activeElement);
    win.hidden = false;
    if (hadFocus) win.querySelector('button').focus({ preventScroll: true });
  }, still.matches ? 0 : 900);
}

function tap(i) {
  if (busy || isWon(tubes)) return;
  if (selected === null) {
    if (tubes[i].length) lift(i);
    else shake(i);
  } else if (selected === i) {
    lift(null);
  } else if (isUsefulMove(tubes, selected, i)) {
    move(selected, i);
  } else {
    shake(i);
    status.textContent = 'Those balls cannot go there.';
    lift(null);
  }
}

board.addEventListener('keydown', (e) => {
  const i = buttons.indexOf(e.target);
  const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
  if (i >= 0 && step) {
    e.preventDefault();
    buttons[(i + step + buttons.length) % buttons.length].focus();
  } else if (e.key === 'Escape' && selected !== null && !busy) lift(null);
});

restart.addEventListener('click', () => { if (!busy) load(level); });
win.querySelector('button').addEventListener('click', () => {
  const next = (level + 1) % BOARDS.length;
  load(next);
  paint(stage, THEMES[next]);
  buttons[0].focus({ preventScroll: true });
});

restart.hidden = false;
load(0);
