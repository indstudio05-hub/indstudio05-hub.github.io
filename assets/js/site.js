// Header: takes the colours of the world under it, steps aside going down, returns going up.
const head = document.querySelector('.site-head');
const worlds = [...document.querySelectorAll('[data-world]')].filter((e) => e !== head);
let last = scrollY;

function update() {
  const y = scrollY;
  const under = worlds.filter((w) => w.getBoundingClientRect().top <= head.offsetHeight / 2).at(-1);
  if (under) head.dataset.world = under.classList.contains('night') ? 'dusk' : under.dataset.world;
  head.classList.toggle('solid', y > 8);
  if (Math.abs(y - last) > 6 || y < 80) {
    head.classList.toggle('away', y > last && y > 80);
    last = y;
  }
}
addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
update();
