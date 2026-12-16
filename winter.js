(() => {
  const snow = document.querySelector('.snowfall');
  const flakes = document.createDocumentFragment();
  const count = Math.min(36, Math.max(16, Math.round(innerWidth / 35)));
  for (let index = 0; index < count; index++) {
    const flake = document.createElement('i');
    const duration = 10 + Math.random() * 9;
    const size = index % 4 === 3 ? 8 + Math.random() * 4 : 2 + Math.random() * 3;
    flake.style.setProperty('--size', size + 'px');
    flake.style.setProperty('--left', (index + Math.random()) * 100 / count + '%');
    flake.style.setProperty('--sway', (Math.random() - 0.5) * 65 + 'px');
    flake.style.setProperty('--duration', duration + 's');
    flake.style.setProperty('--delay', -Math.random() * duration + 's');
    flake.style.setProperty('--opacity', 0.5 + Math.random() * 0.45);
    flakes.appendChild(flake);
  }
  snow.appendChild(flakes);

  const track = document.querySelector('#winter-track');
  const buttons = document.querySelectorAll('.music');
  const key = 'pasam-winter-muted';
  const volume = 0.5;
  let muted = false;
  let context;
  let waiting = false;
  try { muted = localStorage.getItem(key) === 'yes'; } catch {}
  track.volume = volume;
  // On iOS the media element can ignore volume, so attenuate through Web Audio.
  const needsGain = track.volume !== volume;
  function render() {
    const on = !track.paused && !track.error;
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(on));
      button.title = on ? 'Musiqini söndür' : 'Musiqini aç';
      button.setAttribute('aria-label', button.title);
      button.querySelector('use').setAttribute('href', on ? '#speaker' : '#silent');
    }
  }
  async function play(gesture) {
    if (document.hidden || muted || waiting || !track.paused) return;
    if (needsGain && !gesture && !context) return;
    waiting = true;
    try {
      if (needsGain && !context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (Audio) {
          const ctx = new Audio();
          const gain = ctx.createGain();
          gain.gain.value = volume;
          ctx.createMediaElementSource(track).connect(gain).connect(ctx.destination);
          context = ctx;
        }
      }
      if (context && context.state !== 'running') context.resume().catch(() => track.pause());
      await track.play();
    } catch {
      // Autoplay may require a tap. Keep the silent icon until playback succeeds.
    } finally {
      waiting = false;
      render();
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      muted = !track.paused;
      try { localStorage.setItem(key, muted ? 'yes' : 'no'); } catch {}
      if (muted) track.pause();
      else play(true);
      render();
    });
  }
  function unlock(event) {
    if (event.target.closest('.music') || event.defaultPrevented || event.repeat) return;
    play(true);
  }
  document.addEventListener('pointerup', unlock);
  document.addEventListener('click', unlock);
  document.addEventListener('keydown', unlock);
  for (const type of ['play','playing','pause','error']) track.addEventListener(type, render);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) track.pause();
    else play(false);
  });
  render();
  play(false);
})();
