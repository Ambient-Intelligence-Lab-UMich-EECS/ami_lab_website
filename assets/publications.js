(() => {
  const browser = document.querySelector('#paper-browser');
  const form = browser.querySelector('form');
  const query = form.elements.search;
  const type = form.elements.type;
  const year = form.elements.year;
  const topics = form.querySelector('#topics');
  const toggle = form.querySelector('.filter-toggle');
  const directions = [...browser.querySelectorAll('[data-direction]')];
  const boxes = [...topics.querySelectorAll('input')];
  const timeline = browser.querySelector('.timeline');
  const fold = text => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
  const tagKey = text => fold(text).replace(/\s+/g, '-');
  let direction = '';

  const papers = [...document.querySelectorAll('.paper')].map(element => {
    const {year, type, areas, venue, topics, search, label, work} = element.dataset;
    const title = element.querySelector('h3').textContent.trim();
    return {
      element, year, type, label, venue, work, title, areas: areas.trim().split(/\s+/),
      tags: topics.split('|').map(tagKey),
      text: fold([label, search, element.textContent].join(' ')).replace(/\s+/g, ' ')
    };
  });

  function showTopics(open) {
    topics.hidden = !open;
    toggle.setAttribute('aria-expanded', String(open));
  }

  // Retain shared URLs from the old archive. Unquoted terms must all match.
  // Quoted phrases are alternatives, as are tags belonging to the same group.
  function parse(text) {
    const terms = [], phrases = [], tags = [];
    for (const part of fold(text).match(/"[^"]*"|\S+/g) || []) {
      if (part.startsWith('"tag:')) tags.push(tagKey(part.slice(5, -1)));
      else if (part.startsWith('"')) phrases.push(part.replaceAll('"', ''));
      else terms.push(part);
    }
    return {terms, phrases, tags};
  }

  function render(save = true) {
    const {terms, phrases, tags} = parse(query.value);
    const groups = [...topics.querySelectorAll('fieldset')].map(group =>
      [...group.querySelectorAll(':checked')]).filter(group => group.length);
    const totals = {sensing: 0, ai: 0, '': 0};
    let overlap = 0, shown = 0;
    for (const paper of papers) {
      const matches = terms.every(term => paper.text.includes(term))
        && (!type.value || type.value === paper.type)
        && (!phrases.length || phrases.some(phrase => paper.text.includes(phrase)))
        && (!tags.length || tags.some(tag => paper.tags.includes(tag)))
        && groups.every(group => group.some(input => input.name === 'tag'
          ? paper.tags.includes(tagKey(input.value))
          : input.dataset.venues.split('|').some(v => paper.venue.includes(v))));
      const inYear = !year.value || year.value === paper.year;
      if (matches && inYear) {
        totals['']++;
        for (const name of paper.areas) if (name) totals[name]++;
        if (paper.areas.length > 1) overlap++;
      }
      paper.available = matches && (!direction || paper.areas.includes(direction));
      paper.element.hidden = !paper.available || !inYear;
      if (!paper.element.hidden) shown++;
    }
    document.querySelectorAll('.paper-year').forEach(section => {
      section.hidden = !section.querySelector('.paper:not([hidden])');
    });
    for (const button of directions) {
      const name = button.dataset.direction;
      button.setAttribute('aria-pressed', String(name === direction));
      button.querySelector('span').textContent = totals[name];
    }
    browser.querySelector('.overlap').textContent = overlap ? overlap + ' in both directions' : '';
    browser.querySelector('.no-matches').hidden = shown > 0;
    browser.querySelector('#result-count').textContent = shown + ' of ' + papers.length;
    const selected = topics.querySelectorAll(':checked').length;
    toggle.querySelector('span').textContent = selected ? '(' + selected + ')' : '';
    form.querySelector('.clear-filters').disabled = !query.value && !selected && !type.value && !year.value && !direction;
    chart.update(save ? '' : location.hash.slice(1));
    if (save) {
      const url = new URL(location.href);
      for (const key of ['direction', 'year', 'type', 'search', 'tag', 'venue']) url.searchParams.delete(key);
      if (direction) url.searchParams.set('direction', direction);
      for (const [key, value] of new FormData(form)) {
        if (value) url.searchParams.append(key, value);
      }
      url.hash = '';
      history.replaceState(null, '', url);
    }
  }

  function restore() {
    const params = new URLSearchParams(location.search);
    query.value = params.get('search') || '';
    for (const select of [year, type]) {
      select.value = params.get(select.name) || '';
      if (select.selectedIndex < 0) select.selectedIndex = 0;
    }
    direction = directions.find(b => b.dataset.direction === params.get('direction'))?.dataset.direction || '';
    const legacy = parse(query.value);
    if (legacy.tags.length && !legacy.terms.length && !legacy.phrases.length &&
        legacy.tags.every(tag => boxes.some(box => tagKey(box.value) === tag))) {
      query.value = '';
    }
    for (const box of boxes) {
      box.checked = params.getAll(box.name).includes(box.value)
        || (!query.value && legacy.tags.includes(tagKey(box.value)));
    }
    const target = document.getElementById(location.hash.slice(1));
    showTopics(boxes.some(box => box.checked) || topics.contains(target));
    if (target === timeline) timeline.open = true;
    else if (!target && (query.value || type.value || year.value || !topics.hidden)) timeline.open = false;
    render(false);
  }

  // Match topics once per work. Its paper and demo keep distinct anchors,
  // but share the same incoming and outgoing connections.
  function createChart() {
    const plot = timeline.querySelector('.year-plot');
    const scroller = timeline.querySelector('.year-scroll');
    const info = timeline.querySelector('.star-info');
    const preview = new Image();
    preview.className = 'star-image';
    preview.alt = '';
    info.querySelector('.star-copy').before(preview);
    const title = info.querySelector('h3');
    const jump = info.querySelector('.star-jump');
    const back = document.createElement('a');
    back.href = '#constellation';
    back.className = 'back-to-chart';
    back.textContent = 'Back to constellation ↑';
    back.addEventListener('click', () => { timeline.open = true; });
    const pager = info.querySelector('.star-pager');
    const [previous, next] = pager.querySelectorAll('button');
    const areaNames = new Map(directions.map(b => [b.dataset.direction, b.firstChild.textContent.trim()]));
    const svg = plot.querySelector('svg');
    const motion = matchMedia('(prefers-reduced-motion: no-preference) and (forced-colors: none)');
    const yearButtons = [];
    const grouped = [...new Set(papers.map(p => p.year))].sort();
    const links = [];
    const works = new Map();
    for (const paper of papers) {
      if (!works.has(paper.work)) works.set(paper.work, []);
      works.get(paper.work).push(paper);
    }
    let opened = false, laneCount = 0;
    let active = [], pinned, shown;

    function spotlight(paper) {
      const neighbors = new Set();
      for (const {start, end, path} of links) {
        const connected = !start.element.hidden && !end.element.hidden &&
          (start === paper || end === paper);
        path.classList.toggle('lit', connected);
        if (connected) neighbors.add(start === paper ? end : start);
      }
      for (const p of papers) p.dot.classList.toggle('neighbor', neighbors.has(p));
      plot.classList.toggle('exploring', neighbors.size > 0);
    }

    // Hover and keyboard focus preview a paper. A click keeps it selected
    // after the pointer leaves, without moving the document to its citation.
    function display(paper, refresh = false) {
      if (shown === paper && !refresh) return;
      shown?.dot.classList.remove('selected');
      shown = paper;
      spotlight(paper);
      info.hidden = !paper;
      if (!paper) return;
      paper.dot.classList.add('selected');
      const {element} = paper;
      const src = element.querySelector('img')?.src;
      preview.hidden = !src;
      if (src && preview.src !== src) preview.src = src;
      const venue = paper.venue.replace(/\s*'\d{2}/, '');
      const kind = {demo: 'Demo', poster: 'Poster'}[paper.type];
      info.querySelector('.star-meta').textContent =
        [venue, paper.year, kind, ...paper.areas.map(a => areaNames.get(a))].filter(Boolean).join(' · ');
      title.textContent = paper.title;
      info.querySelector('.star-tags').textContent = element.dataset.topics.split('|')
        .filter(t => t && t !== 'Extended Sensing Capabilities').slice(0, 2).map(t => '#' + t).join('  ');
      pager.querySelector('span').textContent = (active.indexOf(paper) + 1) + ' / ' + active.length;
      jump.href = '#' + element.id;
      info.dataset.paper = element.id;
    }

    function select(paper, refresh = false) {
      pinned = paper;
      for (const p of papers) {
        p.dot.tabIndex = p === pinned ? 0 : -1;
        p.dot.setAttribute('aria-pressed', String(p === pinned));
      }
      display(pinned, refresh);
      if (pinned && timeline.open) reveal(pinned.dot);
    }

    // Keep the page at the constellation. Only its horizontal strip can move.
    function reveal(dot) {
      const column = dot.closest('.year-column');
      const left = column.offsetLeft - parseFloat(getComputedStyle(plot).paddingLeft);
      const right = left + column.offsetWidth;
      if (left < scroller.scrollLeft - 1 || right > scroller.scrollLeft + scroller.clientWidth + 1) {
        scroller.scrollLeft = left;
      }
    }

    function page(step) {
      select(active[(active.indexOf(pinned) + step + active.length) % active.length]);
    }
    previous.addEventListener('click', () => page(-1));
    next.addEventListener('click', () => page(1));

    function move(event, from) {
      if (event.altKey || event.ctrlKey || event.metaKey) return;
      const vector = {ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1]}[event.key];
      if (!vector) return;
      event.preventDefault();
      const origin = from.getBoundingClientRect();
      let target, best = Infinity;
      for (const {dot} of active) {
        const box = dot.getBoundingClientRect();
        const dx = box.left - origin.left;
        const dy = box.top + box.height / 2 - origin.top - origin.height / 2;
        const forward = vector[0] * dx + vector[1] * dy;
        if (forward <= 0) continue;
        const score = (dx * dx + dy * dy) / forward;
        if (score < best) { best = score; target = dot; }
      }
      if (target) {
        target.focus({preventScroll: true});
        reveal(target);
      }
    }

    for (const date of grouped) {
      const column = document.createElement('div');
      column.className = 'year-column';
      plot.append(column);
      const group = papers.filter(p => p.year === date);
      group.sort((a,b) => b.areas[0].localeCompare(a.areas[0]) ||
        Number(a.work !== a.element.id) - Number(b.work !== b.element.id));
      // Split busy years into lanes so the preview stays near the stars.
      const lanes = Math.ceil(group.length / 7);
      laneCount += lanes;
      column.style.gridColumn = 'span ' + lanes;
      const points = document.createElement('div');
      points.className = 'points';
      const rows = Math.ceil(group.length / lanes);
      points.style.gridTemplateRows = 'repeat(' + rows + ', 1fr)';
      points.classList.toggle('multi-lane', lanes > 1);
      column.append(points);
      for (const [i, paper] of group.entries()) {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'point';
        dot.dataset.paper = paper.element.id;
        if (lanes > 1) dot.classList.add(Math.floor(i / rows) % 2 ? 'lower' : 'upper');
        dot.textContent = paper.label || paper.venue;
        dot.setAttribute('aria-label', [paper.label, paper.title, date].filter(Boolean).join(', '));
        dot.setAttribute('aria-controls', info.id);
        dot.dataset.area = paper.areas.length > 1 ? 'both' : paper.areas[0];
        // A jump back from the archive may place a different star under a
        // stationary pointer. Only actual movement should preview that star.
        dot.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') display(paper); });
        dot.addEventListener('focus', () => display(paper));
        dot.addEventListener('pointerleave', () => display(pinned));
        dot.addEventListener('blur', () => display(pinned));
        dot.addEventListener('click', () => select(paper));
        dot.addEventListener('keydown', e => move(e, dot));
        points.append(dot);
        paper.dot = dot;
      }
      const button = document.createElement('button');
      button.className = 'year-button';
      button.type = 'button';
      button.textContent = date;
      button.addEventListener('click', () => { year.value = year.value === date ? '' : date; render(); });
      column.append(button);
      yearButtons.push({date, button, group, column});
    }

    const originals = [...works.entries()].map(([id, entries]) =>
      entries.find(p => p.element.id === id) || entries[0]);
    for (const paper of originals) {
      const specific = paper.tags.filter(t => t && t !== 'extended-sensing-capabilities');
      const [best] = originals.filter(p => p.year < paper.year)
        .map(p => ({p, score: specific.filter(t => p.tags.includes(t)).length}))
        .sort((a, b) => b.score - a.score || b.p.year - a.p.year);
      if (!best?.score) continue;
      for (const start of works.get(best.p.work)) {
        for (const end of works.get(paper.work)) {
          const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
          path.setAttribute('pathLength', '1');
          path.dataset.area = end.dot.dataset.area;
          links.push({start, end, path});
          svg.append(path);
        }
      }
    }

    function connect() {
      if (!timeline.open) return;
      const box = plot.getBoundingClientRect();
      const points = new Map(papers.map(paper => {
        const rect = paper.dot.getBoundingClientRect();
        return [paper, { x: rect.left - box.left + 9, y: rect.top - box.top + rect.height / 2 }];
      }));
      const stars = [...points.values()];
      for (const {path, start, end} of links) {
        const a = points.get(start), b = points.get(end);
        const dx = b.x - a.x;
        // Equally spaced Bézier controls make x linear. Test the curve's
        // height at intermediate stars so a crossing doesn't look like a link.
        const bend = [0, -18, 18, -36, 36].find(offset => stars.every(({x, y}) => {
          if (x <= a.x || x >= b.x) return true;
          const t = (x - a.x) / dx;
          const height = a.y + (b.y - a.y) * t * t * (3 - 2 * t) + 3 * t * (1 - t) * offset;
          return height > 5 && Math.abs(height - y) > 10;
        })) ?? 0;
        path.setAttribute('d', `M${a.x},${a.y} C${a.x + dx / 3},${a.y + bend} ${b.x - dx / 3},${b.y + bend} ${b.x},${b.y}`);
      }
    }
    function stopDrawing() {
      plot.classList.remove('drawing');
    }

    function draw() {
      if (!motion.matches || papers.every(paper => paper.element.hidden)) return;

      // Time the sweep against the visible years, including a phone scrolled
      // to the most recent publications. Nodes never move away from their links.
      const left = scroller.scrollLeft;
      const right = left + scroller.clientWidth;
      const visible = yearButtons.filter(({column, group}) =>
        column.offsetLeft + column.offsetWidth > left + 30 && column.offsetLeft < right - 12 &&
        group.some(p => !p.element.hidden));
      const first = yearButtons.indexOf(visible[0]);
      const step = Math.min(310, 1100 / Math.max(1, visible.length - 1));
      yearButtons.forEach(({group}, index) => {
        group.forEach((paper, row) => {
          const delay = index === yearButtons.length - 1 ? row * 35 : Math.min(80, row * 20);
          paper.arrival = 160 + (index - first) * step + delay;
          paper.dot.style.setProperty('--arrival', paper.arrival + 'ms');
        });
      });
      for (const {start, end, path} of links) {
        const duration = Math.max(180, Math.min(720, end.arrival - start.arrival + 50));
        path.style.setProperty('--departure', end.arrival - duration + 60 + 'ms');
        path.style.setProperty('--flight', duration + 'ms');
      }
      plot.classList.add('drawing');
    }
    let lastWidth = 0;
    function layout() {
      const width = scroller.clientWidth;
      if (!timeline.open || !width) return;
      if (width !== lastWidth) {
        // Fit a whole number of year columns. Preserve the reader's position
        // across rotation and show the latest years on the first visit.
        const range = plot.offsetWidth - lastWidth;
        const fraction = lastWidth && range > 0 ? scroller.scrollLeft / range : 1;
        const padding = 2 * parseFloat(getComputedStyle(plot).paddingLeft);
        const room = width - padding;
        const count = Math.max(1, Math.floor(room / (width < 1024 ? 102 : 106)));
        plot.style.minWidth = (room / count * laneCount + padding) + 'px';
        scroller.scrollLeft = fraction * (scroller.scrollWidth - width);
        lastWidth = width;
      }
      connect();
      if (!opened) {
        opened = true;
        if (pinned) reveal(pinned.dot);
        draw();
      }
    }
    new ResizeObserver(layout).observe(scroller);
    timeline.addEventListener('toggle', () => {
      if (!timeline.open) return stopDrawing();
      layout();
      if (pinned) reveal(pinned.dot);
    });
    motion.addEventListener('change', stopDrawing);
    plot.addEventListener('pointerdown', stopDrawing);
    plot.addEventListener('focusin', stopDrawing);
    const clear = timeline.querySelector('.all-years');
    clear.addEventListener('click', () => { year.value = ''; render(); });
    return {
      update(anchor) {
        stopDrawing();
        active = papers.filter(p => !p.element.hidden);
        previous.disabled = next.disabled = active.length < 2;
        for (const paper of papers) {
          paper.dot.toggleAttribute('inert', paper.element.hidden);
        }
        for (const {start, end, path} of links) {
          path.style.display = start.element.hidden || end.element.hidden ? 'none' : '';
        }
        for (const {button, date, group} of yearButtons) {
          button.disabled = !group.some(p => p.available);
          button.setAttribute('aria-pressed', String(year.value === date));
        }
        clear.setAttribute('aria-pressed', String(!year.value));
        // Deep links and the explicit "View publication" action still open
        // full entries. Returning to the chart keeps that paper selected.
        const target = active.find(p => p.element.id === anchor);
        back.remove();
        if (target) target.element.querySelector('.paper-meta').append(back);
        select(target || (active.includes(pinned) ? pinned : active[0]), true);
      }
    };
  }

  const chart = createChart();
  toggle.addEventListener('click', () => showTopics(topics.hidden));
  form.addEventListener('input', () => render());
  form.addEventListener('reset', event => {
    // The reset event fires before native controls return to their defaults.
    event.preventDefault();
    direction = query.value = type.value = year.value = '';
    for (const box of boxes) box.checked = false;
    render();
    query.focus();
  });
  form.addEventListener('submit', event => {
    event.preventDefault();
    document.querySelector('.paper:not([hidden])')?.focus();
  });
  for (const button of directions) {
    button.addEventListener('click', () => { direction = button.dataset.direction; render(); });
  }
  browser.querySelector('.no-matches button').addEventListener('click', () => form.reset());
  window.addEventListener('popstate', restore);
  browser.hidden = false;
  restore();
})();
