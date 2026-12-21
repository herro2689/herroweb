// Title switch: flips between nickname and real name.
(function () {
  const btn = document.querySelector('.name-switch');
  if (!btn) return;
  const knob = btn.querySelector('.name-switch-knob');
  const nick = btn.querySelector('.name-nick');
  const real = btn.querySelector('.name-real');
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  btn.addEventListener('click', () => {
    const before = knob.getBoundingClientRect().left;
    const on = btn.getAttribute('aria-checked') !== 'true';

    btn.setAttribute('aria-checked', String(on));
    nick.hidden = on;
    real.hidden = !on;

    if (reduceMotion.matches) return;
    // slide the knob from where it was to where it is now
    const after = knob.getBoundingClientRect().left;
    knob.animate(
      [{ transform: `translateX(${before - after}px)` }, { transform: 'none' }],
      { duration: 280, easing: 'cubic-bezier(.3,.7,.4,1)' }
    );
    (on ? real : nick).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 280 });
  });
})();
