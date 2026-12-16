(() => {
  const snow = document.querySelector('.snowfall');
  const flakes = document.createDocumentFragment();
  const count = Math.min(64, Math.max(27, Math.round(innerWidth / 24)));
  for (let index = 0; index < count; index++) {
    const flake = document.createElement('i');
    const depth = Math.random();
    const crystal = index % 5 === 0;
    const duration = 18 - depth * 10 + Math.random() * 2;
    const size = crystal ? 8 + depth * 6 : 2 + depth * 4;
    if (crystal) flake.className = 'crystal';
    else if (depth > 0.82 || depth < 0.2) flake.className = 'soft';
    const props = {
      size:size+'px',left:(index + Math.random()) * 100 / count + '%',
      breeze:(8 + 25 * Math.random())+'px',wind:(Math.random()*72-21)+'px',
      duration:duration+'s',delay:-(index * 0.618 % 1) * duration+'s',
      swing:(3 + Math.random()*4)+'s',opacity:0.38 + depth*0.52
    };
    for (const [name,value] of Object.entries(props)) flake.style.setProperty('--'+name,value);
    flakes.appendChild(flake);
  }
  snow.appendChild(flakes);

  const track = document.querySelector('#winter-track');
  const buttons = document.querySelectorAll('.music');
  const targetVolume = 0.5;
  const fadeSeconds = 3;
  const preview = window.self !== window.top && new URLSearchParams(location.search).get('previewTheme');
  let currentTrack = '';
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
    if (!currentTrack || mutedByGuest || document.hidden) return;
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
    if (!currentTrack || mutedByGuest || document.hidden) return stop();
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
  window.applyHolidayTheme = selection => {
    const theme = holidayThemes.find(t => t.id === (preview || selection.id));
    const root = document.documentElement;
    const id = theme?.id || 'off';
    if (root.dataset.holiday !== id) {
      root.dataset.holiday = id;
      root.dataset.season = theme?.style || '';
      snow.hidden = !['snow','spring','roses'].includes(theme?.style);
      for (const label of document.querySelectorAll('.holiday-greeting')) {
        label.hidden = !theme;
        label.textContent = theme ? theme.title + ' mübarək!' : '';
      }
      document.querySelector('meta[name="theme-color"]').content = getComputedStyle(root).getPropertyValue('--brand').trim();
    }
    const file = !preview && selection.music && theme ? theme.file : '';
    if (currentTrack === file) return;
    currentTrack = file;
    stop();
    for (const button of buttons) button.hidden = !file;
    if (file) track.src = 'assets/' + file + '.mp3';
    else track.removeAttribute('src');
    track.load();
    if (file) play(false);
  };
  render();
})();
