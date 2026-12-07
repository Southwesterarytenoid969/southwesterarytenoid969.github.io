/* Site behaviour. Everything here enhances content that is already in the HTML. */
(() => {
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const store = {
    get: k => { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch (e) {} },
  };

  /* Light / dark toggle: follows the system (or a host page's theme) until the visitor picks a mode.
     The choice lives in data-mode, so a host that sets data-theme cannot undo it. */
  {
    const btn = document.getElementById('mode');
    const mq = matchMedia('(prefers-color-scheme: dark)');
    const pick = a => { const v = root.getAttribute(a); return v === 'dark' || v === 'light' ? v : null; };
    const shown = () => pick('data-mode') || pick('data-theme') || (mq.matches ? 'dark' : 'light');
    const label = () => {
      const t = `Switch to ${shown() === 'dark' ? 'light' : 'dark'} mode`;
      btn.setAttribute('aria-label', t);
      btn.dataset.tip = t;
    };
    btn.addEventListener('click', () => {
      const n = shown() === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-mode', n);
      store.set('theme', n);
      label();
    });
    mq.addEventListener('change', label);
    new MutationObserver(label).observe(root, { attributes: true, attributeFilter: ['data-theme', 'data-mode'] });
    label();
  }

  /* Header height decides how far anchors scroll, so headings are never hidden. */
  const header = document.getElementById('top');
  const setOffset = () => { root.style.scrollPaddingTop = header.offsetHeight + 16 + 'px'; };
  new ResizeObserver(setOffset).observe(header);
  setOffset();

  /* Compact menu on small screens. */
  {
    const btn = document.getElementById('menu');
    const nav = document.getElementById('nav');
    const set = open => {
      nav.classList.toggle('open', open);
      btn.setAttribute('aria-expanded', String(open));
      btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    btn.addEventListener('click', () => set(!nav.classList.contains('open')));
    nav.addEventListener('click', e => { if (e.target.closest('a')) set(false); });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && nav.classList.contains('open')) { set(false); btn.focus(); }
    });
  }

  /* Mark the section in view in the navigation. */
  {
    const links = new Map([...document.querySelectorAll('.nav a[href^="#"]')].map(a => [a.getAttribute('href').slice(1), a]));
    const seen = new IntersectionObserver(entries => {
      entries.forEach(e => {
        const a = links.get(e.target.id);
        if (a && e.isIntersecting) {
          links.forEach(l => l.removeAttribute('aria-current'));
          a.setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-40% 0px -55% 0px' });
    links.forEach((a, id) => { const s = document.getElementById(id); if (s) seen.observe(s); });
  }

  /* One question, three settings: tabs with arrow-key support. Without script all three panels show. */
  {
    const list = document.getElementById('tabs');
    const tabs = [...list.querySelectorAll('[role=tab]')];
    const select = (t, focus) => {
      tabs.forEach(x => {
        const on = x === t;
        x.setAttribute('aria-selected', String(on));
        x.tabIndex = on ? 0 : -1;
        document.getElementById(x.getAttribute('aria-controls')).hidden = !on;
      });
      if (focus) t.focus();
    };
    list.hidden = false;
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => select(t));
      t.addEventListener('keydown', e => {
        const k = { ArrowRight: 1, ArrowLeft: -1, Home: 'first', End: 'last' }[e.key];
        if (!k) return;
        e.preventDefault();
        const n = k === 'first' ? tabs[0] : k === 'last' ? tabs[tabs.length - 1] : tabs[(i + k + tabs.length) % tabs.length];
        select(n, true);
      });
    });
    select(tabs[0]);
  }

  /* The signal picture: light pulse, neuron, spike raster, stepped sensor signal. */
  {
    const s = document.getElementById('tsvg');
    let visible = true;
    const draw = () => {
      const W = s.clientWidth, H = s.clientHeight;
      if (!W || !H) return;
      const narrow = W < 560;
      const top = 30, bot = H - 10;
      const nx = narrow ? W * 0.12 : W * 0.08, ny = top + (bot - top) * 0.58, r = Math.min(H * 0.12, 28);
      const x1 = narrow ? W * 0.3 : W * 0.22, x2 = W * 0.62, x3 = W - 4;
      const rows = narrow ? 5 : 8;
      const ys = Array.from({ length: rows }, (_, i) => top + 10 + i * ((bot - top - 20) / (rows - 1)));
      let seed = 7;
      const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647;
      let o = '<defs><radialGradient id="glow"><stop offset="0" stop-color="#9fe8ff" stop-opacity=".9"/><stop offset="1" stop-color="#9fe8ff" stop-opacity="0"/></radialGradient><linearGradient id="cone" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#bfefff" stop-opacity=".05"/><stop offset="1" stop-color="#bfefff" stop-opacity=".45"/></linearGradient></defs>';
      o += `<path d="M${nx - 3} ${top} L${nx + 3} ${top} L${nx + r * 0.9} ${ny - r * 0.6} L${nx - r * 0.9} ${ny - r * 0.6}Z" fill="url(#cone)"/>`;
      o += `<line x1="${nx}" y1="0" x2="${nx}" y2="${ny - r * 1.05}" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`;
      for (let i = 0; i < 5; i++) {
        const a = Math.PI * (0.65 + i * 0.17), l = r * (1.6 + rnd() * 0.9);
        o += `<path d="M${nx} ${ny} Q${nx + Math.cos(a) * l * 0.5 + 6} ${ny + Math.sin(a) * l * 0.5} ${nx + Math.cos(a) * l} ${ny + Math.sin(a) * l * 0.9}" stroke="#dfe6ff" stroke-width="3" fill="none" stroke-linecap="round"/>`;
      }
      o += `<circle cx="${nx}" cy="${ny}" r="${r * 1.5}" fill="url(#glow)"/><circle cx="${nx}" cy="${ny}" r="${r}" fill="#fff"/><circle cx="${nx - r * 0.3}" cy="${ny - r * 0.3}" r="${r * 0.32}" fill="#dfe6ff"/>`;
      ys.forEach(y => { o += `<path d="M${nx + r} ${ny} C${nx + r + (x1 - nx) * 0.5} ${ny} ${x1 - (x1 - nx) * 0.35} ${y} ${x1} ${y}" stroke="#c6d0ff" stroke-width="1.4" fill="none" opacity=".75"/>`; });
      const stimA = x1 + (x2 - x1) * 0.35, stimB = x1 + (x2 - x1) * 0.62;
      o += `<rect x="${stimA}" y="${top}" width="${stimB - stimA}" height="${bot - top}" fill="#9fe8ff" opacity=".13"/>`;
      ys.forEach(y => {
        let x = x1 + 6;
        while (x < x2 - 6) {
          const on = x > stimA && x < stimB;
          x += (on ? 5 : 13) + rnd() * (on ? 8 : 26);
          if (x < x2 - 6) o += `<line x1="${x.toFixed(1)}" y1="${y - 5}" x2="${x.toFixed(1)}" y2="${y + 5}" stroke="${on ? '#3ee08f' : '#fff'}" stroke-width="${on ? 2.2 : 1.6}" stroke-linecap="round"/>`;
        }
      });
      const sy0 = bot - 8, steps = narrow ? 4 : 6, seg = (x3 - x2 - 30) / steps;
      ys.forEach(y => { o += `<path d="M${x2} ${y} C${x2 + 16} ${y} ${x2 + 14} ${ny} ${x2 + 30} ${ny}" stroke="#c6d0ff" stroke-width="1.2" fill="none" opacity=".6"/>`; });
      const pts = [];
      const lv = i => sy0 - (i / steps) * (sy0 - top - 14);
      for (let i = 0; i < steps; i++) {
        const L = lv(i + 0.5);
        for (let k = 0; k <= 10; k++) pts.push([x2 + 30 + i * seg + k * seg / 10, L + (rnd() - 0.5) * 4]);
      }
      pts[0][1] = ny;
      const pd = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L');
      o += `<path d="${pd}" stroke="#3ee08f" stroke-width="3" fill="none" stroke-linejoin="round"/>`;
      o += `<text x="${nx + 10}" y="${top - 10}">${narrow ? 'Light' : 'Light, 473 nm'}</text>`;
      o += `<text x="${x1 + 6}" y="${top - 10}">Spikes</text>`;
      o += `<text x="${x2 + 34}" y="${top - 10}">${narrow ? 'Signals' : 'Signals and data'}</text>`;
      const my = ys[Math.floor(rows / 2)];
      const route = `M${nx} 0 L${nx} ${ny} C${nx + r + (x1 - nx) * 0.5} ${ny} ${x1 - (x1 - nx) * 0.35} ${my} ${x1} ${my} L${x2} ${my} C${x2 + 16} ${my} ${x2 + 14} ${ny} ${x2 + 30} ${ny} ${pd.replace('M', ' L')}`;
      if (!calm) o += `<circle r="6" fill="#fff"><animateMotion dur="7s" repeatCount="indefinite" path="${route}"/></circle><circle r="13" fill="#9fe8ff" opacity=".35"><animateMotion dur="7s" repeatCount="indefinite" path="${route}"/></circle>`;
      s.innerHTML = o;
      if (!visible && s.pauseAnimations) s.pauseAnimations();
    };
    new ResizeObserver(draw).observe(s);
    /* Pause the pulse when the picture is off screen or the tab is hidden. */
    const sync = () => {
      if (!s.pauseAnimations) return;
      if (visible && !document.hidden) s.unpauseAnimations(); else s.pauseAnimations();
    };
    new IntersectionObserver(es => { visible = es[0].isIntersecting; sync(); }).observe(s);
    document.addEventListener('visibilitychange', sync);
  }

  /* Optional build animation: loaded only when asked for, or when the visitor chose "play on every visit". */
  {
    let loading = null;
    const load = () => loading || (loading = new Promise((res, rej) => {
      const sc = document.createElement('script');
      sc.src = 'assets/build.js';
      sc.onload = () => res(window.SiteBuild);
      sc.onerror = rej;
      document.body.appendChild(sc);
    }));
    const run = () => {
      if (calm) return;
      load().then(b => b && b.start()).catch(() => root.classList.remove('autobuild'));
    };
    document.getElementById('play').addEventListener('click', () => { scrollTo({ top: 0 }); run(); });
    document.getElementById('replay').addEventListener('click', () => { scrollTo({ top: 0 }); run(); });
    if (root.classList.contains('autobuild')) run();
  }
})();
