/* Unzippable pocket in the hero.
   Drag the pull along the zip, click it, or use the keyboard
   (Enter/Space toggles, arrow keys nudge, Home/End close/open).
   --p on .pocket runs from 0 (zipped) to 1 (open); CSS does the rest. */
(function () {
  const pocket = document.querySelector('[data-pocket]');
  if (!pocket) return;

  const pull = pocket.querySelector('.zip-pull');
  const svg = pocket.querySelector('.patch');
  const gap = pocket.querySelector('[data-zip-gap]');
  const closed = pocket.querySelector('[data-zip-closed]');
  const contents = pocket.querySelector('.pocket-contents');

  const START = 50, END = 300;   // pull travel, in SVG units
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  let p = 0;          // current openness, 0 to 1
  let anim = null;    // running animation frame
  let drag = null;    // { startX, startP, moved }
  let suppressClick = false;

  function render() {
    const x = START + (END - START) * p;
    const h = 9 * Math.min(1, p * 3);          // how wide the gap gapes
    const mid = (24 + x) / 2;
    gap.setAttribute('d', `M24 96Q${mid} ${96 - h} ${x} 96Q${mid} ${96 + h} 24 96Z`);
    closed.setAttribute('x1', x);
    pocket.style.setProperty('--p', p.toFixed(3));
  }

  // Tell assistive tech whether the pocket is open, once it settles.
  function settle() {
    const open = p >= 0.5;
    pull.setAttribute('aria-expanded', String(open));
    pull.setAttribute('aria-label', open ? 'Zip the pocket closed' : 'Unzip the pocket');
    contents.inert = !open;
  }

  function animateTo(target) {
    cancelAnimationFrame(anim);
    if (reduceMotion.matches) {
      p = target; render(); settle();
      return;
    }
    const from = p, start = performance.now();
    const duration = 250 + 350 * Math.abs(target - from);
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);   // ease-out
      p = from + (target - from) * eased;
      render();
      if (t < 1) anim = requestAnimationFrame(step);
      else settle();
    }
    anim = requestAnimationFrame(step);
  }

  // Convert a pointer position to openness along the zip.
  function pFromPointer(clientX) {
    const rect = svg.getBoundingClientRect();
    const x = (clientX - rect.left) / rect.width * 336;
    return Math.min(1, Math.max(0, (x - START) / (END - START)));
  }

  pull.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    cancelAnimationFrame(anim);
    pull.setPointerCapture(e.pointerId);
    drag = { startX: e.clientX, startP: p, moved: false };
  });

  pull.addEventListener('pointermove', (e) => {
    if (!drag) return;
    if (!drag.moved && Math.abs(e.clientX - drag.startX) < 4) return;
    drag.moved = true;
    p = pFromPointer(e.clientX);
    render();
  });

  function endDrag() {
    if (!drag) return;
    if (drag.moved) {
      suppressClick = true;              // the click that follows a drag isn't a toggle
      animateTo(p >= 0.5 ? 1 : 0);       // snap to whichever end is nearer
    }
    drag = null;
  }
  pull.addEventListener('pointerup', endDrag);
  pull.addEventListener('pointercancel', endDrag);

  // Click, Enter or Space: toggle.
  pull.addEventListener('click', () => {
    if (suppressClick) { suppressClick = false; return; }
    animateTo(p >= 0.5 ? 0 : 1);
  });

  pull.addEventListener('keydown', (e) => {
    const nudge = { ArrowRight: 0.2, ArrowUp: 0.2, ArrowLeft: -0.2, ArrowDown: -0.2 }[e.key];
    if (nudge !== undefined) {
      e.preventDefault();
      cancelAnimationFrame(anim);
      p = Math.min(1, Math.max(0, p + nudge));
      render(); settle();
    } else if (e.key === 'Home') {
      e.preventDefault(); animateTo(0);
    } else if (e.key === 'End') {
      e.preventDefault(); animateTo(1);
    }
  });

  render();
})();
