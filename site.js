{
  const root = document.documentElement;
  const all = (s, el = document) => [...el.querySelectorAll(s)];
  const one = (s, el = document) => el.querySelector(s);
  const clamp = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));

  // Menu
  const top = one('.top');
  const menuBtn = one('.menu-btn');
  const setMenu = open => {
    top.classList.toggle('open', open);
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.textContent = open ? 'Close' : 'Menu';
  };
  menuBtn.addEventListener('click', () => setMenu(!top.classList.contains('open')));
  all('#menu a').forEach(a => a.addEventListener('click', () => setMenu(false)));
  addEventListener('keydown', e => { if (e.key === 'Escape') setMenu(false); });

  one('#year').textContent = new Date().getFullYear();

  // Résumé: the PDF library loads only when someone asks for the file.
  const toastEl = one('#toast');
  let toastTimer;
  const toast = text => {
    toastEl.textContent = text;
    toastEl.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove('on'), 4500);
  };
  let pdfLib;
  const loadPdf = () => pdfLib ||= new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js';
    s.onload = resolve;
    s.onerror = () => { pdfLib = null; reject(new Error('jsPDF did not load')); };
    document.head.append(s);
  });
  all('.resume').forEach(b => b.addEventListener('click', async () => {
    if (window.PREVIEW) return toast('The résumé downloads on the real site, not in this preview.');
    toast('Preparing the résumé…');
    try {
      await loadPdf();
      generateResumePdf();
      toast('Résumé downloaded.');
    } catch {
      toast('The résumé could not be made. Check your connection and try again.');
    }
  }));

  // Real deployment status of this site, from the public GitHub API. Stays hidden if it can't be read.
  if (!window.PREVIEW) {
    fetch('https://api.github.com/repos/ohioze/DevOps/actions/workflows/deploy-pages.yml/runs?branch=main&status=completed&per_page=1')
      .then(r => r.ok ? r.json() : Promise.reject(r.status))
      .then(d => {
        const run = d.workflow_runs?.[0];
        if (run?.conclusion !== 'success') return;
        const live = one('#live');
        live.textContent = `Last deployed ${new Date(run.updated_at).toLocaleDateString([], { dateStyle: 'medium' })}`;
        live.hidden = false;
      })
      .catch(() => {});
  }

  const motion = root.classList.contains('motion');
  const near = (r, vh) => r.bottom > -100 && r.top < vh + 100;
  const when = (el, fn, opts) => new IntersectionObserver(items => items.forEach(e => fn(e.isIntersecting, e.target)), opts).observe(el);

  // Things that appear as they come into view
  if (motion) {
    all('[data-r]').forEach(el => {
      const i = all(':scope > [data-r]', el.parentElement).indexOf(el);
      el.style.setProperty('--d', `${Math.min(i, 5) * 0.08}s`);
    });
    const seen = new IntersectionObserver(items => items.forEach(e => {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      seen.unobserve(e.target);
    }), { rootMargin: '0px 0px -10% 0px', threshold: 0.12 });
    all('[data-r], .art, .deck article').forEach(el => seen.observe(el));
    all('.deck article').forEach((el, i) => el.style.setProperty('--i', i));
    all('.deck .monitor').forEach(p => all('.jobs li, .ln, .mv', p).forEach((el, i) => el.style.setProperty('--n', i)));
  }

  // The jet: 25 pictures cut from a short flying clip. They play forward and back without a visible join,
  // and each one is blended into the next.
  const jet = (() => {
    const FRAMES = 25;
    const box = one('.jet');
    const canvas = one('canvas', box);
    const small = innerWidth < 900;
    if (small) { canvas.width = 900; canvas.height = 453; }
    const pen = canvas.getContext('2d');
    const pics = [];
    let ready = false;
    let last = -1;
    const load = async () => {
      const get = async i => {
        const img = new Image();
        img.src = `media/jet/${small ? 's' : 'l'}/${String(i).padStart(2, '0')}.webp`;
        await img.decode();
        pics[i] = img;
      };
      for (let i = 0; i < FRAMES; i += 5) await Promise.all([0, 1, 2, 3, 4].map(n => get(i + n)));
      ready = true;
    };
    const put = (i, alpha) => { pen.globalAlpha = alpha; pen.drawImage(pics[i], 0, 0, canvas.width, canvas.height); };
    return {
      start() { load().catch(() => {}); },
      draw(at) {
        const f = Math.round(at * (FRAMES - 1) * 12) / 12;
        if (!ready) return false;
        if (f === last) return true;
        last = f;
        const i = Math.min(FRAMES - 2, Math.floor(f));
        pen.clearRect(0, 0, canvas.width, canvas.height);
        put(i, 1);
        if (f > i) put(i + 1, f - i);
        box.classList.add('rolling');
        return true;
      }
    };
  })();
  const hero = one('.hero');
  const view = one('.flyby');
  const copy = one('.hero-copy');
  const legs = all('.legs p');
  const heroScroll = vh => {
    const p = clamp(scrollY / Math.max(1, hero.offsetHeight - vh));
    const wide = innerWidth >= 900;
    const set = (k, v) => view.style.setProperty(k, v);
    const ease = n => n * n * (3 - 2 * n);
    const near = ease(clamp(p / 0.66));
    const past = clamp((p - 0.66) / 0.34) ** 2;
    // The jet comes closer, tilts, then passes the viewer while the ground falls away behind it.
    set('--jx', `${(wide ? 1.5 * near - 70 * past : 2 * near - 90 * past).toFixed(2)}vw`);
    set('--jy', `${(wide ? 2 * near + 30 * past : 8 * near + 24 * past).toFixed(2)}vh`);
    set('--js', (1 + near * (wide ? 0.1 : 0.08) + past * 2.2).toFixed(3));
    set('--jr', `${(-2.5 * near - 9 * past).toFixed(2)}deg`);
    set('--gs', (1.36 - p * 0.32).toFixed(4));
    set('--cx', `${(p * 26).toFixed(2)}vw`);
    set('--cy', `${(p * 46).toFixed(2)}vh`);
    set('--cs', (1 + p * 1.5).toFixed(3));
    set('--dk', clamp((p - 0.88) / 0.12).toFixed(3));
    const fade = clamp((p - 0.1) / 0.16);
    set('--co', (1 - fade).toFixed(3));
    set('--cu', `${(-fade * 60).toFixed(1)}px`);
    copy.classList.toggle('gone', fade === 1);
    legs[0].classList.toggle('on', p > 0.28 && p < 0.52);
    legs[1].classList.toggle('on', p >= 0.55 && p < 0.84);
  };
  if (motion) {
    addEventListener('load', () => jet.start(), { once: true });
    let flying = false;
    const LAP = 13000;
    let from = 0;
    const fly = now => {
      if (!flying) return;
      const at = (1 - Math.cos((now - from) / LAP * 2 * Math.PI)) / 2;
      if (!jet.draw(at)) from = now;
      view.style.setProperty('--gx', `${(at * 2.4 - 1.2).toFixed(3)}%`);
      requestAnimationFrame(fly);
    };
    when(hero, yes => { if (yes && !flying) { flying = true; requestAnimationFrame(fly); } flying = yes; });
  }

  // Statement that lights up word by word
  const big = one('[data-words]');
  if (motion) big.innerHTML = big.textContent.trim().split(/\s+/).map(w => `<span>${w}</span>`).join(' ');
  const words = all('span', big);

  // The walkthrough. Each step has a weight: the pipeline stages need time, and the AWS step visits seven services.
  const track = one('.track');
  const steps = all('.steps li');
  const weights = [1.1, 1.2, 1.2, 1.2, 1.4, 5.2, 2.2, 1.2];
  const total = weights.reduce((a, b) => a + b, 0);
  const portal = one('.portal');
  const aws = one('.aws');
  const board = one('.board');
  const panes = all('.pane', portal);
  const views = all('.pane', aws);
  const nodes = all('.node');
  const svcs = all('.svc');
  const envs = all('.env');
  const run = one('[data-run]');
  const gate = one('[data-gate]');
  const roll = one('[data-roll]');
  const rollText = roll.textContent;
  const screen = one('.monitor', track);
  const scramble = one('[data-scr]');
  const roles = [
    ['Lambda', 'runs the versioned application packages.'],
    ['S3', 'is the object storage.'],
    ['KMS', 'manages the encryption keys.'],
    ['IAM', 'decides who and what may act, through identity and policy.'],
    ['EventBridge', 'starts work when an event happens.'],
    ['Transfer, SFTP', 'moves files in and out securely.'],
    ['Network Load Balancing', 'spreads traffic across targets.']
  ];
  const roleEl = one('[data-svc]');
  const roleText = roleEl.textContent;
  let shownRole = -1;
  const say = (el, text, cls) => { if (el.textContent !== text) el.textContent = text; el.classList.toggle('go', cls === 'go'); el.classList.toggle('ok', cls === 'ok'); };
  const reveal = (el, p) => {
    let next = true;
    all('[data-at]', el).forEach(x => {
      const hit = p >= +x.dataset.at;
      x.classList.toggle('hit', hit);
      x.classList.toggle('busy', !hit && next && p > 0.02);
      if (!hit) next = false;
    });
  };

  const walk = vh => {
    const box = track.getBoundingClientRect();
    const t = clamp(-box.top / (box.height - vh)) * total;
    let step = 0;
    let start = 0;
    while (step < steps.length - 1 && t >= start + weights[step]) start += weights[step++];
    const inside = clamp((t - start) / weights[step]);
    steps.forEach((li, i) => { li.classList.toggle('on', i === step); li.classList.toggle('past', i < step); });
    portal.classList.toggle('on', step < 5);
    aws.classList.toggle('on', step === 5);
    board.classList.toggle('on', step > 5);
    // The screen turns to face the visitor as each part settles.
    const settle = 1 - clamp((step < 5 ? t : inside) * 2.6);
    screen.style.setProperty('--ry', `${(-5 - settle * 13).toFixed(2)}deg`);
    screen.style.setProperty('--rx', `${(2 + settle * 5).toFixed(2)}deg`);

    if (step < 5) {
      const work = clamp(inside * 1.12);
      panes.forEach((p, i) => p.classList.toggle('on', i === step));
      reveal(panes[step], work);
      nodes.forEach((n, i) => { n.classList.toggle('lit', i < step || (i === step && work >= 0.9)); n.classList.toggle('now', i === step && work < 0.9); });
      one('.route').style.setProperty('--p', clamp((step + work - 0.5) / 4));
      say(run, step === 4 && work > 0.85 ? 'Applied' : step === 0 && work < 0.8 ? 'Waiting' : 'Running', step === 4 && work > 0.85 ? 'ok' : step === 0 && work < 0.8 ? '' : 'go');
    }

    const at = Math.min(6, Math.floor(inside * 7));
    if (step === 5) {
      const k = clamp(inside * 7 - at);
      views.forEach((v, i) => v.classList.toggle('on', i === at));
      svcs.forEach((s, i) => s.classList.toggle('now', i === at));
      aws.style.setProperty('--k', k.toFixed(3));
      if (at === 2) scramble.textContent = Array.from({ length: 10 }, (_, i) => '0123456789abcdef'[Math.floor((i * 7.3 + 1) * (3 + k * 40)) % 16]).join('');
    }
    const current = step === 5 ? at : -1;
    if (current !== shownRole) {
      shownRole = current;
      roleEl.textContent = roleText;
      if (current >= 0) {
        const b = document.createElement('b');
        b.textContent = roles[current][0];
        roleEl.replaceChildren(b, ` ${roles[current][1]}`);
      }
    }

    // One package moves through three environments. Machines change over one by one, then the checks run.
    if (step > 5) {
      const q = step === 7 ? 3 : inside * 3.15;
      envs.forEach((e, i) => {
        const p = clamp(q - i);
        e.classList.toggle('go', p > 0);
        e.classList.toggle('done', p > 0.62);
        all('.racks i', e).forEach((r, n) => { const m = p * 10 - n; r.classList.toggle('up', m > 0 && m < 1.4); r.classList.toggle('new', m >= 1.4); });
        const checks = all('li', e);
        checks.forEach((c, n) => c.classList.toggle('hit', p > 0.66 + n * 0.3 / checks.length && (i < 2 || n < 2 || step === 7)));
      });
      const names = ['development', 'testing', 'production'];
      const live = Math.min(2, Math.floor(q));
      const healthy = step === 7 && inside > 0.25;
      envs[2].lastElementChild.querySelectorAll('li')[2].classList.toggle('hit', healthy);
      say(gate, healthy ? 'Production is healthy' : q >= 3 ? 'Checking production' : `Releasing to ${names[live]}`, healthy ? 'ok' : 'go');
      const line = healthy ? 'Pipeline passed, services healthy, application tested end to end.' : rollText;
      if (roll.textContent !== line) roll.textContent = line;
    }
  };
  // Clicking a stage or a service goes to it.
  const goTo = (step, part = 0.5) => {
    if (!motion) return;
    const before = weights.slice(0, step).reduce((a, b) => a + b, 0) + weights[step] * part;
    scrollTo({ top: scrollY + track.getBoundingClientRect().top + before / total * (track.offsetHeight - innerHeight), behavior: 'smooth' });
  };
  nodes.forEach((n, i) => n.addEventListener('click', () => goTo(i, 0.92)));
  svcs.forEach((s, i) => s.addEventListener('click', () => goTo(5, (i + 0.6) / 7)));

  // The monitoring console plays one short incident on repeat: a slow response, an alert, a fix, a recovery.
  {
    const dash = one('.dash');
    const canvas = one('canvas', dash);
    const pen = canvas.getContext('2d');
    const hexes = all('.hex i', dash);
    const feed = all('.feed li', dash);
    const [up, lat, open, host, logs] = ['up', 'lat', 'open', 'host', 'logs'].map(k => one(`[data-${k}]`, dash));
    const LOOP = 18;
    const noise = x => Math.sin(x * 2.1) * 5 + Math.sin(x * 5.3 + 1) * 4 + Math.sin(x * 11.7) * 2.5;
    const bump = s => { const u = ((s % LOOP) + LOOP) % LOOP; return u < 4 ? 0 : u < 6.5 ? (u - 4) / 2.5 : u < 11 ? 1 : u < 13 ? 1 - (u - 11) / 2 : 0; };
    const ms = s => 84 + noise(s) + 168 * (b => b * b * (3 - 2 * b))(bump(s));
    const put = (el, v) => { if (el.textContent !== v) el.textContent = v; };
    const lines = ['INFO  request served', 'INFO  file stored', 'INFO  health check passed', 'INFO  request served', 'INFO  queue empty'];
    const bad = ['WARN  response is slow', 'WARN  memory is low on host 9', 'WARN  retrying request'];
    let clock = 2 * 3600 + 14 * 60;
    let lastLog = -1;
    let W = 0;
    let H = 0;
    const paint = s => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      if (canvas.clientWidth !== W || canvas.clientHeight !== H) { W = canvas.clientWidth; H = canvas.clientHeight; canvas.width = W * dpr; canvas.height = H * dpr; }
      if (!W) return;
      pen.setTransform(dpr, 0, 0, dpr, 0, 0);
      pen.clearRect(0, 0, W, H);
      const left = 44;
      const y = v => H - 14 - (v / 300) * (H - 26);
      pen.font = '500 12px Archivo, Arial';
      pen.textBaseline = 'middle';
      pen.lineWidth = 1;
      [0, 100, 200, 300].forEach(v => {
        pen.strokeStyle = v === 200 ? '#ff8a80' : 'rgba(255,255,255,.1)';
        pen.setLineDash(v === 200 ? [6, 6] : []);
        pen.beginPath(); pen.moveTo(left, y(v)); pen.lineTo(W, y(v)); pen.stroke();
        pen.fillStyle = '#b3b6cc';
        pen.fillText(v ? `${v} ms` : '0', 0, y(v));
      });
      pen.setLineDash([]);
      const path = new Path2D();
      const span = 14;
      for (let x = left; x <= W - 6; x += 3) path.lineTo(x, y(ms(s - span * (1 - (x - left) / (W - 6 - left)))));
      const area = new Path2D(path);
      area.lineTo(W - 6, y(0)); area.lineTo(left, y(0));
      const g = pen.createLinearGradient(0, y(280), 0, y(0));
      g.addColorStop(0, 'rgba(255,98,87,.5)'); g.addColorStop(0.42, 'rgba(140,110,255,.4)'); g.addColorStop(1, 'rgba(140,110,255,0)');
      pen.fillStyle = g; pen.fill(area);
      const l = pen.createLinearGradient(0, y(230), 0, y(150));
      l.addColorStop(0, '#ff7a70'); l.addColorStop(1, '#b49bff');
      pen.strokeStyle = l; pen.lineWidth = 2.5; pen.lineJoin = 'round'; pen.stroke(path);
      const now = ms(s);
      pen.fillStyle = '#fff'; pen.beginPath(); pen.arc(W - 6, y(now), 4.5, 0, 7); pen.fill();

      const u = s % LOOP;
      const slow = now > 200;
      put(lat, `${Math.round(now)} ms`);
      lat.parentElement.classList.toggle('hot', slow);
      const broken = u > 5.6 && u < 10.6;
      put(open, u > 6 && u < 13 ? '1' : '0');
      open.parentElement.classList.toggle('hot', u > 6 && u < 13);
      put(up, u > 6 && u < 12.4 ? '11 of 12' : '12 of 12');
      up.parentElement.classList.toggle('hot', u > 6 && u < 12.4);
      hexes[8].classList.toggle('bad', broken);
      hexes[8].classList.toggle('off', u >= 10.6 && u < 11.6);
      put(host, broken ? '1 needs attention' : u >= 10.6 && u < 11.6 ? 'replacing 1' : 'all healthy');
      [6, 7, 8, 10.6, 13].forEach((n, i) => feed[i].classList.toggle('on', u > n || (u < 3 && s > LOOP)));
      const tick = Math.floor(s * 1.25);
      if (tick !== lastLog) {
        lastLog = tick;
        clock += 1 + tick % 2;
        const stamp = [clock / 3600, clock / 60 % 60, clock % 60].map(n => String(Math.floor(n)).padStart(2, '0')).join(':');
        logs.textContent = `${logs.textContent}\n${stamp} ${broken ? bad[tick % 3] : lines[tick % 5]}`.split('\n').slice(-7).join('\n');
      }
    };
    const still = 10;
    if (!motion) { paint(still); addEventListener('resize', () => paint(still), { passive: true }); }
    else {
      let on = false;
      let from = 0;
      let kept = 2;
      const loop = now => { if (!on) return; paint(kept + (now - from) / 1000); requestAnimationFrame(loop); };
      when(dash, yes => {
        if (yes === on) return;
        on = yes;
        if (on) { from = performance.now(); requestAnimationFrame(loop); } else kept += (performance.now() - from) / 1000;
      });
    }
  }

  // The keyboard: each key says what the tool is for. It plays through the keys until someone presses one.
  const board3d = one('.board3d');
  {
    const readout = one('.readout');
    const keys = all('.key', board3d);
    const press = i => {
      keys.forEach((k, n) => k.setAttribute('aria-pressed', String(n === i)));
      one('b', readout).textContent = keys[i].textContent;
      one('span', readout).textContent = keys[i].nextElementSibling.textContent;
    };
    board3d.classList.add('live-keys');
    readout.hidden = false;
    let at = 0;
    let timer;
    readout.setAttribute('aria-live', 'off');
    const stop = () => { clearInterval(timer); timer = -1; readout.setAttribute('aria-live', 'polite'); };
    keys.forEach((k, i) => k.addEventListener('click', () => { stop(); press(i); }));
    press(0);
    if (motion) when(board3d, yes => {
      if (timer === -1) return;
      clearInterval(timer);
      if (yes) timer = setInterval(() => { at = (at + 1) % keys.length; press(at); }, 3800);
    }, { threshold: 0.3 });
  }

  // The experience board: the dates turn into place, letter by letter, like an old departures board.
  all('[data-flap]').forEach(el => {
    const letters = 'ABCDEFGHIJKLMNOPRSTUVY0123456789';
    const cells = [];
    el.dataset.flap.split('|').forEach(text => {
      const row = document.createElement('b');
      row.className = 'flaps';
      row.setAttribute('aria-hidden', 'true');
      [...text.padEnd(8)].forEach(ch => { const i = document.createElement('i'); i.textContent = ch; row.append(i); cells.push([i, ch]); });
      el.append(row);
    });
    el.classList.add('flapped');
    if (!motion) return;
    const watch = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return;
      watch.disconnect();
      cells.forEach(([i, ch], n) => {
        let left = 5 + (n % 8) * 2 + Math.floor(n / 8) * 3;
        i.classList.add('turning');
        const step = setInterval(() => {
          left -= 1;
          i.textContent = left > 0 ? letters[Math.floor(Math.random() * letters.length)] : ch;
          if (left <= 0) { clearInterval(step); i.classList.remove('turning'); }
        }, 110);
      });
    }, { threshold: 0.6 });
    watch.observe(el);
  });
  const dawn = one('.dawn');
  const dashScreen = one('.watch .monitor');
  const frames = all('.fr');

  let queued = false;
  const frame = () => {
    queued = false;
    const vh = innerHeight;
    const y = scrollY;
    top.classList.toggle('solid', y > (motion ? (hero.offsetHeight - vh) * 0.87 : 40));
    top.style.setProperty('--read', clamp(y / (root.scrollHeight - vh)));
    if (!motion) return;
    if (y < hero.offsetHeight) heroScroll(vh);
    if (near(track.getBoundingClientRect(), vh)) walk(vh);
    const kr = board3d.getBoundingClientRect();
    if (near(kr, vh)) board3d.style.setProperty('--kx', `${(5 + clamp((kr.top - vh * 0.2) / (vh * 0.75)) * 30).toFixed(2)}deg`);
    const mr = dashScreen.getBoundingClientRect();
    if (near(mr, vh)) dashScreen.style.setProperty('--rx', `${(clamp((mr.top - vh * 0.12) / (vh * 0.75)) * 24).toFixed(2)}deg`);
    const br = big.getBoundingClientRect();
    if (near(br, vh)) {
      const p = clamp((vh * 0.86 - br.top) / (vh * 0.42 + br.height * 0.5));
      words.forEach((w, i) => w.classList.toggle('on', p > i / words.length));
    }
    frames.forEach(f => {
      const r = f.getBoundingClientRect();
      if (near(r, vh)) f.style.setProperty('--shine', `${(clamp((r.top + r.height) / (vh + r.height)) * 100).toFixed(1)}%`);
    });
    const dr = dawn.getBoundingClientRect();
    if (near(dr, vh)) {
      const p = clamp((vh - dr.top) / dr.height);
      dawn.style.setProperty('--ax', `${(-6 + p * 6).toFixed(2)}vw`);
      dawn.style.setProperty('--ay', `${(8 - p * 8).toFixed(2)}vh`);
      dawn.style.setProperty('--as', (1.15 - p * 0.25).toFixed(3));
    }
  };
  const ask = () => { if (!queued) { queued = true; requestAnimationFrame(frame); } };
  addEventListener('scroll', ask, { passive: true });
  addEventListener('resize', ask, { passive: true });
  frame();

  // Which section the visitor is in
  const links = new Map(all('#menu a').map(a => [one(a.getAttribute('href')), a]));
  if ('IntersectionObserver' in window) {
    const here = new IntersectionObserver(items => items.forEach(e => links.get(e.target).classList.toggle('now', e.isIntersecting)), { rootMargin: '-45% 0px -50% 0px' });
    links.forEach((_, section) => here.observe(section));
  }

  window.siteReady = true;
}
