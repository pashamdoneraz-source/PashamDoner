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
  const targetVolume = 0.5;
  const fadeDuration = 3200;
  let enabled = true;
  let context, gain, frame;
  // Some mobile browsers ignore or reject volume changes on the element.
  try { track.volume = 0.001; } catch {}
  const needsGain = track.volume > 0.01;

  function render() {
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(enabled));
      button.title = enabled ? 'Musiqini söndür' : 'Musiqini aç';
      button.setAttribute('aria-label', button.title);
      button.querySelector('use').setAttribute('href', enabled ? '#speaker' : '#silent');
    }
  }

  function setLevel(value) {
    if (gain) gain.gain.value = value;
    else if (!needsGain) track.volume = value;
  }

  function fadeIn() {
    cancelAnimationFrame(frame);
    const start = performance.now();
    function tick(now) {
      if (!enabled || track.paused) return;
      const t = Math.min(1, (now - start) / fadeDuration);
      setLevel(targetVolume * t * t * (3 - 2 * t));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function stop() {
    cancelAnimationFrame(frame);
    track.pause();
    setLevel(0);
  }

  async function play(gesture) {
    if (!enabled || document.hidden) return;
    if (needsGain && !context && !gesture) return;
    try {
      if (needsGain && !context) {
        const Audio = window.AudioContext || window.webkitAudioContext;
        const ctx = new Audio();
        const output = ctx.createGain();
        output.gain.value = 0;
        ctx.createMediaElementSource(track).connect(output).connect(ctx.destination);
        context = ctx;
        gain = output;
      }
      if (context && context.state !== 'running') context.resume().catch(stop);
      if (!track.paused) return;
      setLevel(0.001);
      await track.play();
    } catch (error) {
      // Leave music enabled while waiting for the first user gesture.
      if (error.name !== 'NotAllowedError' && error.name !== 'AbortError') {
        enabled = false;
        render();
      }
    }
  }
  for (const button of buttons) {
    button.addEventListener('click', () => {
      enabled = !enabled;
      if (enabled) play(true);
      else stop();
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
  // A buffer refill also emits 'playing'. Do not restart a completed fade.
  track.addEventListener('playing', () => {
    if (!enabled || document.hidden) stop();
    else if ((gain ? gain.gain.value : track.volume) < 0.002) fadeIn();
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else play(false);
  });
  render();
  play(false);
})();
