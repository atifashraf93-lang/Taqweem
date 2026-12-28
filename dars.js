/* Taqweem: Dars-e-Quran preparation, without AI and without any key.
   On the phone: ayat, Urdu translation, numbered hadith and ready themes (dars-data.js). From the internet, then kept on the phone:
   Tafseer Ibn Kathir in Urdu (spa5k/tafsir_api) and the word-by-word meaning (quran.com). Everything can be edited. */
(function () {
  'use strict';
  var Core = window.TaqweemCore, Data = window.TaqweemData, D = window.TaqweemDaily;
  if (!Core || !Data || !D) return;
  var ur = D.ur, esc = D.esc, store = D.store, toast = D.toast, SUR = Data.SURAHS;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* key, title, kind (auto | hadith | ai | dua | user), shown from this many minutes */
  var SECS = [
    ['tilawat', 'تلاوتِ آیات', 'auto', 10], ['tarjuma', 'آسان اردو ترجمہ', 'auto', 10], ['lafzi', 'لفظی ترجمہ', 'w', 30],
    ['tafseer', 'تفسیر کی وضاحت', 'w', 20], ['shan', 'شانِ نزول', 'w', 30], ['markazi', 'آیات کا مرکزی مضمون', 'w', 10],
    ['nukte', 'اہم نکات', 'w', 10], ['sabaq', 'عملی زندگی کے لیے سبق', 'w', 10], ['islah', 'اصلاحِ نفس', 'w', 30],
    ['muashrati', 'معاشرتی پیغام', 'w', 30], ['hadith', 'متعلقہ مستند احادیث', 'hadith', 20], ['waqiat', 'صحابہ کرامؓ اور صالحین کے مستند واقعات', 'w', 45],
    ['sawal', 'سوالات برائے سامعین', 'w', 20], ['khulasa', 'اختتامی خلاصہ', 'w', 10], ['dua', 'دعا', 'dua', 10], ['notes', 'میرے ذاتی نوٹس، مثالیں اور یاددہانیاں', 'user', 0]
  ];
  var HINT = {
    lafzi: 'انٹرنیٹ ہو تو خود بھر جاتا ہے۔',
    tafseer: 'نیچے تفسیر ابنِ کثیر سے حصے چنیں، یا کسی مستند تفسیر سے خود لکھیں۔',
    shan: 'صرف وہی لکھیں جو کسی مستند تفسیر میں مذکور ہو۔ تفسیر میں ذکر ملے تو نیچے دکھایا جاتا ہے۔',
    waqiat: 'صرف مستند واقعہ حوالے کے ساتھ لکھیں۔ تفسیر میں کوئی واقعہ ملے تو نیچے دکھایا جاتا ہے۔',
    markazi: 'اوپر سے موضوع چنیں تو یہ حصہ خود بھر جائے گا۔'
  };
  var DUA = '<<ar>>رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ<</ar>>\n(البقرۃ ۲:۲۰۱) اے ہمارے رب! ہمیں دنیا میں بھلائی دے اور آخرت میں بھلائی دے اور ہمیں آگ کے عذاب سے بچا۔\n\n<<ar>>رَبِّ زِدْنِي عِلْمًا<</ar>>\n(طٰہٰ ۲۰:۱۱۴) اے میرے رب! میرا علم بڑھا دے۔\n\nاے اللہ! ہمیں اس درس کو سمجھنے، اس پر عمل کرنے اور دوسروں تک پہنچانے کی توفیق عطا فرما۔ آمین۔';
  var JUZ = [[1, 1], [2, 142], [2, 253], [3, 93], [4, 24], [4, 148], [5, 82], [6, 111], [7, 88], [8, 41], [9, 93], [11, 6], [12, 53], [15, 1], [17, 1], [18, 75], [21, 1], [23, 1], [25, 21], [27, 56], [29, 46], [33, 31], [36, 28], [39, 32], [41, 47], [46, 1], [51, 31], [58, 1], [67, 1], [78, 1]];
  var BUDGET = { 10: 0, 20: 220, 30: 380, 45: 600 }; /* words of tafseer put in by itself */
  var TH = window.DARS_THEMES || [];
  var MAXAY = 30;
  var st = { s: 1, a1: 1, a2: 7, mins: 20, cur: null, q: '', tf: [], tfState: '', dirty: false };

  function norm(s) { return String(s).replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[يىیۓے]/g, 'ی').replace(/[كک]/g, 'ک').replace(/[ةۃھه]/g, 'ہ').replace(/\s+/g, ' ').trim().toLowerCase(); }
  function all() { return store('dars') || []; }
  function saveAll(a) { store('dars', a); }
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

  /* ---------- themes: found from the words of the translation, or chosen by the person ---------- */
  function themesIn(d) {
    var u = norm(d.urText || ''), r = [];
    TH.forEach(function (x, i) { var n = 0; x[2].forEach(function (w) { w = norm(w); var p = u.indexOf(w); while (p >= 0) { n++; p = u.indexOf(w, p + w.length); } }); if (n) r.push([n, i]); });
    return r.sort(function (a, b) { return b[0] - a[0] || a[1] - b[1]; }).map(function (x) { return x[1]; });
  }
  function num(l) { return l.map(function (x, i) { return ur(i + 1) + '۔ ' + x; }).join('\n'); }
  function pick(T, k, each) { var o = []; T.forEach(function (x) { o = o.concat(x[k].slice(0, each)); }); return o; }
  /* writes the theme's text; what the person has changed is never overwritten */
  function fillThemes(d) {
    var T = (d.th || []).map(function (i) { return TH[i]; }).filter(Boolean), g = {}, one = T.length < 2;
    var line = function (k) { return T.map(function (x) { return x[k]; }).join('\n'); };
    g.markazi = line(4); g.nukte = num(pick(T, 5, one ? 3 : 2)); g.sabaq = num(pick(T, 6, 2)); g.islah = line(7); g.muashrati = line(8); g.sawal = num(pick(T, 9, one ? 3 : 2));
    g.khulasa = T.length ? 'آج ہم نے ' + rangeText(d) + ' کو سمجھنے کی کوشش کی۔\nمرکزی بات: ' + T[0][4] + '\nآج کا عمل: ' + T[0][6][0] + '\nاللہ ہمیں سمجھنے اور عمل کرنے کی توفیق دے۔ آمین۔' : '';
    Object.keys(g).forEach(function (k) { var o = d.sec[k] || (d.sec[k] = { t: '' }); if (!o.t.trim() || o.t === o.g) { o.t = g[k]; o.g = g[k]; o.ai = false; } });
    var h = d.sec.hadith, hx = T.length ? themeHadith(T) : [];
    if (hx.length) { var ht = hx.slice(0, d.mins >= 30 ? 2 : 1).map(function (i) { return hadithText((window.HADITH || [])[i]); }).join('\n\n'); h.sug = hx.concat((h.sug || []).filter(function (i) { return hx.indexOf(i) < 0; })).slice(0, 8); if (!h.t.trim() || h.t === h.g) { h.t = ht; h.g = ht; } }
  }
  function themeHadith(T) {   /* chosen by hand in dars-data.js; the themes take turns */
    var H = window.HADITH || [], r = [];
    for (var k = 0; k < 4; k++) T.forEach(function (x) { for (var i = 0; x[3][k] && i < H.length; i++) if (H[i][2].indexOf(x[3][k]) === 0) { if (r.indexOf(i) < 0) r.push(i); break; } });
    return r;
  }

  /* ---------- tafseer and word meanings: from the phone first, then the network ---------- */
  var TF = ['https://cdn.jsdelivr.net/gh/spa5k/tafsir_api@main/tafsir/ur-tafseer-ibn-e-kaseer/', 'https://raw.githubusercontent.com/spa5k/tafsir_api/main/tafsir/ur-tafseer-ibn-e-kaseer/'];
  function cached(k, urls, shape) {
    var C = (window.TaqweemKutub || {}).cache || { get: function () { return Promise.resolve(null); }, put: function () { return Promise.resolve(); } };
    function net(i) {
      var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 25000);
      return fetch(urls[i], ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); }).then(function (j) { clearTimeout(tm); return shape(j); })
        .catch(function (e) { clearTimeout(tm); if (i + 1 < urls.length) return net(i + 1); throw e; });
    }
    return C.get(k).then(function (v) { return v || net(0).then(function (x) { C.put(k, x).catch(function () { /* phone is full */ }); return x; }); });
  }
  function eachOf(list, fn) { var i = 0, out = []; function step() { if (i >= list.length) return Promise.resolve(); var n = i++; return fn(list[n]).then(function (v) { out[n] = v; return step(); }); } return Promise.all([step(), step(), step(), step(), step(), step()]).then(function () { return out; }); }
  function wc(s) { return s.split(/\s+/).filter(Boolean).length; }
  function pieces(t) {   /* readable parts of about 70 words, cut at the end of a sentence */
    var s = String(t).replace(/\s+/g, ' ').trim().match(/[^۔؟!]+[۔؟!]*/g) || [], o = [], c = '';
    s.forEach(function (x) { x = x.trim(); if (!x) return; if (wc(x) > 130) { if (c) { o.push(c); c = ''; } var p = ''; x.replace(/،/g, '،\n').split(/\n|(?= اور )/).forEach(function (y) { p += y; if (wc(p) > 70) { o.push(p.trim()); p = ''; } }); c = p.trim(); return; } c += (c ? ' ' : '') + x; if (wc(c) >= 55) { o.push(c); c = ''; } });
    if (c) { if (o.length && wc(c) < 15) o[o.length - 1] += ' ' + c; else o.push(c); }
    return o;
  }
  function loadTf(d) {
    var l = []; for (var a = d.a1; a <= d.a2; a++) l.push(a);
    return eachOf(l, function (a) { return cached('tf/' + d.s + ':' + a, TF.map(function (b) { return b + d.s + '/' + a + '.json'; }), function (j) { if (!j.text) throw new Error('empty'); return j.text; }); }).then(function (x) {
      var g = []; x.forEach(function (t, i) { var p = g[g.length - 1]; if (p && p.t === t) p.b = l[i]; else g.push({ a: l[i], b: l[i], t: t }); });
      var o = []; g.forEach(function (y, n) { pieces(y.t).forEach(function (t, i) { o.push({ g: n, i: i, ref: 'تفسیر ابنِ کثیر، سورۃ ' + SUR[d.s - 1][0] + '، آیت ' + ur(y.a) + (y.b > y.a ? ' تا ' + ur(y.b) : ''), t: t }); }); });
      return o;
    });
  }
  function loadWords(d) {
    var pg = []; for (var p = Math.floor((d.a1 - 1) / 10) + 1; p <= Math.floor((d.a2 - 1) / 10) + 1; p++) pg.push(p);
    return eachOf(pg, function (p) { return cached('wb/' + d.s + '/' + p, ['https://api.quran.com/api/v4/verses/by_chapter/' + d.s + '?words=true&language=ur&word_fields=text_uthmani&per_page=10&page=' + p], function (j) {
      var o = (j.verses || []).map(function (v) { return [v.verse_number, v.words.filter(function (w) { return w.char_type_name === 'word'; }).map(function (w) { return w.text_uthmani + ' = ' + ((w.translation || {}).text || ''); }).join(' | ')]; }); if (!o.length) throw new Error('empty'); return o; }); })
      .then(function (x) { var o = []; x.forEach(function (y) { y.forEach(function (v) { if (v[0] >= d.a1 && v[0] <= d.a2) o.push('﴿' + ur(v[0]) + '﴾ ' + v[1]); }); }); return o.join('\n'); });
  }
  function piece(x) { return x.t + '\n(ماخذ: ' + x.ref + ')'; }
  /* the beginning of the tafseer of every group of ayat, then further parts, until the time given is used */
  function firstPieces(d) {
    var left = BUDGET[d.mins] || 0, o = [], l = st.tf.slice().sort(function (a, b) { return a.i - b.i || a.g - b.g; });
    l.some(function (x) { var n = wc(x.t); if (left <= 0) return true; left -= n; o.push(x); return false; });
    return o.sort(function (a, b) { return a.g - b.g || a.i - b.i; }).map(piece).join('\n\n');
  }
  function setSec(d, k, v) { var o = d.sec[k]; o.t = v; o.g = v; if (st.cur !== d || st.view !== 'edit') return; var t = $('textarea[data-t="' + k + '"]', root); if (t) { t.value = v; grow(t); } }
  function online(d) {
    st.tf = []; st.tfState = 'wait'; paintTf(d);
    loadTf(d).then(function (o) {
      if (st.cur !== d) return; sync(); st.tf = o; st.tfState = 'ok';
      if (!d.done && !d.sec.tafseer.t.trim()) setSec(d, 'tafseer', firstPieces(d));
      paintTf(d); meter(d);
    }, function () { if (st.cur === d) { st.tfState = 'err'; paintTf(d); } });
    if (!d.done && !d.sec.lafzi.t.trim()) loadWords(d).then(function (t) { if (st.cur !== d) return; sync(); if (!d.sec.lafzi.t.trim()) setSec(d, 'lafzi', t); }, function () { /* the section stays empty */ });
  }
  var FIND = { shan: /شان ?ِ?نزول|سبب نزول|نازل ہوئی|نازل ہوئیں|آیت اتری|آیتیں اتریں/, waqiat: /واقعہ|ایک مرتبہ|ایک دن|ایک شخص|ایک صحابی/ };
  function paintTf(d) {
    ['tafseer', 'shan', 'waqiat'].forEach(function (k) {
      var b = $('[data-tfp="' + k + '"]', root); if (!b) return;
      if (st.tfState === 'wait') { b.innerHTML = k === 'tafseer' ? '<p class="dhint">تفسیر آ رہی ہے…</p>' : ''; return; }
      if (st.tfState === 'err') { b.innerHTML = k === 'tafseer' ? '<p class="dhint">تفسیر کے لیے ایک بار انٹرنیٹ چاہیے۔ باقی درس تیار ہے۔</p><div class="dtools"><button data-dtry>دوبارہ کوشش کریں</button></div>' : ''; return; }
      var t = (d.sec[k] || {}).t || '', n = 0, h = st.tf.map(function (x, i) {
        if (FIND[k] && !FIND[k].test(x.t)) return ''; n++; var on = t.indexOf(x.t) >= 0;
        return '<div class="dh1"><div>' + esc(x.t) + '</div><small>' + esc(x.ref) + '</small><br><button data-dtf="' + k + ':' + i + '" aria-pressed="' + on + '">' + (on ? '✓ شامل ہے، ہٹائیں' : '+ شامل کریں') + '</button></div>';
      }).join('');
      var was = $('details', b), op = was && was.open;
      b.innerHTML = n ? '<details class="dtf"' + (op ? ' open' : '') + '><summary>' + (k === 'tafseer' ? 'تفسیر ابنِ کثیر سے چنیں' : 'تفسیر میں ممکنہ ذکر، پڑھ کر چنیں') + ' (' + ur(n) + ')</summary>' + h + '</details>' : '';
    });
  }
  /* about how long the lesson takes to say */
  function minutes(d) { var n = 0; SECS.forEach(function (s) { if (visible(d, s[0]) && s[0] !== 'notes' && s[0] !== 'lafzi') n += wc((d.sec[s[0]] || {}).t || ''); }); return Math.max(1, Math.round(n / 95)); }
  function meter(d) { var m = $('#dMeter', root); if (!m) return; var n = minutes(d); m.textContent = 'اس وقت درس تقریباً ' + ur(n) + ' منٹ کا ہے' + (n > d.mins * 1.25 ? '، کچھ حصہ کم کر لیں یا دورانیہ بڑھائیں۔' : n < d.mins * 0.6 ? '، تفسیر سے مزید حصے شامل کر سکتے ہیں یا اپنی مثالیں دیں۔' : '۔'); }

  /* ---------- new / open dars ---------- */
  function build(theme) {
    var span = Math.min(st.a2, st.a1 + MAXAY - 1);
    return verses(st.s, st.a1, span).then(function (v) {
      var d = { id: 'd' + Date.now().toString(36), s: st.s, a1: st.a1, a2: span, mins: st.mins, sec: {}, updated: Date.now() };
      d.urText = v.map(function (x) { return x.ur; }).join(' ');
      d.sec.tilawat = { t: v.map(function (x) { return '<<ar>>' + x.ar + ' ﴿' + ur(x.a) + '﴾<</ar>>'; }).join('\n') };
      d.sec.tarjuma = { t: v.map(function (x) { return ur(x.a) + '۔ ' + x.ur; }).join('\n') };
      d.sec.dua = { t: DUA };
      var sg = suggest(d); d.sec.hadith = { t: sg.length ? hadithText((window.HADITH || [])[sg[0]]) : '' };
      d.sec.hadith.sug = sg; d.sec.hadith.g = d.sec.hadith.t;
      SECS.forEach(function (s) { if (!d.sec[s[0]]) d.sec[s[0]] = { t: '' }; });
      d.th = theme === undefined ? themesIn(d).slice(0, d.mins >= 30 ? 2 : 1) : [theme]; fillThemes(d);
      return d;
    });
  }

  /* ---------- screens ---------- */
  var root;
  function open() {
    root = overlay('xdars', 'درسِ قرآن', '<div class="hl" id="dBody"></div>');
    if (!root.dataset.w) {
      root.dataset.w = '1';
      $('[data-dback]', root).addEventListener('click', function () { if (st.view === 'edit') { sync(); if (st.dirty) { persist(st.cur); toast('درس محفوظ ہو گیا'); } home(); } else if (st.view === 'setup') home(); else root.hidden = true; });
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
    setBody(title('📖 درسِ قرآن', 'موضوع یا آیات چنیں، درس تیار ملے گا۔ پھر اپنی مرضی سے بدلیں اور پیش کریں۔') +
      '<button class="btn" data-dnew style="margin-top:8px">+ اپنی آیات سے درس بنائیں</button>' +
      '<details class="dthemes"' + (list.length ? '' : ' open') + '><summary>تیار موضوعات (' + ur(TH.length) + ')</summary><div class="dtg">' + TH.map(function (x, i) { return '<button data-dth="' + i + '"><b>' + x[0] + '</b><span>' + SUR[x[1][0] - 1][0] + ' ' + ur(x[1][1]) + (x[1][2] > x[1][1] ? ' تا ' + ur(x[1][2]) : '') + '</span></button>'; }).join('') + '</div></details>' +
      '<div class="search" style="margin-top:12px"><input id="dSearch" type="search" placeholder="محفوظ دروس میں تلاش" value="' + esc(st.q) + '"></div>' +
      '<div style="margin-top:10px">' + (list.length ? list.map(function (d) {
        return '<div class="dscard"><button class="dopen" data-dopen="' + d.id + '"><b>' + rangeText(d) + '</b><span>' + ur(d.mins) + ' منٹ، ' + new Date(d.updated).toLocaleDateString('ur-PK') + '</span></button><button class="ddel" data-ddel="' + d.id + '" aria-label="حذف کریں">🗑️</button></div>';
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
      '<button class="btn" data-dgo style="margin-top:14px">درس بنائیں</button>' +
      '<p style="color:var(--muted);font-size:13px;line-height:2">آیات، ترجمہ، موضوع کے نکات، سبق، سوالات، حدیث اور دعا خود بھر جاتے ہیں۔ انٹرنیٹ ہو تو تفسیر ابنِ کثیر اور لفظی ترجمہ بھی آ جاتے ہیں۔</p>');
  }

  function edit(d) {
    st.view = 'edit'; st.cur = d; st.dirty = false;
    var found = themesIn(d), show = (d.th || []).concat(found.filter(function (i) { return (d.th || []).indexOf(i) < 0; })), old = SECS.some(function (s) { var o = d.sec[s[0]]; return o && o.ai && o.t && !o.v; });
    var h = title(rangeText(d), 'درس تیار ہے۔ ہر حصہ آپ بدل سکتے ہیں۔') +
      '<div class="dbar2" style="margin-bottom:10px"><button class="btn" data-dpres>پیش کریں</button><button class="btn ghost" data-dshare>شیئر</button></div>' +
      '<div class="htopics">' + [10, 20, 30, 45].map(function (m) { return '<button data-dmin="' + m + '" aria-pressed="' + (d.mins === m) + '">' + ur(m) + ' منٹ</button>'; }).join('') + '</div><p class="dhint" id="dMeter"></p>' +
      '<div class="dsec"><div class="dh"><b>موضوع</b></div><div class="dwrap">' + show.map(function (i) { return TH[i] ? '<button data-dtg="' + i + '" aria-pressed="' + ((d.th || []).indexOf(i) >= 0) + '">' + TH[i][0] + '</button>' : ''; }).join('') +
      '<select id="dMore" aria-label="دوسرا موضوع"><option value="">+ دوسرا موضوع</option>' + TH.map(function (x, i) { return show.indexOf(i) < 0 ? '<option value="' + i + '">' + x[0] + '</option>' : ''; }).join('') + '</select></div>' +
      '<p class="dhint">موضوع بدلنے سے نکات، سبق اور سوالات بدل جاتے ہیں۔ جو آپ نے خود لکھا ہو وہ نہیں بدلتا۔ یہ نکات ایپ کے ہیں، تفسیر نہیں؛ بیان سے پہلے عالم یا تفسیر سے ملا لیں۔</p></div>' +
      (old ? '<div class="dwarn">⚠️ 🤖 والے حصے پہلے AI نے لکھے تھے اور غیر تصدیق شدہ ہیں۔ حوالہ دیکھ کر ✓ تصدیق کا بٹن دبائیں۔</div>' : '');
    SECS.forEach(function (s) {
      if (!visible(d, s[0])) return;
      var o = d.sec[s[0]] || (d.sec[s[0]] = { t: '' });
      h += '<section class="dsec" data-k="' + s[0] + '"><div class="dh"><b>' + s[1] + '</b><span class="dbadge">' + (o.ai ? (o.v ? '<i class="ok">✓ تصدیق شدہ</i>' : '<i class="un">🤖 غیر تصدیق شدہ</i>') : '') + '</span></div>' +
        (HINT[s[0]] && !o.t ? '<p class="dhint">' + HINT[s[0]] + '</p>' : '') +
        '<textarea data-t="' + s[0] + '" rows="' + (s[2] === 'auto' ? 6 : 4) + '" placeholder="' + (s[2] === 'user' ? 'اپنے نوٹس یہاں لکھیں' : 'یہاں لکھیں') + '">' + esc((o.t || '').replace(/<<\/?ar>>/g, '')) + '</textarea>' +
        '<div class="dtools">' + (o.ai && o.t ? '<button data-dver="' + s[0] + '">' + (o.v ? 'تصدیق ہٹائیں' : '✓ تصدیق کر لی') + '</button>' : '') + '</div>' +
        (s[0] === 'hadith' ? hadithPanel(d) : '') + (s[0] === 'tafseer' || FIND[s[0]] ? '<div data-tfp="' + s[0] + '"></div>' : '') + '</section>';
    });
    h += '<div class="dbar"><button class="btn" data-dsave>💾 محفوظ کریں</button><div class="dbar2"><button class="btn ghost" data-dpres>🎞️ پیش کریں</button><button class="btn ghost" data-dprint>🖨️ پرنٹ</button><button class="btn ghost" data-dcopy>نقل</button><button class="btn ghost" data-dshare>شیئر</button></div></div>';
    setBody(h);
    $$('textarea', root).forEach(grow);
    if (st.tfOf === d && st.tfState === 'ok') { if (!d.done && !d.sec.tafseer.t.trim() && visible(d, 'tafseer')) setSec(d, 'tafseer', firstPieces(d)); paintTf(d); } else { st.tfOf = d; online(d); }
    meter(d);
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
      if (t.value !== orig) { st.dirty = true; o.t = (k === 'tilawat' || k === 'dua' || k === 'hadith') ? rewrap(t.value, o.t) : t.value; if (o.ai) o.v = false; }
    });
  }
  /* edited text: keep Arabic blocks big. Lines that are mostly Arabic letters get the Arabic tag again. */
  function rewrap(v) {
    return v.split('\n').map(function (l) { var a = (l.match(/[؀-ۿ]/g) || []).length, diac = (l.match(/[ً-ٰٟ]/g) || []).length; return diac > 3 && diac / Math.max(a, 1) > 0.3 ? '<<ar>>' + l + '<</ar>>' : l; }).join('\n');
  }
  function persist(d) { d.done = true; st.dirty = false; d.updated = Date.now(); var a = all(), i = a.map(function (x) { return x.id; }).indexOf(d.id); if (i >= 0) a[i] = d; else a.push(d); saveAll(a); }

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
    p.innerHTML = '<h1>درسِ قرآن</h1><h2>' + rangeText(d) + '، ' + ur(d.mins) + ' منٹ</h2>' + SECS.map(function (s) {
      var o = d.sec[s[0]]; if (!visible(d, s[0]) || !o || !o.t.trim()) return '';
      return '<h3>' + s[1] + (o.ai && !o.v ? ' <small>(AI مسودہ، غیر تصدیق شدہ)</small>' : '') + '</h3><p>' + html(o.t) + '</p>';
    }).join('') + '<p class="pf">تقویم · Developed by SMAA</p>';
    document.body.classList.add('dprinting');
    var done = function () { document.body.classList.remove('dprinting'); window.removeEventListener('afterprint', done); };
    window.addEventListener('afterprint', done);
    setTimeout(function () { try { window.print(); } catch (e) { toast('پرنٹ نہیں ہو سکا، شیئر استعمال کریں'); } setTimeout(done, 2000); }, 150);
  }

  /* ---------- presentation ---------- */
  var pr = { i: 0, sl: [], fs: 1, t0: 0, mins: 20 };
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
    pr.i = 0; pr.t0 = Date.now(); pr.mins = d.mins;
    var el = overlay('xpres', 'پیشکش', '<div id="pBody"></div><div class="pnav"><button data-pn="1" aria-label="اگلا">‹</button><span id="pCnt"></span><span id="pClk"></span><button data-pfs="-1">A−</button><button data-pfs="1">A+</button><button data-pn="-1" aria-label="پچھلا">›</button></div>');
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
  function clock() { var c = $('#pClk'), n = Math.floor((Date.now() - pr.t0) / 1000); if (!c) return; c.textContent = ur(Math.floor(n / 60)) + ':' + ur(('0' + n % 60).slice(-2)) + ' / ' + ur(pr.mins); c.style.color = n > pr.mins * 60 ? '#E0785A' : ''; }
  setInterval(function () { var x = document.getElementById('xpres'); if (x && !x.hidden) clock(); }, 1000);
  function go(n) { pr.i = Math.max(0, Math.min(pr.sl.length - 1, pr.i + n)); paint(); }
  function paint() {
    var s = pr.sl[pr.i];
    $('#pBody').innerHTML = '<div class="ps" style="font-size:' + (22 * pr.fs) + 'px"><div class="pt">' + esc(s.t) + (s.ai ? ' <small>🤖 غیر تصدیق شدہ</small>' : '') + '</div><div class="pb">' + html(s.body) + '</div></div>';
    clock(); $('#pCnt').textContent = ur(pr.i + 1) + ' / ' + ur(pr.sl.length);
  }

  /* ---------- events ---------- */
  function onInput(e) {
    var t = e.target;
    if (t.matches && t.matches('textarea[data-t]')) { st.dirty = true; grow(t); return; }
    if (t.id === 'dSearch') { st.q = t.value; var pos = t.selectionStart; home(); var n = $('#dSearch', root); n.focus(); n.setSelectionRange(pos, pos); return; }
    if (t.id === 'dHq') { var d = st.cur; $('#dHres', root).innerHTML = hadithList(t.value.trim() ? searchH(t.value) : (d.sec.hadith.sug || [])); }
  }
  function searchH(q) {
    var H = window.HADITH || [], w = words(q), r = [];
    if (!w.length) w = [norm(q)];
    H.forEach(function (h, i) { var hay = norm(h[0] + ' ' + h[2] + ' ' + h[1]), ok = w.every(function (x) { return hay.indexOf(x) >= 0; }); if (ok) r.push(i); });
    return r.slice(0, 8);
  }
  function reedit() { var y = $('#dBody', root).scrollTop, x = st.dirty; edit(st.cur); st.dirty = x; $('#dBody', root).scrollTop = y; }
  function theme(i) { var d = st.cur; sync(); d.th = d.th || []; var p = d.th.indexOf(i); if (p >= 0) d.th.splice(p, 1); else d.th.push(i); fillThemes(d); st.dirty = true; edit(d); st.dirty = true; }
  function onClick(e) {
    var t;
    if ((t = e.target.closest('[data-dnew]'))) return setup();
    if ((t = e.target.closest('[data-dth]'))) { var x0 = TH[+t.dataset.dth], ix = +t.dataset.dth; st.s = x0[1][0]; st.a1 = x0[1][1]; st.a2 = x0[1][2]; build(ix).then(function (d) { if (!d.sec.tilawat.t) { toast('قرآن کا متن لوڈ نہیں ہو سکا'); return; } edit(d); }); return; }
    if ((t = e.target.closest('[data-dtg]'))) return theme(+t.dataset.dtg);
    if ((t = e.target.closest('[data-dtry]'))) return online(st.cur);
    if ((t = e.target.closest('[data-dtf]'))) { sync(); var pp = t.dataset.dtf.split(':'), xx = st.tf[+pp[1]], os = st.cur.sec[pp[0]], had = os.t.indexOf(xx.t) >= 0; os.t = had ? os.t.replace(piece(xx), '').replace(xx.t, '').replace(/\n{3,}/g, '\n\n').trim() : (os.t.trim() ? os.t.trim() + '\n\n' : '') + piece(xx); st.dirty = true; var tx = $('textarea[data-t="' + pp[0] + '"]', root); tx.value = os.t; grow(tx); paintTf(st.cur); meter(st.cur); return; }
    if ((t = e.target.closest('[data-dopen]'))) { var d = all().filter(function (x) { return x.id === t.dataset.dopen; })[0]; if (d) { d.sec = d.sec || {}; SECS.forEach(function (s) { var o = d.sec[s[0]]; if (!o || typeof o !== 'object') o = d.sec[s[0]] = { t: '' }; if (typeof o.t !== 'string') o.t = ''; }); d.done = true; if (!d.sec.hadith.sug) d.sec.hadith.sug = suggest(d); edit(d); } return; }
    if ((t = e.target.closest('[data-ddel]'))) { if (confirm('یہ درس ہمیشہ کے لیے حذف کریں؟')) { saveAll(all().filter(function (x) { return x.id !== t.dataset.ddel; })); home(); } return; }
    if ((t = e.target.closest('[data-dmin]'))) { st.mins = +t.dataset.dmin; if (st.view === 'edit') { sync(); st.cur.mins = st.mins; fillThemes(st.cur); if (st.cur.sec.tafseer.t === st.cur.sec.tafseer.g && !st.cur.done) st.cur.sec.tafseer.t = ''; reedit(); return; } $$('[data-dmin]', root).forEach(function (b) { b.setAttribute('aria-pressed', b === t); }); return; }
    if ((t = e.target.closest('[data-dgo]'))) { build().then(function (d) { if (!d.sec.tilawat.t) { toast('قرآن کا متن لوڈ نہیں ہو سکا'); return; } edit(d); }); return; }
    if ((t = e.target.closest('[data-dsave]'))) { sync(); persist(st.cur); toast('درس محفوظ ہو گیا'); return; }
    if ((t = e.target.closest('[data-dpres]'))) return present(st.cur);
    if ((t = e.target.closest('[data-dprint]'))) return doPrint(st.cur);
    if ((t = e.target.closest('[data-dcopy]'))) { var x = fullText(st.cur); if (navigator.clipboard) navigator.clipboard.writeText(x).then(function () { toast('پورا درس نقل ہو گیا'); }, function () { toast('نقل نہیں ہو سکا'); }); return; }
    if ((t = e.target.closest('[data-dshare]'))) { var s = fullText(st.cur); if (navigator.share) navigator.share({ title: 'درسِ قرآن', text: s }).catch(function () {}); else if (navigator.clipboard) navigator.clipboard.writeText(s).then(function () { toast('شیئر کی سہولت نہیں، متن نقل ہو گیا'); }); return; }
    if ((t = e.target.closest('[data-dver]'))) { sync(); var o = st.cur.sec[t.dataset.dver]; o.v = !o.v; var y = root.querySelector('#dBody').scrollTop; edit(st.cur); root.querySelector('#dBody').scrollTop = y; return; }
    if ((t = e.target.closest('[data-dadd]'))) { sync(); var h = (window.HADITH || [])[+t.dataset.dadd], o2 = st.cur.sec.hadith; if (o2.t.indexOf(h[3]) >= 0 && o2.t.indexOf(h[2].slice(0, 20)) >= 0) return toast('یہ حدیث پہلے سے شامل ہے'); o2.t += (o2.t ? '\n\n' : '') + hadithText(h); var ta = $('textarea[data-t="hadith"]', root); ta.value = o2.t.replace(/<<\/?ar>>/g, ''); grow(ta); toast('حدیث شامل ہو گئی'); return; }
  }
  document.addEventListener('change', function (e) {
    if (root && !root.hidden && st.view === 'edit' && e.target.id === 'dMore' && e.target.value !== '') return theme(+e.target.value);
    if (root && st.view === 'edit' && st.cur && e.target.matches && e.target.matches('textarea[data-t]')) { sync(); meter(st.cur); return; }
    if (!root || root.hidden || st.view !== 'setup') return;
    var t = e.target;
    if (t.id === 'dJuz' && t.value !== '') { var j = JUZ[+t.value]; st.s = j[0]; st.a1 = j[1]; st.a2 = Math.min(j[1] + 6, SUR[j[0] - 1][2]); setup(); }
    else if (t.id === 'dSur') { st.s = +t.value; st.a1 = 1; st.a2 = Math.min(7, SUR[st.s - 1][2]); setup(); }
    else if (t.id === 'dA1') { st.a1 = +t.value; if (st.a2 < st.a1) st.a2 = st.a1; setup(); }
    else if (t.id === 'dA2') { st.a2 = Math.max(+t.value, st.a1); setup(); }
  });
  try { localStorage.removeItem('taqweem.gkey'); } catch (e) { /* the AI key of older versions is no longer used */ }

  /* ---------- menu tile ---------- */
  function addTile() {
    var g = document.getElementById('mTiles');
    if (!g) { setTimeout(addTile, 400); return; }
    if (g.querySelector('[data-xtile="dars"]')) return;
    var b = document.createElement('button'); b.setAttribute('data-xtile', 'dars'); b.innerHTML = '<span>📖</span><b>درسِ قرآن</b>';
    b.addEventListener('click', open); g.insertBefore(b, g.firstChild);
  }
  addTile();
  window.TaqweemDars = { open: open, _suggest: suggest, _themes: themesIn, _pieces: pieces, _build: function (s, a, b, m, th) { st.s = s; st.a1 = a; st.a2 = b; st.mins = m; return build(th); }, _full: fullText };
})();
