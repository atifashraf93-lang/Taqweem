/* Taqweem: icons for the menus, the home sky and prayer strip, and the introduction
   (short slides on the first opening, plus a full "what is in the app" page under More). */
(function () {
  'use strict';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) {
    try { if (v === undefined) { var x = localStorage.getItem('taqweem.' + k); return x === null ? null : JSON.parse(x); } localStorage.setItem('taqweem.' + k, JSON.stringify(v)); } catch (e) { return null; }
  }
  var I = {
    mosque: ['#1E7A66', '<path d="M4 21V9.5M20 21V9.5M7 21v-7c0-2.500 2.500-4 5-6 2.500 2 5 3.500 5 6v7M3 21h18M10.500 21v-3a1.500 1.500 0 013 0v3M12 8V5M4 9.500l0-2M20 9.500l0-2"/>'],
    hadith: ['#9A5B1E', '<path d="M5 4h11a3 3 0 013 3v13H8a3 3 0 01-3-3z"/><path d="M5 17a3 3 0 013-3h11M9 8h6"/>'],
    naat: ['#A23B63', '<circle cx="7" cy="18" r="2.5"/><circle cx="17" cy="16" r="2.5"/><path d="M9.5 18V6l10-2v12"/>'],
    dua: ['#2F6FA8', '<path d="M11 20H8.5L5 15.500l-1.500-5.500 2-.5L8 13V5.500a1.500 1.500 0 013 0zM13 20h2.500l3.500-4.500 1.500-5.500-2-.5L16 13V5.500a1.500 1.500 0 00-3 0z"/>'],
    books: ['#6A4BA3', '<path d="M4 4h4v16H4zM8 4h4v16H8zM13.500 5l3.800-1 4 15.300-3.900 1z"/>'],
    tafseer: ['#0E7C86', '<path d="M12 6c-2-1.500-5-2-9-2v14c4 0 7 .5 9 2 2-1.500 5-2 9-2V4c-4 0-7 .5-9 2zM12 6v14M6 9h3M6 12h3M15 9h3M15 12h3"/>'],
    quran: ['#1E7A66', '<path d="M12 7c-2-1.500-5-2-8-2v10c3 0 6 .5 8 2 2-1.500 5-2 8-2V5c-3 0-6 .5-8 2zM12 7v10M5 21l7-4 7 4"/>'],
    tasbeeh: ['#8A4B2A', '<circle cx="12" cy="4" r="1.600"/><circle cx="17" cy="6" r="1.600"/><circle cx="19" cy="11" r="1.600"/><circle cx="16" cy="15.500" r="1.600"/><circle cx="8" cy="15.500" r="1.600"/><circle cx="5" cy="11" r="1.600"/><circle cx="7" cy="6" r="1.600"/><path d="M12 16v5M10 21h4"/>'],
    zakat: ['#A97B12', '<circle cx="12" cy="12" r="9"/><path d="M8 15.500l8-7"/><circle cx="9" cy="9.500" r="1"/><circle cx="15" cy="14.500" r="1"/>'],
    names: ['#B07A13', '<rect x="6" y="6" width="12" height="12"/><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)"/>'],
    table: ['#2F6FA8', '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8 3v4M16 3v4M8 14h2M14 14h2M8 17h2"/>'],
    method: ['#4B6470', '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>'],
    kaaba: ['#3A3F55', '<path d="M4 8l8-4 8 4v9l-8 4-8-4zM4 8l8 4 8-4M12 12v9M4 11.500l8 4 8-4"/>'],
    today: ['#B4571F', '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M5.600 18.400L7 17M17 7l1.400-1.400"/>'],
    check: ['#1E7A66', '<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M8 12.500l3 3 5.500-6.500"/>'],
    moon: ['#4A4AA0', '<path d="M20 14.500A8 8 0 019.500 4a8 8 0 1010.500 10.500z"/>'],
    target: ['#A23B63', '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1.200"/>'],
    star: ['#B07A13', '<path d="M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>'],
    bell: ['#B4571F', '<path d="M6 16V11a6 6 0 0112 0v5l1.500 2h-15zM10 20.500h4"/>'],
    gear: ['#4B6470', '<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3M5.600 5.600l2.200 2.200M16.200 16.200l2.200 2.200M5.600 18.400l2.200-2.200M16.200 7.800l2.200-2.200"/>'],
    search: ['#2F6FA8', '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>'],
    card: ['#A23B63', '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M4 16l4.500-4.500 4 4L15 13l5 5"/><circle cx="15.500" cy="8.500" r="1.300"/>'],
    quiz: ['#6A4BA3', '<circle cx="12" cy="12" r="9"/><path d="M9.500 9.500a2.500 2.500 0 115 0c0 1.700-2.500 2-2.500 4M12 17v.2"/>'],
    dars: ['#0E7C86', '<path d="M3 8l9-4 9 4-9 4zM7 10v5c0 1.500 2.500 2.500 5 2.500s5-1 5-2.500v-5M21 8v7"/>'],
    recite: ['#9A5B1E', '<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.500"/><rect x="17" y="14" width="4" height="6" rx="1.500"/>'],
    clock: ['#0E7C86', '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3.500 2"/>'],
    qibla: ['#1E7A66', '<circle cx="12" cy="12" r="9"/><path d="M15.500 8.500l-2 5-5 2 2-5z"/>'],
    info: ['#2F6FA8', '<circle cx="12" cy="12" r="9"/><path d="M12 11v5.500M12 7.500v.2"/>'],
    phone: ['#4A4AA0', '<rect x="6.500" y="3" width="11" height="18" rx="2.500"/><path d="M9.500 8h5M9.500 11h5M11 18h2"/>']
  };
  function svg(n) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + I[n][1] + '</svg>'; }
  function ic(n) { return '<span class="ic" style="--c:' + I[n][0] + '">' + svg(n) + '</span>'; }

  /* ---------- icons on the home menu and on "More" ---------- */
  function quickIcon(b) {
    var d = b.dataset, o = { secMosque: 'mosque', secTasbeeh: 'tasbeeh', secZakat: 'zakat' }[d.open];
    if (o) return o;
    var m = { hadith: 'hadith', naat: 'naat', duas: 'dua', books: 'books', tf: 'tafseer', mushaf: 'quran', names: 'names', ttable: 'table', method: 'method', seerat: 'kaaba', dpop: 'today', ramadan: 'moon', about: 'info' };
    for (var k in m) if (k in d) return m[k];
    return 'star';
  }
  var TI = { secMosque: 'mosque', secTasbeeh: 'tasbeeh', secTrk: 'check', secRoza: 'moon', secKhatm: 'target', secDates: 'star', secDaily: 'bell', secZakat: 'zakat', SEERAT: 'kaaba', UMRAH: 'kaaba', NAMES: 'names', TIMES: 'table', METHOD: 'method', secSet: 'gear', search: 'search', card: 'card', quiz: 'quiz', dars: 'dars' };
  function paintIcons() {
    $$('.hquick button').forEach(function (b) { if (!$('.ic', b)) b.insertAdjacentHTML('afterbegin', ic(quickIcon(b))); });
    $$('#mTiles button').forEach(function (b) {
      var s = $('span', b); if (!s || s.classList.contains('ic')) return;
      var n = b.hasAttribute('data-ramadan') ? 'moon' : TI[b.dataset.tile || b.dataset.xtile]; if (!n) return;
      s.className = 'ic'; s.style.setProperty('--c', I[n][0]); s.innerHTML = svg(n);
    });
    var g = $('#mTiles');
    if (g && !$('[data-about]', g)) {
      var a = document.createElement('button'); a.setAttribute('data-about', '1'); a.innerHTML = ic('info') + '<b>ایپ کا تعارف</b>'; g.insertBefore(a, g.firstChild);
    }
  }
  paintIcons();
  var g0 = $('#mTiles'); if (g0 && window.MutationObserver) new MutationObserver(paintIcons).observe(g0, { childList: true });

  /* ---------- home: sky and prayer strip ---------- */
  var KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], NM = ['فجر', 'ظہر', 'عصر', 'مغرب', 'عشاء'];
  function day(off) { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate() + off); }
  function sky() {
    var T = window.TaqweemTimes, h = $('#hero'); if (!T || !h) return;
    var t = T.dayTimes(day(0)); if (!t) return;
    var n = +new Date(), rise = +(t.sunrise || t.fajr), s;
    if (n < +t.fajr) s = 'night'; else if (n < rise) s = 'fajr'; else if (n < +t.asr) s = 'day'; else if (n < +t.maghrib - 30 * 60000) s = 'asr'; else if (n < +t.isha) s = 'maghrib'; else s = 'night';
    h.setAttribute('data-sky', s);
    var all = [], y = T.dayTimes(day(-1)), m = T.dayTimes(day(1)), a = 0, b = 0, i;
    if (y && y.isha) all.push(+y.isha);
    KEYS.forEach(function (k) { if (t[k]) all.push(+t[k]); });
    if (m && m.fajr) all.push(+m.fajr);
    for (i = 0; i < all.length; i++) { if (all[i] <= n) a = all[i]; else { b = all[i]; break; } }
    $('#hBar').style.width = a && b ? Math.max(2, Math.min(100, (n - a) * 100 / (b - a))) + '%' : '0';
    var fri = new Date().getDay() === 5, nx = -1;
    KEYS.forEach(function (k, j) { if (nx < 0 && t[k] && +t[k] > n) nx = j; });
    $('#hStrip').innerHTML = KEYS.map(function (k, j) {
      if (!t[k]) return '';
      return '<span class="' + (j === nx ? 'on' : nx < 0 || j < nx ? 'past' : '') + '">' + (j === 1 && fri ? 'جمعہ' : NM[j]) + '<b>' + T.clock(t[k]).t + '</b></span>';
    }).join('');
  }
  sky(); setInterval(function () { if (!document.hidden) sky(); }, 20000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) sky(); });
  document.addEventListener('click', function (e) { if (e.target.closest('#sheet, #nav, .mopt, [data-asr]')) setTimeout(sky, 350); });

  /* ---------- introduction: slides ---------- */
  var SL = [
    ['mosque', 'تقویم میں خوش آمدید', 'نماز، قرآن، دعا اور ہجری تاریخ، سب ایک ہی مفت ایپ میں۔ کوئی اشتہار نہیں، کوئی اکاؤنٹ نہیں۔', [], 'h_day'],
    ['clock', 'نماز کے اوقات', 'آپ کے شہر کے حساب سے پانچوں نمازوں کے اوقات۔', ['اذان اور یاد دہانی', 'سحری اور افطار کا وقت', 'نماز اور قضا کا ریکارڈ'], 'p_prayer'],
    ['qibla', 'قبلہ اور مساجد', 'جہاں بھی ہوں، قبلے کی سمت اور قریب کی مسجد دیکھیں۔', ['کمپاس سے قبلہ', 'پاکستان کی مساجد، انٹرنیٹ کے بغیر بھی'], 'p_kaaba'],
    ['quran', 'قرآنِ مجید', 'پڑھیں، سنیں اور سمجھیں۔', ['11 مشہور قاری', 'اردو ترجمہ اور تفسیر', 'ختمِ قرآن کا ہدف اور درس'], 'quran'],
    ['dua', 'دعائیں، احادیث اور علم', 'روز تھوڑا تھوڑا سیکھیں۔', ['مسنون دعائیں اور احادیث', 'سیرت، نعت اور کتب خانہ', 'تسبیح، زکوٰۃ، عمرہ و حج، رمضان'], 'p_nabawi'],
    ['bell', 'شروع کرنے سے پہلے', 'صحیح اوقات اور اذان کے لیے یہ دو کام کر لیں۔', ['لوکیشن کی اجازت دیں یا اپنا شہر چنیں', '"اوقات" میں نماز کی یاد دہانی چالو کریں']]
  ];
  var el = null, at = 0;
  function draw() {
    var s = SL[at], end = at === SL.length - 1;
    el.innerHTML = '<div class="in-top"><span>تعارف</span>' + (end ? '' : '<button data-in="skip">چھوڑیں</button>') + '</div>' +
      '<div class="in-body">' + (s[4] ? '<img class="in-ph" src="img/' + s[4] + '.jpg" alt="">' : '<div class="in-art" style="--c:' + I[s[0]][0] + '">' + svg(s[0]) + '</div>') + '<h2>' + s[1] + '</h2><p>' + s[2] + '</p>' +
      (s[3].length ? '<ul class="in-list">' + s[3].map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
      '<div class="in-dots" aria-hidden="true">' + SL.map(function (x, i) { return '<i class="' + (i === at ? 'on' : '') + '"></i>'; }).join('') + '</div>' +
      '<button class="btn" data-in="next">' + (end ? 'بسم اللہ، شروع کریں' : 'آگے') + '</button>';
  }
  function ask() { if (window.TQ_LOCATE) window.TQ_LOCATE(); }
  function closeIntro() { var first = !store('introseen'); store('introseen', 1); if (el) el.hidden = true; if (first) ask(); }
  function openIntro() {
    if (!el) {
      el = document.createElement('div'); el.id = 'intro'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'ایپ کا تعارف');
      ($('#app') || document.body).appendChild(el);
      el.addEventListener('click', function (e) {
        var b = e.target.closest('[data-in]'); if (!b) return;
        if (b.dataset.in === 'skip' || at === SL.length - 1) { closeIntro(); return; }
        at++; draw();
      });
      var x0 = null;
      el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var d = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(d) < 60) return;
        /* right-to-left reading: a swipe to the right goes forward */
        if (d > 0 && at < SL.length - 1) { at++; draw(); } else if (d < 0 && at > 0) { at--; draw(); }
      }, { passive: true });
    }
    at = 0; el.hidden = false; draw();
  }

  /* ---------- introduction: the full page ---------- */
  function ur(n) { return String(n); }
  function cnt(a, w) { return a && a.length ? ur(a.length) + ' ' + w : w; }
  var AB = [
    ['نماز اور اوقات', [
      ['clock', 'اوقاتِ نماز', 'پانچوں نمازیں، سحری، افطار اور اگلی نماز کا وقت', 'tab:prayer'],
      ['bell', 'اذان اور یاد دہانی', 'نماز کے وقت اذان، اپنا وقت مقرر کرنا اور پہلے سے یاد دہانی', 'tab:prayer'],
      ['table', 'ماہانہ اوقات', 'پورے مہینے کا جدول', 'fn:TaqweemTimes.timetable'],
      ['method', 'حساب کا طریقہ', 'دنیا بھر کے طریقے، حنفی اور شافعی عصر', 'fn:TaqweemTimes.method'],
      ['qibla', 'قبلہ', 'کمپاس، ڈگری اور مکہ مکرمہ تک فاصلہ', 'tab:qibla'],
      ['mosque', 'قریبی مساجد', 'پاکستان کی مساجد انٹرنیٹ کے بغیر بھی', 'sec:secMosque'],
      ['check', 'نماز ٹریکر اور قضا', 'روز کا نشان، لگاتار دن اور قضا کی گنتی', 'sec:secTrk']]],
    ['قرآن اور علم', [
      ['recite', 'تلاوت', '11 قاری، آواز کے ساتھ آیت نمایاں، بڑی اسکرین', 'tab:recite'],
      ['quran', 'قرآن پڑھیں', 'مصحف، پارے، نشان اور ترجمہ', 'clk:[data-mushaf]'],
      ['tafseer', 'تفسیر', 'تفہیم القرآن', 'clk:[data-tf]'],
      ['dars', 'درسِ قرآن', 'آیات پر درس کی تیاری', 'fn:TaqweemDars.open'],
      ['target', 'ختمِ قرآن کا ہدف', 'دن کے حساب سے ہدف', 'sec:secKhatm'],
      ['hadith', 'احادیث', cnt(window.HADITH, 'احادیث، ترجمے اور حوالے کے ساتھ'), 'clk:[data-hadith]'],
      ['search', 'تلاش', 'قرآن اور حدیث میں ایک ساتھ', 'fn:TaqweemPlus.search'],
      ['kaaba', 'سیرت و تاریخ', 'سیرتِ نبوی ﷺ، انبیاء اور صحابہ', 'fn:TaqweemSeerat.open'],
      ['books', 'کتب خانہ', 'حدیث کی 7 مکمل کتابیں اور سیرت، ایپ کے اندر', 'clk:[data-books]']]],
    ['دعا اور ذکر', [
      ['dua', 'مسنون دعائیں', cnt(window.DUAS, 'دعائیں'), 'clk:[data-duas]'],
      ['clock', '5 منٹ کا حصار', 'صبح، شام اور سونے کی دعائیں، آواز اور گنتی کے ساتھ', 'fn:TaqweemHisaar.open'],
      ['tasbeeh', 'تسبیح اور درود', 'آواز اور ہدف کے ساتھ گنتی', 'sec:secTasbeeh'],
      ['names', 'اسماء الحسنیٰ', 'اللہ کے 99 نام، معنی کے ساتھ', 'fn:TaqweemNames.open'],
      ['naat', 'نعت و سلام', 'حمد، نعت اور سلام', 'clk:[data-naat]'],
      ['dars', 'علما کے بیانات', '19 موضوعات، 85 ویڈیو بیانات، ہر ایک کی تفصیل کے ساتھ', 'clk:[data-bayan]'],
      ['today', 'آج کی آیت و حدیث', 'روزانہ ایک آیت یا حدیث', 'clk:[data-dpop]'],
      ['card', 'آیت / حدیث کارڈ', 'واٹس ایپ کے لیے تصویر بنائیں', 'fn:TaqweemPlus.card']]],
    ['ہجری سال اور عبادات', [
      ['table', 'ہجری تقویم', 'اسلامی ایام اور نفلی روزے', 'tab:cal'],
      ['moon', 'رمضان', 'آمد کی گنتی، تیاری، روزانہ کے اعمال، 30 دن کا چارٹ اور رہنمائی', 'clk:[data-ramadan]'],
      ['moon', 'روزوں کا ٹریکر', 'رکھے ہوئے اور قضا روزے', 'sec:secRoza'],
      ['kaaba', 'عمرہ و حج', 'قدم بہ قدم رہنمائی', 'fn:TaqweemUmrah.open'],
      ['zakat', 'زکوٰۃ', 'سونا، چاندی، نقد اور مال کا حساب', 'sec:secZakat'],
      ['quiz', 'خاندانی کوئز', 'گھر والوں کے ساتھ اسلامی سوالات', 'fn:TaqweemPlus.quiz']]],
    ['آپ کی پسند', [
      ['gear', 'تھیم اور سائز', 'پانچ رنگ اور بڑی لکھائی', 'sec:secSet'],
      ['phone', 'ہوم اسکرین ویجٹ', 'ایپ کھولے بغیر اگلی نماز (اینڈرائیڈ)', 'sec:secSet']]]
  ];
  var CR = ["Faisal Mosque islamabad 07, by Fawad4real (CC BY-SA 4.0) https://commons.wikimedia.org/w/index.php?curid=72778890", "National Faisal Mosque Islamabad, by Marsmux (CC BY-SA 4.0) https://commons.wikimedia.org/w/index.php?curid=89324611", "Faisal Mosque, Islamabad, Pakistan, by Ahmad Haq (CC BY-SA 4.0) https://commons.wikimedia.org/w/index.php?curid=43343063", "Silhouette of the New Mosque in Istanbul, by Vladimir Pankratov (CC BY-SA 4.0) https://commons.wikimedia.org/w/index.php?curid=138755557", "Faisal Mosque islamabad 17, by Fawad4real (CC BY-SA 4.0) https://commons.wikimedia.org/w/index.php?curid=72778903", "The Kaaba during Hajj (edited), by Adli Wahid (CC BY-SA 4.0) https://commons.wikimedia.org/w/index.php?curid=156716218", "Kaaba, Never still, by omar_chatriwala (CC BY 2.0) https://commons.wikimedia.org/w/index.php?curid=8377199", "Moon Night, by Stephen Rahn (CC0 / public domain) https://stocksnap.io/photo/moon-night-5RWWYSROSK", "Badshahi Mosque, Lahore., by Kamran Aslam (CC BY-SA 4.0) https://commons.wikimedia.org/w/index.php?curid=34544946", "Medium shot of the Green Dome at The Prophet's Mosque (Al Masjid-e-Nabawi), by TheHadiRahim (CC0 / public domain) https://commons.wikimedia.org/w/index.php?curid=187047338", "Wide shot of the Green Dome at The Prophet's Mosque (Al Masjid-e-Nabawi), by TheHadiRahim (CC0 / public domain) https://commons.wikimedia.org/w/index.php?curid=187047337", "'By @ibneAzhar'-Badshahi Mosque-Lahore-Pakistan (295), by Ibnazhar (CC BY-SA 3.0) https://commons.wikimedia.org/w/index.php?curid=35383628"];
  var ab = null;
  function run(a) {
    var i = a.indexOf(':'), k = a.slice(0, i), v = a.slice(i + 1), n;
    if (ab) ab.hidden = true;
    if (k === 'tab') { n = $('#nav [data-tab="' + v + '"]'); if (n) n.click(); } else if (k === 'sec') {
      n = $('#nav [data-tab="more"]'); if (n) n.click();
      n = document.getElementById(v); if (n) { n.open = true; n.scrollIntoView(); }
    } else if (k === 'clk') { n = $('#tab-home ' + v) || $('#mTiles ' + v); if (n) n.click(); } else {
      var p = v.split('.'); if (window[p[0]] && window[p[0]][p[1]]) window[p[0]][p[1]]();
    }
  }
  /* date of the last update, and when this version came to this phone */
  var UM = ['جنوری', 'فروری', 'مارچ', 'اپریل', 'مئی', 'جون', 'جولائی', 'اگست', 'ستمبر', 'اکتوبر', 'نومبر', 'دسمبر'], NB = window.SMAA_BUILD || 0;
  var NW = [['2027-01-01', ['نیا: 5 منٹ کا حصار، صبح، شام اور سونے کی دعائیں آواز اور گنتی کے ساتھ', 'بیانات میں ڈاکٹر اسرار احمد اور پروفیسر عرفان احمد، 8 نئے موضوعات اور ہر بیان کی تفصیل', 'پورے ایپ میں ہندسے اب 123 کی شکل میں']], ['2026-12-30', ['ایپ کے اچانک بند ہونے کی ایک بڑی وجہ دور کر دی گئی', 'ایپ کھلتے ہی بند ہونے کی اصل وجہ (الارم کی حد) ختم کر دی گئی', 'اذان کے الارم اب زیادہ پکے ہیں، پرانے وقت کی اذان نہیں بجے گی']], ['2026-12-29', ['تلاوت کی بڑی اسکرین پر دو نئے بٹن: اردو آواز اور اردو لکھائی']], ['2026-12-28', ['حدیث کی 7 مکمل کتابیں ایپ کے اندر: 36 ہزار سے زائد احادیث، نمبر، ترجمہ اور تلاش کے ساتھ', 'سیرت النبی ﷺ، الفاروق اور دوسری کتابیں بھی ایپ کے اندر کھلتی ہیں', 'احادیث میں حدیث نمبر، اور 46 نئی منتخب احادیث', 'درسِ قرآن اب AI کے بغیر خود تیار: 29 موضوع، تفسیر ابنِ کثیر اور لفظی ترجمہ', 'فون کا بیک بٹن اب اسکرین بند کرتا ہے، ایپ نہیں']], ['2026-12-27', ['رمضان کی گنتی: دن، گھنٹے، منٹ اور سیکنڈ ہوم پر', 'رمضان کی تیاری کی فہرست، نشان لگائیں اور تیاری دیکھیں']], ['2026-12-26', ['ایپ کھلنے کا مسئلہ حل: فون کا WebView اپڈیٹ ہو رہا ہو تو ایپ انتظار کر کے خود کھل جاتی ہے', 'کوئی خرابی ہو تو ایپ خود اپنی مرمت کر لیتی ہے، ریکارڈ محفوظ رہتا ہے']], ['2026-12-24', ['آخری اپ ڈیٹ کی تاریخ اور نئی چیزوں کی فہرست']], ['2026-12-23', ['نعت کی فہرست ترتیب سے، کوئی نعت دو بار نہیں، نعت خواں چننے کا اختیار', 'تلاوت میں عربی، ترجمہ اور آواز ایک ساتھ، بڑی اسکرین']]];
  function dday(t) { var d = new Date(t); return ur(d.getDate()) + ' ' + UM[d.getMonth()] + ' ' + ur(d.getFullYear()); }
  var vr = store('ver'); if (!vr || vr.n !== NB) { vr = { n: NB, t: Date.now() }; store('ver', vr); }
  function updHtml() {
    var d = new Date(vr.t), H = d.getHours(), m = d.getMinutes(), r = function (a, b) { return '<p class="ab-u"><span>' + a + '</span><b>' + b + '</b></p>'; };
    return '<div class="ab-g">آخری اپ ڈیٹ</div><div class="ab-ub">' + r('تاریخ', dday((window.SMAA_DATE || NW[0][0]) + 'T12:00:00')) + (NB ? r('ورژن', ur(NB)) + '<p class="ab-u" id="abApp" style="display:none"><span>انسٹال شدہ ایپ</span><b></b></p>' : '') + r('اس فون پر', dday(vr.t) + '، ' + (H < 4 ? 'رات ' : H < 12 ? 'صبح ' : H < 16 ? 'دوپہر ' : H < 19 ? 'شام ' : 'رات ') + ur((H % 12 || 12) + ':' + (m < 10 ? '0' : '') + m)) + '</div>' +
      '<details class="ab-c"><summary>نیا کیا ہے</summary>' + NW.map(function (n) { return '<p class="ab-n"><b>' + dday(n[0] + 'T12:00:00') + '</b><br>' + n[1].join('<br>') + '</p>'; }).join('') + '</details>';
  }
  function openAbout() {
    if (!ab) {
      ab = document.createElement('div'); ab.id = 'xabout'; ab.className = 'xov'; ab.setAttribute('role', 'dialog'); ab.setAttribute('aria-label', 'ایپ کا تعارف');
      ab.innerHTML = '<button class="back" data-abx aria-label="واپس"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>واپس</button>' +
        '<div class="hl"><div class="ab-hero"><b>تقویم</b><span>نماز، قرآن، دعا اور ہجری تاریخ، ایک ہی مفت ایپ میں</span><span>کوئی اشتہار نہیں · کوئی اکاؤنٹ نہیں</span></div>' +
        '<button class="btn ghost" data-abi style="margin-top:10px">مختصر تعارف دیکھیں</button>' + updHtml() +
        AB.map(function (g) {
          return '<div class="ab-g">' + g[0] + '</div>' + g[1].map(function (x) { return '<button class="ab-i" data-abgo="' + x[3] + '">' + ic(x[0]) + '<div><b>' + x[1] + '</b><small>' + x[2] + '</small></div><em aria-hidden="true">‹</em></button>'; }).join('');
        }).join('') + '<p class="hint">اوقات حساب سے نکلتے ہیں، احتیاطاً مقامی جنتری سے ملا لیں۔ مسائل میں کسی عالم سے رہنمائی لیں۔</p><details class="ab-c"><summary>تصاویر کے حوالے</summary>' + CR.map(function (c) { return '<p>' + c + '</p>'; }).join('') + '<p>Photos were cropped and resized.</p></details><div class="credit">Developed by SMAA</div></div>';
      ($('#app') || document.body).appendChild(ab);
      try { window.Capacitor.Plugins.Upd.api().then(function (v) { var n = $('#abApp', ab); if (n && v.app) { n.lastChild.textContent = ur(v.app); n.style.display = ''; } }).catch(function () { /* older app */ }); } catch (e) { /* browser */ }
      ab.addEventListener('click', function (e) {
        if (e.target.closest('[data-abx]')) { ab.hidden = true; return; }
        if (e.target.closest('[data-abi]')) { openIntro(); return; }
        var b = e.target.closest('[data-abgo]'); if (b) run(b.dataset.abgo);
      });
    }
    ab.hidden = false;
    var h = $('.hl', ab); if (h) h.scrollTop = 0;
    ab.scrollTop = 0;
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-about]')) openAbout(); });
  window.TaqweemIntro = { open: openIntro, about: openAbout, sky: sky, list: AB, run: run };

  /* new users see the slides once; people who already use the app get a small card instead */
  var used = false;
  try { used = !!(localStorage.getItem('taqweem.loc') || localStorage.getItem('taqweem.trk') || localStorage.getItem('taqweem.dpopday')); } catch (e) { /* storage off */ }
  if (!store('introseen')) {
    if (!used) openIntro();
    else {
      var q = $('.hquick'), c = document.createElement('button'); c.className = 'hintro'; c.setAttribute('data-about', '1');
      c.innerHTML = ic('info') + '<div style="flex:1"><b>تقویم میں کیا کیا ہے؟</b><small>تمام سہولتیں ایک صفحے پر دیکھیں</small></div>';
      c.addEventListener('click', function () { store('introseen', 1); setTimeout(function () { c.remove(); }, 400); });
      if (q) q.parentNode.insertBefore(c, q.nextSibling);
      ask();
    }
  } else ask();

  /* the long reading files (Seerat, Umrah) load after the first screen is up */
  function late(list) { list.forEach(function (n) { var s = document.createElement('script'); s.src = n + '.js'; s.async = false; document.body.appendChild(s); }); }
  setTimeout(function () {
    late(['seerat-data', 'seerat-detail', 'seerat-detail-a1', 'seerat-detail-a2', 'seerat-detail-s1', 'seerat-detail-s2', 'seerat-detail-h1', 'seerat', 'umrah-data', 'umrah']);
    ['h-qibla', 'h-recite', 'h-prayer', 'h-cal'].forEach(function (id) { var h = document.getElementById(id), s = h && h.closest('section, .tab, [role=tabpanel]'), m = s && s.querySelector('.pban'); if (m) { m.loading = 'eager'; m.decoding = 'sync'; } });
  }, 700);
})();
