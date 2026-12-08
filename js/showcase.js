// Header showcase: five slides, each one headline number from the data with a small drawing behind it.
// Slides sit in a native horizontal scroller, so phones can swipe; autoplay holds on hover, focus and when off screen.
const HOLD = 6;
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
// each slide sits on a photo of Daytona from Brandon’s Travel Guides

export function initShowcase(root, D) {
  const nf = (v) => Number(v).toLocaleString('en-US');
  const $ = (s) => root.querySelector(s);
  const track = $('.sc-track'), dotsBox = $('.sc-dots'), info = $('.sc-info'), playBtn = $('.sc-play');
  const k = D.kpi, mo = D.monthly;

  // drawings, 400 x 200
  const area = (() => {
    const mx = Math.max(...mo.map((m) => m.pax)), mn = Math.min(...mo.map((m) => m.pax));
    const x = (i) => 10 + (i / (mo.length - 1)) * 380, y = (v) => 150 - ((v - mn) / (mx - mn)) * 110;
    const pts = mo.map((m, i) => `${x(i).toFixed(1)},${y(m.pax).toFixed(1)}`).join(' ');
    const i26 = mo.findIndex((m) => m.m === '2026-01');
    return `<rect x="${x(i26)}" y="20" width="${390 - x(i26)}" height="180" fill="rgba(246,194,122,.10)"/>
      <polygon points="10,200 ${pts} 390,200" fill="url(#ga)"/><polyline points="${pts}" fill="none" stroke="#e3ff80" stroke-width="2.5" stroke-linejoin="round"/>
      <text x="${x(i26) + 6}" y="36" fill="#e3ff80" font-size="12" font-weight="700">2026</text>`;
  })();
  const donut = (() => {
    const share = k.delta_share_2025 / 100, R = 62, C = 2 * Math.PI * R;
    return `<g transform="translate(300 82)"><circle r="${R}" fill="none" stroke="rgba(183,163,217,.35)" stroke-width="22"/>
      <circle r="${R}" fill="none" stroke="#ecea1c" stroke-width="22" stroke-dasharray="${(C * share).toFixed(1)} ${C.toFixed(1)}" transform="rotate(-90)"/>
      <text text-anchor="middle" y="6" fill="#eef3ff" font-size="15" font-weight="700">Delta</text></g>`;
  })();
  const arcs = `<g fill="none" stroke-width="2.5"><path d="M330 175 Q 250 20 120 40" stroke="#8d84a0" stroke-dasharray="7 6"/><path d="M330 175 Q 280 40 170 22" stroke="#8d84a0" stroke-dasharray="7 6"/><path d="M330 175 Q 230 60 80 70" stroke="#8d84a0" stroke-dasharray="7 6"/></g>
    <circle cx="330" cy="175" r="7" fill="#ecea1c"/><g fill="#9fb0cf" font-size="12" font-weight="700"><text x="64" y="64">HPN</text><text x="104" y="34">JFK</text><text x="156" y="16">BOS</text></g>`;
  const bars = (() => {
    const last = mo.slice(-12), mx = Math.max(...last.map((m) => m.pax));
    return last.map((m, i) => { const h = (m.pax / mx) * 130, best = m.m === k.best_month; return `<rect x="${170 + i * 18}" y="${165 - h}" width="13" height="${h}" rx="2" fill="${best ? '#ecea1c' : 'rgba(183,163,217,.75)'}"/>`; }).join('');
  })();
  const dots = (() => {
    const order = ['Strong', 'Strong', 'Stable', 'Stable', 'Watch', 'Watch', 'At risk', 'At risk', 'At risk', 'At risk'];
    const col = {Strong: '#ecea1c', Stable: '#a58fcc', Watch: '#f0b429', 'At risk': '#ff4d6a'};
    return order.map((l, i) => `<circle cx="${210 + (i % 5) * 36}" cy="${50 + Math.floor(i / 5) * 40}" r="13" fill="${col[l]}" ${l === 'Watch' || l === 'At risk' ? '' : 'opacity=".35"'}/>`).join('');
  })();
  const SL = [
    {cat: 'Watch it fly', big: `${k.destinations_now} places`, sub: 'you can still fly nonstop from Daytona Beach, all on the live map below', name: 'Every one is a real route you can book today'},
    {cat: 'Growing fast', big: `+${k.ytd_change_pct}%`, sub: 'more people flew out in January to August 2026 than a year earlier', name: `${nf(k.ytd2026)} people flew out of Daytona Beach in eight months`, art: area},
    {cat: 'Who flies here', big: `${k.delta_share_2025}%`, sub: 'of everyone flying out in 2025 was on Delta', name: 'More than half the airport rides on one airline', art: donut},
    {cat: 'Lost this year', big: '3 nonstops', sub: 'White Plains went in May; JFK and Boston in September', name: 'New York lost every direct flight to Daytona in 2026', art: arcs},
    {cat: 'Spring rush', big: nf(k.best_month_pax), sub: 'people flew out in April 2026, the busiest month on our chart', name: `March to May grew ${k.peak_change_pct}%: spring is when Daytona fills up`, art: bars},
  ];
  const PHOTO_ALT = ["Kids on a water slide at Daytona Lagoon", "The bridges over the Halifax River in Daytona Beach", "A giant butterfly sculpture at the Museum of Arts and Sciences", "The Lady Dolphin cruise boat at its dock", "Palm trees in the sun in Daytona Beach"];
  const N = SL.length;
  track.innerHTML = SL.map((s, i) => `<figure class="sc-slide" role="group" aria-roledescription="slide" aria-label="${i + 1} of ${N}: ${s.cat}">
    <img src="img/sc-${i + 1}.jpg" alt="${PHOTO_ALT[i]}" loading="${i ? 'lazy' : 'eager'}">
    <div class="sc-big"><b>${s.big}</b><span>${s.sub}</span></div></figure>`).join('');
  // the looping clip plays only while its slide shows and motion is allowed
  const vids = [...track.querySelectorAll('video')];
  vids.forEach((v) => { v.muted = true; v.defaultMuted = true; });
  const syncVid = () => vids.forEach((v) => { if (!reduce && cur === 0 && onScreen) v.play().catch(() => {}); else v.pause(); });
  track.querySelectorAll('[data-tour]').forEach((b) => b.addEventListener('click', () => { const t = document.getElementById('tour'); if (t) { t.scrollIntoView({behavior: reduce ? 'auto' : 'smooth', block: 'center'}); const v = t.querySelector('video'); if (v) { v.currentTime = 0; v.play().catch(() => {}); } } }));
  dotsBox.innerHTML = SL.map((s, i) => `<button type="button" data-i="${i}" aria-label="Show slide ${i + 1}: ${s.cat}"><i><b></b></i></button>`).join('');
  const dotEls = [...dotsBox.children];

  function paint(i) {
    $('.sc-cat').textContent = `${SL[i].cat} · ${i + 1} of ${N}`;
    $('.sc-name').textContent = SL[i].name;
    dotEls.forEach((d, j) => { d.setAttribute('aria-current', j === i ? 'true' : 'false'); d.querySelector('b').style.width = '0%'; });
    info.classList.remove('swap'); void info.offsetWidth; info.classList.add('swap');
  }
  let cur = 0, held = 0, playing = !reduce, hover = false, keyFocus = false, onScreen = true, settle = 0;
  const at = () => Math.max(0, Math.min(N - 1, Math.round(track.scrollLeft / Math.max(1, track.clientWidth))));
  const go = (i) => { i = (i + N) % N; held = 0; track.scrollTo({left: i * track.clientWidth, behavior: reduce ? 'auto' : 'smooth'}); };
  track.addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(() => { const i = at(); if (i !== cur) { cur = i; held = 0; paint(cur); syncVid(); } }, 90); }, {passive: true});
  window.addEventListener('resize', () => track.scrollTo({left: cur * track.clientWidth}));
  dotEls.forEach((d) => d.addEventListener('click', () => go(+d.dataset.i)));
  $('.sc-prev').addEventListener('click', () => go(cur - 1));
  $('.sc-next').addEventListener('click', () => go(cur + 1));
  track.addEventListener('keydown', (e) => { if (e.key === 'ArrowRight') { e.preventDefault(); go(cur + 1); } if (e.key === 'ArrowLeft') { e.preventDefault(); go(cur - 1); } });
  root.addEventListener('pointerenter', () => { hover = true; }); root.addEventListener('pointerleave', () => { hover = false; });
  root.addEventListener('focusin', () => { keyFocus = root.matches(':focus-within') && document.activeElement !== playBtn; });
  root.addEventListener('focusout', () => { keyFocus = false; });
  new IntersectionObserver((es) => { onScreen = es[0].isIntersecting; syncVid(); }).observe(root);
  const setPlay = (p) => { playing = p; playBtn.innerHTML = `<svg class="ic" aria-hidden="true"><use href="#i-${p ? 'pause' : 'play'}"/></svg>`; playBtn.setAttribute('aria-label', p ? 'Pause the slideshow' : 'Play the slideshow'); };
  setPlay(playing); playBtn.addEventListener('click', () => setPlay(!playing));
  let last = performance.now();
  const tick = (now) => {
    const dt = Math.min(0.1, (now - last) / 1000); last = now;
    if (playing && !hover && !keyFocus && onScreen && !document.hidden) {
      held += dt; dotEls[cur].querySelector('b').style.width = `${Math.min(100, (held / HOLD) * 100)}%`;
      if (held >= HOLD) go(cur + 1);
    }
    requestAnimationFrame(tick);
  };
  paint(0); requestAnimationFrame(tick);
}
