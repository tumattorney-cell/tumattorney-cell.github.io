(() => {
  const reel = document.querySelector('.story-reel');
  if (!reel) return;

  const deck = reel.querySelector('.story-panels');
  const panels = Array.from(deck.querySelectorAll('.story-panel'));
  const controls = reel.querySelector('.story-controls');
  const picks = Array.from(controls.querySelectorAll('.story-pick'));
  const playButton = controls.querySelector('.story-play');
  const counter = controls.querySelector('.story-count b');
  const status = reel.querySelector('[role="status"]');
  const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const interval = 10000;
  let current = 0;
  let playing = !motion.matches;
  let hovering = false;
  let inView = true;
  let pointerInteraction = false;
  let timer;
  let touchStart;

  function scheduleNext() {
    window.clearTimeout(timer);
    if (playing && inView && !hovering && !document.hidden) {
      timer = window.setTimeout(() => show(current + 1), interval);
    }
  }

  function show(index, announce = false) {
    current = (index + panels.length) % panels.length;
    panels.forEach((panel, i) => {
      const selected = i === current;
      panel.classList.toggle('is-current', selected);
      panel.setAttribute('aria-hidden', String(!selected));
      panel.inert = !selected;
      if (selected) picks[i].setAttribute('aria-current', 'true');
      else picks[i].removeAttribute('aria-current');
    });
    counter.textContent = String(current + 1);
    if (announce) status.textContent = panels[current].getAttribute('aria-label');
    scheduleNext();
  }

  function setPlaying(value) {
    playing = value;
    playButton.classList.toggle('is-paused', !playing);
    playButton.setAttribute('aria-label', playing ? reel.dataset.pauseLabel : reel.dataset.playLabel);
    playButton.querySelector('span').textContent = playing ? reel.dataset.pause : reel.dataset.play;
    scheduleNext();
  }

  function choose(index) {
    setPlaying(false);
    show(index, true);
  }

  reel.classList.add('is-ready');
  controls.hidden = false;
  show(0);
  setPlaying(playing);
  playButton.addEventListener('click', () => setPlaying(!playing));
  controls.querySelector('.story-prev').addEventListener('click', () => choose(current - 1));
  controls.querySelector('.story-next').addEventListener('click', () => choose(current + 1));
  picks.forEach((button, index) => button.addEventListener('click', () => choose(index)));
  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
    event.preventDefault();
    choose(current + (event.key === 'ArrowRight' ? 1 : -1));
    if (event.target.classList.contains('story-pick')) picks[current].focus();
  });

  document.addEventListener('pointerdown', () => { pointerInteraction = true; }, true);
  document.addEventListener('keydown', () => { pointerInteraction = false; }, true);
  reel.addEventListener('focusin', () => {
    if (!pointerInteraction) setPlaying(false);
  });

  deck.addEventListener('pointerenter', event => {
    if (event.pointerType === 'mouse') {
      hovering = true;
      scheduleNext();
    }
  });
  deck.addEventListener('pointerleave', event => {
    if (event.pointerType === 'mouse') {
      hovering = false;
      scheduleNext();
    }
  });
  deck.addEventListener('pointerdown', event => {
    if (event.pointerType !== 'touch' || !event.isPrimary) return;
    touchStart = { x: event.clientX, y: event.clientY, id: event.pointerId };
  });
  deck.addEventListener('pointerup', event => {
    if (!touchStart || event.pointerId !== touchStart.id) return;
    const dx = event.clientX - touchStart.x;
    const dy = event.clientY - touchStart.y;
    touchStart = null;
    if (Math.abs(dx) >= 45 && Math.abs(dx) > 1.5 * Math.abs(dy)) choose(current + (dx < 0 ? 1 : -1));
  });
  deck.addEventListener('pointercancel', () => { touchStart = null; });

  document.addEventListener('visibilitychange', scheduleNext);
  motion.addEventListener('change', event => { if (event.matches) setPlaying(false); });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      scheduleNext();
    });
    observer.observe(reel);
  }
})();

