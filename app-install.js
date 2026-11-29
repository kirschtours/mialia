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
    var el = document.createElement('div');
    el.id = 'app-pop'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'התקנת האפליקציה של MiaLia');
    el.innerHTML = '<button class="x" type="button" aria-label="סגירה">×</button>' +
      '<img src="' + base + 'img/pwa/icon-192.png" alt="" width="56" height="56">' +
      '<div class="t"><b>האפליקציה של MiaLia</b><span>' + (deferred ? 'הדילים והטיסות ל-770 בלחיצה אחת מהמסך של הטלפון' :
        'לחצו על <svg viewBox="0 0 24 24" aria-label="שיתוף"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg> בתחתית המסך, ואז על <b>"הוסף למסך הבית"</b>') + '</span></div>' +
      (deferred ? '<button class="go" type="button">להתקנה</button>' : '');
    document.body.appendChild(el);
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('on'); }); });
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
