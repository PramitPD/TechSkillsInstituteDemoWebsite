{
  // Motion runs only if the visitor hasn't asked for reduced motion
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const motionOk = !reduce && !!window.gsap;

  // ===== Program data: edit here to change the list, the preview panel and the form dropdown =====
  const programs = [
    {
      name: 'IT & Network Support',
      role: 'System & network support',
      img: 'images/network.jpg',
      alt: 'Server racks with network cables',
      text: 'Support users, set up systems and keep networks running. The most direct route into a first IT job, with no prior experience needed.',
      tools: ['Windows Server', 'Active Directory', 'Networking', 'Microsoft 365', 'Ticketing']
    },
    {
      name: 'AI-Powered Data Analytics',
      role: 'Data analyst',
      img: 'images/data.jpg',
      alt: 'A laptop showing an analytics dashboard',
      text: 'Turn raw data into dashboards and reports that help businesses decide, using AI tools to clean, analyse and explain data faster.',
      tools: ['Excel', 'SQL', 'Power BI', 'Tableau', 'Python']
    },
    {
      name: 'Cybersecurity',
      role: 'Security analyst',
      img: 'images/cyber.jpg',
      alt: 'A glowing circuit board',
      text: 'Detect threats, secure networks and respond to incidents in hands-on labs. Designed for people already working in IT.',
      tools: ['Threat detection', 'Network security', 'SIEM', 'Incident response']
    },
    {
      name: 'AI-Powered App Development',
      role: 'Web application developer',
      img: 'images/dev.jpg',
      alt: 'Code on a computer screen',
      text: 'Build real web applications with modern AI coding tools, from first page to deployed app. No IT background needed to start.',
      tools: ['HTML & CSS', 'JavaScript', 'React', 'AI coding tools']
    },
    {
      name: 'Accounting',
      role: 'Accounts assistant',
      img: 'images/accounting.jpg',
      alt: 'Tax forms, a pen and a calculator',
      text: 'Everyday accounting, payroll and reporting on industry software, ready for an entry-level accounting role.',
      tools: ['Xero', 'MYOB', 'Payroll', 'Reporting']
    }
  ];

  // =========================================================
  // HERO: a live network shaped like the Himalaya, with data
  // links arcing from Kathmandu to the Australian campuses.
  // =========================================================
  const cv = document.getElementById('net');
  const ctx = cv.getContext('2d');
  let W = 0, H = 0, nodes = [], edges = [], stars = [], packets = [], hub = null, cities = [];
  const mouse = { x: -9999, y: -9999, px: 0, py: 0 };

  // Height of the ridge (0..1 of the canvas, measured from the bottom) at position x (0..1)
  const peak = (x, at, h, w) => h * Math.exp(-((x - at) ** 2) / w);
  const ridge = x => 0.2 + peak(x, 0.18, 0.1, 0.006) + peak(x, 0.34, 0.14, 0.004) + peak(x, 0.5, 0.2, 0.003)
    + peak(x, 0.62, 0.27, 0.0025) + peak(x, 0.74, 0.17, 0.004) + peak(x, 0.9, 0.12, 0.005) + 0.015 * Math.sin(x * 60);

  function build() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = cv.clientWidth; H = cv.clientHeight;
    cv.width = W * dpr; cv.height = H * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const narrow = W < 700;
    const ridgeY = x => H * (1 - ridge(x) * (narrow ? 0.85 : 1));
    nodes = [];
    // Nodes along the ridge line
    const n = Math.round(W / (narrow ? 22 : 26));
    for (let i = 0; i <= n; i++) {
      const x = i / n;
      nodes.push({ x: x * W, y: ridgeY(x) + (Math.random() - 0.5) * 6, r: 1.8, ridge: true, tw: Math.random() * 6 });
    }
    // Nodes scattered inside the mountains, denser near the ridge
    for (let i = 0; i < n * 2.2; i++) {
      const x = Math.random();
      const top = ridgeY(x);
      const y = top + (H - top) * Math.random() ** 1.6;
      nodes.push({ x: x * W, y, r: 1.1, ridge: false, tw: Math.random() * 6 });
    }
    // Connect every node to its nearest neighbours
    edges = [];
    const seen = new Set();
    nodes.forEach((a, i) => {
      const near = nodes.map((b, j) => ({ j, d: (a.x - b.x) ** 2 + (a.y - b.y) ** 2 }))
        .filter(o => o.j !== i).sort((p, q) => p.d - q.d).slice(0, a.ridge ? 3 : 2);
      near.forEach(({ j }) => {
        const key = i < j ? i + '-' + j : j + '-' + i;
        if (!seen.has(key)) { seen.add(key); edges.push([i, j]); }
      });
    });
    // Kathmandu: the ridge node nearest a valley left of the highest peak
    hub = nodes.filter(p => p.ridge).reduce((best, p) => Math.abs(p.x - W * 0.56) < Math.abs(best.x - W * 0.56) ? p : best);
    hub.y -= 4;
    // The three Australian campuses, high in the sky on the right
    // (On phones the headline fills the sky, so the campus arcs are left out there.)
    cities = narrow ? [] : [{ name: 'Sydney', x: 0.88, y: 0.2 }, { name: 'Melbourne', x: 0.8, y: 0.32 }, { name: 'Perth', x: 0.93, y: 0.42 }];
    cities = cities.map(c => ({ ...c, x: c.x * W, y: c.y * H }));
    // Stars in the sky
    stars = Array.from({ length: Math.round(W / 9) }, () => ({ x: Math.random() * W, y: Math.random() * H * 0.6, r: Math.random() * 1.1 + 0.2, tw: Math.random() * 6 }));
    // Data packets: some run along mountain links, some along the arcs to the campuses
    packets = Array.from({ length: narrow ? 14 : 26 }, () => newPacket());
  }

  function newPacket() {
    if (cities.length && Math.random() < 0.3) return { arc: Math.floor(Math.random() * 3), t: Math.random(), v: 0.0025 + Math.random() * 0.002 };
    return { edge: Math.floor(Math.random() * edges.length), t: 0, v: 0.008 + Math.random() * 0.01 };
  }

  // Point on the arc from Kathmandu to campus k at t (0..1)
  function arcPoint(k, t) {
    const c = cities[k];
    const cx = (hub.x + c.x) / 2 - 40, cy = Math.min(hub.y, c.y) - H * 0.22;
    const u = 1 - t;
    return { x: u * u * hub.x + 2 * u * t * cx + t * t * c.x, y: u * u * hub.y + 2 * u * t * cy + t * t * c.y, cx, cy };
  }

  function dot(x, y, r, color) { ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fillStyle = color; ctx.fill(); }

  function draw(time = 0) {
    const s = time / 1000;
    ctx.clearRect(0, 0, W, H);
    // Gentle parallax with the pointer
    mouse.px += ((mouse.x > -999 ? (mouse.x - W / 2) / W : 0) * -14 - mouse.px) * 0.05;
    mouse.py += ((mouse.y > -999 ? (mouse.y - H / 2) / H : 0) * -8 - mouse.py) * 0.05;

    stars.forEach(st => dot(st.x, st.y, st.r, `rgba(200,230,255,${0.25 + 0.35 * Math.sin(s * 1.5 + st.tw) ** 2})`));

    ctx.save();
    ctx.translate(mouse.px, mouse.py);

    // Mountain body: soft fill under the ridge
    const ridgeNodes = nodes.filter(p => p.ridge);
    const fill = ctx.createLinearGradient(0, H * 0.3, 0, H);
    fill.addColorStop(0, 'rgba(61,123,255,0.16)');
    fill.addColorStop(1, 'rgba(5,8,15,0)');
    ctx.beginPath();
    ctx.moveTo(-20, H);
    ridgeNodes.forEach(p => ctx.lineTo(p.x, p.y));
    ctx.lineTo(W + 20, H);
    ctx.fillStyle = fill;
    ctx.fill();

    // Links: brighter near the pointer
    ctx.lineWidth = 1;
    edges.forEach(([i, j]) => {
      const a = nodes[i], b = nodes[j];
      const mx = (a.x + b.x) / 2 - mouse.x + mouse.px, my = (a.y + b.y) / 2 - mouse.y + mouse.py;
      const near = Math.max(0, 1 - Math.sqrt(mx * mx + my * my) / 180);
      const ridgeLink = a.ridge && b.ridge;
      ctx.strokeStyle = `rgba(143,211,255,${(ridgeLink ? 0.45 : 0.12) + near * 0.5})`;
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
    });

    // Nodes
    nodes.forEach(p => {
      const a = (p.ridge ? 0.7 : 0.35) + 0.3 * Math.sin(s * 2 + p.tw);
      dot(p.x, p.y, p.r, `rgba(190,228,255,${a})`);
    });

    // Snow caps: bright points on the highest ridge nodes
    ridgeNodes.forEach(p => { if (p.y < H * 0.5) dot(p.x, p.y, 2.2, 'rgba(255,255,255,0.9)'); });

    // Arcs from Kathmandu to each campus
    cities.forEach((c, k) => {
      const { cx, cy } = arcPoint(k, 0);
      const g = ctx.createLinearGradient(hub.x, hub.y, c.x, c.y);
      g.addColorStop(0, 'rgba(255,74,83,0.85)');
      g.addColorStop(1, 'rgba(143,211,255,0.7)');
      ctx.strokeStyle = g; ctx.lineWidth = 1.4;
      ctx.setLineDash([4, 6]); ctx.lineDashOffset = -s * 30;
      ctx.beginPath(); ctx.moveTo(hub.x, hub.y); ctx.quadraticCurveTo(cx, cy, c.x, c.y); ctx.stroke();
      ctx.setLineDash([]);
      // Campus node and label
      dot(c.x, c.y, 8 + 3 * Math.sin(s * 2 + k), 'rgba(143,211,255,0.12)');
      dot(c.x, c.y, 3.5, '#bfe6ff');
      ctx.font = '500 13px "Instrument Sans", sans-serif';
      ctx.fillStyle = 'rgba(234,242,255,0.85)';
      ctx.fillText(c.name, c.x + 12, c.y + 4);
    });

    // Data packets
    packets.forEach((pk, i) => {
      pk.t += pk.v;
      let x, y, color;
      if (pk.arc !== undefined) {
        ({ x, y } = arcPoint(pk.arc, pk.t)); color = '255,255,255';
      } else {
        const [a, b] = edges[pk.edge].map(k => nodes[k]);
        x = a.x + (b.x - a.x) * pk.t; y = a.y + (b.y - a.y) * pk.t; color = '143,211,255';
      }
      dot(x, y, 5, `rgba(${color},0.12)`);
      dot(x, y, 1.8, `rgba(${color},0.95)`);
      if (pk.t >= 1) packets[i] = newPacket();
    });

    // Kathmandu hub: pulsing crimson beacon
    const pulse = (s * 0.8) % 1;
    ctx.strokeStyle = `rgba(255,74,83,${1 - pulse})`; ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.arc(hub.x, hub.y, 6 + pulse * 26, 0, 7); ctx.stroke();
    dot(hub.x, hub.y, 10, 'rgba(255,74,83,0.25)');
    dot(hub.x, hub.y, 5, '#ff4a53');
    if (cities.length) {
      ctx.font = '600 13px "Instrument Sans", sans-serif';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('Kathmandu', hub.x - 34, hub.y + 30);
    }

    ctx.restore();
  }

  // Run the animation only while the hero is on screen
  let raf = 0, heroVisible = true;
  const loop = t => { draw(t); raf = requestAnimationFrame(loop); };
  const start = () => { if (!raf && !reduce) raf = requestAnimationFrame(loop); };
  const stop = () => { cancelAnimationFrame(raf); raf = 0; };

  const netResize = new ResizeObserver(() => { build(); if (reduce || !heroVisible) draw(); });
  netResize.observe(cv);
  const netWatch = new IntersectionObserver(([e]) => { heroVisible = e.isIntersecting; heroVisible ? start() : stop(); });
  netWatch.observe(cv);
  document.querySelector('.hero').addEventListener('pointermove', e => {
    const r = cv.getBoundingClientRect(); mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  });
  document.querySelector('.hero').addEventListener('pointerleave', () => { mouse.x = mouse.y = -9999; });
  // Redraw once fonts arrive so the canvas labels use Instrument Sans
  if (document.fonts) document.fonts.ready.then(() => { if (!raf) draw(); });

  // ===== Program list + preview panel =====
  const list = document.getElementById('programList');
  const panel = document.getElementById('programPanel');
  const select = document.getElementById('program');

  list.innerHTML = programs.map((p, i) => `
    <li><button role="tab" id="tab-${i}" data-i="${i}" aria-selected="false">${p.name}<small>${p.role}</small></button></li>`).join('');

  function showProgram(i, animate = true) {
    if (panel.dataset.i == i) return;
    const p = programs[i];
    panel.dataset.i = i;
    list.querySelectorAll('button').forEach(b => b.setAttribute('aria-selected', b.dataset.i == i));
    panel.setAttribute('aria-labelledby', `tab-${i}`);
    panel.innerHTML = `
      <div class="pimg"><img src="${p.img}" alt="${p.alt}"></div>
      <div class="in">
        <h3>${p.name}</h3>
        <p>${p.text}</p>
        <ul class="chips">${p.tools.map(t => `<li>${t}</li>`).join('')}</ul>
        <a href="#contact" class="btn" data-pick="${p.name}">Enquire about ${p.name}</a>
      </div>`;

    // Switching program: the photo wipes in, the text follows
    if (animate && motionOk) {
      gsap.fromTo(panel.querySelector('img'),
        { clipPath: 'inset(100% 0 0 0)', scale: 1.15 },
        { clipPath: 'inset(0% 0 0 0)', scale: 1, duration: 0.9, ease: 'power4.out' });
      gsap.from(panel.querySelectorAll('.in > *, .chips li'),
        { opacity: 0, y: 14, duration: 0.5, stagger: 0.04, delay: 0.15, ease: 'power2.out' });
    }
  }
  showProgram(0, false);

  list.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (b) showProgram(b.dataset.i);
  });
  list.addEventListener('keydown', e => {
    if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
    e.preventDefault();
    const btns = [...list.querySelectorAll('button')];
    const next = (btns.indexOf(document.activeElement) + (e.key === 'ArrowDown' ? 1 : -1) + btns.length) % btns.length;
    btns[next].focus();
    showProgram(next);
  });

  select.innerHTML = '<option value="">Not sure yet, help me choose</option>' +
    programs.map(p => `<option>${p.name}</option>`).join('');
  panel.addEventListener('click', e => {
    const a = e.target.closest('[data-pick]');
    if (a) select.value = a.dataset.pick;
  });

  // ===== Cursor glow on glass panels =====
  document.addEventListener('pointermove', e => {
    const el = e.target.closest('.glow');
    if (!el) return;
    const r = el.getBoundingClientRect();
    el.style.setProperty('--mx', `${e.clientX - r.left}px`);
    el.style.setProperty('--my', `${e.clientY - r.top}px`);
  });

  // ===== Ribbons: duplicate each track so the loop is seamless =====
  document.querySelectorAll('.marquee .track').forEach(track => {
    const copy = track.cloneNode(true);
    copy.setAttribute('aria-hidden', 'true');
    track.after(copy);
  });

  // ===== Mobile menu =====
  const menuBtn = document.getElementById('menuBtn');
  const menu = document.getElementById('menu');
  const closeMenu = () => { menu.classList.remove('open'); menuBtn.setAttribute('aria-expanded', 'false'); };
  menuBtn.addEventListener('click', () => {
    const open = menu.classList.toggle('open');
    menuBtn.setAttribute('aria-expanded', open);
  });
  menu.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });

  // ===== Header turns solid glass once the hero text is scrolled past =====
  const header = document.getElementById('top');
  const nav = header.querySelector('.nav');
  const heroWatch = new IntersectionObserver(([entry]) => {
    header.classList.toggle('solid', !entry.isIntersecting);
  }, { rootMargin: '-90px 0px 0px 0px' });
  heroWatch.observe(document.querySelector('.hero-body'));

  // ===== Enquiry form (no backend yet: validates, then confirms on the page) =====
  const form = document.getElementById('enquiry');
  const msg = document.getElementById('formMsg');
  form.addEventListener('submit', e => {
    e.preventDefault();
    const f = form.elements; // form.name would be the form's own name, so use .elements
    const name = f.name.value.trim();
    const email = f.email.value.trim();
    const emailOk = /^\S+@\S+\.\S+$/.test(email);
    f.name.setAttribute('aria-invalid', !name);
    f.email.setAttribute('aria-invalid', !emailOk);
    if (!name || !emailOk) {
      msg.className = 'msg err';
      msg.textContent = !name ? 'Enter your full name to book your trial week.' : 'Enter an email address like name@example.com.';
      (!name ? f.name : f.email).focus();
      return;
    }
    msg.className = 'msg';
    msg.textContent = `Trial week booked, ${name}. We'll email ${email} with your start date.`;
    form.reset();
  });

  document.getElementById('year').textContent = new Date().getFullYear();

  // =========================================================
  // Scroll motion (GSAP + ScrollTrigger + Lenis)
  // =========================================================
  if (motionOk && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    if (window.Lenis) {
      const lenis = new Lenis({ duration: 1.1 });
      lenis.on('scroll', ScrollTrigger.update);
      gsap.ticker.add(t => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
      document.querySelectorAll('a[href^="#"]').forEach(a => a.addEventListener('click', e => {
        const target = document.querySelector(a.getAttribute('href'));
        if (target) { e.preventDefault(); lenis.scrollTo(target, { offset: -84 }); }
      }));
    }

    // 1. Hero entrance
    const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
    intro.from('#net', { opacity: 0, duration: 2, ease: 'power2.out' }, 0)
         .from('.top', { y: -30, opacity: 0, duration: 1 }, 0.1)
         .from('.badge', { opacity: 0, y: 16, duration: 0.8 }, 0.2)
         .from('#heroTitle .line > span', { yPercent: 115, duration: 1.2, stagger: 0.12 }, 0.3)
         .from('.hero-lead, .hero-actions', { opacity: 0, y: 20, duration: 0.8, stagger: 0.1 }, 0.8)
         .from('.stats', { opacity: 0, y: 30, duration: 1 }, 1);

    // 2. Scrolling away: the network sinks and fades, the headline lifts
    gsap.to('#net', { yPercent: 18, opacity: 0.3, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero-body', { yPercent: -12, ease: 'none',
      scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });

    // 3. Stats count up
    document.querySelectorAll('[data-count]').forEach(el => {
      const end = parseFloat(el.dataset.count), dec = +el.dataset.dec || 0, n = { v: 0 };
      gsap.to(n, { v: end, duration: 1.6, delay: 1.1, ease: 'power2.out', onUpdate: () => { el.textContent = n.v.toFixed(dec); } });
    });

    // 4. Section headings: words rise out of a mask
    document.querySelectorAll('main h2').forEach(h => {
      h.setAttribute('aria-label', h.textContent);
      h.innerHTML = h.textContent.trim().split(/\s+/)
        .map(w => `<span class="w" aria-hidden="true"><span>${w}</span></span>`).join(' ');
      gsap.from(h.querySelectorAll('.w > span'), {
        yPercent: 110, duration: 0.9, stagger: 0.045, ease: 'power4.out',
        scrollTrigger: { trigger: h, start: 'top 88%', once: true }
      });
    });

    // 5. Photos open from a smaller frame, then drift while scrolling
    document.querySelectorAll('.photo-wrap, .big-tile').forEach(box => {
      gsap.fromTo(box,
        { clipPath: 'inset(12% 10% 12% 10% round 20px)' },
        { clipPath: 'inset(0% 0% 0% 0% round 20px)', duration: 1.4, ease: 'power3.out',
          scrollTrigger: { trigger: box, start: 'top 85%', once: true } });
      gsap.fromTo(box.querySelector('img'), { yPercent: -5, scale: 1.12 }, {
        yPercent: 5, ease: 'none',
        scrollTrigger: { trigger: box, start: 'top bottom', end: 'bottom top', scrub: true }
      });
    });

    // 6. Lists arrive one item after another
    const onView = (target, vars, start = 'top 85%') => {
      document.querySelectorAll(target).forEach(el => {
        gsap.from(el.children, { ...vars, scrollTrigger: { trigger: el, start, once: true } });
      });
    };
    const fadeUp = { opacity: 0, y: 30, duration: 0.8, stagger: 0.1, ease: 'power3.out' };
    onView('.bento', { ...fadeUp, scale: 0.96 }, 'top 80%');
    onView('.prog-list', { ...fadeUp, y: 20, stagger: 0.07 });
    onView('.camps', { ...fadeUp, x: 30, y: 0 });
    onView('.slots', { ...fadeUp, x: 30, y: 0 });

    // 7. Steps: the circuit draws across, then each point powers on
    const steps = document.querySelector('.steps');
    gsap.timeline({ scrollTrigger: { trigger: steps, start: 'top 80%', once: true } })
      .fromTo(steps, { '--line': 0 }, { '--line': 1, duration: 1.2, ease: 'power2.inOut' })
      .from(steps.children, { opacity: 0, y: 24, duration: 0.6, stagger: 0.18, ease: 'back.out(1.6)' }, 0.1);

    // 8. Big rating counts up
    const big = document.querySelector('.big'), r = { v: 0 };
    gsap.to(r, { v: 4.9, duration: 1.6, ease: 'power2.out', onUpdate: () => { big.textContent = r.v.toFixed(1); },
      scrollTrigger: { trigger: big, start: 'top 85%', once: true } });

    // 9. CTA card and form rise in
    gsap.from('.cta-card', { y: 60, opacity: 0, scale: 0.97, duration: 1.1, ease: 'power3.out',
      scrollTrigger: { trigger: '.cta-card', start: 'top 85%', once: true } });
    gsap.from('.form', { y: 60, opacity: 0, duration: 1, ease: 'power3.out',
      scrollTrigger: { trigger: '.form', start: 'top 85%', once: true } });
  }
}
