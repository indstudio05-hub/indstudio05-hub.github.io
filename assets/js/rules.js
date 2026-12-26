// The move rules of Gleam Sort, ported from the game (src/game/rules.ts).
// A board is a list of tubes; a tube is a list of colour ids, bottom to top.
export const CAPACITY = 4;

export function topRun(t) {
  let k = 0;
  while (k < t.length && t[t.length - 1 - k] === t[t.length - 1]) k++;
  return k;
}

export const isComplete = (t) => t.length === CAPACITY && topRun(t) === CAPACITY;

/** How many balls a move carries: the whole top run, as many as fit. 0 = not allowed. */
export function moveCount(b, from, to) {
  const src = b[from];
  const dst = b[to];
  if (from === to || !src.length || dst.length >= CAPACITY) return 0;
  if (dst.length && dst.at(-1) !== src.at(-1)) return 0;
  return Math.min(topRun(src), CAPACITY - dst.length);
}

/** Moving a one-colour tube into an empty tube changes nothing, so the game refuses it. */
export function isUsefulMove(b, from, to) {
  return moveCount(b, from, to) > 0 && !(!b[to].length && topRun(b[from]) === b[from].length);
}

export const isWon = (b) => b.every((t) => !t.length || isComplete(t));
