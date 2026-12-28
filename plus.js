/* Taqweem plus: Quran and hadith search, card maker (any ayat, hadith or own text) and the family quiz.
   Everything runs on the phone from the bundled Quran, hadith and seerat files. */
(function () {
  'use strict';
  var Core = window.TaqweemCore, Data = window.TaqweemData, D = window.TaqweemDaily;
  if (!Core || !Data || !D) return;
  var ur = D.ur, esc = D.esc, store = D.store, toast = D.toast;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  var HD = function () { return window.HADITH || []; };
  var HT = function () { return window.HADITH_TOPICS || {}; };
  var SUR = Data.SURAHS;

  /* ---------- helpers ---------- */
  function norm(s) {
    return String(s).replace(/[ً-ٰٟۖ-ۭـ​-‏⁦-⁩]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[يىیۓے]/g, 'ی').replace(/[كک]/g, 'ک').replace(/[ةۃھه]/g, 'ہ').replace(/[ؤ]/g, 'و').replace(/\s+/g, ' ').trim().toLowerCase();
  }
  /* normalised text plus a map back to the original characters (for highlighting) */
  function nmap(s) {
    var t = '', idx = [];
    for (var i = 0; i < s.length; i++) { var n = norm(s.charAt(i)); if (n === '' && s.charAt(i) !== ' ') continue; if (s.charAt(i) === ' ' && t.slice(-1) === ' ') continue; t += (n === '' ? ' ' : n); for (var k = 0; k < (n === '' ? 1 : n.length); k++) idx.push(i); }
    return { t: t, idx: idx };
  }
  function highlight(text, terms) {
    var m = nmap(text), marks = [];
    terms.forEach(function (w) { if (!w) return; var p = 0, i; while ((i = m.t.indexOf(w, p)) >= 0) { marks.push([m.idx[i], m.idx[i + w.length - 1] + 1]); p = i + w.length; } });
    if (!marks.length) return esc(text);
    marks.sort(function (a, b) { return a[0] - b[0]; });
    var out = '', pos = 0;
    marks.forEach(function (r) { if (r[0] < pos) { if (r[1] > pos) { out += '<mark>' + esc(text.slice(pos, r[1])) + '</mark>'; pos = r[1]; } return; } out += esc(text.slice(pos, r[0])) + '<mark>' + esc(text.slice(r[0], r[1])) + '</mark>'; pos = r[1]; });
    return out + esc(text.slice(pos));
  }
  function pageOf(s, a) {
    var P = window.QPAGES || [], lo = 0, hi = P.length - 1, r = 0;
    while (lo <= hi) { var mid = (lo + hi) >> 1; if (P[mid][0] < s || (P[mid][0] === s && P[mid][1] <= a)) { r = mid; lo = mid + 1; } else hi = mid - 1; }
    return r + 1;
  }
  function refOf(s, a) { return 'سورۃ ' + SUR[s - 1][0] + ' · آیت ' + ur(a) + ' (' + ur(s) + ':' + ur(a) + ')'; }
  function copy(text) {
    if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('نقل کر لی گئی'); }).catch(function () { toast('نقل نہیں ہو سکی'); });
  }
  function overlay(id, title, bodyHtml) {
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div'); el.id = id; el.className = 'xov'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
      el.innerHTML = '<button class="back" data-xback aria-label="واپس"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>واپس</button><h1 style="margin:0;font-size:22px;line-height:2">' + title + '</h1>' + bodyHtml;
      (document.getElementById('app') || document.body).appendChild(el);
      $('[data-xback]', el).addEventListener('click', function () { el.hidden = true; if (id === 'xquiz') quizStop(); });
    }
    return el;
  }

  /* ================= SEARCH ================= */
  var TOPICS = [['صبر', 'صبر'], ['رزق', 'رزق روزی'], ['والدین', 'والدین ماں باپ'], ['توبہ', 'توبہ استغفار'], ['شکر', 'شکر'], ['نماز', 'نماز'], ['صدقہ', 'صدقہ زکوٰۃ خیرات'], ['علم', 'علم'], ['امانت', 'امانت'], ['عدل', 'انصاف عدل'], ['جنت', 'جنت'], ['دعا', 'دعا'], ['ایمان', 'ایمان'], ['تقویٰ', 'تقویٰ پرہیزگار']];
  var qIndex = null, hIndex = null, sst = { kind: 'all', q: '', limit: { q: 30, h: 30 } };
  function buildIndex() {
    return D.loadQ().then(function (q) {
      if (!qIndex) {
        qIndex = [];
        if (q) for (var s = 1; s <= 114; s++) { var urs = q.ur[s] || [], ars = q.ar[s] || []; for (var a = 1; a <= ars.length; a++) { var u = urs[a - 1] || '', ar = D.cleanAr(ars[a - 1], s, a); qIndex.push({ s: s, a: a, ar: ar, ur: u, nu: norm(u), na: norm(ar) }); } }
      }
      if (!hIndex || hIndex.n !== HD().length) { hIndex = HD().map(function (h, i) { return { i: i, nt: norm(h[1] + ' ' + h[2] + ' ' + h[3]) }; }); hIndex.n = HD().length; }
      return qIndex.length > 0;
    });
  }
  function matcher(raw) {
    /* words separated by spaces must all appear; chips can pass several alternatives (any one) */
    var words = norm(raw).split(' ').filter(Boolean);
    return { words: words, test: function (t) { return words.every(function (w) { return t.indexOf(w) >= 0; }); } };
  }
  function runSearch() {
    var box = $('#xsRes'), q = sst.q.trim(); if (!box) return;
    if (q.length < 2) { box.innerHTML = '<p class="hnote">دو یا زیادہ حروف لکھیں، یا اوپر سے کوئی موضوع چنیں۔ ایک سے زیادہ الفاظ لکھیں تو سب الفاظ والی آیات/احادیث دکھائی جائیں گی۔</p>'; $('#xsCount').textContent = ''; return; }
    var alts = q.split('|'), ms = alts.map(matcher), terms = []; ms.forEach(function (m) { terms = terms.concat(m.words); });
    var qr = [], hr = [];
    if (sst.kind !== 'h') qr = qIndex.filter(function (r) { return ms.some(function (m) { return m.words.length && (m.test(r.nu) || m.test(r.na)); }); });
    if (sst.kind !== 'q') hr = hIndex.filter(function (r) { return ms.some(function (m) { return m.words.length && m.test(r.nt); }); });
    $('#xsCount').textContent = '(' + ur(qr.length + hr.length) + ')';
    var html = '';
    function more(key, total) { return total > sst.limit[key] ? '<button class="btn ghost" data-xmore="' + key + '" style="margin-top:10px">مزید دکھائیں (' + ur(total - sst.limit[key]) + ')</button>' : ''; }
    if (hr.length) {
      html += '<h2 class="hs" style="margin:14px 4px 0;font-size:17px">احادیث (' + ur(hr.length) + ')</h2>';
      html += hr.slice(0, sst.limit.h).map(function (r) {
        var h = HD()[r.i];
        return '<div class="hcard"><div class="ht"><span>' + (HT()[h[0]] || '') + '</span><span></span></div><div class="har">' + esc(h[1]) + '</div><div class="hur">' + highlight(h[2], terms) + '</div><div class="hs">' + esc(h[3]) + '</div><div class="hact"><button data-xhcard="' + r.i + '">🖼️ کارڈ</button><button data-xhcopy="' + r.i + '">نقل</button><button data-xhopen="' + r.i + '">احادیث میں</button></div></div>';
      }).join('') + more('h', hr.length);
    }
    if (qr.length) {
      html += '<h2 class="hs" style="margin:14px 4px 0;font-size:17px">قرآن (' + ur(qr.length) + ')</h2>';
      html += qr.slice(0, sst.limit.q).map(function (r, k) {
        return '<div class="hcard"><div class="ht"><span>' + esc(refOf(r.s, r.a)) + '</span><span></span></div><div class="har">' + esc(r.ar) + '</div><div class="hur">' + highlight(r.ur, terms) + '</div><div class="hact"><button data-xqcard="' + r.s + ':' + r.a + '">🖼️ کارڈ</button><button data-xqcopy="' + r.s + ':' + r.a + '">نقل</button><button data-xqopen="' + r.s + ':' + r.a + '">قرآن میں کھولیں</button></div></div>';
      }).join('') + more('q', qr.length);
    }
    if (!html) html = '<p class="hnote">کوئی نتیجہ نہیں ملا۔ دوسرا لفظ آزمائیں (مثلاً "صبر" کے بجائے "صابر")، یا کم الفاظ لکھیں۔</p>';
    box.innerHTML = html + '<p class="hnote">ترجمہ و حوالہ مختصر ہے۔ مکمل تفصیل کے لیے مستند کتب اور اہلِ علم سے رجوع کریں۔</p>';
  }
  function openSearch(prefill) {
    var el = overlay('xsearch', 'قرآن و حدیث میں تلاش', '<div class="search" style="margin:4px 0 0"><input id="xsIn" type="search" placeholder="کوئی لفظ لکھیں: صبر، والدین، رزق…" autocomplete="off" aria-label="تلاش"></div>' +
      '<div class="htopics" id="xsKind"></div><div class="htopics" id="xsTop"></div><div class="hcount" style="color:var(--muted);font-size:13px;line-height:2">نتائج <span id="xsCount"></span></div><div class="hl" id="xsRes"></div>');
    if (!el._wired) {
      el._wired = true;
      var tm = 0;
      $('#xsIn').addEventListener('input', function () { clearTimeout(tm); var v = this.value; tm = setTimeout(function () { sst.q = v; sst.limit = { q: 30, h: 30 }; runSearch(); }, 180); });
      el.addEventListener('click', function (e) {
        var t = e.target.closest('[data-xk]'); if (t) { sst.kind = t.dataset.xk; sst.limit = { q: 30, h: 30 }; paintChips(); runSearch(); return; }
        t = e.target.closest('[data-xt]'); if (t) { sst.q = t.dataset.xt.split(' ').join(' | '); $('#xsIn').value = TOPICS[+t.dataset.xi][0]; sst.limit = { q: 30, h: 30 }; paintChips(); runSearch(); return; }
        t = e.target.closest('[data-xmore]'); if (t) { sst.limit[t.dataset.xmore] += 30; var y = $('#xsRes').scrollTop; runSearch(); $('#xsRes').scrollTop = y; return; }
        t = e.target.closest('[data-xhcard]'); if (t) { var h = HD()[+t.dataset.xhcard]; D.post({ label: 'حدیثِ مبارکہ', ar: h[1], ur: h[2], ref: h[3] }); return; }
        t = e.target.closest('[data-xhcopy]'); if (t) { var h2 = HD()[+t.dataset.xhcopy]; copy(h2[1] + '\n\n' + h2[2] + '\n\n— ' + h2[3] + '\n(تقویم، Developed by SMAA)'); return; }
        t = e.target.closest('[data-xhopen]'); if (t) { el.hidden = true; var b = document.querySelector('[data-hadith]'); if (b) b.click(); return; }
        t = e.target.closest('[data-xqcard],[data-xqcopy],[data-xqopen]'); if (t) {
          var ref = (t.dataset.xqcard || t.dataset.xqcopy || t.dataset.xqopen).split(':'), s = +ref[0], a = +ref[1], r = qIndex.filter(function (z) { return z.s === s && z.a === a; })[0]; if (!r) return;
          if (t.dataset.xqcard) D.post({ label: 'آیتِ قرآنی', ar: r.ar, ur: r.ur, ref: refOf(s, a) });
          else if (t.dataset.xqcopy) copy(r.ar + '\n\n' + r.ur + '\n\n— ' + refOf(s, a) + '\n(تقویم، Developed by SMAA)');
          else if (window.TaqweemMushaf) { el.hidden = true; window.TaqweemMushaf.go(pageOf(s, a)); }
        }
      });
    }
    function paintChips() {
      $('#xsKind').innerHTML = [['all', 'سب'], ['q', 'قرآن'], ['h', 'حدیث']].map(function (k) { return '<button data-xk="' + k[0] + '" aria-pressed="' + (sst.kind === k[0]) + '">' + k[1] + '</button>'; }).join('');
      $('#xsTop').innerHTML = TOPICS.map(function (t, i) { return '<button data-xt="' + t[1] + '" data-xi="' + i + '">' + t[0] + '</button>'; }).join('');
    }
    el.hidden = false; paintChips();
    $('#xsRes').innerHTML = '<p class="hnote">⏳ تلاش تیار ہو رہی ہے…</p>';
    buildIndex().then(function (ok) {
      if (!ok) { $('#xsRes').innerHTML = '<p class="hnote">قرآن کی فائل نہیں کھل سکی، صرف احادیث میں تلاش ہو گی۔</p>'; }
      if (prefill != null) { $('#xsIn').value = prefill; sst.q = prefill; }
      runSearch(); if (!ok) return; try { $('#xsIn').focus(); } catch (e) { /* ignore */ }
    });
  }

  /* ================= CARD MAKER ================= */
  var cm = { tab: 'q', s: 1, a: 1, b: 1, hq: '', pick: -1 };
  function openCardMaker() {
    var el = overlay('xcardmk', 'آیت / حدیث کارڈ', '<div class="htopics" id="cmTabs"></div><div class="hl" id="cmBody"></div>');
    if (!el._wired) {
      el._wired = true;
      el.addEventListener('click', function (e) {
        var t = e.target.closest('[data-cmt]'); if (t) { cm.tab = t.dataset.cmt; paintCm(); return; }
        t = e.target.closest('[data-cmh]'); if (t) { cm.pick = +t.dataset.cmh; paintCm(); return; }
        if (e.target.closest('#cmGo')) goCard();
      });
      el.addEventListener('input', function (e) {
        var t = e.target;
        if (t.id === 'cmS') { cm.s = +t.value; cm.a = 1; cm.b = 1; paintCm(); }
        else if (t.id === 'cmA') { cm.a = Math.max(1, +t.value || 1); if (cm.b < cm.a) cm.b = cm.a; }
        else if (t.id === 'cmB') { cm.b = Math.max(1, +t.value || 1); }
        else if (t.id === 'cmHq') { cm.hq = t.value; paintHList(); }
      });
    }
    el.hidden = false; paintCm();
  }
  function paintHList() {
    var box = $('#cmHl'); if (!box) return; var q = norm(cm.hq), n = 0;
    box.innerHTML = HD().map(function (h, i) {
      if (q && norm(h[1] + ' ' + h[2]).indexOf(q) < 0) return ''; if (++n > 40) return '';
      return '<button class="cmh' + (cm.pick === i ? ' on' : '') + '" data-cmh="' + i + '"><span>' + esc(h[2].slice(0, 90)) + (h[2].length > 90 ? '…' : '') + '</span><small>' + esc(h[3]) + '</small></button>';
    }).join('') || '<p class="hnote">کوئی حدیث نہیں ملی</p>';
  }
  function paintCm() {
    $('#cmTabs').innerHTML = [['q', 'آیتِ قرآنی'], ['h', 'حدیث'], ['t', 'اپنا متن']].map(function (k) { return '<button data-cmt="' + k[0] + '" aria-pressed="' + (cm.tab === k[0]) + '">' + k[1] + '</button>'; }).join('');
    var b = $('#cmBody'), h = '';
    if (cm.tab === 'q') {
      var max = SUR[cm.s - 1][2];
      h = '<div class="xf"><label>سورۃ</label><select id="cmS">' + SUR.map(function (s, i) { return '<option value="' + (i + 1) + '"' + (cm.s === i + 1 ? ' selected' : '') + '>' + ur(i + 1) + '. ' + s[0] + '</option>'; }).join('') + '</select></div>' +
        '<div class="xf two"><div><label>آیت سے</label><input id="cmA" type="number" min="1" max="' + max + '" value="' + cm.a + '"></div><div><label>آیت تک</label><input id="cmB" type="number" min="1" max="' + max + '" value="' + cm.b + '"></div></div><p class="hnote">اس سورۃ میں ' + ur(max) + ' آیات ہیں۔ لمبی عبارت ہو تو کارڈ پر حروف چھوٹے ہو جاتے ہیں، ۱ سے ۳ آیات بہتر رہتی ہیں۔</p>';
    } else if (cm.tab === 'h') {
      h = '<div class="search" style="margin:4px 0"><input id="cmHq" type="search" value="' + esc(cm.hq) + '" placeholder="حدیث تلاش کریں" autocomplete="off"></div><div id="cmHl" class="cmhl"></div>';
    } else {
      h = '<div class="xf"><label>عنوان (کارڈ کے اوپر)</label><input id="cmL" type="text" value="پیغام" maxlength="30"></div><div class="xf"><label>عربی (اختیاری)</label><textarea id="cmAr" rows="2" dir="rtl" style="font-family:var(--arabic)"></textarea></div><div class="xf"><label>اردو متن</label><textarea id="cmUr" rows="4" placeholder="یہاں اپنا پیغام، شعر یا دعا لکھیں"></textarea></div><div class="xf"><label>حوالہ (اختیاری)</label><input id="cmR" type="text" maxlength="60"></div>';
    }
    b.innerHTML = h + '<button class="btn" id="cmGo" style="margin-top:12px">🖼️ کارڈ بنائیں</button>';
    if (cm.tab === 'h') paintHList();
  }
  function goCard() {
    if (cm.tab === 'q') {
      D.loadQ().then(function (q) {
        if (!q) { toast('قرآن کی فائل نہیں کھلی'); return; }
        var max = SUR[cm.s - 1][2], a = Math.min(max, Math.max(1, cm.a)), b = Math.min(max, Math.max(a, cm.b)); if (b - a > 9) { b = a + 9; toast('زیادہ سے زیادہ ۱۰ آیات'); }
        var r = D.ayat(q, [cm.s, a, b]); D.post({ label: 'آیتِ قرآنی', ar: r.ar, ur: r.ur, ref: r.ref });
      });
    } else if (cm.tab === 'h') {
      if (cm.pick < 0) { toast('پہلے کوئی حدیث چنیں'); return; }
      var h = HD()[cm.pick]; D.post({ label: 'حدیثِ مبارکہ', ar: h[1], ur: h[2], ref: h[3] });
    } else {
      var ar = ($('#cmAr').value || '').trim(), u = ($('#cmUr').value || '').trim(); if (!ar && !u) { toast('کچھ متن لکھیں'); return; }
      D.post({ label: ($('#cmL').value || 'پیغام').trim(), ar: ar, ur: u, ref: ($('#cmR').value || '').trim() });
    }
  }

  /* ================= FAMILY QUIZ ================= */
  var BANK = [
    ['اسلام کے ارکان کتنے ہیں؟', '۵', ['۳', '۴', '۶'], 'کلمہ، نماز، زکوٰۃ، روزہ اور حج۔'],
    ['اسلام کا پہلا رکن کون سا ہے؟', 'کلمۂ شہادت', ['نماز', 'زکوٰۃ', 'حج'], 'اللہ کی وحدانیت اور محمد ﷺ کی رسالت کی گواہی۔'],
    ['فجر کی فرض رکعتیں کتنی ہیں؟', '۲', ['۳', '۴', '۱'], ''],
    ['مغرب کی فرض رکعتیں کتنی ہیں؟', '۳', ['۲', '۴', '۵'], ''],
    ['ظہر کی فرض رکعتیں کتنی ہیں؟', '۴', ['۲', '۳', '۶'], ''],
    ['قرآنِ مجید میں کل کتنی سورتیں ہیں؟', '۱۱۴', ['۱۱۰', '۱۲۰', '۱۰۰'], ''],
    ['قرآنِ مجید کتنے پاروں میں تقسیم ہے؟', '۳۰', ['۲۰', '۲۴', '۴۰'], ''],
    ['قرآن کی سب سے بڑی سورت کون سی ہے؟', 'البقرہ', ['آلِ عمران', 'النساء', 'الکہف'], 'سورۃ البقرہ میں ۲۸۶ آیات ہیں۔'],
    ['قرآن کی سب سے چھوٹی سورت کون سی ہے؟', 'الکوثر', ['الاخلاص', 'العصر', 'الناس'], 'اس میں صرف ۳ آیات ہیں۔'],
    ['قرآن کی آخری سورت کون سی ہے؟', 'الناس', ['الفلق', 'الاخلاص', 'النصر'], ''],
    ['پہلی وحی کس غار میں نازل ہوئی؟', 'غارِ حرا', ['غارِ ثور', 'غارِ احد', 'غارِ بدر'], ''],
    ['پہلی وحی کی پہلی آیت کون سی تھی؟', 'اِقْرَأْ', ['یٰسٓ', 'الحمدللہ', 'قُلْ'], 'سورۃ العلق کی ابتدائی آیات۔'],
    ['نبی ﷺ کی ولادت کس شہر میں ہوئی؟', 'مکہ مکرمہ', ['مدینہ منورہ', 'طائف', 'یروشلم'], ''],
    ['نبی ﷺ کی والدہ ماجدہ کا نام کیا تھا؟', 'حضرت آمنہ', ['حضرت خدیجہ', 'حضرت فاطمہ', 'حضرت حلیمہ'], ''],
    ['نبی ﷺ کے والد کا نام کیا تھا؟', 'حضرت عبداللہ', ['حضرت عبدالمطلب', 'حضرت ابوطالب', 'حضرت حمزہ'], ''],
    ['نبی ﷺ کی پہلی زوجہ کون تھیں؟', 'حضرت خدیجہ رضی اللہ عنہا', ['حضرت عائشہ', 'حضرت حفصہ', 'حضرت زینب'], ''],
    ['نبی ﷺ نے مکہ سے کس شہر کی طرف ہجرت کی؟', 'مدینہ منورہ', ['طائف', 'حبشہ', 'دمشق'], 'پہلے اس شہر کا نام یثرب تھا۔'],
    ['ہجرتِ مدینہ میں نبی ﷺ کے ساتھ کون تھے؟', 'حضرت ابوبکر صدیق', ['حضرت عمر', 'حضرت علی', 'حضرت بلال'], 'دونوں نے غارِ ثور میں پناہ لی تھی۔'],
    ['غزوۂ بدر کس مہینے میں ہوا؟', 'رمضان', ['شوال', 'محرم', 'ذوالحجہ'], '۲ ہجری، یومِ فرقان۔'],
    ['غزوۂ احد کس پہاڑ کے دامن میں ہوا؟', 'احد', ['ثور', 'حرا', 'نور'], ''],
    ['فتحِ مکہ کس ہجری سال میں ہوئی؟', '۸ ہجری', ['۲ ہجری', '۵ ہجری', '۱۰ ہجری'], ''],
    ['خلفائے راشدین میں پہلے خلیفہ کون تھے؟', 'حضرت ابوبکر صدیق', ['حضرت عمر', 'حضرت عثمان', 'حضرت علی'], ''],
    ['خلفائے راشدین میں تیسرے خلیفہ کون تھے؟', 'حضرت عثمان غنی', ['حضرت ابوبکر', 'حضرت عمر', 'حضرت علی'], 'ان کا لقب ذوالنورین ہے۔'],
    ['اسلام کے پہلے مؤذن کون تھے؟', 'حضرت بلال حبشی', ['حضرت ابوذر', 'حضرت سلمان', 'حضرت انس'], ''],
    ['ہجری سال کا پہلا مہینہ کون سا ہے؟', 'محرم', ['رمضان', 'رجب', 'ربیع الاول'], ''],
    ['رمضان ہجری سال کا کون سا مہینہ ہے؟', 'نواں', ['آٹھواں', 'دسواں', 'ساتواں'], ''],
    ['حج کس مہینے میں ہوتا ہے؟', 'ذوالحجہ', ['رمضان', 'شوال', 'محرم'], ''],
    ['عیدالفطر کس تاریخ کو ہوتی ہے؟', '۱ شوال', ['۱ رمضان', '۱۰ ذوالحجہ', '۱۲ ربیع الاول'], ''],
    ['عیدالاضحیٰ کس تاریخ کو ہوتی ہے؟', '۱۰ ذوالحجہ', ['۱ شوال', '۹ محرم', '۱۵ شعبان'], ''],
    ['زکوٰۃ کی شرح کتنی ہے؟', 'ڈھائی فیصد', ['ایک فیصد', 'پانچ فیصد', 'دس فیصد'], 'یعنی چالیسواں حصہ۔'],
    ['شبِ قدر کا ذکر کس سورت میں ہے؟', 'القدر', ['الدخان', 'البقرہ', 'الفجر'], ''],
    ['آیۃ الکرسی کس سورت میں ہے؟', 'البقرہ', ['آلِ عمران', 'النساء', 'یٰسٓ'], 'آیت نمبر ۲۵۵۔'],
    ['سورۃ الفاتحہ کی آیات کتنی ہیں؟', '۷', ['۵', '۶', '۸'], ''],
    ['سورۃ الاخلاص کی آیات کتنی ہیں؟', '۴', ['۳', '۵', '۶'], ''],
    ['سب سے پہلے نبی کون تھے؟', 'حضرت آدم علیہ السلام', ['حضرت نوح', 'حضرت ابراہیم', 'حضرت موسیٰ'], ''],
    ['آخری نبی کون ہیں؟', 'حضرت محمد ﷺ', ['حضرت عیسیٰ', 'حضرت موسیٰ', 'حضرت یحییٰ'], 'سورۃ الاحزاب: خاتم النبیین۔'],
    ['خانہ کعبہ کی تعمیر کن انبیاء نے کی؟', 'حضرت ابراہیم و اسماعیل علیہما السلام', ['حضرت نوح و ہود', 'حضرت موسیٰ و ہارون', 'حضرت داؤد و سلیمان'], ''],
    ['حضرت یوسف علیہ السلام کے والد کون تھے؟', 'حضرت یعقوب علیہ السلام', ['حضرت اسحاق', 'حضرت ابراہیم', 'حضرت نوح'], ''],
    ['کس نبی کو مچھلی نے نگلا؟', 'حضرت یونس علیہ السلام', ['حضرت ایوب', 'حضرت موسیٰ', 'حضرت ہود'], ''],
    ['کس نبی کے لیے آگ ٹھنڈی ہو گئی؟', 'حضرت ابراہیم علیہ السلام', ['حضرت نوح', 'حضرت یونس', 'حضرت صالح'], 'سورۃ الانبیاء۔'],
    ['زبور کس نبی پر نازل ہوئی؟', 'حضرت داؤد علیہ السلام', ['حضرت موسیٰ', 'حضرت عیسیٰ', 'حضرت سلیمان'], ''],
    ['تورات کس نبی پر نازل ہوئی؟', 'حضرت موسیٰ علیہ السلام', ['حضرت داؤد', 'حضرت عیسیٰ', 'حضرت ہارون'], ''],
    ['انجیل کس نبی پر نازل ہوئی؟', 'حضرت عیسیٰ علیہ السلام', ['حضرت موسیٰ', 'حضرت داؤد', 'حضرت یحییٰ'], ''],
    ['وحی لانے والے فرشتے کا نام کیا ہے؟', 'حضرت جبریل علیہ السلام', ['حضرت میکائیل', 'حضرت اسرافیل', 'حضرت عزرائیل'], ''],
    ['صور پھونکنے پر مقرر فرشتہ کون ہے؟', 'حضرت اسرافیل علیہ السلام', ['حضرت جبریل', 'حضرت میکائیل', 'منکر'], ''],
    ['ایمانِ مفصل میں کتنی چیزوں پر ایمان لانا ہے؟', '۷', ['۵', '۶', '۹'], 'اللہ، فرشتے، کتابیں، رسول، آخرت، تقدیر اور مرنے کے بعد اٹھایا جانا۔'],
    ['وضو کے فرائض کتنے ہیں؟', '۴', ['۳', '۵', '۶'], 'چہرہ دھونا، کہنیوں تک ہاتھ، سر کا مسح اور ٹخنوں تک پاؤں (سورۃ المائدہ ۶)۔'],
    ['پانی نہ ملنے پر طہارت کا کیا طریقہ ہے؟', 'تیمم', ['غسل', 'وضو', 'مسح'], ''],
    ['خانہ کعبہ کے طواف میں کتنے چکر ہوتے ہیں؟', '۷', ['۳', '۴', '۱۰'], ''],
    ['صفا و مروہ کی سعی میں کتنے چکر ہوتے ہیں؟', '۷', ['۵', '۹', '۳'], ''],
    ['یومِ عرفہ کس تاریخ کو ہوتا ہے؟', '۹ ذوالحجہ', ['۱۰ ذوالحجہ', '۸ ذوالحجہ', '۱ محرم'], ''],
    ['سورۃ الفیل کس واقعے کا ذکر کرتی ہے؟', 'ابرہہ اور ہاتھیوں کے لشکر کا', ['غزوۂ بدر کا', 'قومِ عاد کا', 'طوفانِ نوح کا'], ''],
    ['اصحابِ کہف کا ذکر کس سورت میں ہے؟', 'الکہف', ['الکوثر', 'یوسف', 'النمل'], 'جمعہ کے دن سورۃ الکہف پڑھنا مسنون ہے۔'],
    ['مسجدِ نبوی کس شہر میں ہے؟', 'مدینہ منورہ', ['مکہ مکرمہ', 'طائف', 'بیت المقدس'], ''],
    ['مسجدِ اقصیٰ کس شہر میں ہے؟', 'بیت المقدس (قدس)', ['مدینہ', 'مکہ', 'دمشق'], ''],
    ['ہجرت کے بعد مدینہ کے قریب پہلی مسجد کون سی بنی؟', 'مسجدِ قبا', ['مسجدِ نبوی', 'مسجدِ اقصیٰ', 'مسجدِ حرام'], ''],
    ['معراج میں امت کے لیے کیا تحفہ ملا؟', 'پانچ وقت کی نماز', ['زکوٰۃ', 'روزے', 'حج'], ''],
    ['حضرت علی رضی اللہ عنہ کی زوجہ کون تھیں؟', 'حضرت فاطمہ زہرا رضی اللہ عنہا', ['حضرت عائشہ', 'حضرت خدیجہ', 'حضرت زینب'], ''],
    ['قرآن کو کتابی صورت میں پہلے خلیفہ کے دور میں کس نے جمع کیا؟', 'حضرت زید بن ثابت', ['حضرت بلال', 'حضرت خالد بن ولید', 'حضرت حمزہ'], 'حضرت ابوبکر صدیق کے حکم سے۔'],
    ['ایامِ بیض کون سی تاریخیں ہیں؟', '۱۳، ۱۴، ۱۵', ['۱، ۲، ۳', '۹، ۱۰، ۱۱', '۲۷، ۲۸، ۲۹'], 'ہر ہجری مہینے کی ان تاریخوں کے روزے مسنون ہیں۔'],
    ['شوال کے مسنون روزے کتنے ہیں؟', '۶', ['۳', '۴', '۱۰'], ''],
    ['سورۃ النمل میں بسم اللہ کتنی بار آتی ہے؟', 'دو بار', ['ایک بار', 'تین بار', 'ایک بار بھی نہیں'], 'ایک سورت کے شروع میں اور ایک آیت ۳۰ میں۔'],
    ['کس سورت سے پہلے بسم اللہ نہیں لکھی جاتی؟', 'التوبہ', ['الانفال', 'یونس', 'الکہف'], '']
  ];
  function rngOf(seed) { var a = seed >>> 0; return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function shuffle(arr, rnd) { var a = arr.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(rnd() * (i + 1)), t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function pick(arr, n, rnd, not) { return shuffle(arr.filter(function (x) { return x !== not; }), rnd).slice(0, n); }
  /* questions made from the app's own data: surah ayah counts, surah order, ulul-azm prophets, Hijri months, ayat -> surah */
  function generated(q, rnd) {
    var out = [], S = SUR, i, k;
    for (k = 0; k < 6; k++) { i = Math.floor(rnd() * 114); var c = S[i][2], opts = {}; opts[c] = 1; var tries = 0; while (Object.keys(opts).length < 4 && tries++ < 30) { var v = Math.max(3, c + Math.round((rnd() - .5) * Math.max(8, c * .6))); opts[v] = 1; } out.push(['سورۃ ' + S[i][0] + ' میں کتنی آیات ہیں؟', ur(c), Object.keys(opts).filter(function (x) { return +x !== c; }).slice(0, 3).map(function (x) { return ur(+x); }), '']); }
    for (k = 0; k < 4; k++) { i = Math.floor(rnd() * 114); var nm = shuffle(S.map(function (s) { return s[0]; }).filter(function (s, j) { return j !== i; }), rnd).slice(0, 3); out.push(['قرآن کی ' + ur(i + 1) + 'ویں سورت کون سی ہے؟', S[i][0], nm, '']); }
    var HM = Data.HIJRI_MONTHS; for (k = 0; k < 2; k++) { i = Math.floor(rnd() * 12); out.push(['ہجری سال کا ' + ur(i + 1) + 'واں مہینہ کون سا ہے؟', HM[i], pick(HM, 3, rnd, HM[i]), '']); }
    var an = (window.SEERAT && window.SEERAT.anbiya) || [], ul = an.filter(function (a) { return a.u; }), non = an.filter(function (a) { return !a.u; });
    if (ul.length && non.length >= 3) { var good = ul[Math.floor(rnd() * ul.length)].n; out.push(['اولوالعزم رسولوں میں کون شامل ہیں؟', good, shuffle(non, rnd).slice(0, 3).map(function (a) { return a.n; }), 'اولوالعزم: نوح، ابراہیم، موسیٰ، عیسیٰ اور محمد ﷺ۔']); }
    if (q) {
      var cand = [[1, 2], [2, 255], [112, 1], [94, 6], [103, 2], [2, 286], [55, 13], [93, 3], [108, 1], [36, 1], [67, 1], [112, 2], [110, 1], [13, 28], [2, 152], [3, 139], [39, 53], [29, 69], [17, 23], [49, 13], [2, 153], [20, 25], [59, 18]];
      shuffle(cand, rnd).slice(0, 3).forEach(function (r) { var t = q.ur[r[0]] && q.ur[r[0]][r[1] - 1]; if (!t || t.length > 170) return; var nm2 = shuffle(S.map(function (s) { return s[0]; }).filter(function (s, j) { return j !== r[0] - 1; }), rnd).slice(0, 3); out.push(['یہ ترجمہ کس سورت کی آیت کا ہے؟\n«' + t + '»', S[r[0] - 1][0], nm2, 'یہ آیت سورۃ ' + S[r[0] - 1][0] + ' (' + ur(r[0]) + ':' + ur(r[1]) + ') کی ہے۔']); });
    }
    return out;
  }
  function dayKey(d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function seedOf(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function makeDeck(seedStr, n) {
    return D.loadQ().then(function (q) {
      var rnd = rngOf(seedOf(seedStr)), pool = shuffle(BANK, rnd).slice(0, Math.ceil(n * .6)).concat(shuffle(generated(q, rnd), rnd).slice(0, Math.ceil(n * .4)));
      pool = shuffle(pool, rnd).slice(0, n);
      return pool.map(function (r) { var opts = shuffle([r[1]].concat(r[2].slice(0, 3)), rnd); return { q: r[0], opts: opts, ans: opts.indexOf(r[1]), note: r[3] || '' }; });
    });
  }
  var AV = ['👨', '👩', '👦', '👧', '👴', '👵', '🧔', '🧕'];
  function qdata() { var d = store('qz'); if (!d || !d.players) d = { players: [], log: [] }; return d; }
  function qsave(d) { store('qz', d); }
  function weekKeys() { var out = [], n = new Date(); for (var i = 0; i < 7; i++) { var d = new Date(n.getFullYear(), n.getMonth(), n.getDate() - i); out.push(dayKey(d)); } return out; }
  function pts(d, id, mode) {
    var wk = weekKeys(), t = 0;
    d.log.forEach(function (l) { if (l.p !== id || !l.daily) return; if (mode === 'today' && l.d !== dayKey()) return; if (mode === 'week' && wk.indexOf(l.d) < 0) return; t += l.pts; });
    return t;
  }
  var qz = { board: 'today', run: null, timer: 0 };
  function quizStop() { clearInterval(qz.timer); qz.run = null; }
  function openQuiz() {
    var el = overlay('xquiz', 'خاندانی کوئز', '<div class="hl" id="qzBody"></div>');
    el.hidden = false; quizHome();
  }
  function quizHome() {
    quizStop();
    var d = qdata(), b = $('#qzBody'), today = dayKey();
    var played = {}; d.log.forEach(function (l) { if (l.d === today && l.daily) played[l.p] = l.pts; });
    var rows = d.players.map(function (p) { return { p: p, v: pts(d, p.id, qz.board) }; }).sort(function (a, c) { return c.v - a.v; });
    var h = '<p class="hnote" style="margin-top:6px">ہر روز ۱۰ سوال، سب گھر والوں کے لیے ایک جیسے۔ ہر فرد دن میں ایک بار اسکور کے ساتھ کھیل سکتا ہے۔ ایک ہی فون باری باری استعمال کریں۔</p>';
    h += '<div class="xf"><label>گھر کے افراد</label><div class="qzp">' + (d.players.map(function (p) { return '<button class="qzchip' + (played[p.id] != null ? ' done' : '') + '" data-qrm="' + p.id + '" aria-label="' + esc(p.n) + '"><span>' + p.e + '</span><b>' + esc(p.n) + '</b>' + (played[p.id] != null ? '<small>✓ ' + ur(played[p.id]) + '</small>' : '') + '</button>'; }).join('') || '<span class="hnote">ابھی کوئی نہیں، نیچے نام لکھ کر شامل کریں</span>') + '</div></div>';
    h += '<div class="xf two"><div><input id="qzName" type="text" maxlength="14" placeholder="نام"></div><div><select id="qzEm">' + AV.map(function (e, i) { return '<option' + (i === d.players.length % AV.length ? ' selected' : '') + '>' + e + '</option>'; }).join('') + '</select></div></div><button class="btn ghost" id="qzAdd">+ فرد شامل کریں</button>';
    h += '<button class="btn" id="qzDaily" style="margin-top:14px">▶ آج کا کوئز شروع کریں</button><button class="btn ghost" id="qzPrac" style="margin-top:8px">مشق (بغیر اسکور)</button>';
    h += '<h2 class="hs" style="margin:18px 4px 0;font-size:17px">اسکور بورڈ</h2><div class="htopics">' + [['today', 'آج'], ['week', 'یہ ہفتہ'], ['all', 'کل']].map(function (k) { return '<button data-qb="' + k[0] + '" aria-pressed="' + (qz.board === k[0]) + '">' + k[1] + '</button>'; }).join('') + '</div>';
    h += rows.length ? '<div class="qzb">' + rows.map(function (r, i) { return '<div class="qzrow"><span class="qzn">' + (i === 0 && r.v > 0 ? '🥇' : i === 1 && r.v > 0 ? '🥈' : i === 2 && r.v > 0 ? '🥉' : ur(i + 1)) + '</span><span>' + r.p.e + '</span><b>' + esc(r.p.n) + '</b><span class="qzv">' + ur(r.v) + '</span></div>'; }).join('') + '</div>' : '';
    h += '<p class="hnote">ہر درست جواب کے ۱۰ پوائنٹ، ۱۰ سیکنڈ کے اندر جواب دیں تو ۵ مزید۔ افراد کے نام پر دیر تک دبائیں تو ہٹ جاتے ہیں۔</p>';
    b.innerHTML = h;
  }
  function addPlayer() {
    var n = ($('#qzName').value || '').trim(); if (!n) { toast('نام لکھیں'); return; }
    var d = qdata(); if (d.players.length >= 8) { toast('زیادہ سے زیادہ ۸ افراد'); return; }
    d.players.push({ id: 'p' + Date.now().toString(36), n: n, e: $('#qzEm').value }); qsave(d); quizHome();
  }
  function choosePlayer(daily) {
    var d = qdata(); if (!d.players.length) { toast('پہلے کم از کم ایک فرد شامل کریں'); return; }
    var today = dayKey(), played = {}; d.log.forEach(function (l) { if (l.d === today && l.daily) played[l.p] = 1; });
    var avail = d.players.filter(function (p) { return !daily || !played[p.id]; });
    if (!avail.length) { toast('آج سب کھیل چکے! کل نیا کوئز آئے گا'); return; }
    $('#qzBody').innerHTML = '<h2 class="hs" style="margin:10px 4px;font-size:18px">' + (daily ? 'کون کھیلے گا؟' : 'مشق کون کرے گا؟') + '</h2><div class="qzp big">' + avail.map(function (p) { return '<button class="qzchip" data-qgo="' + p.id + '" data-qd="' + (daily ? 1 : 0) + '"><span>' + p.e + '</span><b>' + esc(p.n) + '</b></button>'; }).join('') + '</div><button class="btn ghost" id="qzBack" style="margin-top:14px">واپس</button>';
  }
  function startRun(pid, daily) {
    var seed = daily ? 'daily-' + dayKey() : 'p-' + Date.now();
    $('#qzBody').innerHTML = '<p class="hnote">⏳ سوال تیار ہو رہے ہیں…</p>';
    makeDeck(seed, 10).then(function (deck) { qz.run = { pid: pid, daily: daily, deck: deck, i: 0, pts: 0, right: 0, t0: 0, answered: false }; showQ(); });
  }
  function showQ() {
    var r = qz.run, c = r.deck[r.i], b = $('#qzBody'); r.answered = false; r.t0 = Date.now();
    b.innerHTML = '<div class="qzbar"><span>سوال ' + ur(r.i + 1) + ' / ' + ur(r.deck.length) + '</span><span>⭐ ' + ur(r.pts) + '</span><span id="qzT">۲۰</span></div><div class="qzprog"><i style="width:' + (r.i / r.deck.length * 100) + '%"></i></div>' +
      '<div class="qzq">' + esc(c.q).replace(/\n/g, '<br>') + '</div><div class="qzo">' + c.opts.map(function (o, k) { return '<button data-qa="' + k + '">' + esc(o) + '</button>'; }).join('') + '</div><div id="qzFb"></div>';
    clearInterval(qz.timer); var left = 20; qz.timer = setInterval(function () { left--; var t = $('#qzT'); if (t) t.textContent = ur(Math.max(0, left)); if (left <= 0) { clearInterval(qz.timer); answer(-1); } }, 1000);
  }
  function answer(k) {
    var r = qz.run; if (!r || r.answered) return; r.answered = true; clearInterval(qz.timer);
    var c = r.deck[r.i], ok = k === c.ans, sec = (Date.now() - r.t0) / 1000;
    if (ok) { r.right++; r.pts += 10 + (sec <= 10 ? 5 : 0); }
    $$('#qzBody [data-qa]').forEach(function (b) { var i = +b.dataset.qa; b.disabled = true; if (i === c.ans) b.classList.add('ok'); else if (i === k) b.classList.add('bad'); });
    $('#qzFb').innerHTML = '<div class="qzfb ' + (ok ? 'ok' : 'bad') + '">' + (k < 0 ? '⏰ وقت ختم' : ok ? '✅ درست' + (sec <= 10 ? ' (+۵ تیز جواب)' : '') : '❌ غلط، درست جواب: ' + esc(c.opts[c.ans])) + (c.note ? '<small>' + esc(c.note) + '</small>' : '') + '</div><button class="btn" id="qzNext" style="margin-top:10px">' + (r.i + 1 >= r.deck.length ? 'نتیجہ دیکھیں' : 'اگلا سوال') + '</button>';
  }
  function finishRun() {
    var r = qz.run, d = qdata(), p = d.players.filter(function (x) { return x.id === r.pid; })[0]; quizStop();
    if (r.daily) { d.log.push({ d: dayKey(), p: r.pid, pts: r.pts, right: r.right, daily: 1 }); if (d.log.length > 800) d.log = d.log.slice(-800); qsave(d); }
    var msg = (p ? p.n : '') + ': آج کے کوئز میں ' + ur(r.right) + '/' + ur(r.deck.length) + ' درست، ' + ur(r.pts) + ' پوائنٹ۔ (تقویم، Developed by SMAA)';
    var stars = r.right >= 9 ? '🏆 ماشاءاللہ! شاندار' : r.right >= 6 ? '👏 بہت خوب' : r.right >= 3 ? '🙂 اچھی کوشش' : '📖 مزید مشق کریں';
    $('#qzBody').innerHTML = '<div class="qzres"><div style="font-size:54px">' + (p ? p.e : '🎉') + '</div><h2>' + stars + '</h2><div class="qzbig">' + ur(r.right) + ' / ' + ur(r.deck.length) + '</div><p>' + ur(r.pts) + ' پوائنٹ' + (r.daily ? '' : ' (مشق، اسکور بورڈ میں شامل نہیں)') + '</p></div><button class="btn" id="qzShare">شیئر کریں</button><button class="btn ghost" id="qzDone" style="margin-top:8px">اسکور بورڈ</button>';
    $('#qzShare').onclick = function () { if (navigator.share) navigator.share({ text: msg }).catch(function () { /* cancelled */ }); else copy(msg); };
    $('#qzDone').onclick = quizHome;
  }
  function wireQuiz() {
    document.addEventListener('click', function (e) {
      var el = document.getElementById('xquiz'); if (!el || el.hidden || !el.contains(e.target)) return;
      var t;
      if ((t = e.target.closest('#qzAdd'))) return addPlayer();
      if ((t = e.target.closest('#qzDaily'))) return choosePlayer(true);
      if ((t = e.target.closest('#qzPrac'))) return choosePlayer(false);
      if ((t = e.target.closest('#qzBack'))) return quizHome();
      if ((t = e.target.closest('[data-qb]'))) { qz.board = t.dataset.qb; return quizHome(); }
      if ((t = e.target.closest('[data-qgo]'))) return startRun(t.dataset.qgo, t.dataset.qd === '1');
      if ((t = e.target.closest('[data-qa]'))) return answer(+t.dataset.qa);
      if ((t = e.target.closest('#qzNext'))) { var r = qz.run; if (!r) return; r.i++; if (r.i >= r.deck.length) finishRun(); else showQ(); return; }
      if ((t = e.target.closest('[data-qrm]'))) { /* long press removes (see below) */ }
    });
    var lp = 0;
    document.addEventListener('pointerdown', function (e) { var t = e.target.closest && e.target.closest('[data-qrm]'); if (!t) return; var id = t.dataset.qrm; lp = setTimeout(function () { var d = qdata(), p = d.players.filter(function (x) { return x.id === id; })[0]; if (p && confirm(p.n + ' کو ہٹائیں؟ ان کا اسکور بھی ختم ہو جائے گا۔')) { d.players = d.players.filter(function (x) { return x.id !== id; }); d.log = d.log.filter(function (l) { return l.p !== id; }); qsave(d); quizHome(); } }, 700); });
    ['pointerup', 'pointermove', 'pointercancel'].forEach(function (ev) { document.addEventListener(ev, function () { clearTimeout(lp); }); });
  }

  /* ================= More tiles ================= */
  function addTiles() {
    var g = document.getElementById('mTiles');
    if (!g) { setTimeout(addTiles, 400); return; }
    if (g.querySelector('[data-xtile]')) return;
    [['🔎', 'قرآن و حدیث میں تلاش', 'search'], ['🖼️', 'آیت / حدیث کارڈ', 'card'], ['🧠', 'خاندانی کوئز', 'quiz']].forEach(function (t) {
      var b = document.createElement('button'); b.setAttribute('data-xtile', t[2]); b.innerHTML = '<span>' + t[0] + '</span><b>' + t[1] + '</b>';
      b.addEventListener('click', function () { if (t[2] === 'search') openSearch(); else if (t[2] === 'card') openCardMaker(); else openQuiz(); });
      g.insertBefore(b, g.firstChild);
    });
  }
  /* search button inside the hadith screen */
  function hadithHook() {
    var h = document.getElementById('hadith'); if (!h || h.querySelector('[data-xfromh]')) return;
    var s = h.querySelector('.search'); if (!s) return;
    var b = document.createElement('button'); b.className = 'btn ghost'; b.setAttribute('data-xfromh', '1'); b.style.cssText = 'margin-top:6px;min-height:40px'; b.textContent = '🔎 قرآن اور حدیث دونوں میں تلاش';
    b.addEventListener('click', function () { h.hidden = true; openSearch($('#hSearch') ? $('#hSearch').value : ''); });
    s.parentNode.insertBefore(b, s.nextSibling);
  }
  wireQuiz(); addTiles(); hadithHook();
  window.TaqweemPlus = { search: openSearch, card: openCardMaker, quiz: openQuiz, _norm: norm, _deck: makeDeck, _bank: BANK, _pageOf: pageOf };
})();
