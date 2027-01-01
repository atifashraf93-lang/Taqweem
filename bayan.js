/* Taqweem: lectures (bayanat) by topic. Each video plays in YouTube's own player; the list is bayan-data.js. */
(function () {
  'use strict';
  var T = window.BAYAN_TOPICS || [], S = window.BAYAN_BY || {}, A = [], KEY = 'taqweem.bayan';
  T.forEach(function (t, k) { t[1].forEach(function (v) { A.push({ id: v[0], d: v[1], t: v[2], s: v[3], n: v[4] || '', k: k }); }); });
  var box, body, head, ttl, view = null, stack = [], who = '', frame = null, web = /^https?:$/.test(location.protocol);
  var BK = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>';
  var PL = '<i><svg width="24" height="24" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5v14l11-7z"/></svg></i>';
  function num(n) { return String(n); }
  function cnt(n) { return num(n) + '\u2002' + (n === 1 ? 'بیان' : 'بیانات'); }
  function saved() { try { var a = JSON.parse(localStorage.getItem(KEY) || '[]'); return Array.isArray(a) ? a : []; } catch (e) { return []; } }
  function find(id) { for (var i = 0; i < A.length; i++) if (A[i].id === id) return A[i]; return null; }
  function pic(v) { return '<img src="https://i.ytimg.com/vi/' + v.id + '/mqdefault.jpg" alt="" loading="lazy" decoding="async" onerror="this.style.visibility=\'hidden\'">'; }
  function mins(v) { var p = v.d.split(':').map(Number); return Math.max(1, Math.round(p.length > 2 ? p[0] * 60 + p[1] + p[2] / 60 : p[0] + p[1] / 60)); }
  function kind(v) { var m = mins(v); return (m < 12 ? 'مختصر' : m < 40 ? 'درمیانہ' : 'تفصیلی') + ' · ' + (m >= 60 ? num(Math.floor(m / 60)) + ' گھنٹہ' + (m % 60 ? ' ' + num(m % 60) + ' منٹ' : '') : num(m) + ' منٹ'); }
  function what(v) { return v.n ? '<span class="bywhat"><em>اس میں کیا ہے</em>' + v.n + '</span>' : ''; }
  function isNew(f) { return f && new Date() < new Date((window.BAYAN_NEW || '2000-01-01') + 'T00:00:00') ? ' <u class="bynew">نیا</u>' : ''; }
  function card(v) { return '<button class="bycard" data-byv="' + v.id + '"><span class="bypic">' + pic(v) + PL + '<span class="bydur">' + v.d + '</span></span><span class="bytx"><b>' + v.t + '</b><span>' + S[v.s][0] + '</span>' + what(v) + '<small class="bykind">' + kind(v) + '</small></span></button>'; }
  function row(v) { return '<button class="byrow" data-byv="' + v.id + '"><span class="bythumb">' + pic(v) + '</span><span class="bym"><b>' + v.t + '</b><span>' + S[v.s][0] + ' · <bdi dir="ltr">' + v.d + '</bdi></span></span></button>'; }
  function mark(k) { return '<span class="' + (S[k][2] ? 'byold' : 'byok') + '">' + S[k][1] + '</span>'; }
  function has(k) { return A.filter(function (v) { return v.s === k; }); }

  function make() {
    box = document.createElement('div'); box.id = 'bayan'; box.hidden = true;
    box.setAttribute('role', 'dialog'); box.setAttribute('aria-label', 'علما کے بیانات');
    box.innerHTML = '<button class="back" id="byBack">' + BK + '<span></span></button><h1 id="byT"></h1><div class="hl" id="byBody"></div>';
    document.querySelector('#naat').parentNode.appendChild(box);
    body = box.querySelector('#byBody'); ttl = box.querySelector('#byT'); head = box.querySelector('#byBack span');
    box.querySelector('#byBack').addEventListener('click', back);
    box.addEventListener('click', click);
    box.addEventListener('input', function (e) { if (e.target.id === 'byQ') { view.q = e.target.value; results(); } });
  }
  function results() {
    var r = body.querySelector('#byR'), x = (view.q || '').trim().split(/\s+/).filter(Boolean);
    if (!x.length) { r.innerHTML = front(); return; }
    var L = A.filter(function (v) { var h = v.t + ' ' + S[v.s][0] + ' ' + T[v.k][0] + ' ' + v.n; return x.every(function (w) { return h.indexOf(w) >= 0; }); });
    r.innerHTML = '<h2>' + (L.length ? cnt(L.length) : 'کوئی بیان نہیں ملا') + '</h2>' + L.map(row).join('');
  }
  function front() {
    var n = new Date(), day = Math.floor((n.getTime() - n.getTimezoneOffset() * 60000) / 864e5), f = saved().filter(find);
    return '<h2>آج کا بیان</h2>' + card(A[day * 7 % A.length]) +
      (f.length ? '<button class="byrow" data-byfav><span class="bym"><b>محفوظ بیانات</b></span><span class="byn">' + cnt(f.length) + '</span></button>' : '') +
      '<h2>موضوعات</h2><div class="bytop">' + T.map(function (t, i) { return '<button data-byt="' + i + '"><span>' + t[0] + isNew(t[3]) + (t[2] ? '<em>' + t[2] + '</em>' : '') + '</span><small>' + num(t[1].length) + '</small></button>'; }).join('') + '</div>' +
      '<h2>علما</h2>' + Object.keys(S).filter(function (k) { return has(k).length; }).map(function (k) { return '<button class="byrow" data-bys="' + k + '"><span class="bym"><b>' + S[k][0] + isNew(S[k][3]) + '</b>' + mark(k) + '</span><span class="byn">' + cnt(has(k).length) + '</span></button>'; }).join('') +
      '<p class="hnote">بیانات YouTube سے چلتے ہیں، اس لیے انٹرنیٹ ضروری ہے اور YouTube کے اپنے اشتہار آ سکتے ہیں۔ ہر بیان مقرر کی اپنی رائے ہے۔</p>';
  }
  function list(L) { return L.length ? L.map(card).join('') : '<p class="hnote">ابھی کوئی بیان محفوظ نہیں۔</p>'; }
  function draw() {
    var v = view, L, K = [];
    wide(false); frame = null; body.textContent = '';
    head.textContent = stack.length ? 'پچھلا صفحہ' : 'واپس';
    if (v.p === 'home') {
      ttl.textContent = 'علما کے بیانات';
      body.innerHTML = '<div class="search"><input id="byQ" type="search" placeholder="موضوع یا عالم کا نام لکھیں" aria-label="بیان تلاش کریں" autocomplete="off"></div><div id="byR"></div>';
      body.querySelector('#byQ').value = v.q || ''; results();
    } else if (v.p === 'topic') {
      L = A.filter(function (x) { return x.k === v.i; }); ttl.textContent = T[v.i][0];
      L.forEach(function (x) { if (K.indexOf(x.s) < 0) K.push(x.s); }); if (K.indexOf(who) < 0) who = '';
      body.innerHTML = (K.length > 1 ? '<div class="bychips"><button data-byw="" aria-pressed="' + !who + '">سب</button>' + K.map(function (k) { return '<button data-byw="' + k + '" aria-pressed="' + (who === k) + '">' + S[k][0] + '</button>'; }).join('') + '</div>' : '') +
        list(L.filter(function (x) { return !who || x.s === who; }));
    } else if (v.p === 'by') { ttl.textContent = S[v.i][0]; body.innerHTML = '<p class="byline">' + mark(v.i) + '</p>' + list(has(v.i)); }
    else if (v.p === 'fav') { ttl.textContent = 'محفوظ بیانات'; body.innerHTML = list(saved().map(find).filter(Boolean)); }
    else player(v);
    body.scrollTop = v.y || 0;
  }
  function player(v) {
    var x = find(v.i), on = saved().indexOf(x.id) >= 0, L = A.filter(function (o) { return o.k === x.k && o !== x; });
    ttl.textContent = T[x.k][0];
    body.innerHTML = '<div id="byV"><div class="byfr"></div><button id="byX" aria-label="بند کریں"><svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></div>' +
      '<div class="byname">' + x.t + '</div><div>' + S[x.s][0] + '</div><p class="byline">' + mark(x.s) + '</p>' + what(x) +
      '<div class="byacts">' + (web ? '<button data-bybig>بڑی اسکرین</button>' : '') + '<button data-byf="' + x.id + '" aria-pressed="' + on + '">' + (on ? 'محفوظ ہے' : 'محفوظ کریں') + '</button><a href="https://www.youtube.com/watch?v=' + x.id + '" target="_blank" rel="noopener">YouTube پر دیکھیں</a></div>' +
      (L.length ? '<h2>اسی موضوع پر مزید</h2>' + L.map(row).join('') : '');
    load(x);
  }
  function load(x) {
    var f = body.querySelector('.byfr');
    if (!web) { f.innerHTML = pic(x); return; }
    function off() { frame = null; f.innerHTML = '<div class="byoff"><p>انٹرنیٹ نہیں ہے۔</p><button data-byagain="' + x.id + '">دوبارہ کوشش کریں</button></div>'; }
    if (navigator.onLine === false) { off(); return; }
    try { document.dispatchEvent(new CustomEvent('taqweem:quiet')); } catch (e) { /* other sound just goes on */ }
    frame = document.createElement('iframe');
    frame.title = x.t; frame.allow = 'autoplay; encrypted-media';
    frame.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
    frame.src = 'https://www.youtube.com/embed/' + x.id + '?autoplay=1&playsinline=1&rel=0&fs=0&enablejsapi=1&origin=' + encodeURIComponent(location.origin);
    /* the web view does not always know that there is no internet: a small picture from YouTube tells it before the player shows */
    var me = frame, t = new Image(); me.style.visibility = 'hidden';
    t.onload = function () { me.style.visibility = ''; };
    t.onerror = function () { if (frame === me) off(); };
    t.src = 'https://i.ytimg.com/vi/' + x.id + '/default.jpg?' + Date.now();
    f.textContent = ''; f.appendChild(me);
  }
  /* the video turned sideways over the whole screen; the web view of the app has no full screen of its own */
  function wide(on) {
    var v = box.querySelector('#byV'), f = v && v.querySelector('.byfr'), W = window.innerWidth, H = window.innerHeight, turn = H > W, a = turn ? H : W, b = turn ? W : H, w, h;
    box.classList.toggle('bywide', !!on); if (!f) return;
    if (!on) { f.removeAttribute('style'); return; }
    w = Math.min(a - 56, b * 16 / 9); h = w * 9 / 16;
    f.style.cssText = 'position:absolute;padding:0;left:50%;top:50%;width:' + w + 'px;height:' + h + 'px;margin:' + (-h / 2) + 'px 0 0 ' + (-w / 2) + 'px;transform:' + (turn ? 'translateY(28px) rotate(90deg)' : 'translateX(28px)');
  }
  function go(n) { view.y = body.scrollTop; stack.push(view); view = n; draw(); }
  function back() { if (box.classList.contains('bywide')) { wide(false); return; } if (stack.length) { view = stack.pop(); draw(); } else shut(); }
  function shut() { frame = null; body.textContent = ''; box.hidden = true; }
  function open() { if (!A.length) return; if (!box) make(); stack = []; who = ''; view = { p: 'home' }; box.hidden = false; draw(); }
  function click(e) {
    var b = e.target.closest('button'), d, a; if (!b) return; d = b.dataset;
    if (b.id === 'byX') wide(false);
    else if (d.byv) go({ p: 'play', i: d.byv });
    else if (d.byt) { who = ''; go({ p: 'topic', i: +d.byt }); }
    else if (d.bys) go({ p: 'by', i: d.bys });
    else if ('byfav' in d) go({ p: 'fav' });
    else if ('byw' in d) { who = d.byw; view.y = 0; draw(); }
    else if ('bybig' in d) wide(true);
    else if (d.byagain) load(find(d.byagain));
    else if (d.byf) {
      a = saved(); if (a.indexOf(d.byf) >= 0) a.splice(a.indexOf(d.byf), 1); else a.unshift(d.byf);
      try { localStorage.setItem(KEY, JSON.stringify(a)); } catch (x) { /* storage full */ }
      a = saved().indexOf(d.byf) >= 0; b.setAttribute('aria-pressed', a); b.textContent = a ? 'محفوظ ہے' : 'محفوظ کریں';
    }
  }
  window.addEventListener('resize', function () { if (box && box.classList.contains('bywide')) wide(true); });
  /* YouTube's rules: no playing on while the app is not on the screen */
  document.addEventListener('visibilitychange', function () { if (document.hidden && frame && frame.contentWindow) frame.contentWindow.postMessage('{"event":"command","func":"pauseVideo","args":[]}', 'https://www.youtube.com'); });
  document.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('[data-bayan]')) open(); });
  window.TaqweemBayan = { open: open };
})();
