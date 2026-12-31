(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const players = [];
  const dialog = document.querySelector('.demo-dialog');
  const expanded = dialog.querySelector('video');

  // The full-size player shares the current clip and position with its preview.
  function enlarge(video, caption, title) {
    dialog.querySelector('h2').textContent = title;
    dialog.querySelector('.resources').replaceWith(caption.querySelector('.resources').cloneNode(true));
    expanded.src = video.src;
    expanded.poster = video.poster;
    expanded.setAttribute('aria-label', video.getAttribute('aria-label'));
    expanded.currentTime = video.currentTime;
    dialog.showModal();
    players.forEach(sync => sync());
    expanded.play().catch(() => {}); // Native controls remain available.
    dialog.onclose = () => {
      expanded.pause();
      if (expanded.readyState) video.currentTime = expanded.currentTime;
      expanded.removeAttribute('src');
      expanded.load();
      players.forEach(sync => sync());
    };
  }
  dialog.addEventListener('click', event => {
    if (event.target === dialog || event.target.closest('a')) dialog.close();
  });

  for (const panel of document.querySelectorAll('.showcase')) {
    const video = panel.querySelector('video');
    const playback = panel.querySelector('.playback');
    const expand = panel.querySelector('.enlarge');
    const captions = panel.querySelector('.captions');
    const copies = [...captions.children];
    const heading = panel.querySelector('h2').textContent.trim();
    const folder = new URL('.', video.src);
    let index = 0;
    let visible = false;
    let playing = !reduced.matches && !navigator.connection?.saveData;

    // Without JS, the project names are ordinary links and the first clip has controls.
    const buttons = [...panel.querySelectorAll('[data-project]')].map((link, i) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = link.textContent.trim();
      button.setAttribute('aria-pressed', String(i === 0));
      button.addEventListener('click', () => select(i));
      button.addEventListener('keydown', event => {
        if (!['ArrowLeft', 'ArrowRight'].includes(event.key)) return;
        event.preventDefault();
        select(i + (event.key === 'ArrowRight' ? 1 : -1));
        buttons[index].focus();
      });
      link.replaceWith(button);
      return button;
    });

    function select(i) {
      video.pause();
      buttons[index].style.removeProperty('--progress');
      index = (i + copies.length) % copies.length;
      buttons.forEach((button, j) => {
        button.setAttribute('aria-pressed', String(j === index));
        copies[j].toggleAttribute('inert', j !== index);
      });
      const project = copies[index].dataset;
      video.poster = new URL(project.id + '.jpg', folder);
      video.src = new URL(project.id + '.mp4', folder);
      video.setAttribute('aria-label', project.alt);
      sync();
    }

    function sync() {
      panel.dataset.playing = String(playing);
      captions.setAttribute('aria-live', playing ? 'off' : 'polite');
      playback.title = (playing ? 'Pause ' : 'Play ') + heading + ' demos';
      playback.setAttribute('aria-label', playback.title);
      expand.setAttribute('aria-label', 'Enlarge ' + buttons[index].textContent + ' demo');
      if (!playing || !visible || document.hidden || dialog.open || captions.matches(':focus-within')) {
        video.pause();
        return;
      }
      video.play().catch(error => {
        if (error.name === 'AbortError') return;
        playing = false;
        sync();
      });
    }

    video.controls = false;
    playback.hidden = false;
    expand.hidden = !dialog.showModal;
    playback.addEventListener('click', () => { playing = !playing; sync(); });
    expand.addEventListener('click', () => enlarge(video, copies[index], buttons[index].textContent));
    video.addEventListener('ended', () => { if (playing) select(index + 1); });
    video.addEventListener('timeupdate', () => {
      const fraction = video.duration ? video.currentTime / video.duration : 0;
      buttons[index].style.setProperty('--progress', fraction);
    });
    reduced.addEventListener('change', () => { playing = !reduced.matches; sync(); });
    captions.addEventListener('focusin', sync);
    captions.addEventListener('focusout', () => queueMicrotask(sync));
    document.addEventListener('visibilitychange', sync);
    players.push(sync);
    sync();
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio >= .15;
      sync();
    }, { threshold: 0.15 }).observe(video);
  }
})();

// Two sets of optical fringes frame the introduction. Draw only on resize
// and theme changes so that the videos have the animation budget.
(() => {
  const canvas = document.getElementById('waves');
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  function draw() {
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2);
    canvas.width = width * dpr;
    canvas.height = height * dpr;
    ctx.scale(dpr, dpr);
    const night = document.documentElement.dataset.dark === 'true';
    const phone = width < 700;
    const reach = Math.min(width * (phone ? .3 : .35), 750);

    for (const right of [false, true]) {
      ctx.save();
      if (right) { ctx.translate(width, 0); ctx.scale(-1, 1); }
      const ink = right ? ['#fc83ca', '#bf83ff', '#7878ff'] : ['#4fddff', '#388cff', '#8780ff'];
      const glow = ctx.createRadialGradient(0, height * .6, 0, 0, height * .6, reach * .7);
      glow.addColorStop(0, ink[1] + (night ? '28' : '1b'));
      glow.addColorStop(1, ink[2] + '00');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, reach, height);
      const gradient = ctx.createLinearGradient(0, 0, reach, 0);
      gradient.addColorStop(0, ink[0]);
      gradient.addColorStop(.21, ink[1] + 'c9');
      gradient.addColorStop(.58, ink[2] + '53');
      gradient.addColorStop(.98, ink[2] + '00');
      ctx.strokeStyle = gradient;
      const alpha = (night ? 1 : .77) * (phone ? .43 : 1);
      for (let i = 0; i <= 76; i++) {
        const u = i / 76;
        const phase = (right ? .4 : 0) + u * 2.65;
        ctx.globalAlpha = alpha * (.16 + .54 * Math.sin(u * Math.PI) ** 2);
        ctx.lineWidth = i % 9 === 0 ? 1.15 : .68;
        ctx.beginPath();
        for (let x = 0; x <= reach; x += 2) {
          const t = x / reach;
          const y = .53 + .25 * t + (1 - t) * (phone ? .62 : 1) * (
            .24 * Math.cos(7.7 * t + phase) +
            .12 * Math.sin(13 * t - u * 4.8 + (right ? 3 : 1)) +
            .41 * (u - .5)
          );
          ctx.lineTo(x, y * height);
        }
        ctx.stroke();
      }
      ctx.restore();
    }
  }
  new ResizeObserver(draw).observe(canvas);
  new MutationObserver(draw).observe(document.documentElement, {
    attributes: true, attributeFilter: ['data-dark']
  });
})();
