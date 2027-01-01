/* Taqweem: Ramadan special. Home card (fast day, Sehri/Iftar countdown, Ashra), the guide
   "ہم رمضان کیسے گزاریں", and a daily checklist with a 30-day chart. Content in ramadan-data.js.
   Everything is saved on the phone. Fasting is shared with the fasting tracker; prayers are read from the prayer tracker. */
(function () {
  'use strict';
  var R = window.RAMADAN, Core = window.TaqweemCore, T = window.TaqweemTimes, D = window.TaqweemDaily, Data = window.TaqweemData;
  if (!R || !Core || !T || !D || !Data) return;
  var esc = D.esc, ur = D.ur;
  function $(s, r) { return (r || document).querySelector(s); }
  function store(k, v) {
    try {
      if (v === undefined) { var x = localStorage.getItem('taqweem.' + k); return x === null ? null : JSON.parse(x); }
      localStorage.setItem('taqweem.' + k, JSON.stringify(v));
    } catch (e) { return null; }
  }
  function buzz() { try { if (navigator.vibrate) navigator.vibrate(20); } catch (e) {} }
  function rich(t) { return esc(t).replace(/ﷺ/g, '<span class="sal">صلی اللہ علیہ وسلم</span>'); }
  function duaHTML(d) { return '<div class="rdua"><div class="rar">' + esc(d.ar) + '</div><div class="rur">' + esc(d.ur) + '</div></div>'; }

  /* ---------- dates ---------- */
  var demo = (function () { var m = /[?&]rdemo=(s?)(\d+)/.exec(location.search); return m ? { m: m[1] ? 8 : 9, d: +m[2] } : null; })();
  function todayNum() { var n = new Date(); return Core.dayNumOf(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  function hij(n) {
    if (demo) { var off = n - todayNum(), d = demo.d + off; return demo.m === 8 && d > 29 ? { y: 1448, m: 9, d: d - 29 } : { y: 1448, m: demo.m, d: d }; }
    return Core.hijriFromDayNum(n, T.state.hoff);
  }
  function todayKey() { var n = new Date(); return Core.dateKey(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  function phase() {
    var tn = todayNum(), h = hij(tn); if (!h) return null;
    if (h.m === 9) return { kind: 'ramadan', h: h, day: h.d };
    var st = startNum(tn);
    return st && st - tn <= 120 ? { kind: 'before', h: h, left: st - tn, st: st } : null;
  }
  /* day number of the next 1 Ramadan (kept until the day or the Hijri setting changes) */
  var stKey = '', stNum = 0;
  function startNum(tn) {
    var k = tn + '|' + T.state.hoff;
    if (k !== stKey) {
      stKey = k; stNum = 0;
      for (var i = 1; i <= 121; i++) { var x = hij(tn + i); if (x && x.m === 9) { stNum = tn + i; break; } }
    }
    return stNum;
  }
  /* the countdown runs to the end of the first Sehri */
  function firstFajr(p) {
    var g = Core.gregFromDayNum(p.st), d = new Date(g.y, g.m - 1, g.d), t = T.dayTimes(d);
    return t && t.fajr ? t.fajr : d;
  }
  function firstText(p) { var g = Core.gregFromDayNum(p.st); return Data.WEEKDAYS[g.wd] + '، ' + ur(g.d) + ' ' + Data.GREG_MONTHS[g.m - 1] + ' ' + ur(g.y); }
  function parts(ms) { var s = Math.max(0, Math.floor(ms / 1000)); return [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60]; }
  function two(n) { return ur(n < 10 ? '0' + n : n); }
  function boxes(tgt) {
    var v = parts(tgt - new Date());
    return '<div class="rcd4" data-rcd="' + (+tgt) + '" role="timer" aria-live="off">' + ['دن', 'گھنٹے', 'منٹ', 'سیکنڈ'].map(function (n, i) { return '<span><b>' + (i ? two(v[i]) : ur(v[i])) + '</b><small>' + n + '</small></span>'; }).join('') + '</div>';
  }

  /* ---------- getting ready for Ramadan: { y: 1448, i: { qaza: 1 } } ---------- */
  function prep(p) { var r = store('ramprep'), y = p.h.m > 9 ? p.h.y + 1 : p.h.y; return r && typeof r === 'object' && r.y === y && r.i && typeof r.i === 'object' ? r : { y: y, i: {} }; }
  function prepDone(r) { return R.prep.filter(function (x) { return r.i[x.id]; }).length; }
  function ashraOf(d) { return R.ashra[d <= 10 ? 0 : d <= 20 ? 1 : 2]; }
  function hms(ms) {
    var s = Math.max(0, Math.floor(ms / 1000)), h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; s = s % 60;
    return ur(h) + ':' + ur(('0' + m).slice(-2)) + ':' + ur(('0' + s).slice(-2));
  }
  function tm(d) { var c = T.clock(d); return c.t + ' ' + c.p; }

  /* ---------- checklist store: { "1448-12": { sehri:1, ... } } ---------- */
  function recKey(p) { return p.h.y + '-' + p.day; }
  function allRecs() { return store('ramadan') || {}; }
  function namazToday() { var t = store('trk') || {}, m = t[todayKey()] || 0, c = 0; for (var i = 0; i < 5; i++) if (m & (1 << i)) c++; return c; }
  function rozaToday() { var r = store('roza') || {}; return !!r[todayKey()]; }
  function syncToday(p) {   /* copy today's fasting and prayers into today's record so the 30-day chart keeps them */
    var all = allRecs(), k = recKey(p), r = all[k] || {};
    r.roza = rozaToday() ? 1 : 0; r.namaz = namazToday() === 5 ? 1 : 0; r.nz = namazToday();
    all[k] = r; store('ramadan', all); return r;
  }
  function doneCount(r) { return R.checks.filter(function (c) { return r && r[c.id]; }).length; }

  /* ---------- home card ---------- */
  var card = null;
  function ensureCard() {
    if (card && document.body.contains(card)) return card;
    var anchor = $('#hero'); if (!anchor) return null;
    card = document.createElement('div'); card.id = 'hRam'; card.className = 'rcard';
    anchor.parentNode.insertBefore(card, anchor.nextSibling);
    card.addEventListener('click', function (e) {
      var b = e.target.closest('[data-rtab]'); if (b) { open(b.dataset.rtab); return; }
      open('today');
    });
    return card;
  }
  function paintCard() {
    var p = phase(), c = ensureCard(); if (!c) return;
    if (!p) { c.hidden = true; return; }
    c.hidden = false;
    if (p.kind === 'before') {
      var ff = firstFajr(p);
      c.innerHTML = '<div class="rtop"><span class="rmoon"></span><div><small>پہلے روزے کی سحری تک</small><b>رمضان المبارک کی آمد</b></div></div>' + boxes(ff) +
        '<p class="rline">متوقع پہلا روزہ: <b>' + firstText(p) + '</b><br>چاند کے حساب سے ایک دن آگے پیچھے ہو سکتا ہے۔</p>' +
        '<div class="rbtns"><button data-rtab="today">رمضان کی تیاری <b>' + ur(prepDone(prep(p))) + '/' + ur(R.prep.length) + '</b></button><button data-rtab="guide">رمضان کیسے گزاریں</button></div>';
      c._tgt = null;
      return;
    }
    var a = ashraOf(p.day), now = new Date(), t = T.dayTimes(now), lbl = '', tgt = null, prog = 0;
    if (t) {
      if (now < t.fajr) { lbl = 'سحری ختم ہونے میں'; tgt = t.fajr; }
      else if (now < t.maghrib) { lbl = 'افطار میں'; tgt = t.maghrib; prog = (now - t.fajr) / (t.maghrib - t.fajr); }
      else { var tt = T.dayTimes(new Date(now.getTime() + 86400000)); lbl = 'کل سحری ختم ہونے میں'; tgt = tt ? tt.fajr : null; prog = 1; }
    }
    var r = syncToday(p), dn = doneCount(r), odd = p.day >= 20 && (p.day + 1) % 2 === 1 && p.day < 29;
    c.innerHTML = '<div class="rtop"><span class="rmoon"></span><div><small>رمضان المبارک ' + ur(p.h.y) + 'ھ</small><b>روزہ ' + ur(p.day) + '</b></div>' +
      '<span class="rashra">' + esc(a.n.split(':')[1] || a.n) + '</span></div>' +
      (tgt ? '<div class="rcount"><small>' + lbl + '</small><b id="rCd">' + hms(tgt - now) + '</b></div>' +
        '<div class="rbar"><span style="width:' + Math.round(prog * 100) + '%"></span></div>' : '') +
      (odd ? '<p class="rodd">آج رات ' + ur(p.day + 1) + 'ویں شب ہے؛ طاق رات میں شبِ قدر تلاش کریں۔</p>' : '') +
      '<div class="rbtns"><button data-rtab="today">آج کے اعمال <b>' + ur(dn) + '/' + ur(R.checks.length) + '</b></button><button data-rtab="guide">رمضان کیسے گزاریں</button></div>';
    c._tgt = tgt;
  }
  setInterval(function () {
    if (document.hidden) return;
    var over = false;
    Array.prototype.forEach.call(document.querySelectorAll('[data-rcd]'), function (x) {
      var ms = +x.getAttribute('data-rcd') - new Date(), v = parts(ms), b = x.querySelectorAll('b');
      if (ms <= 0) over = true;
      for (var i = 0; i < 4; i++) { var tx = i ? two(v[i]) : ur(v[i]); if (b[i].textContent !== tx) b[i].textContent = tx; }
    });
    if (over) { paintCard(); if (el && !el.hidden) paint(); }
    if (!card || card.hidden || !card._tgt) return;
    var left = card._tgt - new Date(), el = $('#rCd', card);
    if (left <= 0) paintCard(); else if (el) el.textContent = hms(left);
  }, 1000);

  /* ---------- full screen ---------- */
  var el = null, tab = 'today';
  var TABS = [['today', 'آج کے اعمال'], ['chart', '30 دن'], ['guide', 'رمضان کیسے گزاریں']];
  function build() {
    if (el) return;
    el = document.createElement('div'); el.id = 'ramadan'; el.hidden = true; el.setAttribute('role', 'dialog'); el.setAttribute('aria-label', 'رمضان المبارک');
    el.innerHTML = '<button class="back" id="rBack"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>واپس</button>' +
      '<div class="rhero"><span class="rmoon big"></span><div><h2>رمضان المبارک</h2><small id="rSub"></small></div></div>' +
      '<div id="rTabs">' + TABS.map(function (t) { return '<button data-rt="' + t[0] + '">' + t[1] + '</button>'; }).join('') + '</div><div id="rBody"></div>';
    (document.getElementById('app') || document.body).appendChild(el);
    $('#rBack').onclick = function () { el.hidden = true; paintCard(); };
    $('#rTabs').onclick = function (e) { var b = e.target.closest('[data-rt]'); if (!b) return; tab = b.dataset.rt; paint(); $('#rBody').scrollTop = 0; };
    $('#rBody').addEventListener('click', onBody);
  }
  function open(t) { build(); tab = t || 'today'; el.hidden = false; paint(); $('#rBody').scrollTop = 0; }

  function pToday(p) {
    if (p && p.kind === 'before') {
      var q = prep(p), qn = prepDone(q);
      return boxes(firstFajr(p)) + '<p class="rnote">متوقع پہلا روزہ: ' + firstText(p) + '۔ چاند کے حساب سے ایک دن آگے پیچھے ہو سکتا ہے۔</p>' +
        '<div class="rsum"><div class="rring" style="--p:' + Math.round(qn / R.prep.length * 100) + '"><i>' + ur(qn) + '/' + ur(R.prep.length) + '</i></div><div><b>رمضان کی تیاری</b><small>جو کام ہو جائے اس پر نشان لگائیں</small></div></div>' +
        R.prep.map(function (x) { var on = !!q.i[x.id]; return '<button class="rchk' + (on ? ' on' : '') + '" data-rp="' + x.id + '" aria-pressed="' + on + '"><span class="rbox">' + (on ? '✓' : '') + '</span><span class="rct"><b>' + esc(x.t) + '</b><small>' + esc(x.s) + '</small></span></button>'; }).join('') +
        '<p class="rnote">روزانہ کے اعمال کی فہرست پہلے روزے سے خود کھل جائے گی۔</p>';
    }
    if (!p || p.kind !== 'ramadan') return '<div class="rempty">روزانہ کی چیک لسٹ رمضان المبارک میں کھلے گی۔<br>تب تک رہنما پڑھ کر تیاری کریں۔</div>';
    var r = syncToday(p), dn = doneCount(r), a = ashraOf(p.day), pct = Math.round(dn / R.checks.length * 100);
    return '<div class="rsum"><div class="rring" style="--p:' + pct + '"><i>' + ur(dn) + '/' + ur(R.checks.length) + '</i></div><div><b>روزہ ' + ur(p.day) + ' کے اعمال</b><small>' + esc(a.n) + '</small></div></div>' +
      R.checks.map(function (c) {
        var on = !!r[c.id], extra = c.id === 'namaz' ? ' <em>' + ur(r.nz || 0) + '/5</em>' : '';
        return '<button class="rchk' + (on ? ' on' : '') + '" data-rc="' + c.id + '"><span class="rbox">' + (on ? '✓' : '') + '</span><span class="rct"><b>' + esc(c.t) + extra + '</b><small>' + esc(c.s) + '</small></span></button>';
      }).join('') +
      '<div class="rbox2"><h3>' + esc(a.n) + '</h3><p>' + esc(a.focus) + '</p>' + duaHTML(a.dua) + '</div>';
  }
  function pChart(p) {
    if (!p || p.kind !== 'ramadan') return '<div class="rempty">30 دن کا چارٹ رمضان المبارک میں بنے گا۔</div>';
    syncToday(p);
    var all = allRecs(), days = [], tot = { roza: 0, taraweeh: 0, tilawat: 0, full: 0 }, sum = 0, n = 0;
    for (var d = 1; d <= 30; d++) {
      var r = all[p.h.y + '-' + d], c = doneCount(r), past = d <= p.day;
      if (r) { if (r.roza) tot.roza++; if (r.taraweeh) tot.taraweeh++; if (r.tilawat) tot.tilawat++; if (c === R.checks.length) tot.full++; }
      if (past) { sum += c; n++; }
      var lv = !past ? 'f' : c === 0 ? '0' : c <= 3 ? '1' : c <= 6 ? '2' : '3';
      days.push('<span class="rd l' + lv + (d === p.day ? ' now' : '') + (d >= 21 && d % 2 ? ' odd' : '') + '">' + ur(d) + '</span>');
    }
    var avg = n ? Math.round(sum / (n * R.checks.length) * 100) : 0;
    return '<div class="rstats"><div><b>' + ur(tot.roza) + '</b><small>روزے</small></div><div><b>' + ur(tot.taraweeh) + '</b><small>تراویح</small></div><div><b>' + ur(tot.tilawat) + '</b><small>دن تلاوت</small></div><div><b>' + ur(avg) + '٪</b><small>اوسط</small></div></div>' +
      '<div class="rgrid">' + days.join('') + '</div>' +
      '<div class="rkey"><span><i class="l0"></i>کچھ نہیں</span><span><i class="l1"></i>تھوڑا</span><span><i class="l2"></i>زیادہ</span><span><i class="l3"></i>سب مکمل</span><span><i class="oddk"></i>طاق رات</span></div>' +
      (tot.full ? '<p class="rnote">' + ur(tot.full) + ' دن آپ نے سارے اعمال مکمل کیے۔ ماشاء اللہ!</p>' : '<p class="rnote">ہر دن کے اعمال "آج کے اعمال" میں نشان لگائیں، چارٹ خود بھرتا جائے گا۔</p>');
  }
  function pGuide() {
    var t = T.dayTimes(new Date());
    return '<div class="rnoteb">' + esc(R.note) + '</div>' + R.guide.map(function (g, i) {
      var body = '';
      if (g.day && t) body += '<div class="rtimes in"><span>سحری ختم <b>' + tm(t.fajr) + '</b></span><span>افطار <b>' + tm(t.maghrib) + '</b></span><span>عشاء <b>' + tm(t.isha) + '</b></span></div>';
      body += (g.b || []).map(function (x) { return '<p>' + rich(x) + '</p>'; }).join('');
      body += (g.lists || []).map(function (l) { return '<div class="rlist ' + l.c + '"><h4>' + esc(l.h) + '</h4><ul>' + l.i.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></div>'; }).join('');
      body += (g.duas || []).map(duaHTML).join('');
      return '<details class="rsec"' + (i === 0 ? ' open' : '') + '><summary><span class="rn">' + ur(i + 1) + '</span>' + esc(g.t) + '</summary><div class="rsb">' + body + '</div></details>';
    }).join('') + '<div class="rbox2"><h3>تینوں عشروں کی دعائیں</h3>' + R.ashra.map(function (a) { return '<p><b>' + esc(a.n) + '</b> (' + ur(a.from) + ' تا ' + ur(a.to) + ' رمضان)</p>' + duaHTML(a.dua); }).join('') + '</div>';
  }
  function paint() {
    var p = phase();
    $('#rSub').textContent = p && p.kind === 'ramadan' ? 'روزہ ' + ur(p.day) + ' · ' + ashraOf(p.day).n : p && p.kind === 'before' ? 'پہلا روزہ: ' + firstText(p) : 'ہم رمضان کیسے گزاریں';
    Array.prototype.forEach.call($('#rTabs').children, function (b) { b.className = b.dataset.rt === tab ? 'on' : ''; if (b.dataset.rt === 'today') b.textContent = p && p.kind === 'before' ? 'تیاری' : 'آج کے اعمال'; });
    $('#rBody').innerHTML = tab === 'chart' ? pChart(p) : tab === 'guide' ? pGuide() : pToday(p);
  }
  function onBody(e) {
    var pb = e.target.closest('[data-rp]'), pp = pb && phase();
    if (pb) { if (pp && pp.kind === 'before') { var pr = prep(pp), pi = pb.dataset.rp; if (pr.i[pi]) delete pr.i[pi]; else pr.i[pi] = 1; store('ramprep', pr); buzz(); paint(); } return; }
    var b = e.target.closest('[data-rc]'); if (!b) return;
    var p = phase(); if (!p || p.kind !== 'ramadan') return;
    var id = b.dataset.rc;
    if (id === 'namaz') { el.hidden = true; var go = document.createElement('button'); go.setAttribute('data-go', 'more'); go.setAttribute('data-open', 'secTrk'); go.hidden = true; document.body.appendChild(go); go.click(); go.remove(); return; }
    if (id === 'roza') { var rz = store('roza') || {}, k = todayKey(); if (rz[k]) delete rz[k]; else rz[k] = 1; store('roza', rz); }
    else { var all = allRecs(), rk = recKey(p), r = all[rk] || {}; if (r[id]) delete r[id]; else r[id] = 1; all[rk] = r; store('ramadan', all); }
    buzz(); paint();
  }

  /* ---------- entry points: home card, a tile in "More", and any [data-ramadan] ---------- */
  document.addEventListener('click', function (e) { if (e.target.closest('[data-ramadan]')) open('guide'); });
  function addTile() {
    var g = $('#mTiles'); if (!g || $('[data-ramadan]', g)) return !!g;
    var b = document.createElement('button'); b.setAttribute('data-ramadan', '1'); b.innerHTML = '<span>🌙</span><b>رمضان کیسے گزاریں</b>';
    g.insertBefore(b, g.firstChild); return true;
  }
  var tries = 0, ti = setInterval(function () { if (addTile() || ++tries > 30) clearInterval(ti); }, 1000);
  function start() { paintCard(); var o = demo && /[?&]ropen=(\w+)/.exec(location.search); if (o) open(o[1]); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else setTimeout(start, 0);
  setInterval(paintCard, 60000);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) paintCard(); });
  window.TaqweemRamadan = { open: open, paint: paintCard };
})();
