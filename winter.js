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
  const fadeSeconds = 3;
  let mutedByGuest = false;
  let context, gain, frame;
  let fading = false;
  let playing = false;
  // Some mobile browsers ignore volume changes on the media element.
  try { track.volume = 0.001; } catch {}
  const needsGain = track.volume > 0.01;

  function render() {
    const on = playing && !track.paused && (!context || context.state === 'running');
    for (const button of buttons) {
      button.setAttribute('aria-pressed', String(on));
      button.title = on ? 'Musiqini söndür' : 'Musiqini aç';
      button.setAttribute('aria-label', button.title);
      button.querySelector('use').setAttribute('href', on ? '#speaker' : '#silent');
    }
  }

  function setLevel(value) {
    if (gain) gain.gain.value = value;
    else if (!needsGain) track.volume = value;
  }

  function startFade() {
    if (!playing || track.paused || mutedByGuest || document.hidden || fading) return;
    if (context && context.state !== 'running') return;
    fading = true;
    // Follow playback time, not network buffering or time spent awaiting a tap.
    let last = track.currentTime;
    let elapsed = 0;
    function tick() {
      const now = track.currentTime;
      elapsed += Math.max(0, now - last);
      last = now;
      const t = Math.min(1, elapsed / fadeSeconds);
      setLevel(targetVolume * t * t * (3 - 2 * t));
      if (t < 1) frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
  }

  function reset() {
    cancelAnimationFrame(frame);
    playing = false;
    fading = false;
    setLevel(0.001);
    render();
  }

  function stop() {
    track.pause();
    reset();
  }

  function connectGain() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    const ctx = new Audio();
    const output = ctx.createGain();
    output.gain.value = 0.001;
    ctx.createMediaElementSource(track).connect(output).connect(ctx.destination);
    context = ctx;
    gain = output;
    ctx.onstatechange = () => {
      render();
      startFade();
    };
  }

  function play(gesture) {
    if (mutedByGuest || document.hidden) return;
    if (needsGain && !context && !gesture) return;
    try {
      if (needsGain && !context) connectGain();
      // Both calls must be inside the gesture, before any await on iOS.
      if (context && context.state !== 'running') context.resume().catch(render);
      if (playing && !track.paused) return;
      if (track.error) track.load();
      track.play().catch(render);
    } catch {
      render();
    }
  }

  for (const button of buttons) {
    button.addEventListener('click', () => {
      // A blocked autoplay attempt is not a user mute. The first tap must play.
      mutedByGuest = button.getAttribute('aria-pressed') === 'true';
      if (mutedByGuest) stop();
      else play(true);
    });
  }

  function unlock(event) {
    if (event.target.closest('.music') || event.defaultPrevented || event.repeat) return;
    play(true);
  }
  for (const type of ['pointerup', 'touchend', 'click', 'keydown']) {
    document.addEventListener(type, unlock, {capture:true, passive:true});
  }
  track.addEventListener('playing', () => {
    if (mutedByGuest || document.hidden) return stop();
    playing = true;
    render();
    startFade();
  });
  track.addEventListener('pause', () => {
    if (track.paused) reset();
  });
  track.addEventListener('error', reset);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) stop();
    else play(false);
  });
  render();
  play(false);
})();
