// Cookie consent + Google Consent Mode v2 (UK GDPR / PECR).
//
// Nothing non-essential runs until the visitor opts in. Google tags are only
// loaded after consent ("basic" consent mode), which is the safest approach in the UK.
//
// To turn on tracking, paste ONE of these IDs below:
//   GA4_ID: Google Analytics 4 measurement ID, e.g. 'G-XXXXXXXXXX'
//   GTM_ID: Google Tag Manager container ID, e.g. 'GTM-XXXXXXX'
// Leave both empty and the banner still works, but no tracking is loaded.
(function () {
  var GA4_ID = '';
  var GTM_ID = 'GTM-K4CNJDDW';

  var KEY = 'tv_consent';
  var VERSION = 1; // bump to ask everyone again (e.g. after adding new cookies)
  var MAX_AGE = 1000 * 60 * 60 * 24 * 365; // re-ask after 12 months

  // 1. Consent Mode v2 defaults: everything denied until the visitor chooses.
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = window.gtag || gtag;
  gtag('consent', 'default', {
    ad_storage: 'denied',
    ad_user_data: 'denied',
    ad_personalization: 'denied',
    analytics_storage: 'denied',
    functionality_storage: 'granted',
    security_storage: 'granted',
    wait_for_update: 500
  });
  gtag('set', 'ads_data_redaction', true);
  gtag('set', 'url_passthrough', false);

  function read() {
    try {
      var c = JSON.parse(localStorage.getItem(KEY));
      if (c && c.v === VERSION && Date.now() - c.t < MAX_AGE) return c;
    } catch (e) {}
    return null;
  }

  var loaded = false;
  function loadTags() {
    if (loaded || (!GA4_ID && !GTM_ID)) return;
    loaded = true;
    var s = document.createElement('script');
    s.async = true;
    if (GTM_ID) {
      window.dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
      s.src = 'https://www.googletagmanager.com/gtm.js?id=' + encodeURIComponent(GTM_ID);
    } else {
      s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA4_ID);
      gtag('js', new Date());
      gtag('config', GA4_ID);
    }
    document.head.appendChild(s);
  }

  function apply(c) {
    var a = c.analytics ? 'granted' : 'denied';
    var m = c.marketing ? 'granted' : 'denied';
    gtag('consent', 'update', {
      analytics_storage: a,
      ad_storage: m,
      ad_user_data: m,
      ad_personalization: m
    });
    if (c.analytics || c.marketing) loadTags();
  }

  function clearGoogleCookies() {
    document.cookie.split(';').forEach(function (p) {
      var name = p.split('=')[0].trim();
      if (/^(_ga|_gid|_gat|_gcl)/.test(name)) {
        var host = location.hostname;
        var domains = ['', host, '.' + host, '.' + host.split('.').slice(-2).join('.')];
        domains.forEach(function (d) {
          document.cookie = name + '=; Max-Age=0; path=/' + (d ? '; domain=' + d : '');
        });
      }
    });
  }

  function save(analytics, marketing) {
    var prev = read();
    var c = { v: VERSION, t: Date.now(), analytics: !!analytics, marketing: !!marketing };
    try { localStorage.setItem(KEY, JSON.stringify(c)); } catch (e) {}
    apply(c);
    // Withdrawing consent: remove existing cookies and reload so tags stop running.
    if (prev && ((prev.analytics && !c.analytics) || (prev.marketing && !c.marketing))) {
      clearGoogleCookies();
      if (loaded) location.reload();
    }
  }

  var existing = read();
  if (existing) apply(existing);

  // 2. Banner
  var CSS = '' +
    '.tvc{position:fixed;left:16px;right:16px;bottom:16px;z-index:1000;max-width:760px;margin:0 auto;background:#141414;color:#F5F5F2;border:1px solid #2E2E2E;border-radius:20px;box-shadow:0 24px 60px rgba(0,0,0,.6);padding:24px;font:15px/1.6 Inter,system-ui,sans-serif}' +
    '.tvc h2{font:700 19px/1.3 Montserrat,sans-serif;margin:0 0 8px}' +
    '.tvc p{margin:0;color:#BDBDBD}.tvc a{color:#578F28;text-decoration:underline}' +
    '.tvc-btns{display:flex;flex-wrap:wrap;gap:10px;margin-top:18px}' +
    '.tvc button{flex:1 1 150px;min-height:48px;border-radius:999px;font:700 15px Inter,sans-serif;cursor:pointer;padding:12px 20px}' +
    '.tvc .tvc-main{background:#578F28;color:#FFFFFF;border:2px solid #578F28}' +
    '.tvc .tvc-alt{background:transparent;color:#F5F5F2;border:2px solid #3A3A3A}' +
    '.tvc button:focus-visible,.tvc input:focus-visible{outline:3px solid #6BAA34;outline-offset:2px}' +
    '.tvc-opts{margin-top:16px;display:flex;flex-direction:column;gap:2px}' +
    '.tvc-opts[hidden]{display:none}' +
    '.tvc-opt{display:flex;gap:14px;align-items:flex-start;justify-content:space-between;padding:12px 0;border-top:1px solid #262626}' +
    '.tvc-opt strong{display:block;color:#F5F5F2;font-weight:600}.tvc-opt span{color:#9A9A9A;font-size:14px}' +
    '.tvc-opt input{flex:none;width:22px;height:22px;margin-top:3px;accent-color:#578F28}' +
    '@media (max-width:600px){.tvc{left:8px;right:8px;bottom:8px;padding:20px;max-height:85vh;overflow:auto}}';

  function el(html) { var d = document.createElement('div'); d.innerHTML = html; return d.firstChild; }

  var box;
  function close() { if (box) { box.remove(); box = null; } }

  function open(showOptions) {
    close();
    var c = read() || { analytics: false, marketing: false };
    if (!document.getElementById('tvc-css')) {
      var st = document.createElement('style'); st.id = 'tvc-css'; st.textContent = CSS; document.head.appendChild(st);
    }
    box = el(
      '<div class="tvc" role="dialog" aria-modal="false" aria-labelledby="tvc-t" aria-describedby="tvc-d">' +
      '<h2 id="tvc-t">Cookies on this website</h2>' +
      '<p id="tvc-d">We use essential storage to make this site work. With your permission, we\'d also like to use analytics cookies to see how the site is used, and marketing cookies to measure our adverts. You can change your mind at any time using "Cookie settings" at the bottom of every page. <a href="privacy-policy.html#cookies">Read more</a></p>' +
      '<div class="tvc-opts"' + (showOptions ? '' : ' hidden') + '>' +
      '<label class="tvc-opt"><span><strong>Essential</strong><span>Needed for the site to work, including remembering your cookie choice. Always on.</span></span><input type="checkbox" checked disabled></label>' +
      '<label class="tvc-opt"><span><strong>Analytics</strong><span>Helps us understand how visitors use the site (Google Analytics).</span></span><input type="checkbox" name="analytics"' + (c.analytics ? ' checked' : '') + '></label>' +
      '<label class="tvc-opt"><span><strong>Marketing</strong><span>Measures how well our adverts work (Google Ads).</span></span><input type="checkbox" name="marketing"' + (c.marketing ? ' checked' : '') + '></label>' +
      '</div>' +
      '<div class="tvc-btns">' +
      '<button type="button" class="tvc-main" data-a="reject">Reject all</button>' +
      '<button type="button" class="tvc-main" data-a="accept">Accept all</button>' +
      '<button type="button" class="tvc-alt" data-a="' + (showOptions ? 'save' : 'manage') + '">' + (showOptions ? 'Save choices' : 'Manage cookies') + '</button>' +
      '</div></div>'
    );
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button[data-a]');
      if (!b) return;
      var a = b.getAttribute('data-a');
      if (a === 'accept') { save(true, true); close(); }
      else if (a === 'reject') { save(false, false); close(); }
      else if (a === 'manage') {
        box.querySelector('.tvc-opts').hidden = false;
        b.setAttribute('data-a', 'save'); b.textContent = 'Save choices';
        box.querySelector('input[name="analytics"]').focus();
      } else if (a === 'save') {
        save(box.querySelector('input[name="analytics"]').checked, box.querySelector('input[name="marketing"]').checked);
        close();
      }
    });
    document.body.appendChild(box);
    if (showOptions) box.querySelector('input[name="analytics"]').focus();
  }

  window.tvCookieSettings = function () { open(true); };

  document.addEventListener('DOMContentLoaded', function () {
    document.addEventListener('click', function (e) {
      var a = e.target.closest('[data-cookie-settings]');
      if (a) { e.preventDefault(); open(true); }
    });
    if (!read()) open(false);
  });
})();
