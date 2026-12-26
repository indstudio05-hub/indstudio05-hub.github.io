// Sticky scenes: how far the page has scrolled through a scene drives its artwork.
const scenes = [...document.querySelectorAll('[data-scrub]')];
const clamp = (v) => Math.min(1, Math.max(0, v));
let waiting = false;

function draw() {
  waiting = false;
  for (const scene of scenes) {
    const r = scene.getBoundingClientRect();
    const run = r.height - innerHeight;
    // Without motion, or on a screen too short to hold it still, the scene keeps its finished state.
    const held = getComputedStyle(scene.querySelector('.pin')).position === 'sticky';
    const p = held && run > 0 ? clamp((-r.top / run - 0.08) / 0.8) : 1;
    const frames = scene.querySelectorAll('.frame');
    // Skyline frames 1 and 2 are close to each other, so that step gets half the scrolling.
    const at = frames.length === 2 ? clamp(p * 2.5 - 0.75) : p * 3.5 < 0.5 ? p * 7 : p * 3.5 + 0.5;
    // Each change happens in the middle of its step, so a whole frame is on show most of the time.
    const step = Math.floor(at), shown = step + clamp((at - step - 0.3) / 0.4);
    frames.forEach((f, i) => { if (i) f.style.opacity = clamp(shown - (i - 1)); });
    scene.classList.toggle('night', scene.dataset.scrub === 'dusk' && p > 0.5);
  }
}
const ask = () => { if (!waiting) { waiting = true; requestAnimationFrame(draw); } };
addEventListener('scroll', ask, { passive: true });
addEventListener('resize', ask);
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change', ask);
draw();
