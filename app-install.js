/* MiaLia - הודעה קופצת להתקנת האפליקציה (29.11.2026, בקשה של חיים).
   אנדרואיד / כרום: כפתור "להתקנה" פותח את חלון ההתקנה של הדפדפן.
   אייפון (ספארי לא מאפשר התקנה בלחיצה): הסבר קצר - שיתוף ואז "הוסף למסך הבית".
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
    el.id = 'app-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'התקנת האפליקציה של MiaLia');
    el.innerHTML = '<button class="x" type="button" aria-label="סגירה">×</button>' +
      '<div class="row"><img src="' + base + 'img/pwa/icon-192.png" alt="" width="52" height="52">' +
      '<div class="t"><b>האפליקציה של <bdi>MiaLia</bdi></b><span>' + (deferred ? 'חופשות בחו"ל וטיסות ל-770, ישר מהמסך של הטלפון' :
        'לחצו על <svg viewBox="0 0 24 24" aria-label="שיתוף"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg> שיתוף בתחתית המסך, ואז <b>"הוסף למסך הבית"</b>') + '</span></div></div>' +
      (deferred ? '<button class="go" type="button">להתקנת האפליקציה</button>' : '');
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
    el.id = 'grp-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'הצטרפות לקבוצת הוואטסאפ');
    el.innerHTML = '<button class="x" type="button" aria-label="סגירה">×</button>' +
      '<div class="row"><img src="' + base + 'img/pwa/icon-192.png" alt="" width="52" height="52">' +
      '<div class="t"><b>' + (is770 ? 'קבוצת הטיסות ל-770' : 'הקבוצה השקטה של <bdi>MiaLia</bdi>') + '</b><span>' +
      (is770 ? 'הטיסות המשתלמות ביותר לניו יורק, לכל המועדים, ישר לנייד.' : 'רק דילים, בלי רעש. כל דיל חדש מגיע לנייד ברגע שהוא יוצא.') + '</span></div></div>' +
      '<a class="go" href="' + (is770 ? GROUP_770 : GROUP) + '" target="_blank" rel="noopener" data-ev="קבוצה">להצטרפות לקבוצה בוואטסאפ</a>';
    document.body.appendChild(el);
    setTimeout(function () { el.classList.add('on'); }, 40);
    el.querySelector('.x').onclick = function () { close(true); };
    el.querySelector('.go').onclick = function () { try { localStorage.setItem(JOINED, '1'); } catch (e) {} close(false); };
  }
  setTimeout(show, 30000);
})();

/* MiaLia - ציטוטים מתחלפים בדף הבית (30.11.2026, בקשה של חיים). כל 6 שניות ציטוט אחר, בלי תנועה למי שביקש פחות אנימציה. */
(function () {
  var Q = ['המרחק נמדד בקילומטרים, החוויה נמדדת בזיכרונות', 'טיסה מחברת בין מקומות, מסע מחבר בין אנשים',
    'בחופשה טובה שוכחים איזה יום היום, אבל זוכרים אותו לכל החיים', 'ככל שמרחיקים לכת, מרחיבים אופקים',
    'כמה שעות באוויר, שנים של סיפורים על הקרקע'];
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
  var ALIAS = { 'גרוזיה': 'גאורגיה', 'גיאורגיה': 'גאורגיה', 'טיביליסי': 'טביליסי', 'בודפשת': 'בודפשט', 'לרנאקה': 'לרנקה', 'קפריסין': 'לרנקה', 'ניו יורק': '770', 'ניויורק': '770' };
  function norm(s) { return String(s || '').toLowerCase().replace(/[֑-ׇ]/g, '').replace(/["'״׳`]/g, '').replace(/[-–־,.|·]/g, ' ').replace(/\s+/g, ' ').trim(); }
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
      .map(function (x) { var t = norm(x.t), s = 0; words.forEach(function (w) { if (t.indexOf(w) > -1) s += 2; }); if (x.y === 'דיל') s += 1; return { x: x, s: s }; })
      .sort(function (a, b) { return b.s - a.s; }).slice(0, 30);
    ul.innerHTML = hits.length ? hits.map(function (h) {
      return '<li><a href="' + base + esc(h.x.u) + '"><b><em>' + esc(h.x.y) + '</em>' + esc(h.x.t) + '</b>' + (h.x.d ? '<span>' + esc(h.x.d) + '</span>' : '') + '</a></li>';
    }).join('') : '<li class="empty">לא מצאנו תוצאות. נסו מילה אחרת, או כתבו לנו בוואטסאפ ונמצא בשבילכם.</li>';
  }
  function open() {
    if (document.getElementById('site-search')) return;
    var el = document.createElement('div');
    el.id = 'site-search'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'חיפוש באתר');
    el.innerHTML = '<div class="box"><div class="bar">' + ICON + '<input type="search" placeholder="מה מחפשים? יעד, מלון, מועד..." aria-label="חיפוש באתר" enterkeyhint="search">' +
      '<button class="x" type="button" aria-label="סגירה">×</button></div><ul></ul><div class="chips">' +
      ['גאורגיה', 'בטומי', 'בודפשט', 'פראג', 'לרנקה', 'כשר', '770', 'חנוכה'].map(function (c) { return '<button type="button">' + c + '</button>'; }).join('') + '</div></div>';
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
    var b = document.createElement('button'); b.type = 'button'; b.className = 'search-btn'; b.setAttribute('aria-label', 'חיפוש באתר'); b.innerHTML = ICON;
    b.onclick = open;
    var menu = wrap.querySelector('.menu-btn'); wrap.insertBefore(b, menu || null);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', addBtn); else addBtn();
})();
