/* Taqweem library: seven hadith books and old Urdu books, read inside the app (no website).
   Hadith text comes chapter by chapter from the open hadith-api project and stays on the phone (IndexedDB "taqkutub").
   Scanned books are shown page by page from the Internet Archive. Names and numbers are in kutub-data.js. */
(function () {
  'use strict';
  var KB = window.KUTUB || [], SC = window.KUTUB_SCAN || [];
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function store(k, v) {
    try { if (v === undefined) { var x = localStorage.getItem('taqweem.' + k); return x === null ? null : JSON.parse(x); } localStorage.setItem('taqweem.' + k, JSON.stringify(v)); } catch (e) { return null; }
  }
  function obj(k) { var o = store(k); return o && typeof o === 'object' && !Array.isArray(o) ? o : {}; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function ur(n) { return String(n).replace(/\d/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'[d]; }); }
  function num(s) { return parseInt(String(s).replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); }).replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); }), 10); }
  function norm(s) {
    return String(s).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640\u200c-\u200f]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/[ىیئ]/g, 'ي').replace(/ؤ/g, 'و').replace(/[ۃہھة]/g, 'ه').replace(/ک/g, 'ك').replace(/\s+/g, ' ').trim();
  }
  function book(id) { for (var i = 0; i < KB.length; i++) if (KB[i].id === id) return KB[i]; return null; }
  function chap(b, s) { for (var i = 0; i < b.ch.length; i++) if (b.ch[i][0] === s) return b.ch[i]; return null; }
  function chapterOf(b, n) { var s = null; for (var i = 0; i < b.runs.length; i += 2) { if (b.runs[i] > n) break; s = b.runs[i + 1]; } return s; }

  /* ---------- text: from the phone first, then the network ---------- */
  var BASE = ['https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/', 'https://raw.githubusercontent.com/fawazahmed0/hadith-api/1/editions/'];
  var dbp = null, mem = {}, memKeys = [];
  function db() {
    if (!dbp) dbp = new Promise(function (ok, no) {
      if (!window.indexedDB) { no(new Error('no storage')); return; }
      var r = indexedDB.open('taqkutub', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('ch'); };
      r.onsuccess = function () { ok(r.result); }; r.onerror = function () { no(r.error); }; r.onblocked = function () { no(new Error('blocked')); };
    });
    return dbp;
  }
  function dbGet(k) { return db().then(function (d) { return new Promise(function (ok) { var q = d.transaction('ch').objectStore('ch').get(k); q.onsuccess = function () { ok(q.result || null); }; q.onerror = function () { ok(null); }; }); }).catch(function () { return null; }); }
  function dbPut(k, v) { return db().then(function (d) { return new Promise(function (ok, no) { var t = d.transaction('ch', 'readwrite'); t.objectStore('ch').put(v, k); t.oncomplete = function () { ok(true); }; t.onerror = t.onabort = function () { no(t.error || new Error('full')); }; }); }); }
  function dbKeys() { return db().then(function (d) { return new Promise(function (ok) { var q = d.transaction('ch').objectStore('ch').getAllKeys(); q.onsuccess = function () { ok(q.result || []); }; q.onerror = function () { ok([]); }; }); }).catch(function () { return []; }); }
  function getJson(path, i) {
    i = i || 0;
    var ctl = window.AbortController ? new AbortController() : null, tm = setTimeout(function () { if (ctl) ctl.abort(); }, 45000);
    return fetch(BASE[i] + path, ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw new Error('http ' + r.status); return r.json(); })
      .then(function (j) { clearTimeout(tm); return j; }, function (e) { clearTimeout(tm); if (i + 1 < BASE.length) return getJson(path, i + 1); throw e; });
  }
  var GR = [[/very daif|daif jiddan/i, 'سخت ضعیف'], [/mawdu|maudu/i, 'موضوع'], [/munkar/i, 'منکر'], [/shadh/i, 'شاذ'], [/daif/i, 'ضعیف'], [/hasan sahih/i, 'حسن صحیح'], [/sahih/i, 'صحیح'], [/hasan/i, 'حسن']];
  function grade(l) {
    var g = (l || []).filter(function (x) { return /albani/i.test(x.name); })[0]; if (!g) return '';
    for (var i = 0; i < GR.length; i++) if (GR[i][0].test(g.grade)) return GR[i][1];
    return '';
  }
  function clean(t) { return String(t || '').replace(/[۰-۹]+\s*؎/g, '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').replace(/\s+([۔،؟])/g, '$1').trim(); }
  function pack(a, u) {   /* [number, Arabic, Urdu, grade] */
    var m = {}; (u.hadiths || []).forEach(function (h) { m[h.hadithnumber] = h; });
    var out = [];
    (a.hadiths || []).forEach(function (h) {
      var v = m[h.hadithnumber], at = clean(h.text), ut = clean(v && v.text);
      if (/^کو حمیدی/.test(ut)) ut = 'ہم ' + ut;
      if (at || ut) out.push([h.hadithnumber, at, ut, grade(h.grades)]);
    });
    if (!out.length) throw new Error('empty');
    return out;
  }
  function keep(k, v) { if (!mem[k]) { memKeys.push(k); if (memKeys.length > 6) delete mem[memKeys.shift()]; } mem[k] = v; return v; }
  function load(id, s) {
    var k = id + '/' + s;
    if (mem[k]) return Promise.resolve(mem[k]);
    return dbGet(k).then(function (v) {
      if (v && v.length) return keep(k, v);
      return Promise.all(['ara-', 'urd-'].map(function (p) { return getJson(p + id + '/sections/' + s + '.min.json'); })).then(function (r) {
        var o = pack(r[0], r[1]); dbPut(k, o).catch(function () { /* phone is full: it still opens */ }); return keep(k, o);
      });
    });
  }

  /* ---------- screen ---------- */
  var el = null, st = [], job = null, seq = 0, size = Math.min(3, Math.max(0, +store('kfs') || 1)), noAr = store('knoar') === 1;
  var ARROW = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  function build() {
    if (el) return;
    el = document.createElement('div'); el.id = 'ktb'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'کتاب');
    el.innerHTML = '<div class="ktop"><button class="back" id="kBack">' + ARROW + 'واپس</button><span class="ktools" id="kTools"></span></div><h1 id="kT"></h1><div id="kBar"></div><div class="hl" id="kL"></div>';
    (document.getElementById('app') || document.body).appendChild(el);
    $('#kBack').onclick = back;
    el.addEventListener('click', click);
    el.addEventListener('submit', submit);
    $('#kL').addEventListener('scroll', function () { var c = st[st.length - 1]; if (c && c.v === 'read' && this.scrollTop + this.clientHeight > this.scrollHeight - 900) more(c); });
  }
  function back() {
    var c = st.pop(); if (c && c.off) c.off();
    if (!st.length) { seq++; el.hidden = true; $('#kL').innerHTML = ''; var q = $('#bkSearch'); if (q && !$('#books').hidden) q.dispatchEvent(new Event('input')); return; }
    show(st[st.length - 1], true);
  }
  function push(c) { build(); var p = st[st.length - 1]; if (p && !el.hidden && p.v === c.v && p.b === c.b && p.s === c.s && p.n === c.n && (p.q || '') === (c.q || '')) return; if (p && !el.hidden) p.y = $('#kL').scrollTop; else st = []; st.push(c); el.hidden = false; show(c); }
  function show(c, again) {
    seq++; $('#kBar').innerHTML = ''; $('#kTools').innerHTML = ''; el.className = 'ks' + size + (noAr ? ' noar' : '') + (c.v === 'scan' ? ' scan' : '');
    ({ list: vList, read: vRead, find: vFind, marks: vMarks, scan: vScan })[c.v](c, again);
    if (again && c.y && c.v !== 'read') $('#kL').scrollTop = c.y;
  }
  function busy(t) { return '<div class="kmsg"><span class="kspin"></span>' + t + '</div>'; }
  function fail(act) { return '<div class="kmsg">یہ حصہ نہیں کھل سکا۔ انٹرنیٹ دیکھ کر دوبارہ کوشش کریں۔<button class="kbtn" data-k="' + act + '">دوبارہ کوشش کریں</button></div>'; }

  /* chapters of one book */
  function vList(c) {
    var b = book(c.b), last = obj('klast')[b.id];
    $('#kT').innerHTML = esc(b.t) + ' <small>' + esc(b.a) + '</small>';
    $('#kBar').innerHTML = '<form class="kform" data-f="num"><input id="kNum" inputmode="numeric" autocomplete="off" placeholder="حدیث نمبر (۱ تا ' + ur(b.max) + ')" aria-label="حدیث نمبر"><button class="kbtn">کھولیں</button></form>';
    $('#kL').innerHTML = '<div class="krow">' + (last && chap(b, last.s) ? '<button class="kbtn on" data-k="last">جہاں چھوڑا تھا: حدیث ' + ur(last.n) + '</button>' : '') + '<button class="kbtn" data-k="find">کتاب میں تلاش</button><button class="kbtn" data-k="save" id="kSave">پوری کتاب فون میں رکھیں</button></div>' +
      b.ch.map(function (h, i) {
        return '<button class="kch" data-ch="' + h[0] + '"><span class="kn">' + ur(i + 1) + '</span><span class="kc"><b>' + esc(h[1]) + '</b><small>' + ur(h[2]) + ' احادیث' + (h[3] === 0 ? '، صرف عربی' : h[3] < h[2] * 0.9 ? '، ' + ur(h[3]) + ' کا ترجمہ' : '') + '</small></span><i class="kok" hidden>✓</i></button>';
      }).join('') +
      '<p class="hnote">عربی متن، اردو ترجمہ اور نمبر hadith-api کے کھلے مجموعے سے ہیں۔ ' + (b.u < b.n * 0.97 ? 'اس کتاب کی ' + ur(b.n - b.u) + ' احادیث کا اردو ترجمہ وہاں موجود نہیں، ان کا عربی متن دکھایا گیا ہے۔ ' : '') + 'کتابوں کے مختلف ایڈیشنوں میں نمبر الگ ہو سکتے ہیں۔ مسئلے کے لیے مستند عالم سے رجوع کریں۔</p>';
    marksaved(b);
  }
  function marksaved(b) {
    return dbKeys().then(function (ks) {
      var c = st[st.length - 1], n = 0; b.ch.forEach(function (h) { if (ks.indexOf(b.id + '/' + h[0]) >= 0) n++; });
      if (c && c.v === 'list' && c.b === b.id) {
        $$('.kch', el).forEach(function (x) { $('.kok', x).hidden = ks.indexOf(b.id + '/' + x.dataset.ch) < 0; });
        var s = $('#kSave');
        if (s) { if (job && job.b === b.id) s.textContent = 'محفوظ ہو رہی ہے ' + ur(job.n) + '/' + ur(b.ch.length) + ' (روکیں)'; else if (n === b.ch.length) { s.textContent = '✓ پوری کتاب فون میں ہے'; s.disabled = true; } else s.textContent = (n > 1 ? 'باقی کتاب' : 'پوری کتاب') + ' فون میں رکھیں'; }
      }
      return n;
    });
  }
  /* the whole book, chapter by chapter; what is already on the phone is not downloaded again */
  function saveBook(b, tick) {
    if (job) { if (job.b === b.id) { job.stop = true; return Promise.resolve(false); } toast('پہلے دوسری کتاب محفوظ ہونے دیں'); return Promise.resolve(false); }
    var j = job = { b: b.id, n: 0, stop: false };
    return dbKeys().then(function (ks) {
      var left = b.ch.filter(function (h) { return ks.indexOf(b.id + '/' + h[0]) < 0; }); j.n = b.ch.length - left.length;
      function step() {
        if (j.stop || !left.length) return Promise.resolve();
        var h = left.shift();
        return Promise.all(['ara-', 'urd-'].map(function (p) { return getJson(p + b.id + '/sections/' + h[0] + '.min.json'); })).then(function (r) { return dbPut(b.id + '/' + h[0], pack(r[0], r[1])); })
          .then(function () { j.n++; if (tick) tick(j.n); return step(); });
      }
      if (tick) tick(j.n);
      return Promise.all([step(), step(), step()]);
    }).then(function () { job = null; return !j.stop; }, function (e) { j.stop = true; job = null; toast(/quota|full/i.test(String(e && (e.name + e.message))) ? 'فون میں جگہ کم ہے' : 'انٹرنیٹ کی وجہ سے رک گئی۔ دوبارہ دبائیں، جو آ چکا ہے وہ محفوظ ہے۔'); return false; });
  }
  function toast(t) { var x = $('#toast'); if (!x) return; x.textContent = t; x.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(function () { x.hidden = true; }, 3500); }

  /* one hadith */
  function isMark(b, n) { return marks().some(function (m) { return m.b === b && m.n === n; }); }
  function marks() { var m = store('kfav'); return Array.isArray(m) ? m.filter(function (x) { return x && book(x.b) && typeof x.n === 'number'; }) : []; }
  function refText(b, n) { return b.t + '، حدیث ' + ur(n); }
  function cardHtml(b, s, h, q) {
    var on = isMark(b.id, h[0]);
    return '<div class="hcard" data-n="' + h[0] + '" data-s="' + s + '" data-b="' + b.id + '"><div class="ht"><span>' + refText(b, h[0]) + '</span>' + (h[3] ? '<span class="kg' + (/ضعیف|موضوع|منکر|شاذ/.test(h[3]) ? ' w' : '') + '">' + h[3] + '</span>' : '') + '</div>' +
      (h[1] ? '<div class="har' + (h[2] ? '' : ' only') + '">' + esc(h[1]) + '</div>' : '') + (h[2] ? '<div class="hur">' + esc(h[2]) + '</div>' : '<div class="hur kmute">اس حدیث کا اردو ترجمہ اس مجموعے میں موجود نہیں۔</div>') +
      '<div class="hact"><button data-k="mark" aria-pressed="' + on + '">' + (on ? '★ محفوظ' : '☆ محفوظ') + '</button><button data-k="share">شیئر</button>' + (q ? '<button data-k="goto">باب میں دیکھیں</button>' : '') + '</div></div>';
  }
  function tools() { $('#kTools').innerHTML = '<button data-k="ar" aria-pressed="' + !noAr + '">عربی</button><button data-k="small" aria-label="چھوٹی لکھائی">الف−</button><button data-k="big" aria-label="بڑی لکھائی">الف+</button>'; }

  /* reading a chapter */
  function vRead(c, again) {
    var b = book(c.b), h = chap(b, c.s), my = seq; if (!h) return;
    $('#kT').innerHTML = esc(h[1]) + ' <small>' + esc(b.t) + '</small>'; tools();
    $('#kL').innerHTML = busy('باب کھل رہا ہے…');
    load(c.b, c.s).then(function (d) {
      if (my !== seq) return;
      c.d = d; var i = 0; if (c.n) for (var j = 0; j < d.length; j++) if (d[j][0] === c.n) { i = j; break; }
      c.a = c.z = i; $('#kL').innerHTML = '<button class="kbtn kprev" data-k="prev" hidden>پچھلی احادیث</button><div id="kCards"></div><div id="kEnd"></div>';
      $('.kprev', el).hidden = !i; more(c); $('#kL').scrollTop = 0; if (c.n && !again) { var f = $('#kCards .hcard'); if (f) f.classList.add('flash'); }
      remember(c);
    }, function () { if (my === seq) $('#kL').innerHTML = fail('retry'); });
  }
  function more(c) {
    if (!c.d || c.z >= c.d.length || !$('#kCards')) return;
    var b = book(c.b), to = Math.min(c.d.length, c.z + 20);
    $('#kCards').insertAdjacentHTML('beforeend', c.d.slice(c.z, to).map(function (h) { return cardHtml(b, c.s, h); }).join('')); c.z = to;
    if (to === c.d.length) { var i = b.ch.indexOf(chap(b, c.s)), nx = b.ch[i + 1]; $('#kEnd').innerHTML = nx ? '<button class="kbtn on knext" data-k="next">اگلا باب: ' + esc(nx[1]) + '</button>' : '<p class="hnote">کتاب مکمل ہوئی۔</p>'; }
  }
  function atTop() { var L = $('#kL'), t = L.getBoundingClientRect().top + 60, r = null; $$('#kCards .hcard', el).some(function (x) { if (x.getBoundingClientRect().bottom > t) { r = +x.dataset.n; return true; } return false; }); return r; }
  function remember(c) { var n = atTop(); if (!n) return; c.n = n; var o = obj('klast'); if (o[c.b] && o[c.b].n === n) return; o[c.b] = { s: c.s, n: n }; store('klast', o); }
  setInterval(function () { var c = st[st.length - 1]; if (el && !el.hidden && !document.hidden && c && c.v === 'read' && c.d) remember(c); }, 1500);

  /* search inside a book kept on the phone */
  function vFind(c) {
    var b = c.b ? book(c.b) : null;
    $('#kT').innerHTML = 'تلاش <small>' + (b ? esc(b.t) : 'ساری کتبِ حدیث') + '</small>'; tools();
    $('#kBar').innerHTML = '<div class="htopics">' + KB.map(function (x) { return '<button data-kb="' + x.id + '" aria-pressed="' + (c.b === x.id) + '">' + esc(x.t) + '</button>'; }).join('') + '</div><form class="kform" data-f="find"><input id="kQ" type="search" autocomplete="off" placeholder="لفظ لکھیں، مثلاً: صبر" aria-label="حدیث میں تلاش" value="' + esc(c.q || '') + '"><button class="kbtn">تلاش</button></form>';
    if (!b) { $('#kL').innerHTML = '<div class="kmsg">اوپر سے کتاب چنیں۔</div>'; return; }
    find(c);
  }
  function find(c) {
    var b = book(c.b), my = seq, L = $('#kL');
    dbKeys().then(function (ks) {
      if (my !== seq) return;
      var have = b.ch.filter(function (h) { return ks.indexOf(b.id + '/' + h[0]) >= 0; }), miss = b.ch.length - have.length, q = norm(c.q || '');
      var note = miss ? '<div class="kmsg">پوری کتاب میں تلاش کے لیے اسے ایک بار فون میں رکھیں' + (b.mb ? ' (تقریباً ' + ur(b.mb) + ' MB)' : '') + '۔ ابھی ' + ur(have.length) + ' باب موجود ہیں۔<button class="kbtn on" data-k="savefind" id="kSF">کتاب فون میں رکھیں</button></div>' : '';
      if (q.length < 2) { L.innerHTML = note || '<div class="kmsg">اردو یا عربی کا لفظ لکھ کر تلاش کریں۔</div>'; return; }
      L.innerHTML = note + busy('تلاش ہو رہی ہے…');
      var ws = q.split(' '), out = [], tot = 0, i = 0;
      (function next() {
        if (my !== seq || c.q === undefined || norm(c.q) !== q) return;
        if (i >= have.length) { L.innerHTML = note + '<p class="kcount">' + (tot ? ur(tot) + ' احادیث ملیں' + (tot > out.length ? '، پہلی ' + ur(out.length) + ' دکھائی گئی ہیں' : '') : 'کوئی حدیث نہیں ملی۔ لفظ بدل کر دیکھیں۔') + '</p>' + out.join(''); return; }
        var h = have[i++];
        dbGet(b.id + '/' + h[0]).then(function (d) {
          (d || []).forEach(function (x) { var t = norm(x[1] + ' ' + x[2]); if (ws.every(function (w) { return t.indexOf(w) >= 0; })) { tot++; if (out.length < 60) out.push(cardHtml(b, h[0], x, true)); } });
          setTimeout(next, 0);
        });
      })();
    });
  }

  /* saved hadith */
  function vMarks() {
    var m = marks(), my = seq; $('#kT').innerHTML = 'محفوظ احادیث <small>' + ur(m.length) + '</small>'; tools();
    if (!m.length) { $('#kL').innerHTML = '<div class="kmsg">کسی حدیث کے نیچے "☆ محفوظ" دبائیں، وہ یہاں آ جائے گی۔</div>'; return; }
    $('#kL').innerHTML = busy('کھل رہی ہیں…');
    Promise.all(m.slice(-100).reverse().map(function (x) { return load(x.b, x.s).then(function (d) { var h = d.filter(function (y) { return y[0] === x.n; })[0]; return h ? cardHtml(book(x.b), x.s, h, true) : ''; }, function () { return '<div class="hcard">' + refText(book(x.b), x.n) + '<div class="kmute">انٹرنیٹ آنے پر کھلے گی۔</div></div>'; }); })).then(function (r) { if (my === seq) $('#kL').innerHTML = r.join(''); });
  }

  /* scanned book: one page at a time */
  function pageUrl(id, n, w) { return 'https://archive.org/download/' + encodeURIComponent(id) + '/page/n' + n + '_w' + w + '.jpg'; }
  function vScan(c) {
    var b = SC.filter(function (x) { return x[0] === c.b; })[0]; if (!b) return;
    var o = obj('kpage'); if (c.p === undefined) c.p = Math.min(b[3] - 1, Math.max(0, Math.floor(+o[c.b]) || 0));
    $('#kT').innerHTML = esc(b[1]) + ' <small>' + esc(b[2]) + '</small>';
    $('#kTools').innerHTML = '<button data-k="zoom" aria-pressed="' + !!c.z + '">بڑا کریں</button>';
    $('#kBar').innerHTML = '<div class="kpg"><button class="kbtn" data-k="pp" ' + (c.p ? '' : 'disabled') + '>پچھلا</button><form class="kform" data-f="page"><input id="kPg" inputmode="numeric" autocomplete="off" aria-label="صفحہ نمبر" value="' + ur(c.p + 1) + '"><span>/ ' + ur(b[3]) + '</span></form><button class="kbtn on" data-k="np" ' + (c.p < b[3] - 1 ? '' : 'disabled') + '>اگلا</button></div>';
    var my = seq, L = $('#kL'), im = new Image(), t0 = 0; L.innerHTML = busy('صفحہ آ رہا ہے… پہلا صفحہ کچھ دیر لے سکتا ہے');
    im.alt = 'صفحہ ' + ur(c.p + 1); im.className = 'kpgi' + (c.z ? ' z' : '');
    im.onload = function () { if (my !== seq) return; L.innerHTML = ''; L.appendChild(im); L.scrollTop = 0; if (c.z) L.scrollLeft = L.scrollWidth; [c.p + 1, c.p + 2].forEach(function (n) { if (n < b[3]) new Image().src = pageUrl(c.b, n, 1000); }); };
    im.onerror = function () { if (my !== seq) return; if (!t0) { t0 = 1; setTimeout(function () { if (my === seq) im.src = pageUrl(c.b, c.p, 800); }, 1500); } else L.innerHTML = fail('retry'); };
    im.src = pageUrl(c.b, c.p, 1000);
    o[c.b] = c.p; store('kpage', o);
  }
  function turn(c, d) { var b = SC.filter(function (x) { return x[0] === c.b; })[0], p = c.p + d; if (!b || p < 0 || p >= b[3]) return; c.p = p; show(c); }
  var tx = null;
  document.addEventListener('touchstart', function (e) { var c = st[st.length - 1]; tx = c && c.v === 'scan' && !c.z && el && !el.hidden && e.touches.length === 1 && el.contains(e.target) ? [e.touches[0].clientX, e.touches[0].clientY] : null; }, { passive: true });
  document.addEventListener('touchend', function (e) { if (!tx) return; var t = e.changedTouches[0], dx = t.clientX - tx[0], dy = t.clientY - tx[1]; tx = null; if (Math.abs(dx) > 60 && Math.abs(dx) > 2 * Math.abs(dy)) turn(st[st.length - 1], dx > 0 ? 1 : -1); }, { passive: true }); /* an Urdu book turns to the right */

  /* ---------- actions ---------- */
  function submit(e) {
    e.preventDefault(); var f = e.target.getAttribute('data-f'), c = st[st.length - 1], v;
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    if (f === 'num') { v = num($('#kNum').value); if (!openAt(c.b, v)) toast('یہ نمبر اس کتاب میں نہیں ملا'); }
    else if (f === 'find') { c.q = $('#kQ').value; seq++; find(c); }
    else if (f === 'page') { v = num($('#kPg').value); if (v > 0) { c.p = 0; var b = SC.filter(function (x) { return x[0] === c.b; })[0]; c.p = Math.min(b[3], v) - 1; } show(c); }
  }
  function openAt(id, n) {
    var b = book(id); if (!b || !(n > 0) || n > b.max) return false;
    var s = chapterOf(b, n); if (s === null || !chap(b, s)) return false;
    push({ v: 'read', b: id, s: s, n: n }); return true;
  }
  function shareHadith(card) {
    var b = book(card.dataset.b), a = $('.har', card), u = $('.hur:not(.kmute)', card), t = (a ? a.textContent + '\n\n' : '') + (u ? u.textContent + '\n\n' : '') + '— ' + refText(b, +card.dataset.n) + '\n(تقویم، Developed by SMAA)';
    if (navigator.share) navigator.share({ text: t }).catch(function () { /* cancelled */ });
    else if (navigator.clipboard) navigator.clipboard.writeText(t).then(function () { toast('نقل کر لی گئی'); }, function () { toast('شیئر نہیں ہو سکا'); });
  }
  function click(e) {
    var c = st[st.length - 1], t = e.target.closest('[data-ch]'), card, m; if (!c) return;
    if (t) { push({ v: 'read', b: c.b, s: +t.dataset.ch }); return; }
    t = e.target.closest('[data-kb]'); if (t) { c.b = t.dataset.kb; c.q = $('#kQ').value; show(c); return; }
    t = e.target.closest('[data-k]'); if (!t) return;
    card = t.closest('.hcard');
    switch (t.dataset.k) {
      case 'last': m = obj('klast')[c.b]; push({ v: 'read', b: c.b, s: m.s, n: m.n }); break;
      case 'find': push({ v: 'find', b: c.b, q: '' }); break;
      case 'save': m = book(c.b); saveBook(m, function () { marksaved(m); }).then(function () { marksaved(m); }); break;
      case 'savefind': m = book(c.b); saveBook(m, function (n) { var x = $('#kSF'); if (x) x.textContent = 'محفوظ ہو رہی ہے ' + ur(n) + '/' + ur(m.ch.length); }).then(function () { var y = st[st.length - 1]; if (y === c && !el.hidden) { seq++; find(c); } }); break;
      case 'retry': show(c); break;
      case 'prev': m = Math.max(0, c.a - 20); var L = $('#kL'), hh = L.scrollHeight; $('#kCards').insertAdjacentHTML('afterbegin', c.d.slice(m, c.a).map(function (h) { return cardHtml(book(c.b), c.s, h); }).join('')); c.a = m; t.hidden = !m; L.scrollTop += L.scrollHeight - hh; break;
      case 'next': m = book(c.b); c.s = m.ch[m.ch.indexOf(chap(m, c.s)) + 1][0]; c.n = 0; c.d = null; show(c); break;
      case 'ar': noAr = !noAr; store('knoar', noAr ? 1 : 0); el.classList.toggle('noar', noAr); t.setAttribute('aria-pressed', !noAr); break;
      case 'small': case 'big': size = Math.min(3, Math.max(0, size + (t.dataset.k === 'big' ? 1 : -1))); store('kfs', size); el.className = 'ks' + size + (noAr ? ' noar' : ''); break;
      case 'mark': m = marks(); var n = +card.dataset.n, bi = card.dataset.b, on = isMark(bi, n); m = m.filter(function (x) { return !(x.b === bi && x.n === n); }); if (!on) m.push({ b: bi, s: +card.dataset.s, n: n }); store('kfav', m); t.setAttribute('aria-pressed', !on); t.textContent = on ? '☆ محفوظ' : '★ محفوظ'; break;
      case 'share': shareHadith(card); break;
      case 'goto': push({ v: 'read', b: card.dataset.b, s: +card.dataset.s, n: +card.dataset.n }); break;
      case 'zoom': c.z = !c.z; show(c); break;
      case 'pp': turn(c, -1); break;
      case 'np': turn(c, 1); break;
    }
  }

  /* ---------- the shelf at the top of the library, and links from the hadith page ---------- */
  function shelf(q) {
    q = norm(q || '');
    function ok(t) { return !q || norm(t).indexOf(q) >= 0; }
    var h = KB.filter(function (b) { return ok(b.t + ' ' + b.a); }), s = SC.filter(function (b) { return ok(b[1] + ' ' + b[2]); }), pg = obj('kpage'), n = marks().length;
    return { n: h.length + s.length, html:
      (h.length ? '<h2 class="bkh">حدیث کی مکمل کتابیں</h2>' + (q ? '' : '<div class="krow"><button class="kbtn" data-kopen="find">حدیثوں میں تلاش</button><button class="kbtn" data-kopen="marks">محفوظ احادیث' + (n ? ' (' + ur(n) + ')' : '') + '</button></div>') +
        h.map(function (b) { return '<button class="kbook" data-kopen="book" data-id="' + b.id + '"><span class="kc"><b>' + esc(b.t) + '</b><small>' + esc(b.a) + '، ' + ur(b.n) + ' احادیث</small></span><span class="rd">پڑھیں</span></button>'; }).join('') : '') +
      (s.length ? '<h2 class="bkh">سیرت اور دوسری کتابیں</h2>' + s.map(function (b) { return '<button class="kbook" data-kopen="scan" data-id="' + esc(b[0]) + '"><span class="kc"><b>' + esc(b[1]) + '</b><small>' + esc(b[2]) + '، ' + (pg[b[0]] ? 'آپ صفحہ ' + ur(pg[b[0]] + 1) + ' پر تھے' : ur(b[3]) + ' صفحے') + '</small></span><span class="rd">پڑھیں</span></button>'; }).join('') : '') };
  }
  document.addEventListener('click', function (e) {
    var t = e.target.closest('[data-kopen]'), r; if (!t) { t = e.target.closest('[data-kref]'); if (t) { r = t.dataset.kref.split(':'); openAt(r[0], +r[1]); } return; }
    if (t.dataset.kopen === 'shelf') { var bb = document.createElement('button'); bb.setAttribute('data-books', ''); bb.hidden = true; document.body.appendChild(bb); bb.click(); bb.remove(); return; }
    if (t.dataset.kopen === 'book') push({ v: 'list', b: t.dataset.id });
    else if (t.dataset.kopen === 'scan') push({ v: 'scan', b: t.dataset.id });
    else if (t.dataset.kopen === 'marks') push({ v: 'marks' });
    else push({ v: 'find', b: 'bukhari', q: t.dataset.q || '' });
  });
  window.TaqweemKutub = { shelf: shelf, open: openAt, total: KB.reduce(function (a, b) { return a + b.n; }, 0), load: load, cache: { get: dbGet, put: dbPut }, back: function () { if (el && !el.hidden) { back(); return true; } return false; } };
})();
