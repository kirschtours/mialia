/* MiaLia - הודעה קופצת להתקנת האפליקציה (29.11.2026, בקשה של חיים).
   אנדרואיד / כרום: כפתור "Install" פותח את חלון ההתקנה של הדפדפן.
   אייפון (ספארי לא מאפשר התקנה בלחיצה): הסבר קצר - שיתוף ואז "Add to Home Screen".
   לא מופיע: כשכבר פתוחים מתוך האפליקציה, או 7 ימים אחרי שסגרו את ההודעה. מופיע אחרי 6 שניות בדף. */
(function () {
  var base = document.currentScript && document.currentScript.dataset.base || './';
  if ('serviceWorker' in navigator) navigator.serviceWorker.register(base + 'sw.js', { scope: base }).catch(function () {});
  var standalone = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (standalone) return;
  var KEY = 'mialia-app-dismissed';
  try { var t = +localStorage.getItem(KEY); if (t && Date.now() - t < 7 * 864e5) return; } catch (e) {}
  var ua = navigator.userAgent;
  var isIOS = /iphone|ipad|ipod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  var isSafari = isIOS && !/crios|fxios|edgios/i.test(ua);
  var deferred = null, shown = false;

  function close(remember) {
    var el = document.getElementById('app-pop'); if (el) { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 400); }
    if (remember) try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }
  function show() {
    if (shown || (!deferred && !isSafari)) return; shown = true;
    try { if (sessionStorage.getItem('mialia-pop-shown') === 'sale') return; } catch (e) {} // באותו ביקור כבר קפץ חלון המבצע (sale.js)
    try { sessionStorage.setItem('mialia-pop-shown', '1'); } catch (e) {}
    var el = document.createElement('div');
    el.id = 'app-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Install the MiaLia app');
    el.innerHTML = '<button class="x" type="button" aria-label="Close">×</button>' +
      '<div class="row"><img src="' + base + 'img/pwa/icon-192.png" alt="" width="52" height="52">' +
      '<div class="t"><b>The <bdi>MiaLia</bdi> app</b><span>' + (deferred ? 'Vacations abroad and flights to 770, right from your phone screen' :
        'Tap <svg viewBox="0 0 24 24" aria-label="Share"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg> Share at the bottom of the screen, then <b>"Add to Home Screen"</b>') + '</span></div></div>' +
      (deferred ? '<button class="go" type="button">Install the app</button>' : '');
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('on'); }, 40);
    el.querySelector('.x').onclick = function () { close(true); };
    var go = el.querySelector('.go');
    if (go) go.onclick = function () {
      deferred.prompt();
      deferred.userChoice.then(function (c) { close(c.outcome !== 'accepted'); deferred = null; });
    };
  }
  window.addEventListener('beforeinstallprompt', function (e) { e.preventDefault(); deferred = e; setTimeout(show, 6000); });
  window.addEventListener('appinstalled', function () { close(true); });
  if (isSafari) setTimeout(show, 6000);
})();

/* MiaLia - הודעה קופצת להצטרפות לקבוצת הוואטסאפ (30.11.2026, בקשה של חיים).
   אחרי 30 שניות בדף. בדפי 770: קבוצת הטיסות ל-770, בשאר האתר: קבוצת הדילים.
   לא מופיע: באותו ביקור שבו כבר קפצה הודעת האפליקציה, 7 ימים אחרי סגירה, ואף פעם אחרי לחיצה על הצטרפות. */
(function () {
  var GROUP = 'https://chat.whatsapp.com/GENZyyvFH9IEVMsGT6AS9o', GROUP_770 = 'https://chat.whatsapp.com/EBtLvtipy3rFgtoO1DtwrC';
  var KEY = 'mialia-group-dismissed', JOINED = 'mialia-group-joined';
  var base = document.currentScript && document.currentScript.dataset.base || './';
  var is770 = /\/770(\/|$)/.test(location.pathname);
  try {
    if (localStorage.getItem(JOINED)) return;
    var t = +localStorage.getItem(KEY); if (t && Date.now() - t < 7 * 864e5) return;
  } catch (e) {}
  function close(remember) {
    var el = document.getElementById('grp-pop'); if (el) { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 400); }
    if (remember) try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }
  function show() {
    try { if (sessionStorage.getItem('mialia-pop-shown')) return; sessionStorage.setItem('mialia-pop-shown', '1'); } catch (e) {}
    if (document.getElementById('app-pop')) return;
    var el = document.createElement('div');
    el.id = 'grp-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'Join the WhatsApp group');
    el.innerHTML = '<button class="x" type="button" aria-label="Close">×</button>' +
      '<div class="row"><img src="' + base + 'img/pwa/icon-192.png" alt="" width="52" height="52">' +
      '<div class="t"><b>' + (is770 ? 'The 770 flights group' : 'The quiet group of <bdi>MiaLia</bdi>') + '</b><span>' +
      (is770 ? 'The best-value flights to New York, for all the dates, straight to your phone.' : 'Deals only, no noise. Every new deal reaches your phone the moment it\'s out.') + '</span></div></div>' +
      '<a class="go" href="' + (is770 ? GROUP_770 : GROUP) + '" target="_blank" rel="noopener" data-ev="group">Join the WhatsApp group</a>';
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('on'); }, 40);
    el.querySelector('.x').onclick = function () { close(true); };
    el.querySelector('.go').onclick = function () { try { localStorage.setItem(JOINED, '1'); } catch (e) {} close(false); };
  }
  setTimeout(show, 30000);
})();

/* MiaLia - ציטוטים מתחלפים בדף הבית (30.11.2026, בקשה של חיים). כל 6 שניות ציטוט אחר, בלי תנועה למי שביקש פחות אנימציה. */
(function () {
  var Q = ['Distance is measured in kilometers, the experience is measured in memories', 'A flight connects places, a journey connects people',
    'On a good vacation you forget what day it is, but you remember it for the rest of your life', 'The farther you go, the wider your horizons',
    'A few hours in the air, years of stories on the ground'];
  function start() {
    var bq = document.querySelector('section.quote blockquote');
    if (!bq || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    bq.setAttribute('aria-live', 'polite');
    var i = 0;
    setInterval(function () {
      bq.classList.add('q-fade');
      setTimeout(function () { i = (i + 1) % Q.length; bq.textContent = Q[i]; bq.classList.remove('q-fade'); }, 650);
    }, 6000);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* MiaLia - חיפוש חופשי באתר (30.11.2026, בקשה של חיים). כפתור זכוכית מגדלת בראש הדף, חלון חיפוש מעל הדף.
   הנתונים: search.json שנבנה בכל בנייה (כותרת, תיאור וכתובת של כל דף). מחפש את כל המילים שהוקלדו, בלי תלות בגרש ובניקוד. */
(function () {
  var base = document.currentScript && document.currentScript.dataset.base || './';
  var data = null, ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  var ALIAS = { 'Gruzia': 'Georgia', 'Giorgia': 'Georgia', 'Tiblisi': 'Tbilisi', 'Budapesht': 'Budapest', 'Larnaka': 'Larnaca', 'Cyprus': 'Larnaca', 'New York': '770', 'Newyork': '770' };
  function norm(s) { return String(s || '').toLowerCase().replace(/[֑-ׇ]/g, '').replace(/["'\u05f4\u05f3`]/g, '').replace(/[-–\u05be,.|·]/g, ' ').replace(/\s+/g, ' ').trim(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function load(cb) {
    if (data) return cb();
    fetch(base + 'search.json').then(function (r) { return r.json(); }).then(function (j) {
      data = j.map(function (x) { x.n = norm(x.t + ' ' + x.k + ' ' + x.d + ' ' + x.y); return x; }); cb();
    }).catch(function () { data = []; cb(); });
  }
  function run(q, ul) {
    var nq = norm(q); for (var a in ALIAS) if (nq.indexOf(a) > -1) nq = nq.split(a).join(ALIAS[a]);
    var words = nq.split(' ').filter(Boolean);
    if (!words.length) { ul.innerHTML = ''; return; }
    var hits = data.filter(function (x) { return words.every(function (w) { return x.n.indexOf(w) > -1; }); })
      .map(function (x) { var t = norm(x.t), s = 0; words.forEach(function (w) { if (t.indexOf(w) > -1) s += 2; }); if (x.y === 'deal') s += 1; return { x: x, s: s }; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 30);
    ul.innerHTML = hits.length ? hits.map(function (h) {
      return '<li><a href="' + base + esc(h.x.u) + '"><b><em>' + esc(h.x.y) + '</em>' + esc(h.x.t) + '</b>' + (h.x.d ? '<span>' + esc(h.x.d) + '</span>' : '') + '</a></li>';
    }).join('') : '<li class="empty">No results found. Try another word, or write to us on WhatsApp and we\'ll find it for you.</li>';
  }
  function open() {
    if (document.getElementById('site-search')) return;
    var el = document.createElement('div');
    el.id = 'site-search'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Search the site');
    el.innerHTML = '<div class="box"><div class="bar">' + ICON + '<input type="search" placeholder="What are you looking for? Destination, hotel, date..." aria-label="Search the site" enterkeyhint="search">' +
      '<button class="x" type="button" aria-label="Close">×</button></div><ul></ul><div class="chips">' +
      ['Georgia', 'Batumi', 'Budapest', 'Prague', 'Larnaca', 'kosher', '770', 'Chanukah'].map(function (c) { return '<button type="button">' + c + '</button>'; }).join('') + '</div></div>';
    document.body.appendChild(el);
    var input = el.querySelector('input'), ul = el.querySelector('ul'), chips = el.querySelector('.chips');
    function close() { el.classList.remove('on'); document.removeEventListener('keydown', key); setTimeout(function () { el.remove(); }, 250); }
    function key(e) { if (e.key === 'Escape') close(); }
    document.addEventListener('keydown', key);
    el.addEventListener('click', function (e) { if (e.target === el) close(); });
    el.querySelector('.x').onclick = close;
    input.addEventListener('input', function () { chips.style.display = input.value.trim() ? 'none' : ''; load(function () { run(input.value, ul); }); });
    chips.addEventListener('click', function (e) { if (e.target.tagName === 'BUTTON') { input.value = e.target.textContent; input.dispatchEvent(new Event('input')); input.focus(); } });
    setTimeout(function () { el.classList.add('on'); input.focus(); }, 20);
    load(function () {});
  }
  function addBtn() {
    var wrap = document.querySelector('header.top .wrap'); if (!wrap || wrap.querySelector('.search-btn')) return;
    var b = document.createElement('button'); b.type = 'button'; b.className = 'search-btn'; b.setAttribute('aria-label', 'Search the site'); b.innerHTML = ICON;
    b.onclick = open;
    var menu = wrap.querySelector('.menu-btn'); wrap.insertBefore(b, menu || null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBtn); else addBtn();
})();

/* MiaLia - חלון קופץ למבצע ההגרלות (1.1.2027, בקשה של חיים). מופיע רק בין 1.1.2027 ל-30.1.2027, 8 שניות אחרי פתיחת הדף.
   לא מופיע: באתר באנגלית, באותו ביקור שבו כבר קפץ חלון אחר, 3 ימים אחרי סגירה, ואף פעם אחרי לחיצה על ההשתתפות.
   הכפתור פותח וואטסאפ לבוט ההגרלה (055-309-3983) עם המילה "הגרלה". העיצוב כאן ולא ב-brand.css, כדי שהכול יימחק יחד בסוף המבצע. */
(function () {
  var START = Date.parse('2027-01-01T00:00:00+02:00'), END = Date.parse('2027-01-30T23:59:59+02:00'), now = Date.now();
  if (now < START || now > END || /^\/en(\/|$)/.test(location.pathname)) return;
  var KEY = 'mialia-lottery-dismissed', JOINED = 'mialia-lottery-joined';
  var WA = 'https://wa.me/972553093983?text=' + encodeURIComponent('הגרלה'), TERMS = 'https://mialia.co.il/hagrala/';
  try {
    if (localStorage.getItem(JOINED)) return;
    var t = +localStorage.getItem(KEY); if (t && now - t < 3 * 864e5) return;
  } catch (e) {}
  function close(remember) {
    var el = document.getElementById('lot-pop'); if (el) { el.classList.remove('on'); setTimeout(function () { el.remove(); }, 300); }
    document.removeEventListener('keydown', key);
    if (remember) try { localStorage.setItem(KEY, String(Date.now())); } catch (e) {}
  }
  function key(e) { if (e.key === 'Escape') close(true); }
  function show() {
    if (document.getElementById('app-pop') || document.getElementById('grp-pop')) return;
    try { sessionStorage.setItem('mialia-pop-shown', 'sale'); } catch (e) {}
    var el = document.createElement('div');
    el.id = 'lot-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'מבצע ההגרלות של MiaLia');
    el.innerHTML = '<style>' +
      '#lot-pop{position:fixed;z-index:95;inset:0;display:flex;align-items:center;justify-content:center;padding:18px;background:rgba(15,25,50,.55);opacity:0;transition:opacity .3s}' +
      '#lot-pop.on{opacity:1}' +
      '#lot-pop .lp-card{position:relative;width:100%;max-width:400px;background:#fbf6ec;color:#1f365c;border-radius:20px;border:2px solid #d4ac6e;overflow:hidden;text-align:center;font-family:inherit;transform:translateY(14px);transition:transform .3s}' +
      '#lot-pop.on .lp-card{transform:none}' +
      '#lot-pop .lp-top{background:#1f365c;color:#fff;padding:22px 18px 18px}' +
      '#lot-pop .lp-top small{display:block;color:#f0d9b6;font-size:14px;letter-spacing:.5px;margin-bottom:6px}' +
      '#lot-pop .lp-top b{display:block;font-size:26px;line-height:1.2;font-weight:700}' +
      '#lot-pop .lp-top b span{color:#e9c88a;white-space:nowrap}' +
      '#lot-pop .lp-body{padding:16px 20px 18px;display:flex;flex-direction:column;gap:12px}' +
      '#lot-pop p{margin:0;font-size:16px;line-height:1.5}' +
      '#lot-pop .lp-ny{font-size:14px;background:#f0e3c8;border-radius:12px;padding:9px 12px}' +
      '#lot-pop .lp-go{display:block;background:#1f365c;color:#fff;border:2px solid #d4ac6e;border-radius:999px;padding:13px 18px;font-size:17px;font-weight:600;text-decoration:none}' +
      '#lot-pop .lp-go:hover,#lot-pop .lp-go:focus{background:#2b4877;color:#fff}' +
      '#lot-pop .lp-fine{font-size:12.5px;color:#5b6477}' +
      '#lot-pop .lp-fine a{color:#1f365c;text-decoration:underline}' +
      '#lot-pop .lp-x{position:absolute;top:6px;inset-inline-end:8px;width:40px;height:40px;background:none;border:0;color:#fff;font-size:28px;line-height:1;cursor:pointer}' +
      '@media (prefers-reduced-motion:reduce){#lot-pop,#lot-pop .lp-card{transition:none}}' +
      '</style><div class="lp-card"><button class="lp-x" type="button" aria-label="סגירה">×</button>' +
      '<div class="lp-top"><small>מבצע ההגרלות של ינואר</small><b>מעלים סטטוס ויכולים<br>לזכות בשובר של <span dir="ltr">$150</span></b></div>' +
      '<div class="lp-body"><p>משתתפים בחינם, בלי שום חובת רכישה. שולחים לנו "הגרלה" בוואטסאפ ומקבלים את כל הפרטים.</p>' +
      '<p class="lp-ny"><b>טסים לניו יורק?</b> כל כרטיס שמזמינים אצלנו בינואר נכנס להגרלה על 50% הנחה לטיסה הבאה (עד <span dir="ltr">$500</span>).</p>' +
      '<a class="lp-go" href="' + WA + '" target="_blank" rel="noopener" data-ev="הגרלה">להשתתפות בוואטסאפ</a>' +
      '<p class="lp-fine">עד 30.1.2027 · לבני 18 ומעלה · <a href="' + TERMS + '">לתקנון המלא</a></p></div></div>';
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('on'); el.querySelector('.lp-go').focus(); }, 40);
    el.querySelector('.lp-x').onclick = function () { close(true); };
    el.onclick = function (e) { if (e.target === el) close(true); };
    el.querySelector('.lp-go').onclick = function () { try { localStorage.setItem(JOINED, '1'); } catch (e) {} close(false); };
    document.addEventListener('keydown', key);
  }
  setTimeout(show, 8000);
})();
