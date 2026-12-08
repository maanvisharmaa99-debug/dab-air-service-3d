// Shared helpers for the DAB air service site. Plain script: sets window.DU.
(() => {
  // To show the airport's logo in the title, save the file as img/dab-logo.png and set its path here.
  const LOGO_SRC = '';

  const D = window.DAB;
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'}[c]));
  const nf = (v) => (v == null ? '—' : Number(v).toLocaleString('en-US'));
  const sg = (v, d = 1) => (v == null ? '—' : (v > 0 ? '+' : v < 0 ? '−' : '') + Math.abs(v).toFixed(d));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const mLabel = (m, long) => { const [y, mm] = m.split('-').map(Number); return long ? `${MON[mm - 1]} ${y}` : `${MON[mm - 1]} ’${String(y).slice(2)}`; };

  const LEVELS = ['Strong', 'Stable', 'Watch', 'At risk', 'Lost'];
  const LV = {Strong: {hex: 0x6a4c93, css: '#6a4c93', say: 'Busy hub routes with nothing to worry about'},
    Stable: {hex: 0xa58fcc, css: '#a58fcc', say: 'Doing fine, with one thing to keep an eye on'},
    Watch: {hex: 0xd99a00, css: '#d99a00', say: 'Two warning signs'},
    'At risk': {hex: 0xd4475f, css: '#d4475f', say: 'Three or four warning signs'},
    Lost: {hex: 0xa39bb0, css: '#a39bb0', say: 'Gone this year'}};
  // shared 3D look: midnight map, electric cobalt, acid lime
  const TH = {font: "700 40px 'Source Sans 3', 'Source Sans Pro', system-ui, sans-serif", sun: 0xe9e41b, ocean: 0x7b62a3, ink: '#2a2236'};
  const pillCls = (l) => (l === 'At risk' ? 'risk' : l);

  const AIRLINES = ['Delta', 'American', 'Breeze', 'Avelo', 'JetBlue'];
  const AL_HEX = {Delta: 0xc8102e, American: 0x0078d2, Breeze: 0x00a6a6, Avelo: 0x6b3fa0, JetBlue: 0x0033a0};
  const getAir = () => { try { const v = localStorage.getItem('dab-air') || ''; return AIRLINES.includes(v) ? v : ''; } catch (e) { return ''; } };
  const setAir = (v) => { try { localStorage.setItem('dab-air', v); } catch (e) {} };
  function chips(el, onChange) {
    let cur = getAir();
    const draw = () => {
      el.replaceChildren();
      const lab = document.createElement('span'); lab.className = 'lbl'; lab.textContent = 'Airline'; el.append(lab);
      ['', ...AIRLINES].forEach((a) => {
        const b = document.createElement('button'); b.type = 'button'; b.className = 'chip';
        b.innerHTML = a ? `<i style="background:#${AL_HEX[a].toString(16).padStart(6, '0')}"></i>${esc(a)}${a === 'JetBlue' ? ' (gone)' : ''}` : 'All airlines';
        b.setAttribute('aria-pressed', String(a === cur));
        b.onclick = () => { cur = a; setAir(a); draw(); onChange(a); };
        el.append(b);
      });
    };
    draw(); return () => cur;
  }

  // logo slot in the title: the airport's logo if one is set above, else a plain wordmark
  function logo() {
    const el = document.getElementById('logo'); if (!el) return;
    if (LOGO_SRC) {
      const img = new Image(); img.alt = 'Daytona Beach International Airport'; img.onload = () => el.replaceChildren(img); img.src = LOGO_SRC;
    }
  }

  const ICON = {
    plane: 'M120-200v-80l320-200v-220q0-25 17.5-42.5T500-760q25 0 42.5 17.5T560-700v220l320 200v80L560-380v220l80 60v60l-140-40-140 40v-60l80-60v-220L120-200Z',
    pie: 'M520-520h278q-15-110-91.5-186.5T520-798v278Zm-80 438q-150-15-255-127.5T80-480q0-155 105-267.5T440-878v796Zm80 0v-358h358q-14 150-126.5 254T520-82Z',
    pin: 'M480-480q33 0 56.5-23.5T560-560q0-33-23.5-56.5T480-640q-33 0-56.5 23.5T400-560q0 33 23.5 56.5T480-480Zm0 400Q319-217 239.5-334.5T160-552q0-150 96.5-239T480-880q127 0 223.5 89T800-552q0 100-79.5 217.5T480-80Z',
    alert: 'M40-120l440-760 440 760H40Zm440-120q17 0 28.5-11.5T520-280q0-17-11.5-28.5T480-320q-17 0-28.5 11.5T440-280q0 17 11.5 28.5T480-240Zm-40-120h80v-200h-80v200Z',
  };
  // one number told as a sentence: big serif figure, then a plain line of text
  function kpi(el, {value, unit = '', text = '', spark = null, sparkLabel = ''}) {
    el.className = 'g'; el.replaceChildren();
    const v = document.createElement('div'); v.className = 'gv';
    const n = document.createElement('span'); n.className = 'n'; v.append(n);
    String(value).split('').forEach((ch, i) => { const sp = document.createElement('span'); sp.className = 'dg'; sp.style.animationDelay = `${i * 40}ms`; sp.textContent = ch; n.append(sp); });
    if (unit) { const u = document.createElement('span'); u.className = 'u'; u.textContent = unit; v.append(u); }
    const t = document.createElement('p'); t.className = 'gt'; t.innerHTML = text;
    el.append(v, t);
    if (spark) {   // a pencil-thin line of the recent months, last point marked
      const W = 220, H = 34, mx = Math.max(...spark), mn = Math.min(...spark);
      const x = (i) => (i / (spark.length - 1)) * (W - 8) + 4, y = (vv) => H - 5 - ((vv - mn) / ((mx - mn) || 1)) * (H - 12);
      const pts = spark.map((vv, i) => `${x(i).toFixed(1)},${y(vv).toFixed(1)}`).join(' ');
      el.insertAdjacentHTML('beforeend', `<svg class="spark" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(sparkLabel)}"><polyline points="${pts}" fill="none" stroke="#6a4c93" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${x(spark.length - 1)}" cy="${y(spark[spark.length - 1])}" r="3.2" fill="#6a4c93"/></svg>`);
    }
  }

  const icon = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;

  // a margin note: italic words and a hand-drawn arrow pointing at (x, y) from (tx, ty)
  function note(svg, {x, y, tx, ty, text, anchor = 'start', bend = 0.35}) {
    const g = svg.append('g').attr('class', 'note');
    const sx = tx + (anchor === 'end' ? -4 : anchor === 'middle' ? 0 : 4), sy = ty + 6;
    const mx = (sx + x) / 2 + (y - sy) * bend, my = (sy + y) / 2 - (x - sx) * bend;
    const a = Math.atan2(y - my, x - mx), L = 7;
    g.append('path').attr('d', `M${sx},${sy} Q${mx.toFixed(1)},${my.toFixed(1)} ${x},${y}`);
    g.append('path').attr('d', `M${(x - L * Math.cos(a - 0.45)).toFixed(1)},${(y - L * Math.sin(a - 0.45)).toFixed(1)} L${x},${y} L${(x - L * Math.cos(a + 0.45)).toFixed(1)},${(y - L * Math.sin(a + 0.45)).toFixed(1)}`);
    g.append('text').attr('x', tx).attr('y', ty).attr('text-anchor', anchor).text(text);
    return g;
  }

  const tip = () => document.getElementById('tip');
  const showTip = (e, html) => { const t = tip(); if (!t) return; t.innerHTML = html; t.hidden = false; const w = t.offsetWidth, h = t.offsetHeight; t.style.left = Math.min(innerWidth - w - 8, e.clientX + 14) + 'px'; t.style.top = Math.min(innerHeight - h - 8, e.clientY + 14) + 'px'; };
  const hideTip = () => { const t = tip(); if (t) t.hidden = true; };

  // what a route's passengers figure means
  const paxLine = (r) => r.dest === 'JFK' ? '2,795 people flew it in its first month, December 2025'
    : r.pax2025 == null ? 'No 2025 count for this route in the data' : `${nf(r.pax2025)} people flew it in 2025`;
  const perDay = (r) => (r.dest === 'JFK' || r.per_day == null ? '—' : nf(r.per_day));
  const miles = (r) => nf(r.distance ?? r.gc_miles);

  // photos: Wikimedia Commons pictures loaded from their servers; each hides itself if it can't load
  const PH = D.photos || {};
  const AL_PHOTO = {Delta: 'delta', American: 'eagle', Breeze: 'breeze', Avelo: 'avelo', JetBlue: 'jetblue'};
  const photo = (k, cls = '', alt = '') => { const p = PH[k]; if (!p) return '';
    return `<figure class="ph ${cls}"><img src="${esc(p.src)}" alt="${esc(alt || p.cap)}" loading="lazy" referrerpolicy="no-referrer" onerror="this.closest('figure').classList.add('noimg')"><figcaption><a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.cap)} · ${esc(p.by)}, ${esc(p.lic)}</a></figcaption></figure>`; };
  const credits = () => Object.values(PH).map((p) => `<li><a href="${esc(p.page)}" target="_blank" rel="noopener">${esc(p.cap)}</a>: photo by ${esc(p.by)}, ${esc(p.lic)}, via Wikimedia Commons</li>`).join('');

  function routeCard(r) {
    const fl = r.flags.length ? r.flags.map((f) => { const [h, ...t] = f.split(': '); return `<li><b>${esc(h)}:</b> ${esc(t.join(': '))}</li>`; }).join('') : '<li class="none">Nothing to worry about: a busy route to a big airline hub, with flights every day.</li>';
    const gone = r.level === 'Lost';
    return `${photo(AL_PHOTO[r.airline], 'cph')}<h3>${esc(r.city)} <span class="code">${esc(r.dest)}</span></h3>
      <p class="csub">From Daytona Beach on ${esc(r.airline)} · ${esc(r.schedule)}</p>
      <span class="pill ${pillCls(r.level)}">${gone ? 'Gone in 2026' : esc(r.level)}</span>
      <div class="cgrid" style="margin-top:10px">
        <div><b>${r.dest === 'JFK' ? '2,795' : nf(r.pax2025)}</b><span>${r.dest === 'JFK' ? 'People who flew it, Dec 2025' : 'People who flew it in 2025'}</span></div>
        <div><b>${perDay(r)}</b><span>Travellers a day</span></div>
        <div><b>${miles(r)} mi</b><span>How far</span></div>
        <div><b>${r.hub ? 'Yes' : 'No'}</b><span>Lands at an airline hub</span></div>
      </div>
      <p class="ctext">${esc(r.note)}</p>
      ${gone ? '' : `<h4>${r.flags.length ? `Warning signs (${r.flags.length})` : 'Why it’s strong'}</h4><ul class="flags">${fl}</ul>`}
      <p class="ask"><b>${gone ? 'Can DAB win it back?' : 'Next move for DAB:'}</b> ${esc(r.ask)}</p>`;
  }

  // split-flap departures board: one row per route, letters flip into place
  function board(el, routes, onPick) {
    const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const ST = {Strong: ['FLYING STRONG', 'ok'], Stable: ['STEADY', 'st'], Watch: ['WATCH', 'wa'], 'At risk': ['AT RISK', 'ri'], Lost: ['CANCELLED', 'lo']};
    const cells = (t, n) => t.toUpperCase().padEnd(n).slice(0, n).split('').map((c) => `<i data-c="${c === ' ' ? '&nbsp;' : esc(c)}">${c === ' ' ? '&nbsp;' : esc(c)}</i>`).join('');
    el.innerHTML = `<div class="bd-head"><span>Destination</span><span>Airline</span><span>Flies</span><span>Status</span></div>` + routes.map((r, i) => {
      const [st, cls] = ST[r.level];
      return `<button type="button" class="bd-row ${cls}" data-k="${r.dest}" style="--d:${i * 70}ms"><span class="bd-city">${cells({DFW: 'Dallas-Ft Worth', DCA: 'Washington DCA', ILG: 'Wilmington DE'}[r.dest] || r.city, 15)}</span><span class="bd-al">${cells(r.airline, 8)}</span><span class="bd-fl">${cells(r.board || '', 13)}</span><span class="bd-st">${cells(st, 13)}</span></button>`;
    }).join('');
    el.querySelectorAll('.bd-row').forEach((b) => { b.onclick = () => onPick(routes.find((r) => r.dest === b.dataset.k)); });
    if (red) return;
    const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    const io = new IntersectionObserver((es) => { if (!es[0].isIntersecting) return; io.disconnect();
      el.querySelectorAll('.bd-row').forEach((row, ri) => row.querySelectorAll('i').forEach((c, ci) => {
        const fin = c.dataset.c; if (fin === '&nbsp;') return; let n = 6 + ((ri + ci) % 7);
        const tick = () => { if (n-- <= 0) { c.innerHTML = fin; c.classList.remove('flip'); return; } c.textContent = A[(Math.random() * A.length) | 0]; c.classList.remove('flip'); void c.offsetWidth; c.classList.add('flip'); setTimeout(tick, 55); };
        setTimeout(tick, ri * 90 + ci * 12);
      })); }, {threshold: 0.25});
    io.observe(el);
  }

  // flight band: small planes crossing the header on dashed trails (SMIL motion, still under reduced motion)
  const PLANE = 'M4 16h40l10-3c2-.5 3 .5 2 1.5L50 17H8zM22 16 34 4h4l-6 12zM22 17l10 9h4l-5-9zM6 16l-3-8h3l5 8z';
  function flightBand(el, words) {
    if (!el) return;
    const red = matchMedia('(prefers-reduced-motion: reduce)').matches;
    // trails in fractions of the band's width, so the drawing is never stretched
    const T = [[[-0.04, 52], [0.26, 6], [0.62, 70], [1.04, 20], 'l', 16, 0, 0.95], [[-0.04, 30], [0.3, 64], [0.7, 0], [1.04, 44], '', 21, 6, 0.72], [[-0.04, 60], [0.4, 40], [0.64, 10], [1.04, 8], '', 27, 13, 0.72]];
    let lastW = 0;
    const draw = () => {
      const W = Math.round(el.clientWidth), H = el.clientHeight || 64; if (!W || W === lastW) return; lastW = W;
      const k = H / 64, P = (p) => `${(p[0] * W).toFixed(1)} ${(p[1] * k).toFixed(1)}`;
      const d = T.map((t) => `M${P(t[0])} C ${P(t[1])}, ${P(t[2])}, ${P(t[3])}`);
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" aria-hidden="true">${T.map((t, i) => `<path class="trail ${t[4]}" d="${d[i]}"/>`).join('')}
        ${(words || []).map((w, i) => `<text x="${(0.1 + i * 0.3) * W}" y="${i % 2 ? H - 6 : 14}">${esc(w)}</text>`).join('')}
        ${T.map((t, i) => `<g${red ? ` transform="translate(${(0.35 + i * 0.22) * W} ${32 * k})"` : ''}><path d="${PLANE}" fill="${t[4] ? '#5b3f86' : '#ab62a3'}" transform="scale(${t[7] * k}) translate(-30 -15)"/>${red ? '' : `<animateMotion dur="${t[5]}s" begin="-${t[6]}s" repeatCount="indefinite" rotate="auto" path="${d[i]}"/>`}</g>`).join('')}</svg>`;
    };
    draw(); new ResizeObserver(draw).observe(el);
  }

  // level counts for the active filter
  const inAir = (a) => (r) => !a || r.airline === a;

  // a slow ticker of real headlines from the timeline; it holds still on hover and for reduced motion
  const ticker = (el) => { if (!el) return; const items = D.timeline.flatMap((y) => y.items.map((it) => `<span class="${it.neg ? 'neg' : ''}"><time>${esc(it.d)}${/\d{4}/.test(it.d) ? '' : ' ' + y.y}</time>${esc(it.t)}</span>`)).slice(-14);
    el.innerHTML = `<div class="tk-track">${items.join('')}${items.join('')}</div>`; };
  // the time in Daytona Beach right now, ticking in the masthead
  const clock = (el) => { if (!el) return; const f = new Intl.DateTimeFormat('en-US', {timeZone: 'America/New_York', weekday: 'short', hour: 'numeric', minute: '2-digit'});
    const go = () => { el.textContent = `${f.format(new Date())} in Daytona`; }; go(); setInterval(go, 15000); };

  window.DU = {ticker, clock, D, LOGO_SRC, TH, icon, note, flightBand, photo, credits, board, AL_PHOTO, esc, nf, sg, mLabel, MON, LEVELS, LV, pillCls, AIRLINES, AL_HEX, getAir, setAir, chips, logo, kpi, showTip, hideTip, paxLine, perDay, miles, routeCard, inAir};
  logo();
})();
