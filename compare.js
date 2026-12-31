// Before/after slider: sweeps by itself, pauses while a visitor uses it,
// then carries on from wherever they left it.
document.querySelectorAll('.compare-view').forEach(view => {
  const input = view.querySelector('input');
  const LOW = 6, HIGH = 94;      // ends of the sweep, in percent
  const SWEEP = 3500;            // ms for a full sweep
  const HOLD = 1200;             // ms to wait at each end
  const RESUME = 2000;           // ms to wait after the visitor lets go
  const show = p => view.style.setProperty('--pos', p + '%');

  let pos = 50, held = false;
  input.addEventListener('input', () => { pos = Number(input.value); show(pos); wait(RESUME); });

  let from, target = LOW, startAt;
  function wait(ms) { from = pos; startAt = performance.now() + ms; }

  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; // no automatic motion

  input.addEventListener('pointerdown', () => { held = true; });
  for (const type of ['pointerup', 'pointercancel']) {
    addEventListener(type, () => { if (held) { held = false; wait(RESUME); } });
  }

  function frame() {
    const now = performance.now();
    // Also stays paused while someone is using the keyboard on it.
    if (held || input.matches(':focus-visible')) {
      wait(RESUME);
    } else if (now >= startAt) {
      const length = Math.max(300, SWEEP * Math.abs(target - from) / (HIGH - LOW));
      const x = Math.min(1, (now - startAt) / length);
      pos = from + (target - from) * (1 - Math.cos(Math.PI * x)) / 2;
      show(pos);
      input.value = pos;
      if (x === 1) { target = target === LOW ? HIGH : LOW; wait(HOLD); }
    }
    requestAnimationFrame(frame);
  }
  pos = HIGH;
  show(pos);
  wait(HOLD);
  requestAnimationFrame(frame);
});
