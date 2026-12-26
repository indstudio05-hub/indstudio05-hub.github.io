// Theme names and sky colours from the game (src/themes.ts): top, middle, bottom, glow.
export const THEMES = [
  ['Night Sky', '#26214a', '#16132e', '#0b0a1a', '#4b3a9e'],
  ['Deep Ocean', '#0f4f78', '#0a2c4c', '#051428', '#14739f'],
  ['Cherry Blossom', '#552a52', '#341c40', '#190f26', '#8a3d6e'],
  ['Firefly Forest', '#17463a', '#0d2c27', '#06151a', '#1f6a49'],
  ['Winter Frost', '#3a527a', '#22324f', '#101b31', '#4f6b98'],
  ['Neon City', '#2a0e55', '#150833', '#06020f', '#6a1670'],
  ['Aurora', '#0d3345', '#0a1a33', '#050c1c', '#14665c'],
  ['Golden Hour', '#3d2055', '#6e3049', '#2c1424', '#8f4a3c'],
];

export function paint(el, [, top, mid, low, glow]) {
  el.style.setProperty('--sky-top', top);
  el.style.setProperty('--sky-mid', mid);
  el.style.setProperty('--sky-low', low);
  el.style.setProperty('--sky-glow', glow);
}
