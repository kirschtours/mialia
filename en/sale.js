/* MiaLia - מבצע חנוכה (בקשה מ-4.12.2026): 8% הנחה על המלון, למזמינים 6.12.2026 00:00 עד 13.12.2026 23:59 (שעון ישראל).
   html.sale-on מודלק בסקריפט קטן ב-head (brand.mjs) רק בתוך החלון. כאן: חלון קופץ בכניסה לאתר, פעם אחת בכל ביקור.
   כדי להמשיך באתר סוגרים אותו: כפתור האישור או ×. לא מופיע בדפי 770 (שם רק טיסות, אין מלון).
   הקובץ נבנה מ-sale.src.js (הסמל של החנוכייה נכנס מ-scripts/site/menorah.svg) - לערוך את המקור. */
(function () {
  var root = document.documentElement;
  if (!root.classList.contains('sale-on')) return;
  if (/\/770(\/|$)/.test(location.pathname)) return;
  try { if (sessionStorage.getItem('mialia-sale-seen')) return; sessionStorage.setItem('mialia-sale-seen', '1'); sessionStorage.setItem('mialia-pop-shown', 'sale'); } catch (e) {}
  var hasDeals = !!document.getElementById('deals');
  var last = null;
  function close(go) {
    var el = document.getElementById('sale-pop'); if (!el) return;
    el.classList.remove('on'); document.removeEventListener('keydown', onKey);
    setTimeout(function () { el.remove(); root.classList.remove('sale-lock'); }, 300);
    if (last && last.focus) try { last.focus(); } catch (e) {}
    if (go && hasDeals) document.getElementById('deals').scrollIntoView({ behavior: 'smooth' });
  }
  function onKey(e) { if (e.key === 'Escape') close(false); }
  function show() {
    last = document.activeElement;
    var el = document.createElement('div');
    el.id = 'sale-pop'; el.setAttribute('data-lenis-prevent', ''); // הגלילה החלקה של האתר לא תופסת את הגלילה בתוך החלון
    el.innerHTML = '<div class="sp-card" role="dialog" aria-modal="true" aria-labelledby="sp-h">' +
      '<button class="x" type="button" aria-label="Close">×</button><span class="bh">B"H</span>' +
      '<div class="sp-ic"><svg class="menorah" viewBox="0 0 64 64" width="64" height="64" aria-hidden="true" xmlns="http://www.w3.org/2000/svg"><g fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"><path d="M32 13V52M6 19 32 44M13 19 32 37M20 19 32 30M27 19 32 24M58 19 32 44M51 19 32 37M44 19 32 30M37 19 32 24"/><path d="M20 57H44M26 52H38"/></g><path stroke="currentColor" stroke-width="3.4" d="M3.5 19H8.5M10.5 19H15.5M17.5 19H22.5M24.5 19H29.5M34.5 19H39.5M41.5 19H46.5M48.5 19H53.5M55.5 19H60.5M29.5 13H34.5"/><g fill="#f5b400"><path d="M6 10c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5zM13 10c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5zM20 10c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5zM27 10c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5zM37 10c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5zM44 10c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5zM51 10c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5zM58 10c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5zM32 3c2 2.5 2 5 0 6.5-2-1.5-2-4 0-6.5z"/></g></svg></div>' +
      '<div class="sp-k">Chanukah sale at <bdi>MiaLia</bdi></div>' +
      '<h2 id="sp-h"><b>8%</b> off the hotel</h2>' +
      '<p class="sp-sub">On every flight + hotel package on the site</p>' +
      '<p class="sp-when">Book by <b>Sunday 13.12 at 11:59 PM</b><br>and travel whenever you like</p>' +
      '<button class="go" type="button">' + (hasDeals ? 'To the sale deals' : 'OK, continue to the site') + '</button>' +
      '<p class="sp-fine">The discount applies to the hotel component only, for bookings made during the sale period. Errors and omissions excepted.</p></div>';
    document.body.appendChild(el);
    root.classList.add('sale-lock');
    setTimeout(function () { el.classList.add('on'); el.querySelector('.go').focus(); }, 30);
    el.querySelector('.x').onclick = function () { close(false); };
    el.querySelector('.go').onclick = function () { close(true); };
    el.addEventListener('click', function (e) { if (e.target === el) el.querySelector('.sp-card').classList.add('nudge'), setTimeout(function () { var c = el.querySelector('.sp-card'); if (c) c.classList.remove('nudge'); }, 400); });
    document.addEventListener('keydown', onKey);
  }
  // אחרי מסך הפתיחה של האתר (.intro, 1.3 שניות)
  setTimeout(show, 1500);
})();
