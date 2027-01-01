/* Taqweem: the 5 minute hisaar. Five short sets of daily duas, read one by one with a counter and sound.
   Quran text comes from the bundled Quran files. Sound: verses by Shaikh Mishary Alafasy (everyayah.com), duas from Hisnul Muslim
   (hisnmuslim.com). A recording is fetched once and then stays on the phone. A dua is written as long as its recording reads it;
   the evening dua has no recording of its own (the recording reads the morning words), so it has no sound. */
(function () {
  'use strict';
  var D = window.TaqweemDaily, T = window.TaqweemTimes; if (!D) return;
  var HM = 'https://www.hisnmuslim.com/audio/ar/', EA = 'https://everyayah.com/data/Alafasy_128kbps/', BOX = 'taqweem-dua-audio';
  var BIS = 'بِسْمِ اللَّهِ الرَّحْمَنِ الرَّحِيمِ';
  function p3(n) { return ('00' + n).slice(-3); }
  function ay(s, a, b) { var l = []; for (; a <= b; a++) l.push(EA + p3(s) + p3(a) + '.mp3'); return l; }
  var QUL = [EA + '001001.mp3'].concat(ay(112, 1, 4), [EA + '001001.mp3'], ay(113, 1, 5), [EA + '001001.mp3'], ay(114, 1, 6));
  function kursi(src) { return { t: 'آیۃ الکرسی', q: [[2, 255, 255]], n: 1, src: 'سورۃ البقرۃ 2:255 · ' + src, au: ay(2, 255, 255) }; }
  function quls(src) { return { t: 'تین قل: اخلاص، فلق، ناس', q: [[112, 1, 4], [113, 1, 5], [114, 1, 6]], bis: 1, n: 3, src: src, au: QUL }; }
  var SAYYID = { t: 'سید الاستغفار', ar: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
    ur: 'اے اللہ! تو میرا رب ہے، تیرے سوا کوئی معبود نہیں۔ تو نے مجھے پیدا کیا اور میں تیرا بندہ ہوں، اور اپنی طاقت بھر تیرے عہد اور وعدے پر قائم ہوں۔ میں اپنے کیے کی برائی سے تیری پناہ مانگتا ہوں۔ مجھ پر تیری نعمتوں کا اقرار کرتا ہوں اور اپنے گناہ کا بھی اقرار کرتا ہوں، پس مجھے بخش دے، کیونکہ تیرے سوا کوئی گناہ نہیں بخشتا۔', n: 1, src: 'صحیح بخاری 6306', au: [HM + '79.mp3'] };
  var ZARAR = { t: 'نقصان سے حفاظت', ar: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ', ur: 'اللہ کے نام سے، جس کے نام کے ساتھ زمین و آسمان میں کوئی چیز نقصان نہیں پہنچا سکتی، اور وہ سننے والا جاننے والا ہے۔', n: 3, src: 'ابو داؤد 5088، ترمذی 3388', au: [HM + '86.mp3'] };
  var UR2 = 'اور بادشاہی اللہ ہی کی ہے، تمام تعریف اللہ کے لیے ہے۔ اللہ کے سوا کوئی معبود نہیں، وہ اکیلا ہے، اس کا کوئی شریک نہیں۔ اسی کی بادشاہی ہے، اسی کی تعریف ہے اور وہ ہر چیز پر قادر ہے۔ اے میرے رب! ';
  var UR3 = ' اے میرے رب! میں سستی اور بڑھاپے کی خرابی سے تیری پناہ مانگتا ہوں۔ اے میرے رب! میں آگ کے عذاب اور قبر کے عذاب سے تیری پناہ مانگتا ہوں۔';
  var AR2 = ' لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، رَبِّ أَسْأَلُكَ خَيْرَ مَا فِي ';
  var AR3 = '، رَبِّ أَعُوذُ بِكَ مِنَ الْكَسَلِ وَسُوءِ الْكِبَرِ، رَبِّ أَعُوذُ بِكَ مِنْ عَذَابٍ فِي النَّارِ وَعَذَابٍ فِي الْقَبْرِ';
  var S = [
    { k: 'subh', t: 'صبح کا حصار', w: 'فجر کے بعد، دن کی شروعات اللہ کی پناہ میں', m: 5, ic: '<circle cx="12" cy="12" r="4.5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19"/>', d: 'آیۃ الکرسی، تین قل اور صبح کی دعائیں', L: [
      kursi('نماز کے بعد بھی (نسائی)'), quls('ابو داؤد 5082، ترمذی 3575 · صبح و شام 3 بار'),
      { t: 'صبح کی دعا', ar: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ' + AR2 + 'هَذَا الْيَوْمِ وَخَيْرَ مَا بَعْدَهُ، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذَا الْيَوْمِ وَشَرِّ مَا بَعْدَهُ' + AR3, ur: 'ہم نے صبح کی ' + UR2 + 'میں تجھ سے اس دن کی اور اس کے بعد کی بھلائی مانگتا ہوں، اور اس دن اور اس کے بعد کے شر سے تیری پناہ مانگتا ہوں۔' + UR3, n: 1, src: 'صحیح مسلم 2723', au: [HM + '77.mp3'] },
      SAYYID, ZARAR] },
    { k: 'sham', t: 'شام کی پناہ', w: 'عصر یا مغرب کے بعد، رات شروع ہونے سے پہلے', m: 5, ic: '<path d="M3 18h18M6 14a6 6 0 0112 0M12 3v3M4 8l2 1.5M20 8l-2 1.5"/>', d: 'آیۃ الکرسی، تین قل اور شام کی دعائیں', L: [
      kursi('نماز کے بعد بھی (نسائی)'), quls('ابو داؤد 5082، ترمذی 3575 · صبح و شام 3 بار'),
      { t: 'شام کی دعا', ar: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ' + AR2 + 'هَذِهِ اللَّيْلَةِ وَخَيْرَ مَا بَعْدَهَا، وَأَعُوذُ بِكَ مِنْ شَرِّ مَا فِي هَذِهِ اللَّيْلَةِ وَشَرِّ مَا بَعْدَهَا' + AR3, ur: 'ہم نے شام کی ' + UR2 + 'میں تجھ سے اس رات کی اور اس کے بعد کی بھلائی مانگتا ہوں، اور اس رات اور اس کے بعد کے شر سے تیری پناہ مانگتا ہوں۔' + UR3, n: 1, src: 'صحیح مسلم 2723' },
      SAYYID, ZARAR,
      { t: 'ہر شر سے پناہ', ar: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', ur: 'میں اللہ کے پورے کلمات کی پناہ لیتا ہوں ہر اس چیز کے شر سے جو اس نے پیدا کی۔', n: 3, src: 'صحیح مسلم 2709 · شام میں 3 بار', au: [HM + '97.mp3'] }] },
    { k: 'neend', t: 'پرسکون نیند', w: 'بستر پر، سونے سے پہلے', m: 6, ic: '<path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z"/>', d: 'آیۃ الکرسی، تین قل، تسبیح اور سونے کی دعا', L: [
      kursi('سونے سے پہلے: صحیح بخاری 2311'),
      { t: 'سورۃ البقرۃ کی آخری 2 آیات', q: [[2, 285, 286]], n: 1, src: 'سورۃ البقرۃ 2:285-286 · صحیح بخاری 5009', au: ay(2, 285, 286) },
      quls('صحیح بخاری 5017 · ہتھیلیوں پر پھونک کر جسم پر پھیریں، 3 بار'),
      { t: 'تسبیحِ فاطمہؓ', ar: 'سُبْحَانَ اللَّهِ، الْحَمْدُ لِلَّهِ، اللَّهُ أَكْبَرُ', ur: 'اللہ پاک ہے (33 بار)، تمام تعریف اللہ کے لیے ہے (33 بار)، اللہ سب سے بڑا ہے (34 بار)۔', n: 100, tas: 1, src: 'صحیح بخاری 5362', au: [HM + '106.mp3'] },
      { t: 'عذاب سے حفاظت', ar: 'اللَّهُمَّ قِنِي عَذَابَكَ يَوْمَ تَبْعَثُ عِبَادَكَ', ur: 'اے اللہ! مجھے اپنے عذاب سے بچانا، جس دن تو اپنے بندوں کو اٹھائے گا۔', n: 3, src: 'ابو داؤد 5045 · دایاں ہاتھ رخسار کے نیچے رکھ کر', au: [HM + '104.mp3'] },
      { t: 'سونے کی دعا', ar: 'بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا', ur: 'اے اللہ! میں تیرے ہی نام سے مرتا (سوتا) اور جیتا (جاگتا) ہوں۔', n: 1, src: 'صحیح بخاری 6314', au: [HM + '105.mp3'] }] },
    { k: 'sukoon', t: 'دل کا سکون', w: 'پریشانی، فکر یا گھبراہٹ کے وقت', m: 1, ic: '<path d="M12 20s-8-5-8-10.5A4.5 4.5 0 0112 7a4.5 4.5 0 018 2.5C20 15 12 20 12 20z"/>', L: [
      { t: 'حضرت یونسؑ کی دعا', ar: 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ', ur: 'تیرے سوا کوئی معبود نہیں، تو پاک ہے، بے شک میں ہی ظلم کرنے والوں میں سے تھا۔', n: 1, src: 'سورۃ الانبیاء 21:87، ترمذی 3505', au: [HM + '124.mp3'] },
      { t: 'فکر اور غم سے پناہ', ar: 'اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ', ur: 'اے اللہ! میں فکر اور غم سے، بے بسی اور سستی سے، بخل اور بزدلی سے، قرض کے بوجھ اور لوگوں کے غلبے سے تیری پناہ مانگتا ہوں۔', n: 1, src: 'صحیح بخاری 6369', au: [HM + '121.mp3'] },
      { t: 'اللہ سے فریاد', ar: 'يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ', ur: 'اے زندہ! اے قائم رکھنے والے! میں تیری رحمت کے وسیلے سے فریاد کرتا ہوں، میرے سب کام سنوار دے اور مجھے پلک جھپکنے جتنا بھی میرے نفس کے حوالے نہ کر۔', n: 1, src: 'حصن المسلم بحوالہ مستدرک حاکم؛ پہلا حصہ ترمذی 3524', au: [HM + '88.mp3'] }] },
    { k: 'safar', t: 'گھر سے نکلتے وقت', w: 'دروازے پر، اور سفر کی سواری میں', m: 1, ic: '<path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/>', L: [
      { t: 'گھر سے نکلنے کی دعا', ar: 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', ur: 'اللہ کے نام سے، میں نے اللہ پر بھروسا کیا، اور گناہ سے بچنے کی طاقت اور نیکی کی توفیق اللہ ہی کی طرف سے ہے۔', n: 1, src: 'ابو داؤد 5095', au: [HM + '16.mp3'] },
      { t: 'سفر کی دعا', ar: 'اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالْخَلِيفَةُ فِي الْأَهْلِ، اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنْ وَعْثَاءِ السَّفَرِ، وَكَآبَةِ الْمَنْظَرِ، وَسُوءِ الْمُنْقَلَبِ فِي الْمَالِ وَالْأَهْلِ', ur: 'اللہ سب سے بڑا ہے (3 بار)۔ پاک ہے وہ ذات جس نے اسے ہمارے قابو میں کر دیا، حالانکہ ہم اسے قابو میں لانے والے نہ تھے، اور بے شک ہم اپنے رب کی طرف لوٹنے والے ہیں۔ اے اللہ! ہم اپنے اس سفر میں تجھ سے نیکی، تقویٰ اور وہ عمل مانگتے ہیں جس سے تو راضی ہو۔ اے اللہ! ہمارا یہ سفر آسان کر دے اور اس کی دوری لپیٹ دے۔ اے اللہ! تو ہی سفر میں ساتھی اور گھر والوں کا نگہبان ہے۔ اے اللہ! میں سفر کی مشقت، غمگین منظر، اور مال اور گھر والوں میں بری واپسی سے تیری پناہ مانگتا ہوں۔', n: 1, src: 'صحیح مسلم 1342 · واپسی پر یہی دعا، آخر میں: آيِبُونَ تَائِبُونَ عَابِدُونَ لِرَبِّنَا حَامِدُونَ', au: [HM + '207.mp3'] }] }
  ];
  var DAY = { subh: 1, sham: 1, neend: 1 }, box, body, ttl, home, st = null, direct = false, Q = null, wait = 0;
  function svg(p, z) { return '<svg width="' + (z || 26) + '" height="' + (z || 26) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + p + '</svg>'; }
  var TICK = '<path d="M5 12.5l4.5 4.5L19 7.5"/>';
  function set(k) { for (var i = 0; i < S.length; i++) if (S[i].k === k) return S[i]; return null; }
  function count(s) { return s.L.length + ' ' + (DAY[s.k] ? 'اذکار' : 'دعائیں'); }
  /* the night belongs to the day before until 4 */
  function dayKey(back) { var n = new Date(Date.now() - 4 * 36e5); n.setDate(n.getDate() - (back || 0)); return n.getFullYear() + '-' + (n.getMonth() + 1) + '-' + n.getDate(); }
  function log() { var l = D.store('hisaar'); return l && typeof l === 'object' ? l : {}; }
  function did(k, back) { return !!(log()[dayKey(back)] || {})[k]; }
  function mark(k) { var l = log(), o = {}, i, d; for (i = 0; i < 40; i++) { d = dayKey(i); if (l[d]) o[d] = l[d]; } d = dayKey(); o[d] = o[d] || {}; o[d][k] = 1; D.store('hisaar', o); }
  function now() {
    var n = new Date(), h = n.getHours() + n.getMinutes() / 60, t = T && T.dayTimes ? T.dayTimes(n) : null;
    function at(x, d) { return x && x.getHours ? x.getHours() + x.getMinutes() / 60 : d; }
    var f = at(t && t.fajr, 4.5), a = at(t && t.asr, 16), i = at(t && t.isha, 20); if (i < a) i = 24;
    return set(h >= f && h < a ? 'subh' : h >= a && h < i ? 'sham' : 'neend');
  }
  function week(k) { var h = '<div class="hswk"><span>پچھلے 7 دن</span>', i; for (i = 6; i >= 0; i--) h += '<i class="' + (did(k, i) ? 'on' : '') + '">' + (did(k, i) ? svg(TICK, 15) : '') + '</i>'; return h + '</div>'; }

  /* ---------- home card ---------- */
  function card() {
    var at = document.querySelector('#tab-home .hquick'), s = now(); if (!at) return;
    if (!home) { home = document.createElement('div'); home.id = 'hsCard'; at.parentNode.insertBefore(home, at); }
    home.innerHTML = '<button class="hsgo" data-hisaar="' + s.k + '"><i>' + svg(s.ic, 32) + '</i><span><b>' + s.t + '</b><small>' + s.d + '</small></span><u>' + (did(s.k) ? svg(TICK, 18) + 'مکمل' : s.m + ' منٹ') + '</u></button>' +
      '<div class="hsft"><span>' + (did(s.k) ? 'ماشاءاللہ، آج پڑھ لیا' : 'آج ابھی نہیں پڑھا') + '</span><button data-hisaar="all">سب حصار دیکھیں</button></div>';
  }

  /* ---------- sound ---------- */
  var au = new Audio(), run = 0, on = false, all = false, url = '';
  function fetchOne(u) {
    if (!window.caches || !window.fetch) return Promise.resolve(u);
    return caches.open(BOX).then(function (c) {
      return c.match(u).then(function (r) { return r || fetch(u).then(function (x) { if (!x.ok) throw new Error(x.status); return c.put(u, x.clone()).then(function () { return x; }, function () { return x; }); }); });
    }).then(function (r) { return r.blob(); }).then(function (b) { return URL.createObjectURL(b); });
  }
  function drop() { if (url) { try { URL.revokeObjectURL(url); } catch (e) { /* ignore */ } url = ''; } }
  function one(u, id) {
    return fetchOne(u).catch(function () { return u; }).then(function (src) {
      if (id !== run) { if (/^blob:/.test(src)) URL.revokeObjectURL(src); return null; }
      return new Promise(function (ok, bad) {
        drop(); if (/^blob:/.test(src)) url = src;
        au.onended = function () { ok(true); }; au.onerror = function () { bad(new Error('sound')); };
        au.src = src; var p = au.play(); if (p && p.catch) p.catch(function (e) { if (id === run) bad(e); });
      });
    });
  }
  function stop() { run++; on = false; au.onended = au.onerror = null; try { au.pause(); } catch (e) { /* ignore */ } paintSound(); }
  function paintSound() { if (!box) return; var b = box.querySelector('#hsPlay'), a = box.querySelector('#hsAll'); if (b) { b.textContent = on ? 'روکیں' : 'سنیں'; b.setAttribute('aria-pressed', on); } if (a) { a.textContent = all ? 'خودکار آواز بند کریں' : 'پورا حصار سنیں'; a.setAttribute('aria-pressed', all); } }
  function play() {
    var s = cur(); stop(); if (!s || !s.au) return;
    try { document.dispatchEvent(new CustomEvent('taqweem:quiet')); } catch (e) { /* other sound goes on */ }
    var id = run, i = 0; on = true; paintSound();
    (function nx() {
      if (id !== run) return;
      if (i >= s.au.length) { on = false; paintSound(); if (all && !s.tas) count1(); return; }
      one(s.au[i++], id).then(function (r) { if (r && id === run) nx(); }).catch(function () { if (id !== run) return; stop(); all = false; paintSound(); D.toast(navigator.onLine === false ? 'پہلی بار سننے کے لیے انٹرنیٹ چاہیے' : 'آواز نہیں چل سکی، دوبارہ کوشش کریں'); });
    })();
    var nxs = st.s.L[st.i + 1]; if (nxs && nxs.au) setTimeout(function () { if (id === run) nxs.au.slice(0, 3).forEach(function (u) { fetchOne(u).then(function (b) { if (/^blob:/.test(b)) URL.revokeObjectURL(b); }).catch(function () { /* later */ }); }); }, 1500);
  }
  function auto() { if (!all || !st || st.end) return; if (cur().au) play(); else { stop(); D.toast('اس دعا کی آواز نہیں ہے، پڑھ کر آگے بڑھیں'); } }

  /* ---------- screens ---------- */
  function make() {
    box = document.createElement('div'); box.id = 'hisaar'; box.className = 'xov'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', '5 منٹ کا حصار');
    box.innerHTML = '<button class="back" id="hsBack">' + '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>واپس</button><h1 id="hsT"></h1><div class="hl" id="hsB"></div><div id="hsF"></div>';
    document.querySelector('#naat').parentNode.appendChild(box);
    body = box.querySelector('#hsB'); ttl = box.querySelector('#hsT');
    box.addEventListener('click', click);
  }
  function foot(h) { box.querySelector('#hsF').innerHTML = h; }
  function list() {
    st = null; var n = now(); ttl.textContent = '5 منٹ کا حصار';
    body.innerHTML = '<p class="hssub">روز کی دعائیں، ایک جگہ</p>' + S.map(function (s) {
      return '<button class="hsset' + (s === n ? ' now' : '') + '" data-hs="' + s.k + '"><i>' + svg(s.ic) + '</i><span><b>' + s.t + '</b><em>' + s.w + '</em><small>' + count(s) + (did(s.k) ? ' · آج پڑھ لیا ✓' : s === n ? ' · ابھی کا وقت' : '') + '</small></span><u>' + s.m + ' منٹ</u></button>';
    }).join('') + '<p class="hnote">آواز: قرآن کی آیات شیخ مشاری العفاسی، دعائیں حصن المسلم۔ پہلی بار سننے کے لیے انٹرنیٹ چاہیے، پھر آواز فون میں رہتی ہے۔</p>';
    foot(''); body.scrollTop = 0;
  }
  function cur() { return st && st.s.L[st.i]; }
  function start(k) { stop(); all = false; st = { s: set(k), i: 0, c: 0, end: false }; step(); }
  function text(s) {
    if (!s.q) return { ar: D.esc(s.ar), ur: D.esc(s.ur) };
    if (!Q) return { ar: 'متن لوڈ ہو رہا ہے…', ur: '' };
    var a = [], u = []; s.q.forEach(function (r) { var x = D.ayat(Q, r); a.push((s.bis ? '<span class="hsbis">' + BIS + '</span>' : '') + D.esc(x.ar)); u.push(D.esc(x.ur)); });
    return { ar: a.join('<br>'), ur: u.join('<br>') };
  }
  function step() {
    var s = cur(), L = st.s.L, x = text(s), tr = D.store('hstr') !== false; clearTimeout(wait);
    ttl.textContent = st.s.t;
    body.innerHTML = '<div class="hsbar">' + L.map(function (o, i) { return '<i class="' + (i <= st.i ? 'on' : '') + '"></i>'; }).join('') + '</div><p class="hssub">' + L.length + ' میں سے ' + (st.i + 1) + ' · ' + s.t + '</p>' +
      '<div class="hsar' + (x.ar.length < 190 ? ' big' : '') + '">' + x.ar + '</div>' + (tr ? '<div class="hsur">' + x.ur + '</div>' : '') + '<p class="hssrc">' + D.esc(s.src) + '</p>' +
      (s.n > 1 ? '<button class="hscnt" id="hsCnt"></button>' : '');
    foot('<div class="hsbt">' + (s.au ? '<button id="hsPlay"></button>' : '') + '<button class="go" id="hsNext">' + (st.i < L.length - 1 ? (s.n > 1 ? 'اگلی دعا' : 'پڑھ لی، اگلی') : 'مکمل') + '</button><button id="hsTr">' + (tr ? 'ترجمہ چھپائیں' : 'ترجمہ') + '</button></div><button class="hsall" id="hsAll"></button>');
    paintCnt(); paintSound(); body.scrollTop = 0;
  }
  function paintCnt() {
    var b = box.querySelector('#hsCnt'), s = cur(), c = st.c, n = s.n, w = ''; if (!b) return;
    if (s.tas) { var p = c < 33 ? 0 : c < 66 ? 1 : 2; w = '<em>' + ['سُبْحَانَ اللَّهِ', 'الْحَمْدُ لِلَّهِ', 'اللَّهُ أَكْبَرُ'][p] + '</em>'; c = c - 33 * p; n = p === 2 ? 34 : 33; }
    b.innerHTML = w + '<b><bdi dir="ltr">' + c + ' / ' + n + '</bdi></b><small>ہر بار یہاں دبائیں</small>'; b.setAttribute('aria-label', c + ' / ' + n);
  }
  function count1() {
    var s = cur(); if (!s || st.end || st.c >= s.n) return;
    st.c++; try { if (navigator.vibrate) navigator.vibrate(s.tas && (st.c === 33 || st.c === 66) ? 120 : 20); } catch (e) { /* ignore */ }
    paintCnt();
    if (st.c >= s.n) { clearTimeout(wait); wait = setTimeout(next, s.n > 1 ? 450 : 700); } else if (all && !s.tas && !on) play();
  }
  function next() {
    clearTimeout(wait); stop(); if (!st || st.end) return;
    if (st.i < st.s.L.length - 1) { st.i++; st.c = 0; step(); auto(); } else done();
  }
  function done() {
    st.end = true; all = false; mark(st.s.k); card();
    body.innerHTML = '<div class="hsend"><i>' + svg(TICK, 46) + '</i><b>ماشاءاللہ</b><p>' + st.s.t + ': مکمل۔ اللہ قبول فرمائے۔</p>' + (DAY[st.s.k] ? week(st.s.k) : '') + '</div>';
    foot('<div class="hsbt"><button class="go" id="hsShut">ٹھیک ہے</button></div>'); body.scrollTop = 0;
  }
  function shut() { clearTimeout(wait); stop(); all = false; st = null; box.hidden = true; body.textContent = ''; foot(''); card(); }
  function open(k) {
    if (!box) make(); box.hidden = false; direct = !!set(k);
    if (direct) start(k); else list();
    if (!Q) D.loadQ().then(function (q) { Q = q; if (st && !st.end && cur().q) { var c = st.c; step(); st.c = c; paintCnt(); } }).catch(function () { /* the duas still open */ });
  }
  function click(e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.id === 'hsBack') { if (st && !direct) { clearTimeout(wait); stop(); all = false; list(); } else shut(); }
    else if (b.id === 'hsShut') shut();
    else if (b.dataset.hs) start(b.dataset.hs);
    else if (b.id === 'hsNext') next();
    else if (b.id === 'hsCnt') count1();
    else if (b.id === 'hsPlay') { if (on) { all = false; stop(); } else play(); }
    else if (b.id === 'hsAll') { if (all) { all = false; stop(); } else { all = true; paintSound(); auto(); } }
    else if (b.id === 'hsTr') { D.store('hstr', D.store('hstr') === false); var c = st.c, w = on; step(); st.c = c; paintCnt(); if (w) paintSound(); }
  }
  document.addEventListener('visibilitychange', function () { if (!document.hidden) card(); });
  document.addEventListener('click', function (e) { var b = e.target.closest && e.target.closest('[data-hisaar]'); if (b) open(b.getAttribute('data-hisaar')); });
  card(); setInterval(card, 60000);
  window.TaqweemHisaar = { open: open, sets: S, now: now };
})();
