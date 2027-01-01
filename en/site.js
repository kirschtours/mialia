// MiaLia - התנהגות האתר: מסך פתיחה, גלילה חלקה (Lenis), כניסה בגלילה, פרלקסה, ספירה, סינון, גלריה,
// והורדת דילים שפג תוקפם גם אם האתר לא נבנה מחדש באותו יום.
(function () {
  var root = document.documentElement;
  // הגדרות תפריט הנגישות. ה-classes כבר הוחלו בסקריפט שב-<head>, כאן רק קוראים אותן.
  var a11y = {};
  try { a11y = JSON.parse(localStorage.getItem('kt-a11y') || '{}') || {}; } catch (e) {}
  var still = matchMedia('(prefers-reduced-motion: reduce)').matches || !!a11y.still;
  var today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
  // סטטיסטיקה (GoatCounter, 28.10.2026): כניסות נספרות לבד. כאן נספרות פעולות - לחיצה על וואטסאפ לפי הדף שבו היא קרתה, וטפסים שנשלחו.
  function track(path, title) { try { if (window.goatcounter && goatcounter.count) goatcounter.count({ path: path, title: title, event: true }); } catch (e) {} }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href*="wa.me"], a[href*="chat.whatsapp.com"], a[href*="t.me/"]');
    if (!a) return;
    var group = a.href.indexOf('chat.whatsapp.com') > -1;
    var page = decodeURIComponent(location.pathname).replace(/\/index\.html$/, '/');
    if (a.href.indexOf('t.me/') > -1) return track('Telegram' + page, 'Telegram click from ' + (document.querySelector('h1') || document).textContent.trim().slice(0, 60));
    track((a.dataset.ev || (group ? 'group' : 'WhatsApp')) + page, (group ? 'Group join from ' : 'WhatsApp click from ') + (document.querySelector('h1') || document).textContent.trim().slice(0, 60));
  });
  document.querySelectorAll('[data-exp]').forEach(function (el) { if (el.dataset.exp < today) el.remove(); });
  document.querySelectorAll('[data-o]').forEach(function (el) { if (el.dataset.o <= today) el.remove(); });

  // "הצג עוד" כל 6 כרטיסים בדילים ובמדריכים (19.11.2026): מי שמחפש את מה שבא אחרי הרשימה לא צריך לגלול הרבה.
  // ההסתרה במחלקה clip, נפרדת מ-hidden של הסינון. reset = אחרי סינון חוזרים ל-6 הראשונים מהתוצאות. בלי JS הכל מוצג.
  var PAGE = 6;
  function pageGrid(grid, reset) {
    var items = [].slice.call(grid.children).filter(function (c) { return !c.hidden; });
    var lim = reset || !grid.dataset.lim ? PAGE : +grid.dataset.lim;
    if (items.length - lim <= 2) lim = items.length; // לא משאירים כפתור בשביל כרטיס או שניים
    grid.dataset.lim = lim;
    [].forEach.call(grid.children, function (c) { c.classList.remove('clip'); });
    items.forEach(function (c, i) { if (i >= lim) c.classList.add('clip'); });
    var btn = grid.nextElementSibling && grid.nextElementSibling.classList.contains('gmore') ? grid.nextElementSibling : null;
    var left = items.length - lim;
    if (left > 0 && !btn) {
      btn = document.createElement('button');
      btn.type = 'button'; btn.className = 'gmore';
      btn.addEventListener('click', function () {
        grid.dataset.lim = +grid.dataset.lim + PAGE;
        pageGrid(grid);
        grid.querySelectorAll('[data-reveal]:not(.in), .card:not(.in)').forEach(function (c) { if (!c.classList.contains('clip')) c.classList.add('in'); });
        if (lenis) lenis.resize();
      });
      grid.parentNode.insertBefore(btn, grid.nextSibling);
    }
    if (btn) { btn.hidden = left <= 0; btn.textContent = 'Show more (' + left + ')'; }
  }

  // מסך הפתיחה מוצג פעם אחת לביקור
  var seen = false;
  try { seen = sessionStorage.getItem('kt-intro') === '1'; sessionStorage.setItem('kt-intro', '1'); } catch (e) {}
  var intro = document.querySelector('.intro');
  if ((seen || still) && intro) intro.remove();
  setTimeout(function () { root.classList.add('loaded'); }, seen || still ? 50 : 1300);

  // גלילה חלקה
  var lenis = null;
  if (window.Lenis && !still) {
    lenis = new Lenis({ duration: 1.2, smoothWheel: true });
    (function raf(t) { lenis.raf(t); requestAnimationFrame(raf); })(0);
    document.querySelectorAll('a[href*="#"]').forEach(function (a) {
      var id = a.getAttribute('href').split('#')[1];
      var target = id && document.getElementById(id);
      if (target && a.pathname === location.pathname) a.addEventListener('click', function (e) { e.preventDefault(); lenis.scrollTo(target, { offset: a.closest('.toc') ? -90 : -60 }); }); // מתוכן העניינים: מרווח גדול יותר, שהכותרת לא תיחבא מתחת לסרגל העליון
    });
  }

  // כניסה בגלילה
  // אלמנט עם clip-path סגור לא "נראה" ל-IntersectionObserver, ולכן עוקבים אחרי ההורה שלו
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      e.target.classList.add('in');
      e.target.querySelectorAll(':scope > [data-reveal="clip"]').forEach(function (c) { c.classList.add('in'); });
      io.unobserve(e.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
  document.querySelectorAll('[data-reveal]').forEach(function (el) { io.observe(el.dataset.reveal === 'clip' ? el.parentElement : el); });

  // ספירה במספרים של ההירו
  document.querySelectorAll('[data-count]').forEach(function (el) {
    var to = +el.dataset.count, t0 = null;
    if (still) return;
    el.textContent = '0';
    setTimeout(function () {
      requestAnimationFrame(function step(t) {
        t0 = t0 || t;
        var k = Math.min((t - t0) / 1600, 1), v = Math.round(to * (1 - Math.pow(1 - k, 3)));
        el.textContent = v.toLocaleString('en-US');
        if (k < 1) requestAnimationFrame(step);
      });
    }, seen ? 300 : 1600);
  });

  // פרלקסה + כותרת שמתכהה + כפתור הזמנה בנייד
  var par = [].slice.call(document.querySelectorAll('[data-parallax]'));
  var top = document.querySelector('.top'), mob = document.querySelector('.mobile-book'), side = document.querySelector('.book .btn');
  function onScroll() {
    var y = scrollY, h = innerHeight;
    top.classList.toggle('solid', y > 40);
    if (mob && side) { var r = side.getBoundingClientRect(); mob.classList.toggle('on', r.top > h || r.bottom < 0); } // בנייד המחיר וכפתור ההזמנה מוצגים כבר במסך הראשון
    if (still) return;
    par.forEach(function (el) {
      var r = el.parentElement.getBoundingClientRect();
      if (r.bottom < 0 || r.top > h) return;
      el.style.transform = 'translate3d(0,' + ((r.top + r.height / 2 - h / 2) * -parseFloat(el.dataset.parallax)).toFixed(1) + 'px,0)';
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  // מצגת תמונות בהירו
  var slides = document.querySelectorAll('.hero .slides img, .p770-hero .slides img'), cur = 0;
  if (slides.length > 1 && !still) setInterval(function () {
    slides[cur].classList.remove('on');
    cur = (cur + 1) % slides.length;
    slides[cur].classList.add('on');
    // השקופית הבאה נטענת רק עכשיו, 6 שניות לפני שהיא מוצגת (מהירות בנייד, 2.11.2026)
    var nx = slides[(cur + 1) % slides.length]; if (nx && nx.dataset.src) wake(nx);
  }, 6000);

  // דקה 90 = יציאה בתוך LAST_MINUTE ימים. מחושב בדפדפן מול היום, כדי שיישאר נכון גם בלי בנייה מחדש.
  var LAST_MINUTE = 7, MONTH = 30;
  var daysTo = function (o) { return Math.round((Date.parse(o + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 864e5); };
  var futureDays = function (el) { return (el.dataset.dates || '').split(',').filter(Boolean).map(daysTo).filter(function (n) { return n > 0; }); };
  var inDays = function (n) { return n === 1 ? 'tomorrow' : 'in ' + n + ' days'; };
  document.querySelectorAll('.card').forEach(function (c) {
    var ds = futureDays(c);
    c.dataset.lm = ds.some(function (n) { return n <= LAST_MINUTE; }) ? 1 : 0;
    c.dataset.month = ds.some(function (n) { return n <= MONTH; }) ? 1 : 0;
    c.dataset.later = ds.some(function (n) { return n > MONTH; }) ? 1 : 0;
    if (c.dataset.lm === '1') c.querySelector('.tags').insertAdjacentHTML('afterbegin', '<span class="tag lm"><i></i>Last minute · departing ' + inDays(Math.min.apply(null, ds)) + '</span>');
  });
  document.querySelectorAll('.date[data-o]').forEach(function (row) {
    var n = daysTo(row.dataset.o);
    if (n > 0 && n <= LAST_MINUTE) { row.classList.add('lm'); row.querySelector('.when').insertAdjacentHTML('beforeend', '<span class="lm-tag">Last minute · departing ' + inDays(n) + '</span>'); }
  });
  var lmHero = document.querySelector('.lm-hero');
  if (lmHero) {
    var hs = futureDays(lmHero).filter(function (n) { return n <= LAST_MINUTE; });
    if (hs.length) { lmHero.innerHTML = '<i></i>Last minute · departing ' + inDays(Math.min.apply(null, hs)); lmHero.hidden = false; }
  }

  // פאנל הסינון: בתוך קבוצה - "או", בין קבוצות - "וגם", במתקנים - "וגם" (מלון שיש בו את כל מה שסומן). מחיר בסליידר.
  // כל לשונית (חבילות / טיולים) היא shop עם מזהים משלה: בלי סיומת לדילים, "-t" לטיולים
  function initShop(sfx) {
    var $ = function (id) { return document.getElementById(id + sfx); };
    var grid = $('grid');
    if (!grid) return;
    var cards = [].slice.call(grid.querySelectorAll('.card'));
    var panel = $('fpanel'), empty = $('empty');
    var boxes = [].slice.call(panel.querySelectorAll('input[type=checkbox][data-g]'));
    var rmin = $('rmin'), rmax = $('rmax');
    var has = function (c, key, v) { return (' ' + (c.dataset[key] || '') + ' ').indexOf(' ' + v + ' ') > -1; };
    var test = {
      when: function (c, v) { return c.dataset[v] === '1'; },
      dest: function (c, v) { return c.dataset.dest === v; },
      stars: function (c, v) { return c.dataset.stars === v; },
      board: function (c, v) { return has(c, 'board', v); },
      nights: function (c, v) { return c.dataset.nights.split(',').some(function (n) { n = +n; return v === 'short' ? n <= 3 : v === 'mid' ? n >= 4 && n <= 5 : n >= 6; }); },
      am: function (c, v) { return has(c, 'am', v); },
      kosher: function (c) { return c.dataset.kosher === '1'; },
      vip: function (c) { return c.dataset.vip === '1'; },
      holiday: function (c, v) { return c.dataset.holiday === v; },
      mon: function (c, v) { return (c.dataset.dates || '').split(',').some(function (o) { return o.slice(0, 7) === v; }); },
      dur: function (c, v) { return c.dataset.dur === v; },
      op: function (c, v) { return c.dataset.op === v; },
      style: function (c, v) { return c.dataset[v] === '1'; },
    };
    // ספירה ליד כל אפשרות, ואפשרות בלי אף דיל מוסתרת. קבוצה שנשארה ריקה - מוסתרת כולה.
    boxes.forEach(function (b) {
      var n = cards.filter(function (c) { return test[b.dataset.g](c, b.value); }).length;
      b.parentElement.querySelector('.cnt').textContent = n;
      b.parentElement.hidden = n === 0;
    });
    panel.querySelectorAll('.fgroup').forEach(function (g) {
      if (g.dataset.group !== 'price') g.hidden = !g.querySelector('.opt:not([hidden])');
    });
    var more = panel.querySelector('.showmore');
    if (more) {
      if (!panel.querySelector('.opt.more:not([hidden])')) more.hidden = true;
      more.addEventListener('click', function () {
        var open = panel.classList.toggle('am-all');
        more.textContent = open ? 'Show less' : 'Show more';
        more.setAttribute('aria-expanded', open);
      });
    }

    var announce = false;
    var selected = function () {
      var s = {};
      boxes.forEach(function (b) { if (b.checked) (s[b.dataset.g] = s[b.dataset.g] || []).push(b.value); });
      return s;
    };
    var priceOn = function () { return rmin && (+rmin.value > +rmin.min || +rmax.value < +rmax.max); };
    var apply = function () {
      var s = selected(), shown = 0;
      cards.forEach(function (c) {
        var ok = Object.keys(s).every(function (g) {
          return g === 'am'
            ? s[g].every(function (v) { return test.am(c, v); })
            : s[g].some(function (v) { return test[g](c, v); });
        }) && (!rmin || (+c.dataset.price >= +rmin.value && +c.dataset.price <= +rmax.value));
        c.hidden = !ok;
        if (ok) { shown++; c.classList.add('in'); }
      });
      pageGrid(grid, true);
      grid.classList.toggle('hol-on', !!s.holiday); // דיל שאוחד עם דיל חג מציג את מחיר החג כשמסננים לפי החג
      empty.hidden = shown > 0;
      var words = shown === 1 ? (grid.dataset.one || '1 deal') : shown + ' ' + (grid.dataset.many || 'deals');
      $('rcount').textContent = shown === cards.length ? words : words + ' of ' + cards.length;
      $('fapplyn').textContent = shown;
      if (announce) $('count').textContent = shown ? 'Showing ' + words : 'No ' + (grid.dataset.many || 'deals') + ' that match the filter';
      announce = true;
      // תגיות של מה שמסומן, עם × לכל אחת
      var active = $('active'), tags = [];
      boxes.forEach(function (b) {
        if (!b.checked) return;
        var label = b.parentElement.querySelector('.lbl').textContent.replace(/★/g, '').trim(); // בכוכבים נשאר רק "4 כוכבים"
        tags.push('<button class="atag" data-g="' + b.dataset.g + '" data-v="' + b.value + '" aria-label="Remove ' + label + '">' + label + ' ×</button>');
      });
      if (priceOn()) tags.push('<button class="atag" data-g="price">' + (+rmin.value).toLocaleString('en-US') + '-' + (+rmax.value).toLocaleString('en-US') + ' ₪ ×</button>');
      if (tags.length) tags.push('<button class="linkbtn" data-clear>Clear all</button>');
      active.innerHTML = tags.join('');
      active.hidden = !tags.length;
      var n = tags.length ? tags.length - 1 : 0, fc = $('fcount');
      fc.textContent = n; fc.hidden = !n;
    };
    var clearAll = function () {
      boxes.forEach(function (b) { b.checked = false; });
      if (rmin) { rmin.value = rmin.min; rmax.value = rmax.max; paintRange(); }
      apply();
    };
    panel.addEventListener('change', function (e) { if (e.target.matches('input[type=checkbox]')) apply(); });
    var shop = grid.closest('.shop');
    document.addEventListener('click', function (e) {
      if (!shop.contains(e.target)) return;
      if (e.target.closest('[data-clear]')) { clearAll(); return; }
      var t = e.target.closest('.atag'); if (!t) return;
      if (t.dataset.g === 'price') { rmin.value = rmin.min; rmax.value = rmax.max; paintRange(); }
      else boxes.forEach(function (b) { if (b.dataset.g === t.dataset.g && b.value === t.dataset.v) b.checked = false; });
      apply();
    });

    // סליידר מחיר עם שתי ידיות
    function paintRange() {
      if (!rmin) return;
      var lo = +rmin.min, span = (+rmin.max - lo) || 1;
      var a = (+rmin.value - lo) / span * 100, b = (+rmax.value - lo) / span * 100;
      var fill = $('pfill');
      fill.style.insetInlineStart = a + '%'; fill.style.insetInlineEnd = (100 - b) + '%';
      $('pmin').textContent = (+rmin.value).toLocaleString('en-US');
      $('pmax').textContent = (+rmax.value).toLocaleString('en-US');
    }
    if (rmin) {
      var onRange = function (e) {
        if (+rmin.value > +rmax.value) { if (e.target === rmin) rmin.value = rmax.value; else rmax.value = rmin.value; }
        paintRange(); apply();
      };
      rmin.addEventListener('input', onRange); rmax.addEventListener('input', onRange);
      paintRange();
    }

    // בנייד הפאנל נפתח כמגירה
    var fopen = $('fopen');
    var setOpen = function (open) {
      root.classList.toggle('drawer-open', open);
      fopen.setAttribute('aria-expanded', open);
      if (lenis) { if (open) lenis.stop(); else lenis.start(); }
      if (open) panel.querySelector('summary').focus(); else fopen.focus();
    };
    fopen.addEventListener('click', function () { setOpen(true); });
    $('fclose').addEventListener('click', function () { setOpen(false); });
    $('fapply').addEventListener('click', function () { setOpen(false); grid.scrollIntoView({ block: 'start' }); });
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && root.classList.contains('drawer-open') && !shop.hidden) setOpen(false); });

    $('sort').addEventListener('change', function (e) {
      var list = [].slice.call(grid.children);
      // "יוצאים בקרוב": לפי תאריך היציאה הקרוב ביותר שעוד לא עבר
      var today = new Date().toISOString().slice(0, 10);
      var soon = function (c) { return (c.dataset.dates || '').split(',').filter(function (o) { return o >= today; }).sort()[0] || '9999'; };
      list.sort(e.target.value === 'price'
        ? function (a, b) { return a.dataset.price - b.dataset.price; }
        : e.target.value === 'soon'
          ? function (a, b) { return soon(a).localeCompare(soon(b)); }
          : function (a, b) { return b.dataset.round.localeCompare(a.dataset.round); });
      list.forEach(function (c) { grid.appendChild(c); });
    });
    apply();
  }
  initShop('');
  initShop('-k');
  initShop('-t');
  document.querySelectorAll('.grid, .att-grid').forEach(function (g) { if (!g.dataset.lim) pageGrid(g, true); });

  // לשוניות חבילות נופש / חבילות כשרות / טיולים מאורגנים. #kosher או #tours בכתובת פותחים ישר את הלשונית.
  var tabs = [].slice.call(document.querySelectorAll('.tabs [role=tab]'));
  var showTab = function (tab, focus) {
    tabs.forEach(function (t) {
      var on = t === tab;
      t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1;
      document.getElementById(t.getAttribute('aria-controls')).hidden = !on;
    });
    if (focus) tab.focus();
    document.getElementById(tab.getAttribute('aria-controls')).querySelectorAll('[data-reveal]').forEach(function (el) { el.classList.add('in'); });
  };
  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { showTab(t); history.replaceState(null, '', '#' + t.dataset.hash); });
    t.addEventListener('keydown', function (e) {
      var d = e.key === 'ArrowLeft' ? 1 : e.key === 'ArrowRight' ? -1 : 0; // RTL: שמאלה = הלשונית הבאה
      if (d) { e.preventDefault(); showTab(tabs[(i + d + tabs.length) % tabs.length], true); }
    });
  });
  var goHash = function () {
    var tab = tabs.filter(function (t) { return t.dataset.hash !== 'deals' && '#' + t.dataset.hash === location.hash; })[0];
    if (!tab) return;
    var deals = document.getElementById('deals');
    showTab(tab);
    if (deals) { if (lenis) lenis.scrollTo(deals, { offset: -60, immediate: true }); else deals.scrollIntoView(); }
  };
  goHash();
  addEventListener('hashchange', goHash);

  // גלריה בתוך הכרטיס: החלקה בנייד, חיצים במחשב. החיצים לא עוברים לדף הדיל.
  // זמן פרסום יחסי בכרטיס ("עלה היום"). מחושב בדפדפן, כי האתר לא נבנה מחדש בסופ"ש
  var day0 = function (s) { var p = s.split('-'); return Date.UTC(+p[0], p[1] - 1, +p[2]); };
  var nowIl = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' });
  document.querySelectorAll('.pub[data-round]').forEach(function (el) {
    var n = Math.round((day0(nowIl) - day0(el.dataset.round)) / 864e5);
    if (n >= 0) el.textContent = n === 0 ? 'Posted today' : n === 1 ? 'Posted yesterday' : 'Posted ' + n + ' days ago';
  });
  // אזור 770: עד איפה גוללים (2.11.2026 - "איפה אנשים יוצאים"). כל חלק נספר פעם אחת בכל כניסה: גלילה/770/<מועד>/#<חלק>
  if (window.IntersectionObserver && document.querySelector('.p770')) {
    var gpage = decodeURIComponent(location.pathname).replace(/\/index\.html$/, '/');
    var marks = [['.f770, .p770-event .dates', 'flights'], ['.p770-event aside.side', 'booking'], ['.p770-event .after770 .alert-box', 'update'], ['#calendar', 'board'], ['#groups', 'groups'], ['#faq', 'questions'], ['footer', 'end']];
    var seen = new IntersectionObserver(function (es) { es.forEach(function (en) { if (!en.isIntersecting) return; seen.unobserve(en.target); track('scroll' + gpage + '#' + en.target.dataset.mark, 'Reached ' + en.target.dataset.mark); }); }, { threshold: .25 });
    marks.forEach(function (m) { var el = document.querySelector(m[0]); if (el) { el.dataset.mark = m[1]; seen.observe(el); } });
  }

  // "המחיר עודכן לפני..." באזור 770 (2.11.2026; "עודכן" ולא "נבדק"). ליד ה"החל מ-": מתי נבדק המחיר הזה. בכל שורה: מתי נבדקה היא.
  // ליד המחיר המוביל מעל 3 ימים לא מוצג; בשורה מעל 3 ימים - "עודכן ב-29.10"
  var ago770 = function (iso, row) {
    var t = Date.parse(iso); if (!(t > 0)) return '';
    var m = Math.max(1, Math.round((Date.now() - t) / 6e4)), h = Math.round(m / 60), d = Math.floor(m / 1440);
    if (d > 3) { if (!row) return ''; var dt = new Date(t); return 'Updated on ' + dt.getDate() + '.' + (dt.getMonth() + 1); }
    return (row ? 'Updated ' : 'Price updated ') + (m === 1 ? '1 minute ago' : m < 60 ? '' + m + ' minutes ago' : h === 1 ? '1 hour ago' : h === 2 ? '2 hours ago' : h < 24 ? '' + h + ' hours ago' : d === 1 ? 'yesterday' : '' + d + ' days');
  };
  var fresh770 = function (el, iso) { var t = ago770(iso || el.dataset.checked, false); el.textContent = t; el.hidden = !t; };
  document.querySelectorAll('.fresh770[data-checked]').forEach(function (el) { fresh770(el); });
  document.querySelectorAll('.seats770[data-checked]').forEach(function (el) { el.hidden = !(Date.now() - Date.parse(el.dataset.checked) < 48 * 36e5); });
  document.querySelectorAll('.rowfresh[data-checked]').forEach(function (el) { var t = ago770(el.dataset.checked, true); el.textContent = t ? ' · ' + t : ''; });

  // חיפוש טיסות באזור 770 (2.11.2026): מתוך 770/grid.json שהרובוט אוסף מ-Be Agent. שום חיפוש לא יוצא מהדפדפן
  var sf = document.querySelector('form.s770');
  if (sf && window.fetch) fetch('grid.json?v=' + Date.now()).then(function (r) { return r.json(); }).then(function (G) {
    var box = document.querySelector('.s770-res'), SHOW = 8, more = false;
    var dname = function (d) { var t = new Date(d + 'T12:00:00Z'); return ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][t.getUTCDay()] + ' ' + t.getUTCDate() + '.' + (t.getUTCMonth() + 1); };
    var esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var uniq = function (v, i, arr) { return arr.indexOf(v) === i; };
    var opts = function (sel, list, keep) {
      sel.innerHTML = '<option value="">All dates</option>' + list.map(function (d) { return '<option value="' + d + '">' + dname(d) + '</option>'; }).join('');
      if (list.indexOf(keep) > -1) sel.value = keep;
    };
    var fill = function () {
      var all = G.flights.filter(function (x) { return x.m === sf.m.value; });
      opts(sf.o, all.map(function (x) { return x.o; }).filter(uniq).sort(), sf.o.value);
      opts(sf.r, all.filter(function (x) { return !sf.o.value || x.o === sf.o.value; }).map(function (x) { return x.r; }).filter(uniq).sort(), sf.r.value);
    };
    var row = function (x, name) {
      var msg = 'Hi Shmuel and Shira, I saw a flight to 770 on the website for ' + name + ': ' + x.when + ', ' + x.air + ' ' + (x.d ? 'direct' : 'with a stopover') + ', outbound ' + x.od + ' return ' + x.bd + ', ' + '$' + x.p.toLocaleString('en-US') + ' per person. Can you check for me?';
      var seats = x.s && Date.now() - Date.parse(x.c) < 48 * 36e5 ? '<small class="seat">Only ' + x.s + ' seats left</small>' : '';
      return '<div class="sr"><div class="w"><b>' + x.when + '</b> <span>' + x.days + ' · ' + esc(x.heb) + ' · ' + x.n + ' nights</span></div>'
        + '<div class="f"><b>' + esc(x.air) + '</b> · ' + (x.d ? 'direct' : 'stopover in ' + esc(x.via)) + ' · ' + x.ap + (x.bag ? ' · checked bag' : '')
        + '<br>Outbound ' + x.od + (x.night ? ' (' + x.night + ')' : '') + ' → lands ' + x.oa + ' · return ' + x.bd + ' → lands ' + x.ba + '</div>'
        + '<div class="pr">' + '$' + x.p.toLocaleString('en-US') + '<small>per person · round trip</small>' + seats + '</div>'
        + '<a class="btn btn-gold" data-ev="search" href="' + sf.dataset.wa.replace(/text=.*$/, 'text=') + encodeURIComponent(msg) + '">Book on WhatsApp</a></div>';
    };
    var draw = function () {
      var m = sf.m.value, mo = G.moadim.filter(function (z) { return z.slug === m; })[0] || {};
      var list = G.flights.filter(function (x) { return x.m === m && (!sf.o.value || x.o === sf.o.value) && (!sf.r.value || x.r === sf.r.value) && (!sf.d.checked || x.d); });
      var up = ago770(mo.checked, false).replace('Price updated', 'Prices updated');
      box.innerHTML = list.length
        ? '<p class="cnt">' + list.length + ' flights to ' + esc(mo.name) + (up ? ' · ' + up : '') + '</p>' + list.slice(0, more ? 99 : SHOW).map(function (x) { return row(x, mo.name); }).join('')
          + (list.length > SHOW && !more ? '<button type="button" class="btn btn-line s770-more">More ' + (list.length - SHOW) + ' flights</button>' : '')
        : '<p class="cnt">No flight matches this selection. <a href="#ask">Send us a message and we\'ll check</a> - some dates aren\'t shown here.</p>';
      var b = box.querySelector('.s770-more'); if (b) b.addEventListener('click', function () { more = true; draw(); });
    };
    sf.addEventListener('change', function (e) {
      if (e.target.name === 'm') { sf.o.value = ''; sf.r.value = ''; }
      if (e.target.name !== 'r') fill();
      more = false; draw(); track('770 search', sf.m.value);
    });
    fill(); draw();
  }).catch(function () {});

  // ספירה לאחור למועדים של 770, לפי התאריך בישראל. בזמן המועד עצמו - "עכשיו", ואחריו מוסתר
  document.querySelectorAll('.count770[data-start]').forEach(function (el) {
    var n = Math.round((day0(el.dataset.start) - day0(nowIl)) / 864e5), end = Math.round((day0(el.dataset.end) - day0(nowIl)) / 864e5);
    if (end < 0) return;
    el.textContent = n > 1 ? 'Just ' + n + ' days to ' + el.dataset.name : n === 1 ? el.dataset.name + ' tomorrow' : el.dataset.name + ' now';
    el.hidden = false;
  });

  // מסננים באזור 770: חודש (בכרטיס), ישירות בלבד ומשך שהייה (בשורות). בכל קבוצה בחירה אחת, לחיצה נוספת מבטלת.
  // שורה שלא מתאימה מוסתרת, המחיר "החל מ-" מתעדכן לפי השורות שנשארו, וכרטיס בלי שורות נעלם
  var f770 = document.querySelector('.f770');
  if (f770) {
    var cards770 = [].slice.call(document.querySelectorAll('.g770 .e770'));
    var chips = [].slice.call(f770.querySelectorAll('.chip'));
    var none770 = document.querySelector('.fnone');
    // מ-19.11.2026 בשקלים. כרטיס שעוד לא עבר (data-cur="USD") נשאר בדולרים
    var usd770 = function (n, cur) { return cur === 'USD' ? '$' + n.toLocaleString('en-US') : n.toLocaleString('en-US') + ' ₪'; };
    var rowOk = function (li, s) { return (!s.direct || li.dataset.direct === '1') && (!s.stay || li.dataset.stay === s.stay); };
    var pick = function () { var s = {}; chips.forEach(function (c) { if (c.getAttribute('aria-pressed') === 'true') s[c.dataset.g] = c.dataset.v; }); return s; };
    var run770 = function () {
      var s = pick(), shown = 0, on = Object.keys(s).length > 0;
      cards770.forEach(function (c) {
        var rows = [].slice.call(c.querySelectorAll('li')), left = [];
        rows.forEach(function (li) { var ok = rowOk(li, s); li.hidden = !ok; if (ok) left.push(+li.dataset.price); });
        c.hidden = !left.length || (s.mon && c.dataset.mon !== s.mon);
        if (!c.hidden) {
          shown++;
          var min = Math.min.apply(null, left);
          c.querySelector('.from b').textContent = usd770(min, c.dataset.cur);
          c.querySelector('.from .pre').textContent = left.every(function (p) { return p === min; }) ? '' : 'From ';
          var fr = c.querySelector('.fresh770'), at = rows.filter(function (li) { return !li.hidden && +li.dataset.price === min; }).map(function (li) { return li.dataset.checked; }).sort().pop();
          if (fr && at) fresh770(fr, at);
        }
      });
      // אפשרות שלא נשאר בה אף מועד (לפי שאר הבחירות) מוסתרת
      chips.forEach(function (ch) {
        var t = {}; for (var k in s) t[k] = s[k]; t[ch.dataset.g] = ch.dataset.v;
        ch.hidden = !cards770.some(function (c) { return (!t.mon || c.dataset.mon === t.mon) && [].some.call(c.querySelectorAll('li'), function (li) { return rowOk(li, t); }); });
      });
      f770.querySelector('.fsum .n').textContent = on ? shown + ' matching dates' : '';
      f770.querySelector('.fsum .freset').hidden = !on;
      none770.hidden = shown > 0;
    };
    chips.forEach(function (ch) {
      ch.addEventListener('click', function () {
        var was = ch.getAttribute('aria-pressed') === 'true';
        chips.forEach(function (o) { if (o.dataset.g === ch.dataset.g) o.setAttribute('aria-pressed', 'false'); });
        ch.setAttribute('aria-pressed', was ? 'false' : 'true');
        track('770 filter', ch.textContent);
        run770();
      });
    });
    document.querySelectorAll('.freset').forEach(function (b) {
      b.addEventListener('click', function (e) { e.preventDefault(); chips.forEach(function (o) { o.setAttribute('aria-pressed', 'false'); }); run770(); });
    });
    run770();
  }

  // שיתוף דיל: בטלפון - תפריט השיתוף של המכשיר, ואם אין - וואטסאפ
  document.querySelectorAll('.share[data-share]').forEach(function (a) {
    if (!navigator.share) return;
    a.addEventListener('click', function (e) {
      e.preventDefault();
      track('Share' + location.pathname, document.title);
      navigator.share({ text: a.dataset.share }).catch(function () {});
    });
  });

  // שורת המבזקים בדף החדשות: עצירה בכפתור (נגישות). ה-hover וה-focus ב-site.css
  document.querySelectorAll('.ticker-stop').forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.closest('.ticker').classList.toggle('stopped');
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
      b.setAttribute('aria-label', on ? 'Start the news ticker' : 'Stop the news ticker');
    });
  });
  // שיתוף כתבה: כמו שיתוף דיל, אבל נספר גם בלי תפריט השיתוף של המכשיר
  document.querySelectorAll('.news-share[data-share]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      track('Share news' + location.pathname, document.title);
      if (!navigator.share) return;
      e.preventDefault();
      navigator.share({ text: a.dataset.share }).catch(function () {});
    });
  });

  // תמונה עם data-src נטענת רק כשצריך אותה (חוסך הורדה של כל הגלריות מראש)
  var wake = function (img) {
    if (img.dataset.srcset) { img.srcset = img.dataset.srcset; img.removeAttribute('data-srcset'); }
    if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
  };
  // בפתיח: אחרי הטעינה רק השקופית השנייה, ושאר השקופיות אחת-אחת לפני שהן מוצגות (במקום כל התמונות מיד - חוסך כחצי מגה בנייד)
  addEventListener('load', function () { if (slides.length > 1 && !still && slides[1].dataset.src) wake(slides[1]); });
  document.querySelectorAll('.card .slides').forEach(function (track) {
    var card = track.closest('.card'), dots = card.querySelectorAll('.dots i');
    if (dots.length < 2) return;
    var loadAll = function () { track.querySelectorAll('img[data-src]').forEach(wake); };
    ['pointerenter', 'touchstart', 'focusin'].forEach(function (ev) { card.addEventListener(ev, loadAll, { once: true, passive: true }); });
    track.addEventListener('scroll', loadAll, { once: true, passive: true });
    var at = function () { return Math.round(Math.abs(track.scrollLeft) / track.clientWidth); };
    var go = function (dir) { track.scrollBy({ left: dir * track.clientWidth * (getComputedStyle(track).direction === 'rtl' ? -1 : 1), behavior: still ? 'auto' : 'smooth' }); };
    card.querySelector('.next').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go(at() >= dots.length - 1 ? -dots.length : 1); });
    card.querySelector('.prev').addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); go(at() <= 0 ? dots.length : -1); });
    track.addEventListener('scroll', function () { var i = at(); dots.forEach(function (d, n) { d.classList.toggle('on', n === i); }); }, { passive: true });
  });

  // רצועת ההמלצות: חיצים מזיזים כרטיס אחד, ובמקלדת חיצים כשהרצועה בפוקוס (גלילה רגילה של הדפדפן)
  var rvTrack = document.querySelector('.rv-track');
  if (rvTrack) {
    var rvGo = function (dir) {
      var item = rvTrack.querySelector('.rv');
      var step = item ? item.getBoundingClientRect().width + parseFloat(getComputedStyle(rvTrack).columnGap || 0) : rvTrack.clientWidth;
      rvTrack.scrollBy({ left: dir * step * (getComputedStyle(rvTrack).direction === 'rtl' ? -1 : 1), behavior: still ? 'auto' : 'smooth' });
    };
    var rvNext = document.querySelector('.rv-next'), rvPrev = document.querySelector('.rv-prev');
    if (rvNext) rvNext.addEventListener('click', function () { rvGo(1); });
    if (rvPrev) rvPrev.addEventListener('click', function () { rvGo(-1); });
  }

  // גלריה במסך מלא - גם מהמקלדת (Enter / רווח לפתיחה, Esc לסגירה, הפוקוס חוזר לתמונה)
  var lb = document.getElementById('lb'), opener = null;
  if (lb) {
    var close = function () { lb.classList.remove('on'); if (opener) opener.focus(); };
    document.querySelectorAll('.gallery img, .deal-hero .bg img, .rv-shot img').forEach(function (img) {
      var box = img.parentElement;
      var open = function () { opener = box; lb.firstChild.src = img.src; lb.firstChild.alt = img.alt; lb.classList.add('on'); lb.focus(); };
      box.addEventListener('click', open);
      box.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
    });
    lb.addEventListener('click', close);
    addEventListener('keydown', function (e) { if (e.key === 'Escape' && lb.classList.contains('on')) close(); });
  }

  // תפריט בנייד: הכפתור פותח וסוגר, לחיצה על קישור, Esc או לחיצה מחוץ לתפריט סוגרים
  var menuBtn = document.querySelector('.menu-btn'); // top - הכותרת, מוגדר למעלה
  if (top && menuBtn) {
    var setMenu = function (open) {
      top.classList.toggle('menu-open', open);
      menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };
    menuBtn.addEventListener('click', function () { setMenu(!top.classList.contains('menu-open')); });
    top.querySelectorAll('nav a').forEach(function (a) { a.addEventListener('click', function () { setMenu(false); }); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && top.classList.contains('menu-open')) { setMenu(false); menuBtn.focus(); } });
    document.addEventListener('click', function (e) { if (top.classList.contains('menu-open') && !top.contains(e.target)) setMenu(false); });
  }

  // טבלת הכבודה: "פירוט מלא" בשורה של חברה פותח את השורה שמתחתיה
  document.querySelectorAll('.air-btn').forEach(function (b) {
    b.addEventListener('click', function () {
      var row = document.getElementById(b.getAttribute('aria-controls'));
      var open = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (row) row.hidden = !open;
      if (lenis) lenis.resize();
    });
  });

  // סינון אטרקציות במדריך היעד: הכל / ילדים / חינם / בערב
  document.querySelectorAll('.att-filter').forEach(function (f) {
    var grid = document.querySelector(f.getAttribute('data-for'));
    if (!grid) return;
    f.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var t = b.getAttribute('data-t');
      f.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      grid.querySelectorAll('.att').forEach(function (a) { a.hidden = !!t && (' ' + a.getAttribute('data-tags') + ' ').indexOf(' ' + t + ' ') < 0; });
      pageGrid(grid, true);
      if (lenis) lenis.resize();
    });
  });

  // "דלגו לתוכן" גם כשהגלילה החלקה פעילה
  var skip = document.querySelector('.skip');
  if (skip) skip.addEventListener('click', function (e) { e.preventDefault(); var m = document.getElementById('main'); if (lenis) lenis.scrollTo(m, { immediate: true }); m.focus({ preventScroll: !!lenis }); });

  // תפריט נגישות: גודל טקסט 0-3, ומתגים. עצירת אנימציות נכנסת לתוקף מלא (Lenis, פרלקסה) אחרי רענון - ולכן מרעננים.
  var abtn = document.getElementById('a11y-btn'), apanel = document.getElementById('a11y-panel');
  if (abtn && apanel) {
    var SIZES = ['100%', '115%', '130%', '150%'];
    var save = function () { try { localStorage.setItem('kt-a11y', JSON.stringify(a11y)); } catch (e) {} };
    var paint = function () {
      root.className = root.className.replace(/\ba11y-\S+/g, '').trim();
      Object.keys(a11y).forEach(function (k) { if (a11y[k]) root.classList.add(k === 'size' ? 'a11y-size-' + a11y[k] : 'a11y-' + k); });
      apanel.querySelectorAll('[data-a11y]').forEach(function (b) { b.setAttribute('aria-pressed', !!a11y[b.dataset.a11y]); });
      document.getElementById('a11y-size-v').textContent = SIZES[a11y.size || 0];
    };
    var setPanel = function (open) {
      apanel.hidden = !open;
      abtn.setAttribute('aria-expanded', open);
      if (open) apanel.querySelector('button').focus(); else abtn.focus();
    };
    abtn.addEventListener('click', function () { setPanel(apanel.hidden); });
    apanel.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-a11y-close')) { setPanel(false); return; }
      var wasStill = !!a11y.still;
      if (b.hasAttribute('data-a11y-reset')) a11y = {};
      else if (b.dataset.a11ySize) a11y.size = Math.max(0, Math.min(SIZES.length - 1, (a11y.size || 0) + +b.dataset.a11ySize));
      else if (b.dataset.a11y) a11y[b.dataset.a11y] = !a11y[b.dataset.a11y];
      save(); paint();
      if (wasStill !== !!a11y.still) location.reload();
    });
    // Esc סוגר, ו-Tab נשאר בתוך הפאנל
    apanel.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { setPanel(false); return; }
      if (e.key !== 'Tab') return;
      var items = apanel.querySelectorAll('button, a'), first = items[0], last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    document.addEventListener('click', function (e) { if (!apanel.hidden && !apanel.contains(e.target) && !abtn.contains(e.target)) setPanel(false); });
    paint();
  }

  // דף ההזמנה: הדיל נטען לפי ?id= מ-data/deals.json או data/tours.json, והטופס נשלח ל-Apps Script של גיליון הלקוחות.
  var form = document.getElementById('bform');
  if (form) {
    var q = new URLSearchParams(location.search), id = q.get('id') || '', base = form.dataset.base;
    var sum = document.getElementById('bsum'), dateSel = document.getElementById('date'), paxSel = document.getElementById('pax');
    var trav = document.getElementById('travelers'), err = document.getElementById('berr');
    var fmtN = function (n) { return Number(n).toLocaleString('en-US'); };
    var val = function (fid) { return document.getElementById(fid).value.trim(); }; // לא form.name - זה שם הטופס עצמו
    var escH = function (s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
    var item = null, sale = null, saleCfg = null, drawDates = null;
    // מבצע פעיל עכשיו? נבדק בטעינה וגם שוב בשליחה (טופס שנפתח לפני חצות ונשלח אחריה - הבודק 4.12.2026)
    var saleNow = function () {
      var S = saleCfg, n = Date.now();
      if (S && /^(localhost|127\.0\.0\.1)$/.test(location.hostname) && /[?&]sale-preview/.test(location.search)) n = Date.parse(S.start) + 1; // בדיקה מקומית בלבד
      return S && n >= Date.parse(S.start) && n <= Date.parse(S.end) ? S : null;
    };
    var waMsg = function () {
      var t = item ? (item.title || item.dest + ' - ' + item.hotel) : '';
      return 'https://wa.me/' + form.dataset.phone + '?text=' + encodeURIComponent('Hi Shmuel and Shira, I\'d like to book' + (t ? ' the ' + t : '') + (dateSel.value ? ' (' + dateSel.selectedOptions[0].dataset.label + ')' : '') + '.');
    };
    var getJson = function (f) { return fetch(base + 'data/' + f, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.json() : {}; }).catch(function () { return {}; }); };
    Promise.all([getJson('deals.json'), getJson('tours.json')]).then(function (res) {
      var deals = res[0].deals || [], tours = res[1].tours || [];
      // מבצע (MiaLia, חנוכה 2026): רק כשיש sale בקובץ והשעה בתוך החלון - המחיר בטופס ובגיליון הוא מחיר המבצע
      saleCfg = res[0].sale || null;
      sale = saleNow();
      item = deals.filter(function (d) { return d.id === id; })[0] || tours.filter(function (t) { return t.id === id; })[0];
      var dates = item ? item.dates.filter(function (x) { return x.o > today; }) : [];
      if (!item || !dates.length) { sum.hidden = true; document.getElementById('bnone').hidden = false; return; }
      var isTour = !!item.title;
      var when = isTour ? item.days + ' days / ' + item.nights + ' nights' : item.nightsLabel;
      sum.innerHTML = '<img src="/img/' + escH(item.id) + '/1.jpg" alt="">' +
        '<div><div class="dest">' + escH(item.dest) + (item.country ? ', ' + escH(item.country) : '') + '</div>' +
        '<h2>' + escH(isTour ? item.title : item.hotel) + '</h2>' +
        '<div class="meta"><span>' + escH(when) + '</span>' + (isTour ? '<span>Organized tour · ' + escH(item.operator) + '</span>' : '<span>Flight + hotel ' + escH(item.stars) + '★</span>') + '</div>' +
        '<a class="go" href="' + base + (isTour ? 'tour/' : 'deal/') + escH(item.id) + '/index.html">Back to the deal</a></div>' +
        '<div class="bprice"><small>per person in a double room</small><span id="bprice"></span></div>';
      drawDates = function () { var keep = dateSel.value; dateSel.innerHTML = dates.map(function (x) {
        var sp = sale && x.sale && x.sale < x.price;
        return '<option value="' + escH(x.o) + '" data-r="' + escH(x.r || '') + '" data-label="' + escH(x.label) + '" data-price="' + escH(sp ? x.sale : x.price) + '"' + (sp ? ' data-reg="' + escH(x.price) + '"' : '') + '>' + escH(x.label) + ' · ' + fmtN(sp ? x.sale : x.price) + ' ₪ per person' + (sp ? ' (instead of ' + fmtN(x.price) + ' ₪, ' + escH(sale.label) + ')' : '') + '</option>';
      }).join(''); if (keep) dateSel.value = keep; };
      drawDates();
      var eff = function (x) { return sale && x.sale ? x.sale : x.price; };
      var cheapest = dates.reduce(function (a, b) { return eff(b) < eff(a) ? b : a; });
      dateSel.value = dates.some(function (x) { return x.o === q.get('o'); }) ? q.get('o') : cheapest.o;
      var showPrice = function () { document.getElementById('bprice').textContent = fmtN(dateSel.selectedOptions[0].dataset.price) + ' ₪'; checkPassports(); };
      dateSel.addEventListener('change', showPrice);
      form.hidden = false;
      drawTravelers();
      showPrice();
    });

    // בלוק לכל נוסע. מה שכבר הוקלד נשמר כשמשנים את מספר הנוסעים.
    var tField = function (i, k, label, attrs) {
      var fid = 't' + i + '-' + k;
      return '<div class="field"><label for="' + fid + '">' + label + '</label><input id="' + fid + '" data-k="' + k + '" required ' + attrs + '></div>';
    };
    function drawTravelers() {
      var n = +paxSel.value, have = trav.children.length;
      for (var i = have; i < n; i++) {
        trav.insertAdjacentHTML('beforeend', '<div class="trav" data-i="' + i + '"><h3>Traveler ' + (i + 1) + '</h3><div class="row">' +
          tField(i, 'first', 'First name in English', 'autocomplete="off" dir="ltr" maxlength="40" pattern="[A-Za-z\\- \']+"') +
          tField(i, 'last', 'Last name in English', 'autocomplete="off" dir="ltr" maxlength="40" pattern="[A-Za-z\\- \']+"') +
          tField(i, 'passport', 'Passport number', 'autocomplete="off" dir="ltr" maxlength="15" pattern="[A-Za-z0-9]{5,15}"') +
          tField(i, 'expiry', 'Passport expiry date', 'type="date" min="' + today + '"') +
          tField(i, 'birth', 'Date of birth', 'type="date" max="' + today + '" min="1920-01-01"') +
          '</div><p class="warn" id="t' + i + '-warn" hidden></p></div>');
      }
      while (trav.children.length > n) trav.lastElementChild.remove();
    }
    paxSel.addEventListener('change', function () { drawTravelers(); checkPassports(); });

    // דרכון שפג פחות מ-6 חודשים אחרי החזרה - אזהרה בלבד, לא חוסם
    function checkPassports() {
      var opt = dateSel.selectedOptions[0];
      if (!opt) return;
      var back = new Date((opt.dataset.r || opt.value) + 'T12:00:00Z');
      back.setUTCMonth(back.getUTCMonth() + 6);
      trav.querySelectorAll('.trav').forEach(function (t) {
        var v = t.querySelector('[data-k=expiry]').value, w = t.querySelector('.warn');
        var short = v && new Date(v + 'T12:00:00Z') < back;
        w.hidden = !short;
        w.textContent = short ? 'Note: your passport is valid for less than 6 months after your return. Some destinations don\'t allow entry like that - we\'ll check it together.' : '';
      });
    }
    trav.addEventListener('change', function (e) { if (e.target.dataset.k === 'expiry') checkPassports(); });
    // שם באנגלית באותיות גדולות, כמו בדרכון
    trav.addEventListener('input', function (e) { var k = e.target.dataset.k; if (k === 'first' || k === 'last' || k === 'passport') e.target.value = e.target.value.toUpperCase(); });

    var MSG = { first: 'First name in English', last: 'Last name in English', passport: 'Passport number (letters and numbers only)', expiry: 'Passport expiry date', birth: 'Date of birth', name: 'Full name', phone: 'A valid mobile number', email: 'A valid email address', consent: 'Privacy policy consent' };
    var phoneOk = function (p) { var d = p.replace(/\D/g, ''); return d.length >= 9 && d.length <= 15; };
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var bad = [];
      form.querySelectorAll('input[required], select[required]').forEach(function (el) {
        var ok = el.type === 'checkbox' ? el.checked : el.value.trim() !== '' && el.checkValidity() && (el.id !== 'phone' || phoneOk(el.value));
        el.setAttribute('aria-invalid', !ok);
        if (!ok) bad.push(el);
      });
      if (bad.length) {
        var names = bad.map(function (el) { return MSG[el.dataset.k || el.id] || el.labels[0].textContent; });
        err.textContent = 'Missing or invalid: ' + names.filter(function (v, i) { return names.indexOf(v) === i; }).join(', ') + '.';
        err.hidden = false;
        bad[0].focus();
        return;
      }
      // המבצע התחיל או נגמר מאז שהטופס נפתח: מעדכנים את המחירים ומבקשים לשלוח שוב, כדי שהלקוח יראה את המחיר הנכון
      if (!!saleNow() !== !!sale && drawDates) {
        sale = saleNow(); drawDates();
        document.getElementById('bprice').textContent = fmtN(dateSel.selectedOptions[0].dataset.price) + ' ₪';
        err.textContent = sale ? 'The sale has started! Prices have been updated to the sale price. You can submit again.' : 'The sale has ended, and prices have been updated to the regular price. You can submit again.';
        err.hidden = false;
        return;
      }
      err.hidden = true;
      var opt = dateSel.selectedOptions[0];
      var payload = {
        action: 'booking', website: val('website'),
        id: item.id, item: item.title || item.dest + ' - ' + item.hotel, kind: item.title ? 'tour' : 'deal', dest: item.dest, kosher: !!item.kosher,
        date: opt.value, ret: opt.dataset.r || '', dateLabel: opt.dataset.label, price: +opt.dataset.price,
        url: location.href.split('?')[0].replace(/book\/(index\.html)?$/, '') + (item.title ? 'tour/' : 'deal/') + item.id + '/',
        name: val('name'), phone: val('phone'), email: val('email'),
        notes: (opt.dataset.reg ? '[' + sale.label + ': ' + sale.hotelPct + '% off the hotel. Regular price ' + fmtN(opt.dataset.reg) + ' ₪ per person] ' : '') + val('notes'),
        travelers: [].map.call(trav.querySelectorAll('.trav'), function (t) {
          var o = {};
          t.querySelectorAll('[data-k]').forEach(function (el) { o[el.dataset.k] = el.value.trim(); });
          return o;
        }),
      };
      var send = form.querySelector('.bsend');
      var fail = function () {
        send.disabled = false; send.textContent = 'Send booking request';
        err.innerHTML = 'Sending failed. You can try again, or <a href="' + waMsg() + '">write to us directly on WhatsApp</a>.';
        err.hidden = false;
      };
      // בלי שרת להזמנות: כל הפרטים שמולאו עוברים בהודעת הוואטסאפ, כדי שלא יאבדו (2.12.2026)
      if (!form.dataset.url) {
        var L = ['Hi Shmuel and Shira, I\'d like to book' + (payload.item ? ' the ' + payload.item : '') + '.',
          'Date: ' + payload.dateLabel + ' (' + fmtN(payload.price) + ' ₪ per person)', 'Number of travelers: ' + paxSel.value, '',
          'Contact: ' + payload.name, 'Phone: ' + payload.phone, 'Email: ' + payload.email];
        payload.travelers.forEach(function (t, i) {
          L.push('', 'Traveler ' + (i + 1) + ': ' + [t.first, t.last].filter(Boolean).join(' '));
          if (t.passport) L.push('Passport: ' + t.passport + (t.expiry ? ', valid until ' + t.expiry : ''));
          if (t.birth) L.push('Date of birth: ' + t.birth);
        });
        if (payload.notes) L.push('', 'Notes: ' + payload.notes);
        L.push('', 'Deal: ' + payload.url);
        location.href = 'https://wa.me/' + form.dataset.phone + '?text=' + encodeURIComponent(L.join('\n'));
        return;
      }
      send.disabled = true; send.textContent = 'Sending…';
      // text/plain = בקשה פשוטה, בלי preflight, ש-Apps Script מקבל
      fetch(form.dataset.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(payload) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.ok) { fail(); if (res.error) err.insertAdjacentText('afterbegin', res.error + ' '); return; }
          track('booking-sent' + location.search, 'Booking form sent');
          form.hidden = true; sum.hidden = true;
          document.getElementById('bdone-wa').href = waMsg();
          var done = document.getElementById('bdone');
          done.hidden = false; done.focus();
          scrollTo(0, 0);
        })
        .catch(fail);
    });
  }

  // טופס "ספרו איך היה": נכנס לגיליון כ"ממתין" (action: 'review'). אם השליחה נכשלת - אותה המלצה בוואטסאפ.
  var rform = document.getElementById('rform');
  if (rform) {
    var rv = function (id) { return document.getElementById(id); };
    var rerr = rv('rerr'), rdest = rv('rdest'), rother = rv('rother-f');
    rdest.addEventListener('change', function () { rother.hidden = rdest.value !== 'אחר'; });
    var rDest = function () { return rdest.value === 'אחר' ? rv('rother').value.trim() : rdest.value; };
    var rWa = function () { return 'https://wa.me/' + rform.dataset.phone + '?text=' + encodeURIComponent('Hi Shmuel and Shira, I wanted to tell you how it was in ' + (rDest() || 'vacation') + ': ' + rv('rtext').value.trim()); };
    rform.addEventListener('submit', function (e) {
      e.preventDefault();
      rerr.hidden = true;
      var phone = rv('rphone').value.replace(/\D/g, '');
      var bad = !rv('rname').value.trim() ? 'rname' : !rv('rsurname').value.trim() ? 'rsurname' : !rDest() ? (rdest.value === 'אחר' ? 'rother' : 'rdest') : !rv('rmonth').value ? 'rmonth'
        : rv('rtext').value.trim().length < 10 ? 'rtext' : phone.length < 9 ? 'rphone' : !rv('rconsent').checked ? 'rconsent' : '';
      if (bad) {
        rerr.textContent = { rname: 'First name is missing.', rsurname: 'Last name is missing.', rdest: 'Choose a destination.', rother: 'Write which destination you traveled to.', rmonth: 'Choose the month of travel.', rtext: 'The recommendation is too short.', rphone: 'A valid phone number is missing.', rconsent: 'To publish, you need to check the consent box.' }[bad];
        rerr.hidden = false;
        rv(bad).focus();
        return;
      }
      if (!rform.dataset.url) { location.href = rWa(); return; }
      var send = rform.querySelector('.rsend');
      var fail = function (msg) {
        send.disabled = false; send.textContent = 'Submit';
        rerr.innerHTML = '';
        if (msg) rerr.appendChild(document.createTextNode(msg + ' '));
        rerr.insertAdjacentHTML('beforeend', 'You can try again, or <a href="' + rWa() + '">send us the recommendation on WhatsApp</a>.');
        rerr.hidden = false;
      };
      send.disabled = true; send.textContent = 'Sending…';
      fetch(rform.dataset.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({
        action: 'review', website: rv('rwebsite').value, name: rv('rname').value.trim(), surname: rv('rsurname').value.trim(), dest: rDest(),
        month: rv('ryear').value + '-' + rv('rmonth').value, text: rv('rtext').value.trim(), phone: rv('rphone').value.trim(), consent: rv('rconsent').checked,
      }) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.ok) { fail(res.error); return; }
          track('recommendation-sent', 'Recommendation form sent');
          rform.hidden = true;
          var done = rv('rdone');
          done.hidden = false; done.focus();
          scrollTo(0, 0);
        })
        .catch(function () { fail('Sending failed.'); });
    });
  }

  // טופס גיוס הצוות (/team/): נכנס לגיליון עם ציון ודירוג (action: 'recruit'). אם השליחה נכשלת - אותן תשובות בוואטסאפ.
  var tform = document.getElementById('tform');
  if (tform) {
    var tv = function (id) { return document.getElementById(id); };
    var terr = tv('terr');
    var pick = function (name) { var el = tform.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; };
    var tLabel = function (name) { var el = tform.querySelector('input[name="' + name + '"]:checked'); return el ? el.nextElementSibling.textContent : ''; };
    var tWa = function () {
      return 'https://wa.me/' + tform.dataset.phone + '?text=' + encodeURIComponent('Hi Shmuel and Shira, I\'d like to hear about joining the team. ' + tv('tname').value.trim()
        + ' from ' + tv('tcity').value.trim() + '. Price: ' + tLabel('price') + ', hours per week: ' + tLabel('hours'));
    };
    tform.addEventListener('submit', function (e) {
      e.preventDefault();
      terr.hidden = true;
      tform.querySelectorAll('[aria-invalid]').forEach(function (el) { el.removeAttribute('aria-invalid'); });
      var phone = tv('tphone').value.replace(/\D/g, '');
      var bad = !pick('price') ? 'price' : !pick('hours') ? 'hours' : !pick('device') ? 'device' : !tv('tnet').value ? 'tnet' : !tv('tcom').value ? 'tcom'
        : !tv('tname').value.trim() ? 'tname' : phone.length < 9 ? 'tphone' : !tv('tcity').value.trim() ? 'tcity' : !tv('ttime').value ? 'ttime' : !tv('tconsent').checked ? 'tconsent' : '';
      if (bad) {
        terr.textContent = { price: 'Answer the price question.', hours: 'Answer how many hours a week you can dedicate.', device: 'Answer the computer and smartphone question.', tnet: 'Choose how many contacts you have.', tcom: 'Answer the community question.',
          tname: 'Full name is missing.', tphone: 'A valid phone number is missing.', tcity: 'City is missing.', ttime: 'Choose when it\'s convenient for you to Zoom.', tconsent: 'You need to check the consent box.' }[bad];
        terr.hidden = false;
        var el = tv(bad) || tform.querySelector('input[name="' + bad + '"]');
        (el.closest('.tchoices') || el).setAttribute('aria-invalid', 'true');
        el.focus();
        return;
      }
      if (!tform.dataset.url) { location.href = tWa(); return; }
      var send = tform.querySelector('.tsend');
      var fail = function (msg) {
        send.disabled = false; send.textContent = 'Submit';
        terr.innerHTML = '';
        if (msg) terr.appendChild(document.createTextNode(msg + ' '));
        terr.insertAdjacentHTML('beforeend', 'You can try again, or <a href="' + tWa() + '">send us the details on WhatsApp</a>.');
        terr.hidden = false;
      };
      send.disabled = true; send.textContent = 'Sending…';
      fetch(tform.dataset.url, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify({
        action: 'recruit', website: tv('twebsite').value, price: pick('price'), hours: pick('hours'), device: pick('device'),
        network: tv('tnet').value, community: tv('tcom').value, experience: tv('texp').value, why: tv('twhy').value.trim(),
        name: tv('tname').value.trim(), phone: tv('tphone').value.trim(), city: tv('tcity').value.trim(), time: tv('ttime').value,
        consent: tv('tconsent').checked, src: location.search.slice(1, 200),
      }) })
        .then(function (r) { return r.json(); })
        .then(function (res) {
          if (!res.ok) { fail(res.error); return; }
          track('recruit-sent' + location.search, 'Recruitment form sent');
          tform.hidden = true;
          tv('tdone-p').textContent = res.grade === 'C'
            ? 'It looks like now isn\'t the right time, and that\'s completely fine. We saved your details, and we\'ll let you know when another round opens.'
            : 'We got your details. I\'ll send you a WhatsApp message with the Zoom time and link.';
          var done = tv('tdone');
          done.hidden = false; done.focus();
        })
        .catch(function () { fail('Sending failed.'); });
    });
  }
})();

/* כרטיס הדיל החדש - נוסף בסוף site.js רק כש-dealCard דולק. אין כאן טקסט: הכול כתוב בכרטיס, וכאן רק בוחרים איזה תאריך מוצג */
(function () {
  var cards = [].slice.call(document.querySelectorAll('.card.nc'));
  if (!cards.length) return;
  var all = function (c, q) { return [].slice.call(c.querySelectorAll(q)); };
  var root = document.documentElement;
  var eff = function (b) { return b.dataset.s && root.classList.contains('sale-on') ? +b.dataset.s : +b.dataset.p; };
  // בנייד התאריכים בשורה שמחליקה: מביאים את התאריך שנבחר לאמצע השורה, בלי להזיז את הדף
  var center = function (c) {
    var box = c.querySelector('.nc-ds'), b = box.querySelector('[aria-pressed=true]');
    if (!b || box.scrollWidth <= box.clientWidth) return;
    var x = box.getBoundingClientRect(), y = b.getBoundingClientRect();
    box.scrollLeft += y.left + y.width / 2 - x.left - x.width / 2;
  };
  var show = function (c, k) {
    all(c, '.nc-d').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.k === k); });
    all(c, '.nc-pr, .nc-fl').forEach(function (e) { e.hidden = e.dataset.k !== k; });
    center(c);
    var drop = c.querySelector('.tag.drop'); // התגית רק כשלתאריך המוצג באמת יש מחיר קודם
    if (drop) drop.hidden = !c.querySelector('.nc-pr:not([hidden]) .was');
  };
  var cheapest = function (bs) { return bs.reduce(function (a, b) { return eff(b) < eff(a) ? b : a; }); };
  var now = new Date(new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Jerusalem' }) + 'T12:00:00Z').getTime();
  var days = function (o) { return Math.round((new Date(o + 'T12:00:00Z').getTime() - now) / 864e5); };
  // אותם תנאים כמו בסינון בצד (site.js), אבל על התאריך עצמו: בתוך קבוצה "או", בין קבוצות "וגם"
  var test = {
    when: function (b, v) { var n = days(b.dataset.o); return v === 'lm' ? n <= 7 : v === 'month' ? n <= 31 : n > 31; },
    mon: function (b, v) { return b.dataset.o.slice(0, 7) === v; },
    nights: function (b, v) { var n = +b.dataset.n; return v === 'short' ? n <= 3 : v === 'mid' ? n >= 4 && n <= 5 : n >= 6; },
    holiday: function (b, v) { return !b.parentNode.querySelector('[data-h]') || b.dataset.h === v; }
  };
  // מציג בכל כרטיס את התאריך הזול שמתאים גם לחיפוש (ncOk, מגיע מ-finder.mjs) וגם לסינון בצד. אין תאריך כזה - המחיר ריק, והכרטיס יורד מהתוצאות
  var sync = function (scope) {
    cards.forEach(function (c) {
      if (scope && !scope.contains(c)) return;
      var shop = c.closest('.shop'), pick = {};
      if (shop) all(shop, '.fpanel input[type=checkbox][data-g]:checked').forEach(function (i) { if (test[i.dataset.g]) (pick[i.dataset.g] = pick[i.dataset.g] || []).push(i.value); });
      var ok = all(c, '.nc-d').filter(function (b) {
        return (!c.ncOk || c.ncOk.indexOf(b.dataset.k) > -1) && Object.keys(pick).every(function (g) { return pick[g].some(function (v) { return test[g](b, v); }); });
      });
      if (!ok.length) { c.dataset.price = ''; return; }
      var b = cheapest(ok);
      c.dataset.price = b.dataset.p;
      show(c, b.dataset.k);
    });
  };
  cards.forEach(function (c) {
    c.addEventListener('click', function (e) {
      var b = e.target.closest('.nc-d');
      if (!b) return;
      c.querySelector('.nc-out').setAttribute('aria-live', 'polite'); // קורא מסך שומע את הטיסה של התאריך שנבחר
      show(c, b.dataset.k);
    });
  });
  // לפני ש-site.js מסנן: שלב ה-capture רץ קודם
  document.addEventListener('change', function (e) { if (e.target.matches('.fpanel input[type=checkbox]')) sync(e.target.closest('.shop')); }, true);
  document.addEventListener('click', function (e) {
    var shop = e.target.closest('.shop'); if (!shop) return;
    var tag = e.target.closest('.atag');
    if (e.target.closest('[data-clear]')) { all(shop, '.fpanel input[type=checkbox]').forEach(function (i) { i.checked = false; }); all(shop, '.card.nc').forEach(function (c) { c.ncOk = null; }); }
    else if (tag) all(shop, '.fpanel input[type=checkbox]').forEach(function (i) { if (i.dataset.g === tag.dataset.g && i.value === tag.dataset.v) i.checked = false; });
    else return;
    sync(shop);
  }, true);
  document.querySelectorAll('.card.nc .seats-left[data-sc]').forEach(function (e) { if (!(Date.now() - Date.parse(e.dataset.sc) < 30 * 36e5)) e.remove(); });
  sync();
  if ('ResizeObserver' in window) { var ro = new ResizeObserver(function (es) { es.forEach(function (e) { center(e.target.closest('.card')); }); }); cards.forEach(function (c) { ro.observe(c.querySelector('.nc-ds')); }); }
})();
