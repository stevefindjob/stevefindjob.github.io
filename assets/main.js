(() => {
  const controls = document.querySelector('.picker');
  const scenes = [...document.querySelectorAll('.scene')];
  const names = [
    'First light, photographer on a mountain ridge.',
    'Sunrise over a sea of clouds.',
    'Northern lights over an icy lagoon.'
  ];
  let current = 0;
  function changeScene(step) {
    current = (current + step + scenes.length) % scenes.length;
    scenes.forEach((item, i) => item.classList.toggle('current', i === current));
    controls.querySelector('b').textContent = String(current+1).padStart(2,'0');
    controls.querySelector('#scene-label').textContent = names[current] + ' Landscape ';
    controls.style.setProperty('--scene', current);
  }
  const [prev,next] = controls.querySelectorAll('button');
  prev.addEventListener('click', () => changeScene(-1));
  next.addEventListener('click', () => changeScene(1));
  controls.addEventListener('keydown', e => {
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
      e.preventDefault();
      changeScene(e.key === 'ArrowLeft' ? -1 : 1);
    }
  });
  controls.hidden = false;
})();

// Load only the authorized hosted player and only at the visitor's request.
(() => {
  const watch = document.getElementById('watch');
  const dialog = document.getElementById('film');
  const screen = dialog.querySelector('.screen');
  const notice = dialog.querySelector('.film-status');
  const message = notice.querySelector('p');
  const retry = notice.querySelector('button');
  const localFile = location.protocol === 'file:';
  // YouTube requires an HTTP referrer. Use the same loopback preview when
  // the home page itself was double-clicked in Finder.
  const src = new URL('assets/film.html', localFile ? 'http://127.0.0.1:48630/' : location.href);
  let frame, timer;
  function stop() {
    clearTimeout(timer);
    frame?.remove();
    frame = null;
  }
  function fail(text) {
    stop();
    message.textContent = text;
    notice.hidden = retry.hidden = false;
  }
  function load() {
    stop();
    if (!navigator.onLine) {
      fail('The film needs an internet connection. Reconnect to play it here.');
      return;
    }
    notice.hidden = false;
    retry.hidden = true;
    message.textContent = 'Loading MediaStorm’s film…';
    frame = document.createElement('iframe');
    frame.title = 'MediaStorm’s 2023–24 landscape showreel on YouTube';
    frame.allow = 'autoplay; fullscreen; encrypted-media; picture-in-picture';
    frame.allowFullscreen = true;
    frame.style.visibility = 'hidden';
    frame.src = src.href;
    screen.append(frame);
    timer = setTimeout(() => fail(localFile ?
      'To play this film, open Preview.command in the site folder and check your internet connection.' :
      'The player is taking too long to respond. Check your connection and try again.'), localFile ? 4500 : 18000);
  }
  window.addEventListener('message', e => {
    if (!frame || e.source !== frame.contentWindow || e.origin !== src.origin) return;
    if (e.data === 'film-loading') {
      clearTimeout(timer);
      timer = setTimeout(() => fail('YouTube could not load the film. Check your connection and try again.'), 20000);
    }
    if (e.data === 'film-ready') {
      clearTimeout(timer);
      notice.hidden = true;
      frame.style.visibility = 'visible';
    }
    if (e.data === 'film-error') fail('YouTube could not play the film here. Check your connection and try again.');
  });
  window.addEventListener('offline', () => {
    if (dialog.open) fail('The film needs an internet connection. Reconnect to play it here.');
  });
  watch.addEventListener('click', () => { dialog.showModal(); load(); });
  retry.addEventListener('click', load);
  dialog.querySelector('#close-film').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('close', stop);
  if (dialog.showModal) watch.hidden = false;
})();
