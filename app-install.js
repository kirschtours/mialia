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
