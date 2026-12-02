/* Taqweem: Dars-e-Quran preparation.
   Ayat and Urdu translation come from the bundled Quran, hadith suggestions from the bundled hadith collection (with sources).
   Tafseer, shan-e-nuzool, lessons etc. are written by the person, or drafted by AI from their own Gemini key and clearly marked as unverified. */
(function () {
  'use strict';
  var Core = window.TaqweemCore, Data = window.TaqweemData, D = window.TaqweemDaily;
  if (!Core || !Data || !D) return;
  var ur = D.ur, esc = D.esc, store = D.store, toast = D.toast, SUR = Data.SURAHS;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* key, title, kind (auto | hadith | ai | dua | user), shown from this many minutes */
  var SECS = [
    ['tilawat', 'تلاوتِ آیات', 'auto', 10], ['tarjuma', 'آسان اردو ترجمہ', 'auto', 10], ['lafzi', 'لفظی ترجمہ', 'ai', 45],
    ['tafseer', 'تفسیر کی وضاحت', 'ai', 20], ['shan', 'شانِ نزول', 'ai', 30], ['markazi', 'آیات کا مرکزی مضمون', 'ai', 10],
    ['nukte', 'اہم نکات', 'ai', 10], ['sabaq', 'عملی زندگی کے لیے سبق', 'ai', 10], ['islah', 'اصلاحِ نفس', 'ai', 30],
    ['muashrati', 'معاشرتی پیغام', 'ai', 30], ['hadith', 'متعلقہ مستند احادیث', 'hadith', 20], ['waqiat', 'صحابہ کرامؓ اور صالحین کے مستند واقعات', 'ai', 45],
    ['sawal', 'سوالات برائے سامعین', 'ai', 20], ['khulasa', 'اختتامی خلاصہ', 'ai', 10], ['dua', 'دعا', 'dua', 10], ['notes', 'میرے ذاتی نوٹس، مثالیں اور یاددہانیاں', 'user', 0]
  ];
  var HINT = {
    lafzi: 'ہر لفظ کا ترجمہ۔ کسی لغت یا لفظی ترجمے والے قرآن سے دیکھ کر لکھیں۔',
    tafseer: 'تفہیم القرآن، معارف القرآن، ابنِ کثیر وغیرہ سے ماخذ کے نام کے ساتھ لکھیں۔',
    shan: 'صرف وہی لکھیں جو کسی مستند تفسیر میں مذکور ہو، اور حوالہ بھی۔ نہ ہو تو "ثابت نہیں" لکھیں۔',
    waqiat: 'صرف مستند واقعہ، کتاب اور حوالے کے ساتھ۔ حوالہ نہ ملے تو شامل نہ کریں۔'
  };
  var DUA = '<<ar>>رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ<</ar>>\n(البقرۃ ۲:۲۰۱) اے ہمارے رب! ہمیں دنیا میں بھلائی دے اور آخرت میں بھلائی دے اور ہمیں آگ کے عذاب سے بچا۔\n\n<<ar>>رَبِّ زِدْنِي عِلْمًا<</ar>>\n(طٰہٰ ۲۰:۱۱۴) اے میرے رب! میرا علم بڑھا دے۔\n\nاے اللہ! ہمیں اس درس کو سمجھنے، اس پر عمل کرنے اور دوسروں تک پہنچانے کی توفیق عطا فرما۔ آمین۔';
  var JUZ = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
  var BUDGET = { 10: 50, 20: 90, 30: 140, 45: 200 };
  var MAXAY = 30;
  var st = { s: 1, a1: 1, a2: 7, mins: 20, cur: null, tafsirSrc: '', q: '' };

  function norm(s) { return String(s).replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[يىیۓے]/g, 'ی').replace(/[كک]/g, 'ک').replace(/[ةۃھه]/g, 'ہ').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function all() { return store('dars') || []; }
  function saveAll(a) { store('dars', a); }
  function getKey() { try { return localStorage.getItem('taqweem.gkey') || ''; } catch (e) { return ''; } }
  function setKey(k) { try { localStorage.setItem('taqweem.gkey', k); } catch (e) { /* ignore */ } }
  function rangeText(d) { return 'سورۃ ' + SUR[d.s - 1][0] + ' · آیت ' + ur(d.a1) + (d.a2 > d.a1 ? '–' + ur(d.a2) : ''); }
  function visible(d, k) { var s = SECS.filter(function (x) { return x[0] === k; })[0]; return s && d.mins >= s[3]; }

  function overlay(id, title, body) {
    var el = document.getElementById(id);
    if (!el) {
      el = document.createElement('div'); el.id = id; el.className = 'xov'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', title);
      el.innerHTML = '<button class="back" data-dback aria-label="واپس"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>واپس</button>' + body;
      (document.getElementById('app') || document.body).appendChild(el);
    }
    return el;
  }

  /* ---------- Quran text ---------- */
  function verses(s, a1, a2) {
    return D.loadQ().then(function (q) {
      var out = [];
      if (!q) return out;
      for (var a = a1; a <= a2; a++) out.push({ a: a, ar: D.cleanAr((q.ar[s] || [])[a - 1] || '', s, a), ur: (q.ur[s] || [])[a - 1] || '' });
      return out;
    });
  }

  /* ---------- hadith suggestions ---------- */
  function words(t) { return norm(t).split(' ').filter(function (w) { return w.length > 3; }); }
  function suggest(d, query) {
    var H = window.HADITH || [], qw = words(query || d.urText || ''), res = [];
    H.forEach(function (h, i) {
      var hay = norm(h[0] + ' ' + h[2]), sc = 0; qw.forEach(function (w) { if (hay.indexOf(w) >= 0) sc++; });
      if (sc > 0) res.push([sc, i]);
    });
    res.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; });
    return res.slice(0, 6).map(function (r) { return r[1]; });
  }
  function hadithText(h) { return '<<ar>>' + h[1] + '<</ar>>\n' + h[2] + '\n(ماخذ: ' + h[3] + ')'; }

  /* ---------- new / open dars ---------- */
  function build() {
    var span = Math.min(st.a2, st.a1 + MAXAY - 1);
    return verses(st.s, st.a1, span).then(function (v) {
      var d = { id: 'd' + Date.now().toString(36), s: st.s, a1: st.a1, a2: span, mins: st.mins, sec: {}, tafsirSrc: st.tafsirSrc, ai: false, updated: Date.now() };
      d.urText = v.map(function (x) { return x.ur; }).join(' ');
      d.sec.tilawat = { t: v.map(function (x) { return '<<ar>>' + x.ar + ' ﴿' + ur(x.a) + '﴾<</ar>>'; }).join('\n') };
      d.sec.tarjuma = { t: v.map(function (x) { return ur(x.a) + '۔ ' + x.ur; }).join('\n') };
      d.sec.dua = { t: DUA };
      var sg = suggest(d); d.sec.hadith = { t: sg.length ? hadithText((window.HADITH || [])[sg[0]]) : '' };
      d.sec.hadith.sug = sg;
      SECS.forEach(function (s) { if (!d.sec[s[0]]) d.sec[s[0]] = { t: '' }; });
      return d;
    });
  }

  /* ---------- AI draft (Gemini, the person's own key) ---------- */
  var MODELS = ['gemini-2.5-flash', 'gemini-2.5-flash-lite', 'gemini-2.0-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest'];
  function aiDraft(d, keys) {
    var key = getKey(); if (!key) return Promise.reject({ kind: 'key' });
    var b = BUDGET[d.mins] || 90;
    var prompt = 'آپ ایک احتیاط پسند اسلامی معاون ہیں جو عام لوگوں کے لیے درسِ قرآن کا مسودہ تیار کرنے میں مدد کر رہے ہیں۔\n' +
      'آیات: ' + rangeText(d) + '\nعربی:\n' + d.sec.tilawat.t.replace(/<<\/?ar>>/g, '') + '\nاردو ترجمہ:\n' + d.sec.tarjuma.t + '\n' +
      (d.tafsirSrc ? 'میری فراہم کردہ تفسیری عبارت (اسی کو بنیاد بنائیں اور اسی کا خلاصہ کریں):\n' + d.tafsirSrc.slice(0, 6000) + '\n' : '') +
      'ہدایات: سادہ، دل سے نکلی ہوئی عام فہم اردو لکھیں۔ تفسیر میں تفہیم القرآن (مولانا مودودی رحمہ اللہ) کے فہم، نیز معارف القرآن اور ابنِ کثیر کے مشہور مفہوم کے مطابق خلاصہ دیں، مگر کسی کتاب کی عبارت من و عن نقل نہ کریں اور صفحہ نمبر یا اقتباس خود نہ بنائیں۔ ' +
      'کوئی آیت، حدیث، واقعہ، سند یا حوالہ گھڑنا سختی سے منع ہے۔ جس بات کا یقین نہ ہو وہاں صرف "تصدیق درکار" لکھیں۔ شانِ نزول صرف تب لکھیں جب مشہور اور مستند ہو، ورنہ "کوئی مستند شانِ نزول معلوم نہیں"۔ ' +
      'واقعات صرف مشہور مستند ہوں اور کتاب کا نام ساتھ ہو، ورنہ خالی چھوڑیں۔ ہر حصہ تقریباً ' + b + ' الفاظ تک۔ سوالات میں 3 سے 5 سوال دیں۔ ' +
      'جواب صرف JSON میں دیں، ان کلیدوں کے ساتھ (ہر قیمت سادہ متن): ' + keys.join(', ') + '۔ کلید lafzi میں عربی لفظ اور اس کا اردو مطلب فہرست کی صورت میں۔';
    var body = JSON.stringify({ contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.3, maxOutputTokens: 8192 } });
    var bodyObj = JSON.parse(body);
    /* the phone's native HTTP client avoids the WebView's cross-origin limits; the browser fetch is the fallback */
    function send(model) {
      var url = 'https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', hd = { 'Content-Type': 'application/json', 'x-goog-api-key': key };
      var H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
      if (H && H.request) {
        return H.request({ url: url, method: 'POST', headers: hd, data: bodyObj, readTimeout: 90000, connectTimeout: 20000 }).then(function (r) {
          var d = r.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = {}; } }
          return { ok: r.status >= 200 && r.status < 300, status: r.status, json: d || {} };
        });
      }
      return fetch(url, { method: 'POST', headers: hd, body: body }).then(function (r) { return r.json().catch(function () { return {}; }).then(function (j) { return { ok: r.ok, status: r.status, json: j }; }); });
    }
    function tryM(i, last) {
      if (i >= MODELS.length * 3) return Promise.reject(last || { kind: 'net' });
      /* a busy or rate-limited model: try the next one, and after each full round wait a little (up to 3 rounds) */
      if (i > 0 && i % MODELS.length === 0 && last && (last.kind === 'busy' || last.kind === 'limit' || last.kind === 'model')) return new Promise(function (res) { setTimeout(res, 4000 * (i / MODELS.length)); }).then(function () { return tryM2(i, last); });
      return tryM2(i, last);
    }
    function tryM2(i, last) {
      return send(MODELS[i % MODELS.length]).then(function (r) {
        var j = r.json, m = (j.error && j.error.message) || '';
        if (r.status === 400 || r.status === 401 || r.status === 403) return Promise.reject({ kind: /key|API_KEY/i.test(m) ? 'key' : 'bad', code: r.status, msg: m });
        if (!r.ok) return tryM(i + 1, { kind: r.status === 429 ? 'limit' : r.status === 404 ? 'model' : 'busy', code: r.status, msg: m });
        var t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(function (p) { return p.text || ''; }).join('');
        var o = parseJ(t); return o ? o : tryM(i + 1, { kind: 'bad', msg: 'جواب نامکمل یا غلط شکل میں آیا' });
      }, function (er) { return tryM(i + 1, { kind: 'net', msg: String(er && er.message || er) }); });
    }
    return tryM(0);
  }
  function parseJ(t) {
    t = String(t || '').replace(/^\s*```(?:json)?/i, '').replace(/```\s*$/, '').trim();
    try { return JSON.parse(t); } catch (e) { /* try to cut to the outer braces */ }
    var a = t.indexOf('{'), b = t.lastIndexOf('}');
    if (a >= 0 && b > a) { try { return JSON.parse(t.slice(a, b + 1)); } catch (e2) { /* give up */ } }
    return null;
  }
  function aiErr(e) {
    if (e && e.kind === 'key') return 'AI کی درست نہیں یا درج نہیں۔ اوپر کی خانے میں Gemini کی ڈالیں۔';
    if (e && e.kind === 'limit') return 'AI کی روزانہ حد پوری ہو گئی، کچھ دیر بعد کوشش کریں۔';
    if (e && e.kind === 'net') return 'انٹرنیٹ نہیں ملا۔';
    return 'AI سے مسودہ نہیں بن سکا، دوبارہ کوشش کریں۔';
  }
  function aiDetail(e) { return e ? ((e.code ? 'کوڈ ' + e.code + ' · ' : '') + (e.msg || e.kind || '')).slice(0, 300) : ''; }

  /* ---------- screens ---------- */
  var root;
  function open() {
    root = overlay('xdars', 'درسِ قرآن', '<div class="hl" id="dBody"></div>');
    if (!root.dataset.w) {
      root.dataset.w = '1';
      $('[data-dback]', root).addEventListener('click', function () { if (st.view === 'edit') { sync(); home(); } else if (st.view === 'setup') home(); else root.hidden = true; });
      root.addEventListener('click', onClick);
      root.addEventListener('input', onInput);
    }
    root.hidden = false; home();
  }
  function setBody(h) { var b = $('#dBody', root); b.innerHTML = h; b.scrollTop = 0; }
  function title(t, sub) { return '<h1 style="margin:0;font-size:22px;line-height:2">' + t + '</h1>' + (sub ? '<p style="margin:0 0 8px;color:var(--muted);font-size:14px;line-height:2">' + sub + '</p>' : ''); }

  function home() {
    st.view = 'home'; st.cur = null;
    var list = all().slice().sort(function (a, b) { return b.updated - a.updated; });
    var q = norm(st.q);
    if (q) list = list.filter(function (d) { return norm(rangeText(d) + ' ' + SECS.map(function (s) { return (d.sec[s[0]] || {}).t || ''; }).join(' ')).indexOf(q) >= 0; });
    setBody(title('📖 درسِ قرآن', 'آیات منتخب کریں، درس تیار کریں، محفوظ کریں اور پیش کریں۔') +
      '<button class="btn" data-dnew style="margin-top:8px">+ نیا درس تیار کریں</button>' +
      '<div class="search" style="margin-top:12px"><input id="dSearch" type="search" placeholder="محفوظ دروس میں تلاش" value="' + esc(st.q) + '"></div>' +
      '<div style="margin-top:10px">' + (list.length ? list.map(function (d) {
        return '<div class="dscard"><button class="dopen" data-dopen="' + d.id + '"><b>' + rangeText(d) + '</b><span>' + ur(d.mins) + ' منٹ · ' + new Date(d.updated).toLocaleDateString('ur-PK') + '</span></button><button class="ddel" data-ddel="' + d.id + '" aria-label="حذف کریں">🗑️</button></div>';
      }).join('') : '<p style="color:var(--muted);line-height:2">' + (all().length ? 'کوئی درس نہیں ملا۔' : 'ابھی کوئی محفوظ درس نہیں۔ اوپر سے نیا درس بنائیں۔') + '</p>') + '</div>');
  }

  function setup() {
    st.view = 'setup';
    var n = SUR[st.s - 1][2];
    var so = SUR.map(function (x, i) { return '<option value="' + (i + 1) + '"' + (i + 1 === st.s ? ' selected' : '') + '>' + ur(i + 1) + '۔ ' + x[0] + '</option>'; }).join('');
    var jo = '<option value="">—</option>' + JUZ.map(function (j, i) { return '<option value="' + i + '">پارہ ' + ur(i + 1) + '</option>'; }).join('');
    var ays = function (sel) { var o = ''; for (var a = 1; a <= n; a++) o += '<option' + (a === sel ? ' selected' : '') + ' value="' + a + '">' + ur(a) + '</option>'; return o; };
    setBody(title('نیا درس', 'سورت اور آیات کی حد چنیں (زیادہ سے زیادہ ' + ur(MAXAY) + ' آیات)۔') +
      '<div class="xf"><label>پارہ (چننے پر اس کی ابتدائی آیت آ جائے گی)</label><select id="dJuz">' + jo + '</select></div>' +
      '<div class="xf"><label>سورت</label><select id="dSur">' + so + '</select></div>' +
      '<div class="xf two"><div><label>آیت سے</label><select id="dA1">' + ays(st.a1) + '</select></div><div><label>آیت تک</label><select id="dA2">' + ays(Math.min(st.a2, n)) + '</select></div></div>' +
      '<div class="xf"><label>درس کا دورانیہ</label><div class="htopics" id="dMins">' + [10, 20, 30, 45].map(function (m) { return '<button data-dmin="' + m + '" aria-pressed="' + (st.mins === m) + '">' + ur(m) + ' منٹ</button>'; }).join('') + '</div></div>' +
      '<div class="xf"><label>تفسیری عبارت (اختیاری): تفہیم القرآن یا کسی اور تفسیر سے جو حصہ آپ کے پاس ہو یہاں ڈالیں۔ AI مسودہ اسی کو بنیاد بنائے گا۔</label><textarea id="dTaf" rows="4" placeholder="یہاں پیسٹ کریں">' + esc(st.tafsirSrc) + '</textarea></div>' +
      '<button class="btn" data-dgo style="margin-top:14px">درس بنائیں</button>' +
      '<p style="color:var(--muted);font-size:13px;line-height:2">آیات، اردو ترجمہ اور دعا خود بھر جاتے ہیں، اور احادیث اپنے مجموعے سے حوالے کے ساتھ تجویز ہوتی ہیں۔ باقی حصے آپ لکھیں یا AI سے مسودہ بنوا کر جانچ لیں۔ انگریزی ترجمہ ایپ میں موجود نہیں۔</p>');
  }

  function aiBox() {
    var has = !!getKey();
    return '<details class="dai"' + (has ? '' : ' open') + '><summary>🤖 AI مسودہ (اختیاری)</summary>' +
      '<p style="font-size:13px;color:var(--muted);line-height:2;margin:4px 0">مفت Gemini کی aistudio.google.com سے بنائیں اور یہاں ڈالیں۔ کی صرف آپ کے فون میں رہتی ہے۔ AI کا لکھا ہوا غیر تصدیق شدہ ہے، اسے تفاسیر سے ملا کر ہی استعمال کریں۔</p>' +
      '<div class="xf"><input id="dKey" type="password" autocomplete="off" placeholder="Gemini کی" value="' + esc(getKey()) + '" style="direction:ltr"></div>' +
      '<button class="btn ghost" data-daiall style="margin-top:8px">AI سے خالی حصے بھریں</button></details>';
  }

  function edit(d) {
    st.view = 'edit'; st.cur = d;
    var h = title(rangeText(d), ur(d.mins) + ' منٹ کا درس · ہر حصہ آپ بدل سکتے ہیں') + aiBox() +
      '<div class="dwarn">⚠️ جو حصے 🤖 کے نشان والے ہیں وہ AI نے لکھے ہیں اور غیر تصدیق شدہ ہیں۔ حوالہ دیکھ کر ✓ تصدیق کا بٹن دبائیں۔</div>';
    SECS.forEach(function (s) {
      if (!visible(d, s[0])) return;
      var o = d.sec[s[0]] || (d.sec[s[0]] = { t: '' });
      h += '<section class="dsec" data-k="' + s[0] + '"><div class="dh"><b>' + s[1] + '</b><span class="dbadge">' + (o.ai ? (o.v ? '<i class="ok">✓ تصدیق شدہ</i>' : '<i class="un">🤖 غیر تصدیق شدہ</i>') : '') + '</span></div>' +
        (HINT[s[0]] && !o.t ? '<p class="dhint">' + HINT[s[0]] + '</p>' : '') +
        '<textarea data-t="' + s[0] + '" rows="' + (s[2] === 'auto' ? 6 : 4) + '" placeholder="' + (s[2] === 'user' ? 'اپنے نوٹس یہاں لکھیں' : 'یہاں لکھیں') + '">' + esc((o.t || '').replace(/<<\/?ar>>/g, '')) + '</textarea>' +
        '<div class="dtools">' + (s[2] === 'ai' ? '<button data-dai1="' + s[0] + '">🤖 AI سے لکھوائیں</button>' : '') + (o.ai && o.t ? '<button data-dver="' + s[0] + '">' + (o.v ? 'تصدیق ہٹائیں' : '✓ تصدیق کر لی') + '</button>' : '') + '</div>' +
        (s[0] === 'hadith' ? hadithPanel(d) : '') + '</section>';
    });
    h += '<div class="dbar"><button class="btn" data-dsave>💾 محفوظ کریں</button><div class="dbar2"><button class="btn ghost" data-dpres>🎞️ پیش کریں</button><button class="btn ghost" data-dprint>🖨️ پرنٹ</button><button class="btn ghost" data-dcopy>نقل</button><button class="btn ghost" data-dshare>شیئر</button></div></div>';
    setBody(h);
    $$('textarea', root).forEach(grow);
  }
  function grow(t) { t.style.height = 'auto'; t.style.height = Math.min(t.scrollHeight + 4, 520) + 'px'; }
  function hadithPanel(d) {
    var H = window.HADITH || [], sg = d.sec.hadith.sug || [];
    return '<div class="dhad"><div class="xf"><input id="dHq" type="search" placeholder="احادیث میں تلاش (مثلاً صبر)"></div><div id="dHres">' + hadithList(sg) + '</div></div>';
  }
  function hadithList(ix) {
    var H = window.HADITH || [];
    if (!ix.length) return '<p class="dhint">کوئی حدیث نہیں ملی، اوپر لفظ بدل کر تلاش کریں۔</p>';
    return ix.map(function (i) { var h = H[i]; return '<div class="dh1"><div class="dar">' + esc(h[1]).slice(0, 140) + '…</div><div>' + esc(h[2]) + '</div><small>ماخذ: ' + esc(h[3]) + '</small><button data-dadd="' + i + '">+ شامل کریں</button></div>'; }).join('');
  }

  /* ---------- state sync ---------- */
  function sync() {
    var d = st.cur; if (!d) return;
    $$('textarea[data-t]', root).forEach(function (t) {
      var k = t.dataset.t, o = d.sec[k]; if (!o) return;
      var orig = (o.t || '').replace(/<<\/?ar>>/g, '');
      if (t.value !== orig) { o.t = (k === 'tilawat' || k === 'dua' || k === 'hadith') ? rewrap(t.value, o.t) : t.value; if (o.ai) o.v = false; }
    });
  }
  /* edited text: keep Arabic blocks big. Lines that are mostly Arabic letters get the Arabic tag again. */
  function rewrap(v) {
    return v.split('\n').map(function (l) { var a = (l.match(/[؀-ۿ]/g) || []).length, diac = (l.match(/[ً-ٰٟ]/g) || []).length; return diac > 3 && diac / Math.max(a, 1) > 0.3 ? '<<ar>>' + l + '<</ar>>' : l; }).join('\n');
  }
  function persist(d) { d.updated = Date.now(); var a = all(), i = a.map(function (x) { return x.id; }).indexOf(d.id); if (i >= 0) a[i] = d; else a.push(d); saveAll(a); }

  function applyAI(d, j, keys) {
    keys.forEach(function (k) {
      var v = j[k]; if (v == null) return;
      if (Array.isArray(v)) v = v.map(function (x) { return typeof x === 'object' ? Object.keys(x).map(function (y) { return x[y]; }).join(' — ') : x; }).join('\n');
      d.sec[k] = { t: String(v), ai: true, v: false };
    });
    d.ai = true;
  }
  function runAI(keys) {
    var d = st.cur; if (!d) return; sync();
    var kk = $('#dKey', root); if (kk) setKey(kk.value.trim());
    if (!getKey()) { showErr('پہلے اوپر خانے میں Gemini کی ڈالیں۔'); return; }
    var batches = [], n = 4; for (var i = 0; i < keys.length; i += n) batches.push(keys.slice(i, i + n));
    var done = 0, failed = null;
    $$('[data-daiall],[data-dai1]', root).forEach(function (b) { b.disabled = true; });
    showErr('AI مسودہ بن رہا ہے… (۱ / ' + ur(batches.length) + ')', true);
    (function next(k) {
      if (k >= batches.length) {
        if (done) { var y = $('#dBody', root).scrollTop; edit(d); $('#dBody', root).scrollTop = y; persist(d); }
        if (failed) showErr(aiErr(failed) + (aiDetail(failed) ? '\n(' + aiDetail(failed) + ')' : '') + (done ? '\nکچھ حصے بن گئے، باقی کے لیے دوبارہ دبائیں۔' : ''));
        else { showErr('مسودہ تیار ہے۔ براہِ کرم ہر حصہ جانچیں۔', true); }
        $$('[data-daiall],[data-dai1]', root).forEach(function (b) { b.disabled = false; });
        return;
      }
      showErr('AI مسودہ بن رہا ہے… (' + ur(k + 1) + ' / ' + ur(batches.length) + ')', true);
      aiDraft(d, batches[k]).then(function (j) { applyAI(d, j, batches[k]); done++; next(k + 1); }, function (e) { failed = e; next(batches.length); });
    })(0);
  }
  function showErr(m, ok) {
    var el = $('#dMsg', root); if (!el) { el = document.createElement('div'); el.id = 'dMsg'; var b = $('#dBody', root); b.insertBefore(el, b.firstChild.nextSibling); }
    el.className = 'dmsg' + (ok ? ' ok' : ''); el.style.whiteSpace = 'pre-line'; el.textContent = m; try { el.scrollIntoView({ block: 'nearest' }); } catch (e) { /* ignore */ }
  }

  /* ---------- text, copy, share, print ---------- */
  function fullText(d) {
    sync();
    var out = 'درسِ قرآن\n' + rangeText(d) + '\n' + ur(d.mins) + ' منٹ\n';
    SECS.forEach(function (s) {
      var o = d.sec[s[0]]; if (!visible(d, s[0]) || !o || !o.t.trim()) return;
      out += '\n■ ' + s[1] + (o.ai && !o.v ? ' (AI مسودہ، غیر تصدیق شدہ)' : '') + '\n' + o.t.replace(/<<\/?ar>>/g, '') + '\n';
    });
    return out + '\n— تقویم · Developed by SMAA';
  }
  function html(t) { return esc(t).replace(/&lt;&lt;ar&gt;&gt;([\s\S]*?)&lt;&lt;\/ar&gt;&gt;/g, '<span class="dar2">$1</span>').replace(/\n/g, '<br>'); }
  function doPrint(d) {
    sync();
    var p = document.getElementById('dprint'); if (!p) { p = document.createElement('div'); p.id = 'dprint'; document.body.appendChild(p); }
    p.innerHTML = '<h1>درسِ قرآن</h1><h2>' + rangeText(d) + ' · ' + ur(d.mins) + ' منٹ</h2>' + SECS.map(function (s) {
      var o = d.sec[s[0]]; if (!visible(d, s[0]) || !o || !o.t.trim()) return '';
      return '<h3>' + s[1] + (o.ai && !o.v ? ' <small>(AI مسودہ، غیر تصدیق شدہ)</small>' : '') + '</h3><p>' + html(o.t) + '</p>';
    }).join('') + '<p class="pf">تقویم · Developed by SMAA</p>';
    document.body.classList.add('dprinting');
    var done = function () { document.body.classList.remove('dprinting'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { try { window.print(); } catch (e) { toast('پرنٹ نہیں ہو سکا، شیئر استعمال کریں'); } setTimeout(done, 2000); }, 150);
  }

  /* ---------- presentation ---------- */
  var pr = { i: 0, sl: [], fs: 1 };
  function present(d) {
    sync();
    pr.sl = [{ t: 'درسِ قرآن', body: '<<ar>>' + rangeText(d) + '<</ar>>', title: true }];
    SECS.forEach(function (s) {
      var o = d.sec[s[0]]; if (!visible(d, s[0]) || s[0] === 'notes' || !o || !o.t.trim()) return;
      /* long sections are split on blank lines so the text stays large */
      var parts = o.t.split(/\n\s*\n/), chunk = '', n = 0;
      parts.forEach(function (p, k) { if (chunk && (chunk + p).length > 520) { pr.sl.push({ t: s[1], body: chunk, ai: o.ai && !o.v }); chunk = ''; } chunk += (chunk ? '\n\n' : '') + p; });
      if (chunk) pr.sl.push({ t: s[1], body: chunk, ai: o.ai && !o.v });
    });
    pr.i = 0;
    var el = overlay('xpres', 'پیشکش', '<div id="pBody"></div><div class="pnav"><button data-pn="1" aria-label="اگلا">‹</button><span id="pCnt"></span><button data-pfs="-1">A−</button><button data-pfs="1">A+</button><button data-pn="-1" aria-label="پچھلا">›</button></div>');
    el.classList.add('pres');
    if (!el.dataset.w) {
      el.dataset.w = '1';
      $('[data-dback]', el).addEventListener('click', function () { el.hidden = true; });
      el.addEventListener('click', function (e) { var b = e.target.closest('[data-pn]'), f = e.target.closest('[data-pfs]'); if (b) go(+b.dataset.pn); if (f) { pr.fs = Math.max(.7, Math.min(2, pr.fs + .15 * f.dataset.pfs)); paint(); } });
      document.addEventListener('keydown', function (e) { if (el.hidden) return; if (e.key === 'ArrowLeft') go(1); else if (e.key === 'ArrowRight') go(-1); else if (e.key === 'Escape') el.hidden = true; });
      var x0 = null; el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      el.addEventListener('touchend', function (e) { if (x0 === null) return; var dx = e.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(dx) > 60) go(dx < 0 ? 1 : -1); });
    }
    el.hidden = false; paint();
  }
  function go(n) { pr.i = Math.max(0, Math.min(pr.sl.length - 1, pr.i + n)); paint(); }
  function paint() {
    var s = pr.sl[pr.i];
    $('#pBody').innerHTML = '<div class="ps" style="font-size:' + (22 * pr.fs) + 'px"><div class="pt">' + esc(s.t) + (s.ai ? ' <small>🤖 غیر تصدیق شدہ</small>' : '') + '</div><div class="pb">' + html(s.body) + '</div></div>';
    $('#pCnt').textContent = ur(pr.i + 1) + ' / ' + ur(pr.sl.length);
  }

  /* ---------- events ---------- */
  function onInput(e) {
    var t = e.target;
    if (t.matches && t.matches('textarea[data-t]')) { grow(t); return; }
    if (t.id === 'dSearch') { st.q = t.value; var pos = t.selectionStart; home(); var n = $('#dSearch', root); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.id === 'dTaf') { st.tafsirSrc = t.value; return; }
    if (t.id === 'dHq') { var d = st.cur; $('#dHres', root).innerHTML = hadithList(t.value.trim() ? searchH(t.value) : (d.sec.hadith.sug || [])); }
  }
  function searchH(q) {
    var H = window.HADITH || [], w = words(q), r = [];
    if (!w.length) w = [norm(q)];
    H.forEach(function (h, i) { var hay = norm(h[0] + ' ' + h[2] + ' ' + h[1]), ok = w.every(function (x) { return hay.indexOf(x) >= 0; }); if (ok) r.push(i); });
    return r.slice(0, 8);
  }
  function onClick(e) {
    var t;
    if ((t = e.target.closest('[data-dnew]'))) { st.tafsirSrc = ''; return setup(); }
    if ((t = e.target.closest('[data-dopen]'))) { var d = all().filter(function (x) { return x.id === t.dataset.dopen; })[0]; if (d) { if (!d.sec.hadith.sug) d.sec.hadith.sug = suggest(d); edit(d); } return; }
    if ((t = e.target.closest('[data-ddel]'))) { if (confirm('یہ درس ہمیشہ کے لیے حذف کریں؟')) { saveAll(all().filter(function (x) { return x.id !== t.dataset.ddel; })); home(); } return; }
    if ((t = e.target.closest('[data-dmin]'))) { st.mins = +t.dataset.dmin; $$('[data-dmin]', root).forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); return; }
    if ((t = e.target.closest('[data-dgo]'))) { build().then(function (d) { if (!d.sec.tilawat.t) { toast('قرآن کا متن لوڈ نہیں ہو سکا'); return; } edit(d); }); return; }
    if ((t = e.target.closest('[data-dsave]'))) { sync(); persist(st.cur); toast('درس محفوظ ہو گیا'); return; }
    if ((t = e.target.closest('[data-dpres]'))) return present(st.cur);
    if ((t = e.target.closest('[data-dprint]'))) return doPrint(st.cur);
    if ((t = e.target.closest('[data-dcopy]'))) { var x = fullText(st.cur); if (navigator.clipboard) navigator.clipboard.writeText(x).then(function () { toast('پورا درس نقل ہو گیا'); }, function () { toast('نقل نہیں ہو سکا'); }); return; }
    if ((t = e.target.closest('[data-dshare]'))) { var s = fullText(st.cur); if (navigator.share) navigator.share({ title: 'درسِ قرآن', text: s }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(s).then(function () { toast('شیئر کی سہولت نہیں، متن نقل ہو گیا'); }); return; }
    if ((t = e.target.closest('[data-daiall]'))) { var keys = SECS.filter(function (s) { return s[2] === 'ai' && visible(st.cur, s[0]) && !st.cur.sec[s[0]].t.trim(); }).map(function (s) { return s[0]; }); if (!keys.length) return toast('سب حصے بھرے ہوئے ہیں'); return runAI(keys); }
    if ((t = e.target.closest('[data-dai1]'))) return runAI([t.dataset.dai1]);
    if ((t = e.target.closest('[data-dver]'))) { sync(); var o = st.cur.sec[t.dataset.dver]; o.v = !o.v; var y = root.querySelector('#dBody').scrollTop; edit(st.cur); root.querySelector('#dBody').scrollTop = y; return; }
    if ((t = e.target.closest('[data-dadd]'))) { sync(); var h = (window.HADITH || [])[+t.dataset.dadd], o2 = st.cur.sec.hadith; if (o2.t.indexOf(h[3]) >= 0 && o2.t.indexOf(h[2].slice(0, 20)) >= 0) return toast('یہ حدیث پہلے سے شامل ہے'); o2.t += (o2.t ? '\n\n' : '') + hadithText(h); var ta = $('textarea[data-t="hadith"]', root); ta.value = o2.t.replace(/<<\/?ar>>/g, ''); grow(ta); toast('حدیث شامل ہو گئی'); return; }
  }
  document.addEventListener('change', function (e) {
    if (!root || root.hidden || st.view !== 'setup') return;
    var t = e.target;
    if (t.id === 'dJuz' && t.value !== '') { var j = JUZ[+t.value]; st.s = j[0]; st.a1 = j[1]; st.a2 = Math.min(j[1] + 6, SUR[j[0] - 1][2]); setup(); }
    else if (t.id === 'dSur') { st.s = +t.value; st.a1 = 1; st.a2 = Math.min(7, SUR[st.s - 1][2]); setup(); }
    else if (t.id === 'dA1') { st.a1 = +t.value; if (st.a2 < st.a1) st.a2 = st.a1; setup(); }
    else if (t.id === 'dA2') { st.a2 = Math.max(+t.value, st.a1); setup(); }
  });
  document.addEventListener('change', function (e) { if (e.target.id === 'dKey') setKey(e.target.value.trim()); });

  /* ---------- menu tile ---------- */
  function addTile() {
    var g = document.getElementById('mTiles');
    if (!g) { setTimeout(addTile, 400); return; }
    if (g.querySelector('[data-xtile="dars"]')) return;
    var b = document.createElement('button'); b.setAttribute('data-xtile', 'dars'); b.innerHTML = '<span>📖</span><b>درسِ قرآن</b>';
    b.addEventListener('click', open); g.insertBefore(b, g.firstChild);
  }
  addTile();
  window.TaqweemDars = { open: open, _suggest: suggest, _build: function (s, a, b, m) { st.s = s; st.a1 = a; st.a2 = b; st.mins = m; return build(); }, _full: fullText };
})();
