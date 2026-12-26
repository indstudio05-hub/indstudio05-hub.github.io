// Hand-picked boards, easiest first. Colour ids index COLOURS. A solver has checked that each can be won from
// every position a player can reach, so there is no "stuck" state to handle.
export const COLOURS = [
  ['red', '#e63946'],
  ['cyan', '#27d3e0'],
  ['yellow', '#ffe14d'],
  ['purple', '#b052f0'],
];

export const BOARDS = [
  [[2, 2, 1, 0], [1, 1, 2, 2], [0, 0, 1, 0], [], []],
  [[2, 1, 0, 1], [1, 2, 1, 2], [2, 0, 0, 0], [], []],
  [[0, 2, 0, 1], [1, 2, 1, 1], [2, 0, 2, 0], [], []],
  [[3, 0, 1, 2], [2, 3, 2, 0], [0, 2, 0, 3], [1, 1, 3, 1], []],
];
