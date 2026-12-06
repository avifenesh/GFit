// GFit site behavior: hero video, coaching tabs, before/after carousel,
// trainee messages, contact form, analytics.
document.addEventListener('DOMContentLoaded', () => {
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Analytics (GoatCounter events).
  const track = (path, title) => {
    if (window.goatcounter && window.goatcounter.count) {
      window.goatcounter.count({ path, title: title || path, event: true });
    }
  };
  document.querySelectorAll('[data-track]').forEach((el) =>
    el.addEventListener('click', () => track('click-' + el.dataset.track)));

  // Hero video: the upright clip on phones, the wide one elsewhere. Silent and looping.
  const video = document.getElementById('heroVideo');
  const phone = window.matchMedia('(max-width: 760px)');
  const loadVideo = () => {
    const kind = phone.matches ? 'tall' : 'wide';
    if (video.dataset.kind === kind) return;
    video.dataset.kind = kind;
    video.poster = video.dataset[kind + 'Poster'];
    if (reduceMotion) return; // Poster only.
    video.src = video.dataset[kind];
    video.muted = true;
    const playing = video.play();
    if (playing && playing.catch) playing.catch(() => {});
  };
  loadVideo();
  phone.addEventListener('change', loadVideo);

  // Coaching types: three tabs, the combined one open first.
  const tabs = [...document.querySelectorAll('.tab')];
  const panels = [...document.querySelectorAll('.panel')];
  const planNames = { combo: 'ליווי משולב', lift: 'כוח בלבד', run: 'ריצה בלבד' };
  let chosenPlan = '';
  const showPlan = (plan, chosen) => {
    tabs.forEach((t) => t.setAttribute('aria-pressed', String(t.dataset.plan === plan)));
    panels.forEach((p) => { p.hidden = p.dataset.plan !== plan; });
    if (chosen) chosenPlan = plan;
  };
  tabs.forEach((tab) => tab.addEventListener('click', () => {
    showPlan(tab.dataset.plan, true);
    track('plan-' + tab.dataset.plan);
  }));
  // Each "who it is for" card opens the coaching type that fits it.
  document.querySelectorAll('.fit-card').forEach((card) =>
    card.addEventListener('click', () => showPlan(card.dataset.plan, true)));

  // Before and after carousel.
  const slides = [
    { img: 'images/ba-shachar.jpg', name: 'שחר', line: '5 ק״מ ב-19:56, 10 ק״מ ב-41:38, 21.1 ק״מ ב-1:36' },
    { img: 'images/ba-noam.jpg', name: 'נועם', line: 'מ-3 ק״מ לחצי מרתון' },
    { img: 'images/ba-osher.jpg', name: 'אושר', line: 'עלייה במסת השריר תוך כדי 30-40 ק״מ שבועי' },
    { img: 'images/ba-dvir.jpg', name: 'דביר', line: 'תהליך חיטוב עם שמירה על מסת השריר' },
  ];
  const ba = document.getElementById('ba');
  const baImg = document.getElementById('baImg');
  const baName = document.getElementById('baName');
  const baLine = document.getElementById('baLine');
  const baCount = document.getElementById('baCount');
  const baDots = document.getElementById('baDots');
  const prevImg = document.querySelector('#baPrev img');
  const nextImg = document.querySelector('#baNext img');
  let current = 0;
  const at = (i) => slides[(i + slides.length) % slides.length];
  const dots = slides.map((s, i) => {
    const dot = document.createElement('button');
    dot.type = 'button';
    dot.className = 'dot';
    dot.setAttribute('aria-label', 'תמונה ' + (i + 1) + ': ' + s.name);
    dot.addEventListener('click', () => show(i));
    baDots.appendChild(dot);
    return dot;
  });
  let sidesLoaded = false;
  const loadSides = () => {
    sidesLoaded = true;
    prevImg.src = at(current - 1).img;
    nextImg.src = at(current + 1).img;
  };
  function show(i) {
    current = (i + slides.length) % slides.length;
    const s = slides[current];
    baImg.src = s.img;
    baImg.alt = s.name + ', לפני ואחרי';
    baName.textContent = s.name;
    baLine.textContent = s.line;
    baCount.textContent = (current + 1) + ' / ' + slides.length;
    dots.forEach((d, k) => d.setAttribute('aria-current', String(k === current)));
    if (sidesLoaded) loadSides();
  }
  show(0);
  // The side pictures load once the carousel is near the screen.
  new IntersectionObserver((entries, io) => {
    if (entries.some((e) => e.isIntersecting)) { loadSides(); io.disconnect(); }
  }, { rootMargin: '600px' }).observe(ba);
  document.getElementById('baPrev').addEventListener('click', () => { show(current - 1); track('results-prev'); });
  document.getElementById('baNext').addEventListener('click', () => { show(current + 1); track('results-next'); });
  // Swipe on phones. The page reads right to left, so swiping right brings the next one.
  let startX = null;
  ba.addEventListener('touchstart', (e) => { startX = e.touches[0].clientX; }, { passive: true });
  ba.addEventListener('touchend', (e) => {
    if (startX === null) return;
    const dx = e.changedTouches[0].clientX - startX;
    startX = null;
    if (Math.abs(dx) > 40) show(current + (dx > 0 ? 1 : -1));
  }, { passive: true });

  // Trainee messages: the arrows move the row by about one message.
  const chats = document.getElementById('chats');
  const chatStep = () => Math.min(chats.clientWidth * 0.8, 380);
  const smooth = reduceMotion ? 'auto' : 'smooth';
  document.getElementById('chatNext').addEventListener('click', () => chats.scrollBy({ left: -chatStep(), behavior: smooth }));
  document.getElementById('chatPrev').addEventListener('click', () => chats.scrollBy({ left: chatStep(), behavior: smooth }));

  // WhatsApp button by the form: open the chat with the name and chosen coaching type already written.
  const form = document.getElementById('contactForm');
  const formWa = document.getElementById('formWa');
  formWa.addEventListener('click', () => {
    const name = form.elements.namedItem('name').value.trim();
    const lines = ['היי גד, אשמח לשמוע על הליווי.'];
    if (name) lines.push('קוראים לי ' + name + '.');
    if (chosenPlan) lines.push('מעניין אותי: ' + planNames[chosenPlan]);
    formWa.href = 'https://wa.me/972556624880?text=' + encodeURIComponent(lines.join('\n'));
  });

  // Contact form, sent by email through Web3Forms.
  const status = document.getElementById('formStatus');
  const submit = form.querySelector('button[type="submit"]');
  const label = submit.textContent;

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const field = (n) => form.elements.namedItem(n);
    const name = field('name').value.trim();
    const phone = field('phone').value.trim();

    field('name').classList.toggle('invalid', !name);
    const phoneOk = phone.replace(/\D/g, '').length >= 9;
    field('phone').classList.toggle('invalid', !phoneOk);
    status.className = 'form-status';
    if (!name || !phoneOk) {
      status.textContent = !name ? 'נשאר רק למלא שם' : 'נראה שמספר הטלפון חסר או לא מלא';
      status.classList.add('err');
      return;
    }

    track('form-submit');
    submit.disabled = true;
    submit.textContent = 'שולח...';
    status.textContent = '';

    try {
      const res = await fetch('https://api.web3forms.com/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          access_key: 'f210c554-d4ac-4f15-950b-b8cc0c3bf968',
          subject: `פנייה חדשה מ-${name} - GFit`,
          from_name: 'GFit Website',
          name,
          phone,
          goal: chosenPlan ? planNames[chosenPlan] : 'לא צוין',
        }),
      });
      if (!res.ok) throw new Error(String(res.status));
      form.reset();
      status.textContent = 'תודה! קיבלתי, ואחזור אליכם בקרוב.';
      status.classList.add('ok');
      track('form-success');
    } catch (_) {
      status.textContent = 'משהו השתבש בשליחה. נסו שוב או שלחו הודעה בוואטסאפ.';
      status.classList.add('err');
    } finally {
      submit.disabled = false;
      submit.textContent = label;
    }
  });

  // Scroll depth, once per mark.
  const marks = [25, 50, 75, 100];
  const fired = new Set();
  window.addEventListener('scroll', () => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - doc.clientHeight;
    if (max <= 0) return;
    const pct = (window.scrollY / max) * 100;
    marks.forEach((m) => {
      if (pct >= m - 1 && !fired.has(m)) { fired.add(m); track('scroll-' + m); }
    });
  }, { passive: true });
});
