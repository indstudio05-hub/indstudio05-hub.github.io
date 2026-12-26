// Gleam Sort page: try the game's eight themes.
import { THEMES, paint } from './themes.js';

const room = document.querySelector('.themes');
const list = room.querySelector('.theme-list');
list.textContent = '';
THEMES.forEach((theme, i) => {
  const b = document.createElement('button');
  b.type = 'button';
  b.textContent = theme[0];
  b.setAttribute('aria-pressed', i === 0);
  b.addEventListener('click', () => {
    paint(room, theme);
    for (const other of list.children) other.setAttribute('aria-pressed', other === b);
  });
  list.append(b);
});
