// Quote forms: sent to /api/enquiry, which emails them through Resend.
const FORM_ENDPOINT = '/api/enquiry';

document.querySelectorAll('form[data-tv-form]').forEach((form) => {
  // Hidden spam trap field: people never see or fill it, bots usually do.
  const trap = document.createElement('input');
  trap.type = 'text'; trap.name = 'website'; trap.tabIndex = -1; trap.autocomplete = 'off';
  trap.setAttribute('aria-hidden', 'true');
  trap.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
  form.appendChild(trap);

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    if (btn) btn.disabled = true;
    try {
      const data = Object.fromEntries(new FormData(form).entries());
      data.page = location.href;
      const res = await fetch(FORM_ENDPOINT, { method: 'POST', body: JSON.stringify(data), headers: { 'Content-Type': 'application/json', Accept: 'application/json' } });
      if (!res.ok) throw new Error('Request failed');
    } catch (err) {
      if (btn) btn.disabled = false;
      alert('Sorry, something went wrong sending your enquiry. Please call us on 01483 694144.');
      return;
    }
    window.location.href = 'thank-you.html';
  });
});

// Mobile menu toggle.
document.querySelectorAll('.tv-burger').forEach((btn) => {
  const nav = document.getElementById(btn.getAttribute('aria-controls'));
  if (!nav) return;
  const setOpen = (open) => {
    nav.classList.toggle('tv-open', open);
    btn.setAttribute('aria-expanded', String(open));
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  };
  btn.addEventListener('click', () => setOpen(!nav.classList.contains('tv-open')));
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setOpen(false); });
  document.addEventListener('click', (e) => { if (!nav.contains(e.target) && !btn.contains(e.target)) setOpen(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setOpen(false); btn.focus(); } });
});

// Mobile service-card carousel: dots that track and control the swipe position.
document.querySelectorAll('.tv-svc').forEach((track) => {
  const cards = Array.from(track.children);
  if (cards.length < 2) return;
  const dots = document.createElement('div');
  dots.className = 'tv-svc-dots';
  dots.setAttribute('role', 'group');
  dots.setAttribute('aria-label', 'Choose a service card');
  cards.forEach((card, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    const title = card.querySelector('h3');
    b.setAttribute('aria-label', 'Show ' + (title ? title.textContent : 'card ' + (i + 1)));
    b.addEventListener('click', () => track.scrollTo({ left: card.offsetLeft - track.offsetLeft - parseFloat(getComputedStyle(track).paddingLeft), behavior: 'smooth' }));
    dots.appendChild(b);
  });
  track.after(dots);
  const update = () => {
    const pad = parseFloat(getComputedStyle(track).paddingLeft) || 0;
    let active = 0, best = Infinity;
    cards.forEach((c, i) => {
      const d = Math.abs(c.offsetLeft - track.offsetLeft - pad - track.scrollLeft);
      if (d < best) { best = d; active = i; }
    });
    if (track.scrollLeft + track.clientWidth >= track.scrollWidth - 2) active = cards.length - 1;
    dots.querySelectorAll('button').forEach((b, i) => b.setAttribute('aria-current', String(i === active)));
  };
  track.addEventListener('scroll', () => requestAnimationFrame(update), { passive: true });
  window.addEventListener('resize', update);
  update();
});

// Services dropdown in the main nav (click/tap and keyboard; hover also opens it on desktop via CSS).
document.querySelectorAll('.tv-dd').forEach((dd) => {
  const btn = dd.querySelector('.tv-dd-btn');
  const setOpen = (open) => {
    dd.classList.toggle('tv-open', open);
    btn.setAttribute('aria-expanded', String(open));
  };
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    setOpen(!dd.classList.contains('tv-open'));
  });
  document.addEventListener('click', (e) => { if (!dd.contains(e.target)) setOpen(false); });
  dd.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && dd.classList.contains('tv-open')) { e.stopPropagation(); setOpen(false); btn.focus(); }
  });
  dd.addEventListener('focusout', (e) => { if (!dd.contains(e.relatedTarget) && window.matchMedia('(min-width: 901px)').matches) setOpen(false); });
});
