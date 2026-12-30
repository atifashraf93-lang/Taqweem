/* Taqweem app: UI and device features. Depends on core.js and data.js. */
(function () {
  'use strict';

  var Core = window.TaqweemCore, Data = window.TaqweemData;
  var SURAHS = Data.SURAHS, CITIES = Data.CITIES;
  var DIGITS = '۰۱۲۳۴۵۶۷۸۹';
  /* reciters: [id, name, note, mp3quran folder, quran.com recitation id for the backup server (0 = none)] */
  var RECITERS = [
    ['sds', 'شیخ عبدالرحمٰن السدیس', 'امامِ حرمِ مکی', 'server11.mp3quran.net/sds', 3],
    ['maher', 'شیخ ماہر المعیقلی', 'امامِ حرمِ مکی', 'server12.mp3quran.net/maher', 0],
    ['yasser', 'شیخ یاسر الدوسری', 'امامِ حرمِ مکی', 'server11.mp3quran.net/yasser', 0],
    ['shur', 'شیخ سعود الشریم', 'سابق امامِ حرمِ مکی', 'server7.mp3quran.net/shur', 10],
    ['afs', 'شیخ مشاری راشد العفاسی', 'کویت', 'server8.mp3quran.net/afs', 7],
    ['s_gmd', 'شیخ سعد الغامدی', 'سعودی عرب', 'server7.mp3quran.net/s_gmd', 0],
    ['ajm', 'شیخ احمد العجمی', 'سعودی عرب', 'server10.mp3quran.net/ajm', 0],
    ['basit', 'قاری عبدالباسط عبدالصمد', 'مرتّل · مصر', 'server7.mp3quran.net/basit', 2],
    ['basit_m', 'قاری عبدالباسط (مجوّد)', 'مجوّد · مصر', 'server7.mp3quran.net/basit/Almusshaf-Al-Mojawwad', 1],
    ['minsh', 'شیخ محمد صدیق المنشاوی', 'مرتّل · مصر', 'server10.mp3quran.net/minsh', 9],
    ['husr', 'شیخ محمود خلیل الحصری', 'مرتّل · مصر', 'server13.mp3quran.net/husr', 6]
  ];
  function reciter() { var id = store('qari'); for (var i = 0; i < RECITERS.length; i++) if (RECITERS[i][0] === id) return RECITERS[i]; return RECITERS[0]; }

  function ur(n) { return String(n).replace(/\d/g, function (d) { return DIGITS[+d]; }); }
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function pad2(n) { return (n < 10 ? '0' : '') + n; }

  function store(key, val) {
    try {
      if (val === undefined) {
        var v = localStorage.getItem('taqweem.' + key);
        return v === null ? null : JSON.parse(v);
      }
      localStorage.setItem('taqweem.' + key, JSON.stringify(val));
    } catch (e) { /* storage unavailable */ }
    return null;
  }

  var ICON_PLAY = '<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>';
  var ICON_PAUSE = '<svg width="30" height="30" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>';
  var ICON_STAR = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#E2B861" stroke-width="1.8" aria-hidden="true"><rect x="6" y="6" width="12" height="12"/><rect x="6" y="6" width="12" height="12" transform="rotate(45 12 12)"/></svg>';
  var ICON_CHECK = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>';

  /* ---------- state ---------- */
  function deviceTz() { try { return Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) { return ''; } }
  /* Pakistan, India and Bangladesh usually start the month a day after Saudi Arabia; elsewhere no shift.
     Written once so the other parts of the app (daily.js, extras.js) read the same value. */
  if (typeof store('hoff') !== 'number') store('hoff', /Karachi|Kolkata|Calcutta|Dhaka|Kabul/.test(deviceTz()) ? -1 : 0);
  var state = {
    tab: 'home',
    loc: store('loc') || (function () {
      var z = deviceTz(), c = CITIES[0];
      if (z && !/Karachi/.test(z)) { var m = CITIES.filter(function (x) { return x.tz === z; })[0]; if (m) c = m; }
      return { name: c.name, lat: c.lat, lng: c.lng, tz: c.tz, method: c.method, src: 'default' };
    })(),
    asr: store('asr') === 1 ? 1 : 2,
    hoff: typeof store('hoff') === 'number' ? store('hoff') : 0,
    highLat: store('highLat') || 'angle',
    adj: store('padj') || {}
  };
  state.method = store('method') || state.loc.method || Core.methodForTz(state.loc.tz || deviceTz());
  /* Clock zone of the chosen place when it differs from the phone's, otherwise null. */
  function locTz() { var z = state.loc.tz; return z && z !== deviceTz() && Core.tzOffset(z, 2026, 1, 1) != null ? z : null; }
  var cal = { y: 0, m: 0 };

  /* ---------- toast ---------- */
  var toastTimer = 0;
  function toast(msg) {
    var t = $('#toast');
    t.textContent = msg; t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, 3200);
  }

  /* ---------- tabs ---------- */
  function showTab(name) {
    state.tab = name;
    $$('.tab').forEach(function (s) { s.hidden = s.id !== 'tab-' + name; });
    $$('#nav button').forEach(function (b) { b.setAttribute('aria-selected', b.dataset.tab === name ? 'true' : 'false'); });
    if (name === 'home') { renderPrayer(); renderHome(); }
    if (name === 'prayer') renderPrayer();
    if (name === 'cal') renderCal();
    if (name === 'recite') { renderSurahs(); renderFavChips(); }
    if (name === 'more') { paintTas(); paintTrk(); }
  }
  $('#nav').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-tab]');
    if (b) showTab(b.dataset.tab);
  });

  /* ---------- location ---------- */
  function nearestCity(lat, lng) {
    var best = null, bd = 1e9;
    CITIES.forEach(function (c) {
      var dLat = (c.lat - lat) * Math.PI / 180, dLng = (c.lng - lng) * Math.PI / 180;
      var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat * Math.PI / 180) * Math.cos(c.lat * Math.PI / 180) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
      var d = 6371 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
      if (d < bd) { bd = d; best = c; }
    });
    return bd < 40 ? best : null;
  }

  function setLoc(l) {
    state.loc = l;
    store('loc', l);
    if (!store('method')) state.method = l.method || Core.methodForTz(l.tz || deviceTz());
    $$('.locname').forEach(function (el) { el.textContent = l.name; });
    renderQibla();
    renderPrayer();
    scheduleReminders();
  }

  function locate(silent) {
    if (!navigator.geolocation) { if (!silent) toast('اس براؤزر میں لوکیشن دستیاب نہیں۔ شہر چنیں۔'); return; }
    navigator.geolocation.getCurrentPosition(function (pos) {
      var lat = pos.coords.latitude, lng = pos.coords.longitude;
      var c = nearestCity(lat, lng), z = deviceTz();
      setLoc({ name: c ? c.name : 'آپ کا مقام', lat: lat, lng: lng, tz: z || (c && c.tz), method: c && c.tz === z ? c.method : null, src: 'gps' });
      if (!silent) toast('مقام مل گیا');
    }, function () {
      if (!silent) toast('لوکیشن کی اجازت نہیں ملی۔ شہر چنیں۔');
    }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 600000 });
  }

  function cityRows(q) {
    q = String(q || '').trim().toLowerCase();
    var groups = {}, order = [];
    CITIES.forEach(function (c, i) {
      if (q && (c.name + ' ' + (c.en || '') + ' ' + (c.cu || '') + ' ' + (c.ce || '')).toLowerCase().indexOf(q) < 0) return;
      var g = c.cu || 'پاکستان';
      if (!groups[g]) { groups[g] = []; order.push(g); }
      var cur = state.loc.src !== 'gps' && state.loc.name === c.name;
      groups[g].push('<button class="city" data-i="' + i + '"' + (cur ? ' aria-current="true"' : '') + '><span>' + c.name +
        (c.en ? ' <small class="cen">' + c.en + '</small>' : '') + '</span>' + (cur ? ICON_CHECK : '') + '</button>');
    });
    if (!order.length) return '<div class="empty">کوئی شہر نہیں ملا۔ GPS استعمال کریں۔</div>';
    return order.map(function (g) { return '<div class="cgrp">' + g + '</div>' + groups[g].join(''); }).join('');
  }
  function openSheet() {
    var list = $('#cityList'), s = $('#citySearch');
    if (!s) {
      s = document.createElement('input');
      s.id = 'citySearch'; s.type = 'search'; s.placeholder = 'شہر تلاش کریں / Search city';
      s.setAttribute('aria-label', 'شہر تلاش کریں');
      list.parentNode.insertBefore(s, list);
      s.addEventListener('input', function () { list.innerHTML = cityRows(s.value); });
    }
    s.value = '';
    list.innerHTML = cityRows('');
    $('#sheet').hidden = false;
  }
  function closeSheet() { $('#sheet').hidden = true; }
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-act="loc"]')) openSheet();
  });
  $('#sheetClose').addEventListener('click', closeSheet);
  $('#sheet').addEventListener('click', function (e) { if (e.target.id === 'sheet') closeSheet(); });
  $('#useGps').addEventListener('click', function () { closeSheet(); locate(false); });
  $('#cityList').addEventListener('click', function (e) {
    var b = e.target.closest('.city');
    if (!b) return;
    var c = CITIES[+b.dataset.i];
    setLoc({ name: c.name, lat: c.lat, lng: c.lng, tz: c.tz, method: c.method, src: 'city' });
    closeSheet();
  });

  /* ---------- qibla ---------- */
  var compass = { bearing: 0, heading: 0, target: 0, has: false, raf: 0, aligned: false, listening: false };

  function renderQibla() {
    var l = state.loc;
    compass.bearing = Core.qiblaBearing(l.lat, l.lng);
    $('#qDeg').textContent = ur(Math.round(compass.bearing)) + '°';
    var km = Math.round(Core.distanceKm(l.lat, l.lng) / 10) * 10;
    $('#qDist').innerHTML = ur(km.toLocaleString('en-US')).replace(/,/g, '٬') + ' <i>کلومیٹر</i>';
    $('#kaaba').setAttribute('transform', 'rotate(' + compass.bearing.toFixed(2) + ' 170 170)');
    applyHeading(compass.heading);
  }

  function applyHeading(h) {
    $('#ring').setAttribute('transform', 'rotate(' + (-h).toFixed(2) + ' 170 170)');
    [['lblN', 170, 22], ['lblS', 170, 314], ['lblE', 316, 170], ['lblW', 24, 170]].forEach(function (a) {
      $('#' + a[0]).setAttribute('transform', 'rotate(' + h.toFixed(2) + ' ' + a[1] + ' ' + a[2] + ')');
    });
    var delta = ((compass.bearing - h + 540) % 360) - 180;
    var aligned = compass.has && Math.abs(delta) < 4;
    var st = $('#qStatus');
    if (!compass.has) {
      st.className = 'status';
      st.innerHTML = '';
    } else if (aligned) {
      st.className = 'status ok';
      st.innerHTML = ICON_CHECK + '<span>آپ کا رخ قبلے کی طرف ہے</span>';
    } else {
      st.className = 'status';
      var dir = delta > 0 ? 'دائیں' : 'بائیں';
      st.innerHTML = '<span>' + dir + ' طرف ' + ur(Math.round(Math.abs(delta))) + '° گھومیں</span>';
    }
    $('#kaabaBox').setAttribute('fill', aligned ? '#7FD1B9' : '#E2B861');
    if (aligned && !compass.aligned && navigator.vibrate) { try { navigator.vibrate(40); } catch (e) { /* ignore */ } }
    compass.aligned = aligned;
  }

  function frame() {
    compass.raf = 0;
    var diff = ((compass.target - compass.heading + 540) % 360) - 180;
    compass.heading = (compass.heading + diff * 0.2 + 360) % 360;
    applyHeading(compass.heading);
    if (Math.abs(diff) > 0.2) compass.raf = requestAnimationFrame(frame);
  }

  function onOrientation(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === 'number' && !isNaN(e.webkitCompassHeading)) h = e.webkitCompassHeading;
    else if (e.alpha != null && (e.absolute || e.type === 'deviceorientationabsolute')) h = (360 - e.alpha) % 360;
    if (h == null) return;
    var ang = (window.screen && screen.orientation && screen.orientation.angle) || 0;
    h = (h + ang + 360) % 360;
    if (!compass.has) { compass.has = true; compass.heading = h; $('#qHint').textContent = 'فون کو ہموار رکھیں۔ کمپاس غلط لگے تو فون کو ہوا میں ۸ کی شکل میں گھمائیں۔'; }
    compass.target = h;
    if (!compass.raf) compass.raf = requestAnimationFrame(frame);
  }

  function listenCompass() {
    if (compass.listening) return;
    compass.listening = true;
    window.addEventListener('deviceorientationabsolute', onOrientation, true);
    window.addEventListener('deviceorientation', onOrientation, true);
    setTimeout(function () {
      if (!compass.has) $('#qHint').textContent = 'اس ڈیوائس پر کمپاس سینسر نہیں ملا۔ اوپر دی گئی ڈگری کے مطابق قبلہ نما یا نقشہ استعمال کریں۔';
    }, 2500);
  }

  function initCompass() {
    $('#qHint').textContent = '';
    var needsPermission = typeof window.DeviceOrientationEvent !== 'undefined' &&
      typeof window.DeviceOrientationEvent.requestPermission === 'function';
    var btn = $('#compassBtn');
    if (needsPermission) {
      btn.hidden = false;
      btn.addEventListener('click', function () {
        window.DeviceOrientationEvent.requestPermission().then(function (r) {
          if (r === 'granted') { btn.hidden = true; listenCompass(); }
          else toast('کمپاس کی اجازت نہیں ملی۔');
        }).catch(function () { toast('کمپاس فعال نہیں ہو سکا۔'); });
      });
      $('#qHint').textContent = 'کمپاس چلانے کے لیے نیچے بٹن دبا کر اجازت دیں۔';
    } else if ('DeviceOrientationEvent' in window) {
      listenCompass();
    } else {
      $('#qHint').textContent = 'اس ڈیوائس پر کمپاس سینسر دستیاب نہیں۔';
    }
  }

  /* ---------- prayer times ---------- */
  var PRAYERS = [['fajr', 'فجر'], ['sunrise', 'طلوعِ آفتاب'], ['dhuhr', 'ظہر'], ['asr', 'عصر'], ['maghrib', 'مغرب'], ['isha', 'عشاء']];
  var PRAYER_ICONS = {
    fajr: 'M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z',
    sunrise: 'M12 3v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M8 12a4 4 0 018 0',
    dhuhr: 'M12 7a5 5 0 100 10 5 5 0 000-10zM12 2v2M12 20v2M2 12h2M20 12h2',
    asr: 'M12 7a5 5 0 100 10 5 5 0 000-10zM12 2v2M12 20v2M2 12h2M20 12h2',
    maghrib: 'M12 3v2M4.2 4.2l1.4 1.4M18.4 18.4l1.4 1.4M3 12h2M19 12h2M8 12a4 4 0 018 0',
    isha: 'M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z'
  };

  function dayTimes(date) {
    var y = date.getFullYear(), m = date.getMonth() + 1, d = date.getDate();
    var z = locTz(), tz = z ? Core.tzOffset(z, y, m, d) : null;
    if (tz == null) { z = null; tz = -new Date(y, m - 1, d, 12).getTimezoneOffset() / 60; }
    var hd = Core.hijriFromDayNum(Core.dayNumOf(y, m, d), state.hoff);
    var t = Core.computeTimes(y, m, d, state.loc.lat, state.loc.lng, tz, {
      asrFactor: state.asr, method: state.method, highLat: state.highLat, adj: state.adj, ramadan: !!(hd && hd.m === 9)
    });
    /* times are hours on the place's clock; turn them into real moments */
    var base = z ? Date.UTC(y, m - 1, d) - tz * 3600000 : new Date(y, m - 1, d).getTime(), o = {}, ok = true;
    Object.keys(t).forEach(function (k) {
      if (!isFinite(t[k])) ok = false;
      o[k] = new Date(base + Math.round(t[k] * 3600000));
    });
    return ok ? o : null;
  }

  function clockHM(d) {
    var z = locTz();
    if (z) {
      try {
        var o = {};
        new Intl.DateTimeFormat('en-US', { timeZone: z, hourCycle: 'h23', hour: 'numeric', minute: 'numeric' }).formatToParts(d)
          .forEach(function (x) { o[x.type] = +x.value; });
        return [o.hour % 24, o.minute];
      } catch (e) { /* fall back to the phone clock */ }
    }
    return [d.getHours(), d.getMinutes()];
  }
  function clock(d) {
    var hm = clockHM(d), h = hm[0], m = hm[1];
    var per = h < 4 ? 'رات' : h < 12 ? 'صبح' : h < 15 ? 'دوپہر' : h < 17 ? 'سہ پہر' : h < 19 ? 'شام' : 'رات';
    return { t: ur(h % 12 || 12) + ':' + ur(pad2(m)), p: per };
  }

  function remainText(ms) {
    var mins = Math.max(0, Math.ceil(ms / 60000));
    var h = Math.floor(mins / 60), m = mins % 60;
    if (mins <= 0) return 'ابھی';
    if (h === 0) return ur(m) + ' منٹ باقی';
    if (m === 0) return ur(h) + ' گھنٹے باقی';
    return ur(h) + ' گھنٹے ' + ur(m) + ' منٹ باقی';
  }

  var nextInfo = null, renderedDay = '', notifiedKey = '';

  function prayerLabel(key, date) {
    if (key === 'dhuhr' && date.getDay() === 5) return 'جمعہ';
    return PRAYERS.filter(function (p) { return p[0] === key; })[0][1];
  }

  /* ---------- home-screen widget: the coming 8 days of times, worked out here with the same settings ---------- */
  var widgetSent = '';
  function widgetPlugin() { var C = window.Capacitor; return C && C.Plugins && C.Plugins.Widget && C.Plugins.Widget.update ? C.Plugins.Widget : null; }
  function widgetData() {
    var out = { city: state.loc.name || '', days: [] }, base = new Date(); base.setHours(12, 0, 0, 0);
    for (var i = -1; i < 8; i++) {
      var d = new Date(base.getTime() + i * 86400000), t = dayTimes(d); if (!t) continue;
      var y = d.getFullYear(), m = d.getMonth() + 1, dd = d.getDate(), h = Core.hijriFromDayNum(Core.dayNumOf(y, m, dd), state.hoff), fri = d.getDay() === 5;
      out.days.push({
        h: h ? ur(h.d) + ' ' + Data.HIJRI_MONTHS[h.m - 1] + ' ' + ur(h.y) + 'ھ' : '',
        p: [['fajr', 'فجر'], ['dhuhr', fri ? 'جمعہ' : 'ظہر'], ['asr', 'عصر'], ['maghrib', 'مغرب'], ['isha', 'عشاء']].map(function (x) { var c = clock(t[x[0]]); return [x[1], t[x[0]].getTime(), c.t]; })
      });
    }
    return out;
  }
  function pushWidget() {
    var w = widgetPlugin(); if (!w) return;
    try { var s = JSON.stringify(widgetData()); if (s === widgetSent) return; widgetSent = s; w.update({ data: s }).catch(function () { widgetSent = ''; }); } catch (e) { /* ignore */ }
  }
  window.TaqweemWidget = { push: pushWidget, data: widgetData, plugin: widgetPlugin };
  /* Settings: place the widget from inside the app (Android 8+); otherwise explain the long-press way */
  (function () {
    var w = widgetPlugin(), row = document.getElementById('widgetRow'), btn = document.getElementById('widgetBtn');
    if (!w || !row || !btn || !w.info) return;
    function paint() { w.info().then(function (r) { row.hidden = false; btn.textContent = r.count ? 'لگا ہوا ہے ✓' : 'لگائیں'; btn.setAttribute('aria-pressed', String(!!r.count)); btn.dataset.pin = r.canPin ? '1' : ''; }).catch(function () { /* old app */ }); }
    btn.addEventListener('click', function () {
      if (btn.dataset.pin && w.pin) w.pin().then(function (r) { if (!r.ok) toast('ہوم اسکرین پر خالی جگہ دبائے رکھیں، "ویجٹس" میں تقویم چنیں'); setTimeout(paint, 4000); });
      else toast('ہوم اسکرین پر خالی جگہ دبائے رکھیں، "ویجٹس" میں تقویم چنیں');
    });
    paint(); document.addEventListener('visibilitychange', function () { if (!document.hidden) { paint(); pushWidget(); } });
  })();

  function renderPrayer() {
    var now = new Date();
    renderedDay = now.toDateString();
    setTimeout(pushWidget, 50);
    var g = { d: now.getDate(), m: now.getMonth(), y: now.getFullYear() };
    $('#pDate').textContent = Data.WEEKDAYS[now.getDay()] + '، ' + ur(g.d) + ' ' + Data.GREG_MONTHS[g.m] + ' ' + ur(g.y);
    $$('.seg button[data-asr]').forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.asr === state.asr)); });

    var times = dayTimes(now);
    var list = $('#pList');
    if (!times) {
      list.innerHTML = '<div class="empty">اس مقام کے لیے آج کے اوقات حساب نہیں ہو سکے۔</div>';
      nextInfo = null; $('#nName').textContent = '—'; $('#nTime').textContent = '—'; $('#nRem').textContent = ''; $('#nPer').textContent = '';
      return;
    }
    var cand = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'], next = null, i;
    for (i = 0; i < cand.length; i++) { if (times[cand[i]] > now) { next = { key: cand[i], at: times[cand[i]], today: true }; break; } }
    if (!next) {
      var tm = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
      var t2 = dayTimes(tm);
      next = t2 ? { key: 'fajr', at: t2.fajr, today: false, date: tm } : null;
    }
    nextInfo = next;

    list.innerHTML = PRAYERS.map(function (p) {
      var k = p[0], at = times[k], c = clock(at);
      var cls = 'prow' + (next && next.today && next.key === k ? ' next' : (at <= now ? ' past' : ''));
      return '<div class="' + cls + '"><div class="l"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="' +
        (cls.indexOf('next') > -1 ? '#E2B861' : '#A9BDB6') + '" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' +
        PRAYER_ICONS[k] + '"/></svg><span>' + prayerLabel(k, at) + '</span></div><div class="r">' + c.t + ' ' + c.p + '</div></div>';
    }).join('');

    if (next) {
      var nc = clock(next.at);
      $('#nName').textContent = prayerLabel(next.key, next.at);
      $('#nTime').textContent = nc.t;
      $('#nPer').textContent = nc.p;
    }
    renderSehri();
    paintMethodNote();
    tickPrayer();
  }

  /* ---------- calculation method (international) ---------- */
  var HL = [['angle', 'زاویے کے تناسب سے'], ['mid', 'آدھی رات'], ['seventh', 'رات کا ساتواں حصہ']];
  function methodText() {
    var M = Core.METHODS[state.method] || Core.METHODS.karachi;
    var a = 'فجر ' + ur(M.fajr) + '° · عشاء ' + (M.ishaMin ? ur(M.ishaMin) + ' منٹ بعد' : ur(M.isha) + '°');
    return { name: M.ur, en: M.en, angles: a };
  }
  function paintMethodNote() {
    var el = $('#pNote'); if (!el) return;
    var m = methodText(), z = locTz();
    el.innerHTML = '<button class="mrow" data-method><span><small>طریقۂ حساب · Method</small><b>' + m.name + '</b><i>' + m.en + ' · ' + m.angles + '</i></span><em>تبدیل کریں</em></button>' +
      (z ? '<span class="mtz">اوقات ' + state.loc.name + ' کے مقامی وقت میں ہیں۔</span>' : '') +
      'اوقات حساب سے نکلتے ہیں، احتیاطاً مقامی مسجد یا جنتری سے ملا لیں۔';
  }
  function applyTimes() { renderPrayer(); scheduleReminders(); if (window.TaqweemExtras && window.TaqweemExtras.paintHome) { try { window.TaqweemExtras.paintHome(); } catch (e) { /* ignore */ } } }
  var mov = null;
  function openMethod() {
    if (!mov) {
      mov = document.createElement('div'); mov.id = 'xmethod'; mov.className = 'xov';
      ($('#app') || document.body).appendChild(mov);
      mov.addEventListener('click', function (e) {
        var b;
        if (e.target.closest('[data-tb]')) { mov.hidden = true; return; }
        if ((b = e.target.closest('[data-m]'))) {
          if (b.dataset.m === 'auto') { store('method', null); state.method = state.loc.method || Core.methodForTz(state.loc.tz || deviceTz()); }
          else { state.method = b.dataset.m; store('method', state.method); }
          applyTimes(); paint(); toast('طریقہ: ' + methodText().name); return;
        }
        if ((b = e.target.closest('[data-hl]'))) { state.highLat = b.dataset.hl; store('highLat', state.highLat); applyTimes(); paint(); return; }
        if ((b = e.target.closest('[data-adj]'))) {
          var k = b.dataset.adj, v = (+state.adj[k] || 0) + (+b.dataset.d);
          v = Math.max(-30, Math.min(30, v)); if (v) state.adj[k] = v; else delete state.adj[k];
          store('padj', state.adj); applyTimes(); paint(); return;
        }
        if (e.target.closest('[data-adjreset]')) { state.adj = {}; store('padj', {}); applyTimes(); paint(); }
      });
    }
    function paint() {
      var manual = !!store('method'), sc = $('.hl', mov), top = sc ? sc.scrollTop : 0;
      var t = dayTimes(new Date());
      mov.innerHTML = '<button class="back" data-tb aria-label="واپس">→ واپس</button><div class="hl">' +
        '<h1 class="xh1">طریقۂ حساب <small>Calculation method</small></h1>' +
        '<p class="xp">دنیا کے مختلف ممالک میں فجر اور عشاء کا وقت مختلف زاویوں سے نکالا جاتا ہے۔ اپنے ملک یا مسجد کا طریقہ چنیں۔</p>' +
        '<button class="mopt' + (!manual ? ' on' : '') + '" data-m="auto"><b>خودکار (مقام کے مطابق)</b><i>Automatic, by location</i></button>' +
        Core.METHOD_ORDER.map(function (k) {
          var M = Core.METHODS[k], on = manual && state.method === k;
          return '<button class="mopt' + (on ? ' on' : '') + '" data-m="' + k + '"><b>' + M.ur + '</b><i>' + M.en + ' · Fajr ' + M.fajr + '° · Isha ' + (M.ishaMin ? M.ishaMin + ' min' : M.isha + '°') + '</i></button>';
        }).join('') +
        '<h2 class="xh2">شمالی ممالک (برطانیہ، یورپ، کینیڈا)</h2><p class="xp">گرمیوں میں جہاں رات بہت چھوٹی ہو، وہاں فجر اور عشاء اس اصول سے نکلیں گے:</p>' +
        '<div class="seg wrap">' + HL.map(function (h) { return '<button data-hl="' + h[0] + '" aria-pressed="' + (state.highLat === h[0]) + '">' + h[1] + '</button>'; }).join('') + '</div>' +
        '<h2 class="xh2">منٹوں میں درستگی</h2><p class="xp">اگر آپ کی مسجد کا وقت چند منٹ مختلف ہو تو یہاں برابر کر لیں۔</p>' +
        PRAYERS.map(function (p) {
          var v = +state.adj[p[0]] || 0, at = t && t[p[0]] ? clock(t[p[0]]) : null;
          return '<div class="adjrow"><span>' + p[1] + (at ? ' <small>' + at.t + '</small>' : '') + '</span><span class="ctl"><button class="round" data-adj="' + p[0] + '" data-d="-1" aria-label="ایک منٹ کم">−</button><b>' + (v > 0 ? '+' : v < 0 ? '−' : '') + ur(Math.abs(v)) + '</b><button class="round" data-adj="' + p[0] + '" data-d="1" aria-label="ایک منٹ زیادہ">+</button></span></div>';
        }).join('') +
        '<button class="btn ghost" data-adjreset style="margin-top:12px">درستگی صفر کریں</button></div>';
      var sc2 = $('.hl', mov); if (sc2) sc2.scrollTop = top;
    }
    paint(); mov.hidden = false;
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-method]')) openMethod(); });

  /* ---------- monthly prayer timetable ---------- */
  var tov = null, tmon = null;
  function openTimetable() {
    var n = new Date();
    tmon = { y: n.getFullYear(), m: n.getMonth() };
    if (!tov) {
      tov = document.createElement('div'); tov.id = 'xtimes'; tov.className = 'xov';
      ($('#app') || document.body).appendChild(tov);
      tov.addEventListener('click', function (e) {
        if (e.target.closest('[data-tb]')) { tov.hidden = true; return; }
        var b = e.target.closest('[data-tm]');
        if (b) { var d = new Date(tmon.y, tmon.m + (+b.dataset.tm), 1); tmon = { y: d.getFullYear(), m: d.getMonth() }; paintT(); return; }
        if (e.target.closest('[data-tshare]')) shareTimetable();
      });
    }
    paintT(); tov.hidden = false;
  }
  function monthRows() {
    var days = new Date(tmon.y, tmon.m + 1, 0).getDate(), rows = [];
    for (var d = 1; d <= days; d++) {
      var dt = new Date(tmon.y, tmon.m, d), t = dayTimes(dt);
      var h = Core.hijriFromDayNum(Core.dayNumOf(tmon.y, tmon.m + 1, d), state.hoff);
      rows.push({ d: d, wd: dt.getDay(), h: h, t: t });
    }
    return rows;
  }
  function hhmm(x) { var hm = clockHM(x); return pad2(hm[0]) + ':' + pad2(hm[1]); }
  function paintT() {
    var now = new Date(), rows = monthRows(), keys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    var head = ['تاریخ', 'فجر', 'طلوع', 'ظہر', 'عصر', 'مغرب', 'عشاء'];
    tov.innerHTML = '<button class="back" data-tb aria-label="واپس">→ واپس</button><div class="hl">' +
      '<h1 class="xh1">ماہانہ اوقاتِ نماز <small>' + state.loc.name + ' · ' + methodText().name + '</small></h1>' +
      '<div class="mnav"><button class="round" data-tm="-1" aria-label="پچھلا مہینہ">›</button><div class="t"><b>' + Data.GREG_MONTHS[tmon.m] + ' ' + ur(tmon.y) + '</b></div><button class="round" data-tm="1" aria-label="اگلا مہینہ">‹</button></div>' +
      '<div class="ttwrap"><table class="ttab"><thead><tr>' + head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead><tbody>' +
      rows.map(function (r) {
        var today = tmon.y === now.getFullYear() && tmon.m === now.getMonth() && r.d === now.getDate();
        return '<tr class="' + (today ? 'today' : '') + (r.wd === 5 ? ' fri' : '') + '"><td><b>' + ur(r.d) + '</b><small>' + (r.h ? ur(r.h.d) + ' ' + Data.HIJRI_MONTHS[r.h.m - 1] : '') + '</small></td>' +
          keys.map(function (k) { return '<td>' + (r.t ? ur(hhmm(r.t[k])) : '—') + '</td>'; }).join('') + '</tr>';
      }).join('') + '</tbody></table></div>' +
      '<button class="btn" data-tshare style="margin-top:12px">📤 جدول شیئر کریں</button>' +
      '<p class="hint">اوقات ۲۴ گھنٹے کی گھڑی میں ہیں۔ جمعہ کی قطار نمایاں ہے۔</p></div>';
    var tr = $('tr.today', tov), wr = $('.ttwrap', tov); if (tr && wr) setTimeout(function () { wr.scrollTop = Math.max(0, tr.offsetTop - wr.clientHeight / 2); }, 30);
  }
  function shareTimetable() {
    var rows = monthRows(), keys = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];
    var txt = 'اوقاتِ نماز — ' + state.loc.name + ' — ' + Data.GREG_MONTHS[tmon.m] + ' ' + tmon.y + '\n' + methodText().en + '\n' +
      'Date | Fajr | Sunrise | Dhuhr | Asr | Maghrib | Isha\n' +
      rows.map(function (r) { return r.d + ' | ' + (r.t ? keys.map(function (k) { return hhmm(r.t[k]); }).join(' | ') : '-'); }).join('\n') + '\n\nتقویم · Taqweem';
    var C = window.Capacitor, S = C && C.Plugins && C.Plugins.Share;
    if (S && C.isNativePlatform && C.isNativePlatform()) { S.share({ title: 'اوقاتِ نماز', text: txt }).catch(function () { /* cancelled */ }); return; }
    if (navigator.share) { navigator.share({ title: 'اوقاتِ نماز', text: txt }).catch(function () { /* cancelled */ }); return; }
    if (navigator.clipboard) navigator.clipboard.writeText(txt).then(function () { toast('جدول کاپی ہو گیا'); }, function () { toast('شیئر نہیں ہو سکا'); });
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-ttable]')) openTimetable(); });
  window.TaqweemTimes = { method: openMethod, timetable: openTimetable, dayTimes: dayTimes, clock: clock, state: state };

  function tickPrayer() {
    var now = new Date();
    if (now.toDateString() !== renderedDay) { renderPrayer(); return; }
    if (!nextInfo) return;
    var ms = nextInfo.at - now;
    $('#nRem').textContent = remainText(ms);
    if (ms <= 0) {
      var key = nextInfo.key + now.toDateString();
      if (key !== notifiedKey) {
        notifiedKey = key;
        toast('اب ' + prayerLabel(nextInfo.key, nextInfo.at) + ' کا وقت ہے');
        inAppAzan();
        if (navigator.vibrate) { try { navigator.vibrate([120, 80, 120]); } catch (e) { /* ignore */ } }
      }
      renderPrayer();
    }
  }
  setInterval(tickPrayer, 1000);

  $('.seg').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-asr]');
    if (!b) return;
    state.asr = +b.dataset.asr;
    store('asr', state.asr);
    renderPrayer();
    scheduleReminders();
  });

  /* ---------- prayer reminders (Android app only, via Capacitor LocalNotifications) ---------- */
  function nativeLN() {
    var C = window.Capacitor;
    return (C && C.isNativePlatform && C.isNativePlatform() && C.Plugins && C.Plugins.LocalNotifications) || null;
  }
  var REM_KEYS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

  /* Gives the list to the phone. What is already set and still right is not touched: taking everything back and setting it again at every
     opening filled up Android's limit of 500 alarms, and then the app closed at every opening. Ids 7000+ belong to daily ayat/hadith and dates. */
  function putReminders(LN, list, ps) {
    return LN.getPending().then(function (p) {
      var keep = {}, was = {};
      list.forEach(function (n) { keep[n.id] = 1; });
      var gone = (p.notifications || []).filter(function (n) { was[n.id] = n; return n.id < 7000 && !keep[n.id]; });
      if (!(ps.alarms >= 2)) { /* older installed app: once a day everything, otherwise only what changed */
        var today = dkOf(new Date()) + azanOn(), full = store('remfull') !== today;
        store('remfull', today);
        if (!full) list = list.filter(function (n) { var o = was[n.id]; return !(o && o.body === n.body && o.schedule && +new Date(o.schedule.at) === +n.schedule.at); });
      }
      return (gone.length ? LN.cancel({ notifications: gone.map(function (n) { return { id: n.id }; }) }) : Promise.resolve())
        .then(function () { return list.length ? LN.schedule({ notifications: list }) : null; });
    });
  }

  function azanOn() { return store('azan') !== false; }
  /* Android notification channels: one with the adhan sound (res/raw/azan_notify), one with the normal sound. */
  function ensureChannels(LN) {
    if (!LN.createChannel) return Promise.resolve();
    return Promise.all([
      LN.createChannel({ id: 'azan', name: 'اذان', description: 'نماز کے وقت اذان کی آواز', importance: 5, sound: 'azan_notify.mp3', vibration: true, visibility: 1 }),
      LN.createChannel({ id: 'prayerchk', name: 'کیا نماز پڑھ لی؟', description: 'نماز کا وقت ختم ہونے سے پہلے یاد دہانی', importance: 5, vibration: true, visibility: 1 }),
      LN.createChannel({ id: 'prayer', name: 'نماز کی یاد دہانی', description: 'نماز کے وقت ہلکی یاد دہانی', importance: 4, vibration: true, visibility: 1 })
    ]).catch(function () { /* channels unavailable */ });
  }

  /* the person's own notification time for a prayer (for example the mosque jamaat time), otherwise the calculated time */
  function remAt(k, t, date) {
    var c = (store('ptime') || {})[k], m = /^(\d{1,2}):(\d{2})$/.exec(c || '');
    if (!m || +m[1] > 23 || +m[2] > 59) return t[k];
    return new Date(date.getFullYear(), date.getMonth(), date.getDate(), +m[1], +m[2], 0);
  }
  var lastSched = 0, remRun = Promise.resolve();
  /* one after the other, never two at the same time */
  function scheduleReminders() {
    lastSched = Date.now();
    remRun = remRun.then(doReminders, doReminders);
    return remRun;
  }
  function doReminders() {
    var LN = nativeLN();
    if (!LN) return Promise.resolve();
    return powerState().then(function (ps) {
      var many = ps.alarms >= 2, days = many ? 30 : 6; /* the new app keeps only the nearest ones at Android, so a whole month can be written down */
      var now = new Date(), list = [], pre = +store('prem') || 0;
      for (var d = 0; store('rem') && d < days; d++) {
        var date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d);
        var t = dayTimes(date);
        if (!t) continue;
        var slot = Core.dayNumOf(date.getFullYear(), date.getMonth() + 1, date.getDate()) % 30; /* a day keeps its numbers, so its alarms can stay */
        REM_KEYS.forEach(function (k, i) {
          var at = remAt(k, t, date);
          if (at > now) {
            list.push({ id: slot * 10 + i + 1, title: 'نماز کا وقت', body: 'اب ' + prayerLabel(k, t[k]) + ' کا وقت ہے', channelId: azanOn() ? 'azan' : 'prayer', schedule: { at: at, allowWhileIdle: true } });
          }
          /* optional heads-up a few minutes before the adhan (ids 3000+) */
          var pat = pre ? new Date(at.getTime() - pre * 60000) : null;
          if (pat && pat > now) list.push({ id: 3000 + slot * 10 + i, title: prayerLabel(k, t[k]) + ' کی تیاری', body: ur(pre) + ' منٹ بعد ' + prayerLabel(k, t[k]) + ' کا وقت ہو جائے گا، وضو کر لیں', channelId: 'prayer', schedule: { at: pat, allowWhileIdle: true } });
        });
      }
      if (store('fastrem')) list = list.concat(fastReminderList());
      if (store('chk')) list = list.concat(chkList());
      return ensureChannels(LN).then(function () { return putReminders(LN, list, ps); });
    }).then(powerState).then(function (ps) {
      if (ps.full) toast('فون نے الارم لگانے سے روک دیا ہے۔ فون کو ایک بار بند کر کے دوبارہ چلائیں، پھر تقویم کھولیں');
    }).catch(function () { /* reminders unavailable */ });
  }

  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState !== 'visible' || Date.now() - lastSched < 20 * 60000) return;
    scheduleReminders();
  });

  function setupReminders() {
    var LN = nativeLN();
    if (!LN) return;
    var row = $('#remRow'), btn = $('#remBtn');
    row.hidden = false;
    function paint() {
      var on = !!store('rem');
      btn.setAttribute('aria-pressed', String(on));
      btn.textContent = on ? 'چالو' : 'بند';
    }
    paint();
    btn.addEventListener('click', function () {
      if (store('rem')) {
        store('rem', false); paint();
        scheduleReminders();
        toast('یاد دہانی بند کر دی');
        return;
      }
      LN.requestPermissions().then(function (r) {
        if (r && r.display === 'granted') {
          store('rem', true); paint(); scheduleReminders();
          toast('ہر نماز کے وقت یاد دہانی آئے گی');
        } else toast('نوٹیفکیشن کی اجازت نہیں ملی');
      }).catch(function () { toast('یاد دہانی چالو نہیں ہو سکی'); });
    });
    scheduleReminders();
  }


  /* ---- own notification times + exact-alarm permission ---- */
  function powerState() {
    var w = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Widget;
    return w && w.power ? w.power().then(function (r) { return r || {}; }, function () { return {}; }) : Promise.resolve({});
  }
  function askBattery() {
    var w = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.Widget;
    return w && w.askBattery ? w.askBattery().catch(function () { /* ignore */ }) : Promise.resolve();
  }
  function exactState(LN) {
    return LN.checkExactNotificationSetting ? LN.checkExactNotificationSetting().then(function (r) { return r && r.exact_alarm; }, function () { return 'granted'; }) : Promise.resolve('granted');
  }
  function setupRemTimes() {
    var LN = nativeLN(); if (!LN) return;
    var row = $('#remTimeRow'), btn = $('#remTimeBtn'); if (!row || !btn) return;
    row.hidden = false;
    function paintT() { var p = store('ptime') || {}, n = Object.keys(p).filter(function (k) { return p[k]; }).length; btn.textContent = n ? ur(n) + ' مقرر' : 'مقرر کریں'; btn.setAttribute('aria-pressed', String(!!n)); }
    paintT();
    var ov = null;
    function html() {
      var p = store('ptime') || {};
      return '<button class="back" data-tb aria-label="واپس">واپس</button><div class="hl"><h1 style="margin:0;font-size:22px;line-height:2">نوٹیفکیشن کے اوقات</h1><p style="color:var(--muted);font-size:14px;line-height:2;margin:0 0 8px">جس نماز کا اپنا وقت لکھیں گے، اسی وقت نوٹیفکیشن آئے گا (مثلاً مسجد کی جماعت کا وقت)۔ خالی چھوڑیں تو حساب والا وقت رہے گا۔</p>' +
        PRAYERS.filter(function (x) { return REM_KEYS.indexOf(x[0]) >= 0; }).map(function (x) {
          return '<div class="xf" style="display:flex;align-items:center;gap:10px"><label style="flex:1;margin:0">' + x[1] + '</label><input type="time" data-pk="' + x[0] + '" value="' + (p[x[0]] || '') + '" style="width:150px"><button class="ghost" data-pclr="' + x[0] + '" aria-label="خالی کریں" style="min-height:44px;padding:0 12px;border-radius:12px;border:1px solid var(--line);background:var(--surface)">✕</button></div>';
        }).join('') +
        '<button class="btn ghost" data-ppre style="margin-top:12px">مثال: ظہر ۱:۰۰ · عصر ۴:۳۰ · عشاء ۷:۳۰</button>' +
        '<div class="xf" style="display:flex;align-items:center;gap:10px;margin-top:12px"><label style="flex:1;margin:0">اذان سے پہلے یاد دہانی</label><select data-prem style="width:150px">' + [0, 5, 10, 15, 20, 30].map(function (m) { return '<option value="' + m + '"' + ((+store('prem') || 0) === m ? ' selected' : '') + '>' + (m ? ur(m) + ' منٹ پہلے' : 'نہیں') + '</option>'; }).join('') + '</select></div>' +
        '<button class="btn" data-psave style="margin-top:10px">محفوظ کریں</button>' +
        '<div id="batWarn" class="dwarn" style="margin-top:14px" hidden></div>' +
        '<div id="exWarn" class="dwarn" style="margin-top:14px"></div>' +
        '<h2 style="font-size:17px;line-height:2;margin:14px 0 0">فون میں لگے ہوئے اگلے نوٹیفکیشن</h2><div id="pendBox" style="font-size:15px;line-height:2.2"></div>' +
        '<button class="btn ghost" data-ptest style="margin-top:10px">🔔 ایک منٹ بعد ٹیسٹ نوٹیفکیشن</button></div>';
    }
    function pend() {
      LN.getPending().then(function (r) {
        var el = $('#pendBox'); if (!el) return;
        var L = (r.notifications || []).filter(function (n) { return n.schedule && n.schedule.at && n.id < 7000; })
          .map(function (n) { return { at: new Date(n.schedule.at), body: n.body || n.title || '' }; }).sort(function (a, b) { return a.at - b.at; }).slice(0, 6);
        el.innerHTML = L.length ? L.map(function (n) { return '<div>' + ur(('0' + n.at.getHours()).slice(-2) + ':' + ('0' + n.at.getMinutes()).slice(-2)) + ' · ' + n.at.toLocaleDateString('ur-PK', { weekday: 'short', day: 'numeric', month: 'short' }) + ' — ' + n.body.replace('اب ', '').replace(' کا وقت ہے', '') + '</div>'; }).join('') : 'کوئی نوٹیفکیشن نہیں لگا ہوا۔ یاد دہانی چالو کر کے محفوظ کریں۔';
      }, function () { /* ignore */ });
    }
    function exCheck() {
      pend();
      exactState(LN).then(function (st) {
        var el = $('#exWarn'); if (!el) return;
        if (st === 'granted') { el.innerHTML = '✅ بالکل درست وقت پر نوٹیفکیشن کی اجازت ملی ہوئی ہے۔'; return; }
        el.innerHTML = '⚠️ فون نے "الارم اور یاد دہانیاں" کی اجازت نہیں دی، اس لیے نوٹیفکیشن کئی منٹ دیر سے آ سکتے ہیں۔<button class="btn" data-pex style="margin-top:8px">اجازت دیں</button>';
      });
      powerState().then(function (ps) {
        var el = $('#batWarn'); if (!el) return;
        if (ps.battery !== false) { el.hidden = !('battery' in ps); el.innerHTML = '✅ بیٹری کی بچت اس ایپ کو نہیں روکتی۔'; return; }
        el.hidden = false;
        el.innerHTML = '⚠️ بیٹری کی بچت (Battery optimisation) چالو ہے۔ فون سوتے وقت اذان دیر سے یا بالکل نہیں آتی۔ "اجازت دیں" دبا کر Allow کریں۔' + (/xiaomi|redmi|poco|oppo|vivo|realme|infinix|tecno|itel|huawei|honor/i.test(ps.maker || '') ? '<br>آپ کے فون (' + escapeHtml(ps.maker) + ') میں Settings ‹ Apps ‹ تقویم ‹ Battery میں جا کر "No restrictions" اور Autostart بھی چالو کریں۔' : '') + '<button class="btn" data-pbat style="margin-top:8px">اجازت دیں</button>';
      });
    }
    btn.addEventListener('click', function () {
      if (!ov) {
        ov = document.createElement('div'); ov.id = 'xptime'; ov.className = 'xov'; (document.getElementById('app') || document.body).appendChild(ov);
        ov.addEventListener('click', function (e) {
          var t;
          if (e.target.closest('[data-tb]')) { ov.hidden = true; return; }
          if ((t = e.target.closest('[data-pclr]'))) { var i = $('[data-pk="' + t.dataset.pclr + '"]', ov); i.value = ''; return; }
          if (e.target.closest('[data-ppre]')) { var pre = { dhuhr: '13:00', asr: '16:30', isha: '19:30' }; Object.keys(pre).forEach(function (k) { $('[data-pk="' + k + '"]', ov).value = pre[k]; }); return; }
          if (e.target.closest('[data-ptest]')) { LN.requestPermissions().then(function () { return LN.schedule({ notifications: [{ id: 6999, title: 'ٹیسٹ نوٹیفکیشن', body: 'یہ ٹیسٹ ایک منٹ بعد آنا تھا', channelId: 'prayer', schedule: { at: new Date(Date.now() + 60000), allowWhileIdle: true } }] }); }).then(function () { toast('ایک منٹ بعد نوٹیفکیشن آنا چاہیے۔ ایپ بند کر کے انتظار کریں'); pend(); }, function () { toast('ٹیسٹ نہیں لگ سکا'); }); return; }
          if (e.target.closest('[data-pbat]')) { askBattery().then(function () { setTimeout(exCheck, 2500); }); return; }
          if (e.target.closest('[data-pex]')) { LN.changeExactNotificationSetting().then(function () { setTimeout(exCheck, 1500); }, function () { /* ignore */ }); return; }
          if (e.target.closest('[data-psave]')) {
            var o = {}; $$('[data-pk]', ov).forEach(function (i) { if (i.value) o[i.dataset.pk] = i.value; });
            store('ptime', o); var ps = $('[data-prem]', ov); if (ps) store('prem', +ps.value || 0); paintT();
            LN.requestPermissions().then(function () { return scheduleReminders(); }).then(function () { toast(store('rem') ? 'اوقات محفوظ، نوٹیفکیشن نئے وقت پر آئیں گے' : 'اوقات محفوظ ہو گئے۔ یاد دہانی چالو کرنا نہ بھولیں'); });
            exCheck(); return;
          }
        });
      }
      ov.innerHTML = html(); ov.hidden = false; exCheck();
    });
    /* reminders on but no exact-alarm permission: nudge once per start */
    if (store('rem')) Promise.all([exactState(LN), powerState()]).then(function (r) {
      var day = new Date().toDateString();
      if ((r[0] === 'granted' && r[1].battery !== false) || store('pwnag') === day) return;
      store('pwnag', day);
      toast('اذان ٹھیک وقت پر آئے، اس کے لیے "نوٹیفکیشن کے اپنے اوقات" کھول کر اجازت دیں');
    });
  }

  /* ---------- hijri calendar ---------- */
  function todayNum() {
    var n = new Date();
    return Core.dayNumOf(n.getFullYear(), n.getMonth() + 1, n.getDate());
  }
  function gregText(g) { return ur(g.d) + ' ' + Data.GREG_MONTHS[g.m - 1] + ' ' + ur(g.y); }

  function renderCal() {
    var tn = todayNum(), off = state.hoff;
    var ht = Core.hijriFromDayNum(tn, off);
    var grid = $('#calGrid');
    $('#adjVal').textContent = off === 0 ? 'بغیر تبدیلی' : (off > 0 ? '+' : '−') + ur(Math.abs(off)) + ' دن';
    if (!ht) {
      grid.innerHTML = '';
      $('#calTitle').textContent = 'ہجری تقویم دستیاب نہیں';
      $('#calSub').textContent = '';
      $('#occList').innerHTML = '<div class="empty">اس براؤزر میں ہجری کیلنڈر کی سہولت نہیں۔</div>';
      return;
    }
    renderFastNote();
    $('#todayH').textContent = ur(ht.d) + ' ' + Data.HIJRI_MONTHS[ht.m - 1];
    if (!cal.y) { cal.y = ht.y; cal.m = ht.m; }

    var start = Core.monthStartDayNum(cal.y, cal.m, off, tn);
    var len = Core.monthLength(cal.y, cal.m, off, tn);
    var first = Core.gregFromDayNum(start), last = Core.gregFromDayNum(start + len - 1);
    $('#calTitle').textContent = Data.HIJRI_MONTHS[cal.m - 1] + ' ' + ur(cal.y) + 'ھ';
    $('#calSub').textContent = first.m === last.m
      ? Data.GREG_MONTHS[first.m - 1] + ' ' + ur(first.y)
      : Data.GREG_MONTHS[first.m - 1] + ' – ' + Data.GREG_MONTHS[last.m - 1] + ' ' + ur(last.y);

    var total = Math.ceil((first.wd + len) / 7) * 7, html = '';
    for (var i = 0; i < total; i++) {
      var d = i - first.wd + 1;
      if (d < 1 || d > len) { html += '<div class="cell void"></div>'; continue; }
      var n = start + d - 1, g = Core.gregFromDayNum(n);
      var cls = 'cell' + (i % 7 === 5 ? ' fri' : '') + (n === tn ? ' today' : '');
      html += '<div class="' + cls + '"><span class="h">' + ur(d) + '</span><span class="g">' + g.d + '</span></div>';
    }
    grid.innerHTML = html;

    var items = [];
    Data.OCCASIONS.forEach(function (o) {
      [ht.y, ht.y + 1].some(function (y) {
        var n = Core.monthStartDayNum(y, o[0], off, tn) + o[1] - 1;
        if (n >= tn) { items.push({ n: n, hm: o[0], hd: o[1], name: o[2] }); return true; }
        return false;
      });
    });
    items.sort(function (a, b) { return a.n - b.n; });
    $('#occList').innerHTML = items.slice(0, 4).map(function (it) {
      var g = Core.gregFromDayNum(it.n), left = it.n - tn;
      var lt = left === 0 ? 'آج' : left === 1 ? 'کل' : ur(left) + ' دن باقی';
      return '<div class="occ"><div class="l">' + ICON_STAR + '<span>' + it.name + '</span></div><div class="r"><b>' +
        ur(it.hd) + ' ' + Data.HIJRI_MONTHS[it.hm - 1] + '</b>' + Data.WEEKDAYS[g.wd] + '، ' + gregText(g) + ' · ' + lt + '</div></div>';
    }).join('');
  }

  $('#calPrev').addEventListener('click', function () { var p = Core.prevMonth(cal.y, cal.m); cal.y = p.y; cal.m = p.m; renderCal(); });
  $('#calNext').addEventListener('click', function () { var p = Core.nextMonth(cal.y, cal.m); cal.y = p.y; cal.m = p.m; renderCal(); });
  function adjust(delta) {
    state.hoff = Math.max(-2, Math.min(2, state.hoff + delta));
    store('hoff', state.hoff);
    cal.y = 0; cal.m = 0;
    renderCal();
  }
  $('#adjMinus').addEventListener('click', function () { adjust(-1); });
  $('#adjPlus').addEventListener('click', function () { adjust(1); });

  /* ---------- recitation ---------- */
  var audio = new Audio();
  audio.preload = 'none';
  var player = { n: 0, sources: [], si: 0, token: 0, repeat: false, sleep: 0, sleepTimer: 0, dragging: false };
  var SLEEP_STEPS = [0, 15, 30, 60];

  /* Sudais and Shuraim with Urdu translation (Fateh Muhammad Jalandhry), one file per surah, streamed from NooreSunnat */
  var URDU_AUDIO = '001s-fatiha 002s-Baqarah 003s-Imran 004s-Nisa 005s-Maida 006sAnham 007s-Aaraf 008s-Anfal 009s-Tobah 010s-Younus 011s-Hood 012s-Yousuf 013s-Raad 014s-Ibraheem 015s-Hijr 016s-Nihal 017s-Bani-Israil 018s-Kahf 019s-Mariam 020s-Taha 021s-Anbiyea 022s-Haj 023s-Mominoon 024s-Noor 025s-Furqaan 026s-Shuaara 027s-Namal 028s-Qasas 029s-Ankaboot 030s-Room 031s-Luqmaan 032s-Sajda 033s-Ahzab 034s-Saba 035s-Fatir 036s-Yaseen 037s-Saafaat 038s-Swad 039s-Zomar 040s-Momin 041s-H-Sajda 042s-Shoora 043s-Zukhraf 044s-Dukham 045s-Jasia 046s-Ahkaf 047s-Mohammad 048s-Fatah 049s-Hujara 050s-Qaaf 051s-Zaryeat 052s-Toor 053s-Najam 054s-Qamar 055s-Rahman 056s-Waqia 057s-Hadeed 058s-Mojadilah 059s-Hashar 060s-Mumtahina 061s-Saf 062s-Jumah 063s-Munafiqoon 064s-Taghabun 065s-Talaq 066s-Tahreem 067s-Mulk 068s-Qalm 069s-Haaqah 070s-Maarij 071s-Nooh 072s-Jin 073s-Muzammil 074s-Mudasir 075s-Qeamah 076s-Dahar 077s-Mursalat 078s-Naba 079s-Naziaat 080s-Abas 081s-Taqweer 082s-Infitaar 083s-Mutafifeen 084s-Inshiqaq 085s-Burooj 086s-Tariq 087s-Aala 088s-Ghashiah 089s-Fajr 090s-Balad 091s-Shams 092s-Lail 093s-Duha 094s-Alam-Nashrah 095s-Teen 096s-Alaq 097s-Qadar 098s-Bayina 099s-Zilzaal 100s-Aadiyeat 101s-Qariah 102s-Takasur 103s-Aasar 104s-Humaza 105s-feel 106s-Qureish 107s-Maoon 108s-Kusar 109s-Kafiroon 110s-Nasr 111s-Tabat 112s-Akhlaas 113s-Falaq 114s-Naas'.split(' ');
  var URDU_BASE = 'https://www.nooresunnat.com/Audio/Complete%20Quran/Shuraim-Sudais-Urdu/';
  function srcUrdu(n) { return URDU_BASE + URDU_AUDIO[n - 1] + '.mp3'; }
  function audioMode() { return store('amode') === 'ur' ? 'ur' : 'ar'; }
  /* Arabic + Urdu: one small file per ayah (everyayah.com), so the voice and the text on the screen can never drift apart.
     The Urdu voice is Shamshad Ali Khan reading the Jalandhry translation; the same translation is shown while it plays. */
  var EA = 'https://everyayah.com/data/', EA_UR = 'translations/urdu_shamshad_ali_khan_46kbps', EA_AR = {
    sds: 'Abdurrahmaan_As-Sudais_192kbps', maher: 'MaherAlMuaiqly128kbps', yasser: 'Yasser_Ad-Dussary_128kbps', shur: 'Saood_ash-Shuraym_128kbps', afs: 'Alafasy_128kbps',
    s_gmd: 'Ghamadi_40kbps', ajm: 'ahmed_ibn_ali_al_ajamy_128kbps', basit: 'Abdul_Basit_Murattal_192kbps', basit_m: 'Abdul_Basit_Mujawwad_128kbps', minsh: 'Minshawy_Murattal_128kbps', husr: 'Husary_128kbps' };
  /* reciter id -> number of his recording in the mp3quran.net list of ayah times (checked against the files the app plays) */
  var READ = { sds: 54, maher: 102, yasser: 92, shur: 31, afs: 123, s_gmd: 30, ajm: 5, basit: 53, basit_m: 51, minsh: 112, husr: 118 };
  function clipList(n) {
    var l = [], c = SURAHS[n - 1][2];
    if (n !== 1 && n !== 9) l.push({ i: -1, l: 'ar' });
    for (var i = 0; i < c; i++) l.push({ i: i, l: 'ar' }, { i: i, l: 'ur' });
    return l;
  }
  function clipUrl(n, it) {
    var f = it.l === 'ur' ? EA_UR : EA_AR[reciter()[0]];
    return EA + f + '/' + (it.i < 0 ? '001001' : String(n).padStart(3, '0') + String(it.i + 1).padStart(3, '0')) + '.mp3';
  }
  var ahead = new Audio(); ahead.preload = 'auto';
  function playAyah(k) {
    var v = player.v; if (!v || !v[k]) return;
    player.vk = k; player.vr = 0;
    audio.src = clipUrl(player.n, v[k]);
    var p = audio.play();
    if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') setState('چلانے کے لیے پلے کا بٹن دبائیں'); });
    if (v[k + 1]) ahead.src = clipUrl(player.n, v[k + 1]); /* the next ayah is already loading */
    store('pos', { n: player.n, k: k });
    paintHl(false);
  }
  function clipOf(i) { for (var k = 0; k < player.v.length; k++) if (player.v[k].i === i) return k; return 0; }
  function vShow(f) {
    var it = player.v[Math.min(player.v.length - 1, Math.floor(f * player.v.length))];
    $('#pCur').textContent = it.i < 0 ? 'بسم اللہ' : 'آیت ' + ur(it.i + 1); $('#pDur').textContent = ur(SURAHS[player.n - 1][2]) + ' آیات';
  }
  function srcMp3Quran(n) { return 'https://' + reciter()[3] + '/' + String(n).padStart(3, '0') + '.mp3'; }

  function resolveFallback(n) {
    var qid = reciter()[4]; if (!qid) return Promise.resolve(null);
    return fetch('https://api.quran.com/api/v4/chapter_recitations/' + qid + '/' + n + '?segments=true')
      .then(function (r) { return r.json(); })
      .then(function (j) {
        var u = j && j.audio_file && j.audio_file.audio_url;
        if (!u) return null;
        player.ft = (j.audio_file.timestamps || []).map(function (t) { return [+String(t.verse_key).split(':')[1] - 1, t.timestamp_from]; });
        return /^https?:/.test(u) ? u : 'https://download.quranicaudio.com/' + u.replace(/^\/+/, '');
      })
      .catch(function () { return null; });
  }

  function norm(s) {
    return String(s).replace(/[ً-ٰٟـ]/g, '').replace(/[يى]/g, 'ی').replace(/ك/g, 'ک')
      .replace(/[ةۃه]/g, 'ہ').replace(/[أإآٱ]/g, 'ا').replace(/\s+/g, '');
  }
  function latinDigits(s) {
    return String(s).replace(/[۰-۹]/g, function (d) { return DIGITS.indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; });
  }

  function renderSurahs() {
    var q = $('#surahSearch').value.trim(), qn = norm(latinDigits(q));
    var out = [];
    SURAHS.forEach(function (s, i) {
      var n = i + 1;
      if (qn) {
        var isNum = /^\d+$/.test(qn);
        if (isNum ? String(n) !== qn : (norm(s[0]).indexOf(qn) < 0 && norm(s[1]).indexOf(qn) < 0)) return;
      }
      out.push('<button class="srow' + (player.n === n ? ' playing' : '') + '" data-n="' + n + '"><span class="num">' + ur(n) +
        '</span><span class="mid"><span class="u">' + s[0] + '</span><span class="a">' + ur(s[2]) + ' آیات</span></span><span class="ar">' + s[1] + '</span></button>');
    });
    $('#surahList').innerHTML = out.length ? out.join('') : '<div class="empty">کوئی سورت نہیں ملی۔</div>';
  }
  $('#surahSearch').addEventListener('input', renderSurahs);
  $('#surahList').addEventListener('click', function (e) {
    var f = e.target.closest('[data-fav]');
    if (f) {
      var fn = +f.dataset.fav, ix = favs.indexOf(fn);
      if (ix > -1) favs.splice(ix, 1); else favs.push(fn);
      store('favs', favs); renderSurahs(); renderFavChips(); return;
    }
    var b = e.target.closest('.srow');
    if (b) { playSurah(+b.dataset.n); openPlayer(); }
  });

  function fmtTime(s) {
    if (!isFinite(s) || s < 0) s = 0;
    return ur(Math.floor(s / 60) + ':' + pad2(Math.floor(s % 60)));
  }

  function setState(msg, isErr) {
    var el = $('#pState');
    el.textContent = msg || '';
    el.className = 'pstate' + (isErr ? ' err' : '');
  }

  function updatePlayUI() {
    var playing = !audio.paused && !audio.ended;
    var icon = playing ? ICON_PAUSE : ICON_PLAY, label = playing ? 'روکیں' : 'چلائیں';
    ['#pPlay'].concat(miniWho === 'n' ? [] : ['#miniPlay']).forEach(function (id) { $(id).innerHTML = icon; $(id).setAttribute('aria-label', label); });
  }

  function updateNowPlaying() {
    var s = SURAHS[player.n - 1];
    if (!s) return;
    $('#pCover').textContent = s[1];
    $('#pTitle').textContent = 'سورۃ ' + s[0];
    $('#pArt').textContent = (audioMode() === 'ur' ? reciter()[1] + ' · اردو: شمشاد علی خان' : reciter()[1]) + '، ' + ur(s[2]) + ' آیات';
    miniWho = 'q'; $('#miniAr').textContent = s[1];
    $('#miniU').textContent = s[0];
    $('#mini').hidden = false;
    $('#pPrev').disabled = player.n <= 1; $('#pNext').disabled = player.n >= 114;
    $('#pPrev').style.opacity = player.n <= 1 ? '.35' : '1'; $('#pNext').style.opacity = player.n >= 114 ? '.35' : '1';
    $('#playFirstTxt').textContent = 'سورۃ ' + s[0] + ' سے جاری رکھیں';
    if (state.tab === 'recite') renderSurahs();
    if (typeof renderTranslation === 'function' && transOpen) renderTranslation();
    if ('mediaSession' in navigator && window.MediaMetadata) {
      try { navigator.mediaSession.metadata = new MediaMetadata({ title: 'سورۃ ' + s[0], artist: reciter()[1] + (audioMode() === 'ur' ? ' (اردو ترجمہ کے ساتھ)' : ''), album: 'تقویم' }); } catch (e) { /* ignore */ }
    }
  }

  function playSurah(n, at) {
    if (n < 1 || n > 114) return;
    player.n = n;
    player.token++;
    player.am = audioMode(); player.v = player.am === 'ur' ? clipList(n) : null; player.ft = null; player.go = null; player.vk = !player.v || !at ? 0 : at.k != null ? Math.min(at.k, player.v.length - 1) : clipOf(at.i);
    hl.t = null; hl.i = -2;
    store('last', n);
    updateNowPlaying();
    setState('لوڈ ہو رہا ہے…');
    $('#pSeek').value = 0; $('#pSeek').style.setProperty('--p', '0%');
    $('#pCur').textContent = fmtTime(0); $('#pDur').textContent = fmtTime(0);
    if (player.v) { vShow(0); playAyah(player.vk); updatePlayUI(); return; }
    if (at && at.i > 0) player.go = at.i;
    player.sources = [srcMp3Quran(n)];
    player.si = 0;
    loadTimes(n);
    player.fallbackTried = false;
    audio.src = player.sources[0];
    var p = audio.play();
    if (p && p.catch) p.catch(function (err) {
      if (err && err.name === 'NotAllowedError') setState('چلانے کے لیے پلے کا بٹن دبائیں');
    });
    updatePlayUI();
  }

  function tryNextSource() {
    var tok = player.token;
    if (player.v) {
      if (player.vr < 2) { player.vr++; setTimeout(function () { if (tok === player.token && player.v) { audio.src = clipUrl(player.n, player.v[player.vk]); audio.play().catch(function () { /* handled by error event */ }); } }, 900 * player.vr); return; }
      if (navigator.onLine === false) { setState('انٹرنیٹ نہیں ہے۔ آ جائے تو پلے دبائیں، تلاوت اسی آیت سے چلے گی۔', true); updatePlayUI(); return; }
      /* the ayah-by-ayah server is not answering: play the older one-file recording with Urdu, without following the text */
      player.v = null; player.sources = [srcUrdu(player.n)]; player.si = 0; player.fallbackTried = true; hl.t = null;
      audio.src = player.sources[0]; audio.play().catch(function () { /* handled by error event */ });
      toast('متبادل آڈیو چل رہی ہے، اس میں آیت نمایاں نہیں ہو گی'); return;
    }
    if (player.si + 1 < player.sources.length) {
      player.si++;
      audio.src = player.sources[player.si];
      audio.play().catch(function () { /* handled by error event */ });
      return;
    }
    if (!player.fallbackTried) {
      player.fallbackTried = true;
      resolveFallback(player.n).then(function (u) {
        if (tok !== player.token) return;
        if (u && player.sources.indexOf(u) < 0) {
          player.sources.push(u); player.si = player.sources.length - 1;
          hl.t = player.ft && player.ft.length ? player.ft : null; player.token++; /* this server's file has its own ayah times */
          audio.src = u;
          audio.play().catch(function () { setState('چلانے کے لیے پلے کا بٹن دبائیں'); });
        } else {
          setState('آڈیو لوڈ نہیں ہو سکی۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔', true);
        }
      });
      return;
    }
    setState('آڈیو لوڈ نہیں ہو سکی۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔', true);
    updatePlayUI();
  }

  audio.addEventListener('error', function () { if (audio.src) tryNextSource(); });
  audio.addEventListener('playing', function () { setState(''); updatePlayUI(); });
  audio.addEventListener('waiting', function () { setState('لوڈ ہو رہا ہے…'); });
  audio.addEventListener('pause', updatePlayUI);
  audio.addEventListener('play', updatePlayUI);
  audio.addEventListener('loadedmetadata', function () {
    if (player.v) return;
    $('#pDur').textContent = fmtTime(audio.duration);
    if (player.go) startAyah();
  });
  audio.addEventListener('timeupdate', function () {
    if (player.dragging) return;
    var d = audio.duration, c = audio.currentTime;
    if (player.v) {
      var f = (player.vk + (d > 0 && isFinite(d) ? c / d : 0)) / player.v.length;
      vShow(player.vk / player.v.length + 1e-6);
      $('#pSeek').value = f * 1000; $('#pSeek').style.setProperty('--p', (f * 100) + '%'); return;
    }
    if (player.n && Math.floor(c) % 5 === 0) store('pos', { n: player.n, t: Math.floor(c) });
    $('#pCur').textContent = fmtTime(c);
    if (isFinite(d) && d > 0) {
      var v = Math.round(c / d * 1000);
      $('#pSeek').value = v;
      $('#pSeek').style.setProperty('--p', (v / 10) + '%');
    }
  });
  audio.addEventListener('ended', function () {
    if (player.v && player.vk + 1 < player.v.length) { playAyah(player.vk + 1); return; }
    if (player.v && player.repeat) { playAyah(0); return; }
    if (player.repeat) { audio.currentTime = 0; audio.play(); return; }
    if (player.n < 114) playSurah(player.n + 1);
    else { updatePlayUI(); setState(''); }
  });

  function togglePlay() {
    if (!player.n) { playSurah(store('last') || 1); return; }
    if (audio.paused) {
      var p = audio.play();
      if (p && p.catch) p.catch(function () { setState('آڈیو نہیں چل سکی۔ دوبارہ کوشش کریں۔', true); });
    } else audio.pause();
  }
  $('#pPlay').addEventListener('click', togglePlay);
  $('#miniPlay').addEventListener('click', function () { if (miniWho === 'n') nToggle(); else togglePlay(); });
  $('#pPrev').addEventListener('click', function () { playSurah(player.n - 1); });
  $('#pNext').addEventListener('click', function () { playSurah(player.n + 1); });
  $('#playFirst').addEventListener('click', function () {
    var n = store('last') || 1, pos = store('pos');
    if (pos && pos.n === n && pos.k > 0 && audioMode() === 'ur') { playSurah(n, { k: pos.k }); openPlayer(); return; }
    playSurah(n); openPlayer();
    if (pos && pos.n === n && pos.t > 10 && !player.v) {
      audio.addEventListener('loadedmetadata', function () { try { audio.currentTime = pos.t; } catch (e) { /* ignore */ } }, { once: true });
    }
  });

  var seek = $('#pSeek');
  seek.addEventListener('input', function () {
    player.dragging = true;
    var d = audio.duration;
    seek.style.setProperty('--p', (seek.value / 10) + '%');
    if (player.v) { vShow(seek.value / 1000); return; }
    if (isFinite(d)) $('#pCur').textContent = fmtTime(seek.value / 1000 * d);
  });
  seek.addEventListener('change', function () {
    var d = audio.duration;
    if (player.v) { player.dragging = false; playAyah(clipOf(player.v[Math.min(player.v.length - 1, Math.floor(seek.value / 1000 * player.v.length))].i)); return; }
    if (isFinite(d) && d > 0) audio.currentTime = seek.value / 1000 * d;
    player.dragging = false;
  });

  $('#pRepeat').addEventListener('click', function () {
    player.repeat = !player.repeat;
    this.setAttribute('aria-pressed', String(player.repeat));
  });
  $('#pSleep').addEventListener('click', function () {
    var i = (SLEEP_STEPS.indexOf(player.sleep) + 1) % SLEEP_STEPS.length;
    player.sleep = SLEEP_STEPS[i];
    clearTimeout(player.sleepTimer);
    if (player.sleep) {
      player.sleepTimer = setTimeout(function () {
        audio.pause(); player.sleep = 0;
        $('#pSleep').setAttribute('aria-pressed', 'false'); $('#pSleepTxt').textContent = 'نیند ٹائمر';
        toast('نیند ٹائمر کے مطابق تلاوت روک دی گئی');
      }, player.sleep * 60000);
    }
    this.setAttribute('aria-pressed', String(!!player.sleep));
    $('#pSleepTxt').textContent = player.sleep ? ur(player.sleep) + ' منٹ' : 'نیند ٹائمر';
  });

  function openPlayer() {
    if (!player.n) return;
    $('#player').hidden = false;
    if (!transOpen && store('ptext') !== false) { transOpen = true; $('#pTransBtn').setAttribute('aria-pressed', 'true'); }
    if (transOpen && store('pfull') !== false) setFull(true); else { renderTranslation(); awake(); }
  }
  function closePlayer() { $('#player').hidden = true; awake(); }

  /* ---------- big reading screen ---------- */
  var full = false, wl = null;
  /* the phone must not go dark while someone is reading along */
  function awake() {
    var want = !audio.paused && transOpen && !$('#player').hidden && document.visibilityState === 'visible';
    if (!('wakeLock' in navigator)) return;
    if (want && !wl) { wl = 'wait'; navigator.wakeLock.request('screen').then(function (l) { wl = l; l.addEventListener('release', function () { if (wl === l) wl = null; }); awake(); }).catch(function () { wl = null; }); }
    else if (!want && wl && wl !== 'wait') { var l = wl; wl = null; l.release().catch(function () { /* already released */ }); }
  }
  document.addEventListener('visibilitychange', awake);
  audio.addEventListener('play', awake); audio.addEventListener('pause', awake);
  function setFull(on) {
    full = on; $('#player').classList.toggle('full', on);
    if (on && !transOpen) { transOpen = true; $('#pTransBtn').setAttribute('aria-pressed', 'true'); }
    renderTranslation(); awake();
  }
  $('#pFull').addEventListener('click', function () { store('pfull', true); setFull(true); });
  $('#pTrans').addEventListener('click', function (e) { if (e.target.closest && e.target.closest('#pSmall')) { store('pfull', false); setFull(false); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !$('#player').hidden) closePlayer(); });
  window.addEventListener('resize', function () { if (transOpen && !$('#player').hidden) setTimeout(function () { hold = 0; follow(true); }, 250); });
  $('#pBack').addEventListener('click', closePlayer);
  $('#miniOpen').addEventListener('click', function () { if (miniWho === 'n') { openNaat(); nOpenPl(); } else openPlayer(); });

  if ('mediaSession' in navigator) {
    try {
      navigator.mediaSession.setActionHandler('play', function () { if (miniWho === 'n') naatAudio.play(); else audio.play(); });
      navigator.mediaSession.setActionHandler('pause', function () { if (miniWho === 'n') naatAudio.pause(); else audio.pause(); });
      navigator.mediaSession.setActionHandler('previoustrack', function () { if (miniWho === 'n') { var x = nStep(-1); if (x) nPlayIt(x); } else playSurah(player.n - 1); });
      navigator.mediaSession.setActionHandler('nexttrack', function () { if (miniWho === 'n') { var x = nStep(1); if (x) nPlayIt(x); } else playSurah(player.n + 1); });
    } catch (e) { /* unsupported actions */ }
  }

  /* ---------- translation (Tanzil text file, kept on this device) ---------- */
  var trans = null, transOpen = false, TRANS_KEY = 'trans-ur', TRANS_FILE = 'translation-ur.txt';

  function idbOpen() {
    return new Promise(function (res, rej) {
      if (!window.indexedDB) { rej(new Error('no indexedDB')); return; }
      var r = indexedDB.open('taqweem', 1);
      r.onupgradeneeded = function () { r.result.createObjectStore('kv'); };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
  }
  function kvGet(k) {
    return idbOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var q = db.transaction('kv').objectStore('kv').get(k);
        q.onsuccess = function () { res(q.result); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function kvSet(k, v) {
    return idbOpen().then(function (db) {
      return new Promise(function (res, rej) {
        var tx = db.transaction('kv', 'readwrite');
        tx.objectStore('kv').put(v, k);
        tx.oncomplete = function () { res(); };
        tx.onerror = function () { rej(tx.error); };
      });
    });
  }

  function loadTranslation(raw) {
    var p = Core.parseTanzil(raw);
    if (p.count < 6000) return false;
    trans = p;
    return true;
  }

  var arab = null, transJ = null, jLoad = null, hold = 0; /* transJ: Jalandhry, the translation that is read aloud */
  function needJ() {
    if (transJ || jLoad || !window.fetch) return;
    jLoad = fetch('translation-ur-jal.txt').then(function (r) { return r.ok ? r.text() : ''; }).then(function (raw) {
      var p = raw && Core.parseTanzil(raw); if (p && p.count > 6000) { transJ = p; if (transOpen) renderTranslation(); }
    }).catch(function () { jLoad = null; });
  }
  /* exact start time of every ayah for this reciter: list of [ayah index (-1 = bismillah), milliseconds] */
  function loadTimes(n) {
    var id = READ[reciter()[0]], tok = player.token, key = 'tm-' + id + '-' + n; if (!id) return;
    function use(t) { if (tok === player.token && t && t.length) { hl.t = t; startAyah(); paintHl(false); } }
    kvGet(key).catch(function () { return null; }).then(function (t) {
      if (t) { use(t); return; }
      return fetch('https://www.mp3quran.net/api/v3/ayat_timing?surah=' + n + '&read=' + id).then(function (r) { return r.json(); }).then(function (j) {
        var o = (Array.isArray(j) ? j : []).map(function (x) { return [x.ayah - 1, x.start_time]; });
        if (o.filter(function (x) { return x[0] >= 0; }).length !== SURAHS[n - 1][2]) return;
        use(o); kvSet(key, o).catch(function () { /* storage off */ });
      });
    }).catch(function () { /* no times: the place is estimated from the length of the text */ });
  }
  function ayahAt(ms) { /* -> [ayah index, how far into it 0..1] */
    var d = audio.duration, j;
    if (hl.t) {
      for (j = hl.t.length - 1; j > 0 && hl.t[j][1] > ms; j--) { /* step back */ }
      var e = hl.t[j + 1] ? hl.t[j + 1][1] : d * 1000;
      return [ms < hl.t[0][1] ? -1 : hl.t[j][0], Math.max(0, Math.min(1, (ms - hl.t[j][1]) / (e - hl.t[j][1] || 1)))];
    }
    if (!hl.w || !hl.w.tot) return [-1, 0];
    var pos = ms / 1000 / d * hl.w.tot - hl.w.bis, acc = 0; if (pos < 0) return [-1, 0];
    for (j = 0; j < hl.w.w.length - 1 && pos >= acc + hl.w.w[j]; j++) acc += hl.w.w[j];
    return [j, Math.max(0, Math.min(1, (pos - acc) / hl.w.w[j]))];
  }
  function msOf(i) {
    if (hl.t) { for (var j = 0; j < hl.t.length; j++) if (hl.t[j][0] === i) return hl.t[j][1]; return 0; }
    if (!hl.w || !hl.w.tot) return 0;
    var acc = hl.w.bis; for (var q = 0; q < i; q++) acc += hl.w.w[q];
    return acc / hl.w.tot * audio.duration * 1000;
  }
  function curAyah() { if (player.v) return player.v[player.vk].i; return isFinite(audio.duration) ? ayahAt(audio.currentTime * 1000 + 120)[0] : 0; }
  function startAyah() { if (player.go && hl.t && isFinite(audio.duration)) { audio.currentTime = msOf(player.go) / 1000; player.go = null; } }
  function goAyah(i) {
    hold = 0;
    if (player.v) { playAyah(clipOf(i)); return; }
    if (!isFinite(audio.duration)) return;
    audio.currentTime = msOf(i) / 1000 + 0.01; if (audio.paused) audio.play().catch(function () { /* needs a tap */ });
    paintHl(true);
  }
  var hl = { n: 0, i: -2, w: null, t: null };
  function stripAr(t) { return String(t).replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '').replace(/\s+/g, ''); }
  function ayText(map, s, a) {
    var t = (map[s] && map[s][a - 1]) || '';
    if (a === 1 && s !== 1 && s !== 9) {
      var w = t.split(/\s+/);
      if (w.length > 4 && stripAr(w.slice(0, 4).join('')) === stripAr('بسم الله الرحمن الرحيم')) t = w.slice(4).join(' ');
    }
    return t;
  }
  function ayList(n) { var l = (arab && arab.map[n]) || [], o = []; for (var i = 0; i < l.length; i++) o.push(ayText(arab.map, n, i + 1)); return o; }
  function weights() {
    var ay = ayList(player.n), w = [], bis = (player.n !== 1 && player.n !== 9) ? 20 : 0, tot = bis;
    for (var i = 0; i < ay.length; i++) { var x = stripAr(ay[i] || '').length + 2; w.push(x); tot += x; }
    return { w: w, bis: bis, tot: tot };
  }
  function renderTranslation() {
    var box = $('#pTrans'), pl = $('#player');
    pl.classList.toggle('txt', !!transOpen);
    var curMd = store('qmode') || 'both';
    $$('#pModes button').forEach(function (b) { b.setAttribute('aria-pressed', String(!!transOpen && b.dataset.md === curMd)); });
    if (!transOpen) { box.hidden = true; return; }
    box.hidden = false;
    var tr = player.am === 'ur' && transJ ? transJ : trans; if (player.am === 'ur') needJ();
    if (!trans && !arab) {
      box.innerHTML = '<div class="timport"><span>متن ابھی ایپ میں شامل نہیں۔ tanzil.net/trans سے اردو (Maududi) کی فائل "Text (with Aya Numbers)" فارمیٹ میں ڈاؤنلوڈ کر کے یہاں چنیں۔ فائل صرف آپ کے فون میں رہے گی۔</span>' +
        '<label class="btn" for="tFile">ترجمہ کی فائل چنیں</label><input type="file" id="tFile" accept=".txt,text/plain" hidden></div>';
      return;
    }
    var lines = (tr && tr.map[player.n]) || [], ay = ayList(player.n), n = Math.max(lines.length, ay.length), html = '', fs = full ? +(store('qfsb') || 38) : +(store('qfs') || 28), md = store('qmode') || 'both';
    if (arab && md !== 'ur' && player.n !== 1 && player.n !== 9) html += '<div class="qbis" style="font-size:' + fs + 'px">بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ</div>';
    for (var i = 0; i < n; i++) {
      if (!lines[i] && !ay[i]) continue;
      html += '<div class="qa" data-i="' + i + '">' + (ay[i] && md !== 'ur' ? '<div class="qar" style="font-size:' + fs + 'px">' + escapeHtml(ay[i]) + ' <span class="qn">﴿' + ur(i + 1) + '﴾</span></div>' : '<span class="qn">' + ur(i + 1) + '</span>') +
        (lines[i] && md !== 'ar' ? '<p' + (md === 'ur' ? ' class="uo" style="font-size:' + Math.round(fs * .7) + 'px"' : ' style="font-size:' + Math.max(16, Math.round(fs * .58)) + 'px"') + '>' + escapeHtml(lines[i]) + '</p>' : '') + '</div>';
    }
    if (!html) html = '<div class="empty">اس سورت کا متن فائل میں نہیں ملا۔</div>';
    var who = tr && tr === transJ ? 'مولانا فتح محمد جالندھری رحمہ اللہ (یہی پڑھا جا رہا ہے)' : trans ? (trans.maududi ? 'مولانا ابوالاعلیٰ مودودی رحمہ اللہ' : 'درآمد شدہ فائل') : '';
    box.innerHTML = '<div class="qtools"><button data-fs="-2" aria-label="چھوٹا">A−</button><button data-fs="2" aria-label="بڑا">A+</button><button id="qsync" aria-pressed="' + (store('qsync') !== false) + '">آیت نمایاں</button>' + (full ? '<button id="pSmall">ترتیبات</button><span class="qbr"></span><button id="qUrV" aria-pressed="' + (audioMode() === 'ur') + '">اردو آواز</button><button id="qUrT" aria-pressed="' + (md !== 'ar') + '">اردو لکھائی</button>' : '') + '</div>' + html +
      '<div class="tcredit">' + (who ? 'ترجمہ: ' + who + ' · ' : '') + 'متن و ترجمہ ماخذ: <a href="https://tanzil.net" style="color:var(--accent)">tanzil.net</a>' + (trans && !trans.bundled ? '<button id="tRemove">ہٹائیں</button>' : '') + '</div>';
    hl = { n: player.n, i: -2, w: weights(), t: hl.t };
    paintHl(true);
  }
  function paintHl(force) {
    if (!transOpen || $('#player').hidden || hl.n !== player.n) return;
    var box = $('#pTrans'), i, f, part = '';
    if (store('qsync') === false || (player.am === 'ur' && !player.v)) i = -2;
    else if (player.v) { var it = player.v[player.vk]; i = it.i; part = i < 0 ? '' : it.l; f = audio.duration > 0 ? audio.currentTime / audio.duration : 0; }
    else { if (!isFinite(audio.duration) || audio.duration <= 0) return; var a = ayahAt(audio.currentTime * 1000 + 120); i = a[0]; f = a[1]; }
    var same = i === hl.i && part === hl.p; hl.f = f || 0;
    if (!same || force) {
      $$('#pTrans .on').forEach(function (e) { e.classList.remove('on', 'ar', 'ur'); });
      hl.i = i; hl.p = part; hl.el = i === -1 ? box.querySelector('.qbis') : i >= 0 ? box.querySelector('.qa[data-i="' + i + '"]') : null;
      if (hl.el) { hl.el.classList.add('on'); if (part) hl.el.classList.add(part); }
    }
    follow(!same || force);
  }
  /* keep the ayah that is being read in view; an ayah longer than the screen moves up with the voice */
  function follow(fresh) {
    var box = $('#pTrans'), el = hl.el; if (!el || Date.now() < hold) return;
    var tools = box.querySelector('.qtools'), top = tools ? tools.offsetHeight : 0, H = box.clientHeight - top, sub = hl.p === 'ur' ? el.querySelector('p') : hl.p === 'ar' ? el.querySelector('.qar') : null;
    function y(e) { return e.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop; }
    var h = el.offsetHeight, to;
    if (h <= H - 16) { if (!fresh) return; to = y(el) - top - (H - h) / 2; }
    else { var e = sub || el, eh = e.offsetHeight; if (!fresh && eh <= H - 16) return; to = y(e) - top - 12 + (eh > H - 16 ? Math.max(0, hl.f * eh - H * .35) : 0); to = Math.min(to, Math.max(y(e) - top - 12, y(e) + eh - box.clientHeight + 16)); }
    to = Math.max(0, to); if (Math.abs(to - box.scrollTop) > 24) box.scrollTo({ top: to, behavior: Math.abs(to - box.scrollTop) > box.clientHeight * 1.5 ? 'auto' : 'smooth' });
  }
  ['touchmove', 'wheel'].forEach(function (t) { $('#pTrans').addEventListener(t, function () { hold = Date.now() + 6000; }, { passive: true }); }); /* reader is looking elsewhere: wait */
  function paintAm() {
    var m = audioMode();
    $$('#pAm button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.am === m)); });
  }
  $('#pAm').addEventListener('click', function (e) {
    var b = e.target.closest('[data-am]'); if (!b || b.dataset.am === audioMode()) return;
    var was = player.n && !audio.paused, keep = player.n, at = keep ? { i: Math.max(0, curAyah()) } : null;
    store('amode', b.dataset.am); paintAm();
    if (keep) { playSurah(keep, at); if (!was) audio.pause(); }
    toast(b.dataset.am === 'ur' ? 'عربی تلاوت کے ساتھ اردو ترجمہ' : 'صرف عربی تلاوت');
  });
  paintAm();
  /* reciter picker on the Tilawat tab */
  function paintQari() {
    var q = reciter(), box = $('#qList'); if (!box) return;
    $('#qAv').textContent = q[1].replace(/^(شیخ|قاری)\s+/, '').charAt(0); $('#qNm').textContent = q[1]; $('#qDs').textContent = q[2];
    box.innerHTML = RECITERS.map(function (r) { return '<button data-q="' + r[0] + '" aria-pressed="' + (r[0] === q[0]) + '">' + r[1].replace(/^(شیخ|قاری)\s+/, '') + '</button>'; }).join('');
    var on = box.querySelector('[aria-pressed="true"]'); if (on && box.offsetParent) { try { on.scrollIntoView({ block: 'nearest', inline: 'center' }); } catch (e) { /* old WebView */ } }
  }
  if ($('#qList')) $('#qList').addEventListener('click', function (e) {
    var b = e.target.closest('[data-q]'); if (!b || b.dataset.q === reciter()[0]) return;
    var was = player.n && !audio.paused, at = player.n ? { i: Math.max(0, curAyah()) } : null;
    store('qari', b.dataset.q); paintQari();
    if (player.n) { playSurah(player.n, at); if (!was) audio.pause(); }
    toast('قاری: ' + reciter()[1]);
  });
  paintQari();
  $('#pModes').addEventListener('click', function (e) {
    var m = e.target.closest('[data-md]'); if (!m) return;
    store('qmode', m.dataset.md); transOpen = true;
    $('#pTransBtn').setAttribute('aria-pressed', 'true');
    renderTranslation(); $('#pTrans').scrollTop = 0;
  });
  $('#pTrans').addEventListener('click', function (e) {
    var f = e.target.closest && e.target.closest('[data-fs]');
    if (f) { var fk = full ? 'qfsb' : 'qfs'; store(fk, Math.min(full ? 72 : 44, Math.max(20, +(store(fk) || (full ? 38 : 28)) + +f.dataset.fs * (full ? 2 : 1)))); renderTranslation(); return; }
    var q = e.target.closest && e.target.closest('.qa'); if (q && !String(window.getSelection && window.getSelection())) { goAyah(+q.dataset.i); return; }
    if (e.target.closest && e.target.closest('#qUrV')) { $('#pAm [data-am="' + (audioMode() === 'ur' ? 'ar' : 'ur') + '"]').click(); renderTranslation(); return; }
    if (e.target.closest && e.target.closest('#qUrT')) { store('qmode', (store('qmode') || 'both') === 'ar' ? 'both' : 'ar'); renderTranslation(); return; }
    if (e.target.closest && e.target.closest('#qsync')) { store('qsync', store('qsync') === false); renderTranslation(); }
  });
  audio.addEventListener('timeupdate', function () { paintHl(false); });
  audio.addEventListener('seeked', function () { paintHl(false); });
  if (window.fetch) fetch('quran-ar.txt').then(function (r) { return r.ok ? r.text() : ''; }).then(function (raw) {
    if (!raw) return; var p = Core.parseTanzil(raw); if (p.count > 6000) { arab = p; if (transOpen) renderTranslation(); if (typeof mRender === 'function') mRender(); }
  }).catch(function () { /* no bundled text */ });

  function escapeHtml(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  $('#pTransBtn').addEventListener('click', function () {
    transOpen = !transOpen; store('ptext', transOpen); awake();
    this.setAttribute('aria-pressed', String(transOpen));
    renderTranslation();
    if (transOpen) $('#pTrans').scrollIntoView && $('#pTrans').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  });

  $('#pTrans').addEventListener('change', function (e) {
    var f = e.target && e.target.files && e.target.files[0];
    if (!f) return;
    var rd = new FileReader();
    rd.onload = function () {
      var raw = String(rd.result);
      if (!loadTranslation(raw)) { toast('یہ فائل درست نہیں۔ Tanzil کی "Text (with Aya Numbers)" فائل چنیں۔'); return; }
      kvSet(TRANS_KEY, raw).catch(function () { toast('ترجمہ محفوظ نہیں ہو سکا، اگلی بار دوبارہ چنیں۔'); });
      renderTranslation();
      toast('ترجمہ شامل ہو گیا');
    };
    rd.onerror = function () { toast('فائل پڑھی نہیں جا سکی۔'); };
    rd.readAsText(f, 'utf-8');
  });

  $('#pTrans').addEventListener('click', function (e) {
    if (e.target && e.target.id === 'tRemove') {
      trans = null;
      kvSet(TRANS_KEY, null).catch(function () { /* ignore */ });
      renderTranslation();
      toast('ترجمہ ہٹا دیا');
    }
  });

  /* On start: saved copy first, otherwise a translation-ur.txt shipped next to the app. */
  kvGet(TRANS_KEY).then(function (raw) {
    if (raw && loadTranslation(raw)) return true;
    return false;
  }).catch(function () { return false; }).then(function (ok) {
    if (ok || !window.fetch) return;
    return fetch(TRANS_FILE, { cache: 'no-cache' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (raw) {
      if (raw && loadTranslation(raw)) { trans.bundled = true; if (transOpen) renderTranslation(); kvSet(TRANS_KEY, raw).catch(function () { /* ignore */ }); }
    }).catch(function () { /* no bundled file */ });
  });

  /* ---------- sehri / iftar ---------- */
  function renderSehri() {
    var el = $('#sehri'), now = new Date(), t = dayTimes(now);
    if (!t) { el.innerHTML = ''; return; }
    function rem(at) { return at > now ? remainText(at - now) : 'گزر چکا'; }
    var f = clock(t.fajr), m = clock(t.maghrib);
    el.innerHTML = '<div><small>سحری ختم</small><b>' + f.t + ' ' + f.p + '</b><i>' + rem(t.fajr) + '</i></div>' +
      '<div><small>افطار</small><b>' + m.t + ' ' + m.p + '</b><i>' + rem(t.maghrib) + '</i></div>';
  }
  setInterval(function () { if (state.tab === 'prayer') renderSehri(); }, 1000);

  /* ---------- fasting note on calendar ---------- */
  function fastFor(dayNum) {
    var g = Core.gregFromDayNum(dayNum), h = Core.hijriFromDayNum(dayNum, state.hoff);
    return h ? Core.fastingInfo(h, g.wd) : null;
  }
  function renderFastNote() {
    var tn = todayNum(), a = fastFor(tn), b = fastFor(tn + 1), parts = [];
    if (a) parts.push('آج: ' + a.text);
    if (b) parts.push('کل: ' + b.text);
    var el = $('#fastNote');
    el.hidden = !parts.length;
    el.innerHTML = parts.join('<br>');
  }

  /* ---------- fasting reminders (native app) ---------- */
  function fastReminderList() {
    var list = [], now = new Date(), tn = todayNum();
    for (var d = 0; d < 14; d++) {
      var f = fastFor(tn + d + 1);
      if (!f || f.kind === 'forbidden' || f.kind === 'ramadan') continue;
      var at = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d, 21, 0, 0);
      if (at > now) list.push({ id: 1000 + (tn + d) % 14, title: 'کل روزہ', body: f.text, channelId: 'prayer', schedule: { at: at, allowWhileIdle: true } });
    }
    return list;
  }

  /* ---------- nearest mosques ----------
     Pakistan: the list ships inside the app (mosques-pk.js, OpenStreetMap data), so it needs no internet.
     Elsewhere, or where that list is thin: OpenStreetMap servers, then Photon as a backup. */
  var OVERPASS = ['https://overpass-api.de/api/interpreter', 'https://overpass.kumi.systems/api/interpreter'];
  function overpassQuery(lat, lng, r) {
    return '[out:json][timeout:15];nwr["amenity"="place_of_worship"]["religion"="muslim"](around:' + r + ',' + lat + ',' + lng + ');out center 150;';
  }
  function getJson(url, body, ms) {
    return new Promise(function (ok, no) {
      var t = setTimeout(function () { no(new Error('timeout')); }, ms);
      fetch(url, body ? { method: 'POST', body: body, headers: { 'Content-Type': 'application/x-www-form-urlencoded' } } : {})
        .then(function (res) { if (!res.ok) throw new Error('http'); return res.json(); })
        .then(function (j) { clearTimeout(t); ok(j); }, function (e) { clearTimeout(t); no(e); });
    });
  }
  /* both servers are asked together; the first real answer wins */
  function fetchOverpass(lat, lng) {
    var body = 'data=' + encodeURIComponent(overpassQuery(lat, lng, 8000));
    return new Promise(function (ok, no) {
      var left = OVERPASS.length;
      OVERPASS.forEach(function (u) {
        getJson(u, body, 12000).then(function (j) {
          if (!j || !Array.isArray(j.elements) || (j.remark && !j.elements.length)) throw new Error('bad');
          ok(j.elements);
        }).catch(function (e) { if (!--left) no(e); });
      });
    });
  }
  /* Photon does not say which religion a place belongs to, so only names that are clearly a mosque are kept */
  var MOSQ_NAME = /masjid|masjed|mosque|musall?a|mosqu[ée]e|moschee|mezquita|moschea|cami\b|camii|jami[ae]?\b|islamic|مسجد|مصلى|جامع/i;
  function fetchPhoton(lat, lng) {
    return getJson('https://photon.komoot.io/reverse?lat=' + lat + '&lon=' + lng + '&osm_tag=amenity:place_of_worship&limit=50&radius=8', null, 12000).then(function (j) {
      if (!j || !Array.isArray(j.features)) throw new Error('bad');
      return j.features.filter(function (f) { return MOSQ_NAME.test((f.properties || {}).name || ''); }).map(function (f) {
        var p = f.properties, c = f.geometry.coordinates;
        return { type: p.osm_type, id: p.osm_id, lat: c[1], lon: c[0], tags: { name: p.name, 'addr:street': p.street || '' } };
      });
    });
  }
  function onlineMosques(lat, lng) {
    if (!window.fetch) return Promise.reject(new Error('no fetch'));
    var a = +lat.toFixed(3), b = +lng.toFixed(3); /* about 100 m: the exact position stays on the phone */
    return fetchOverpass(a, b).catch(function () { return fetchPhoton(a, b); });
  }
  var pkLoad = null;
  function loadPkMosques() {
    if (window.PK_MOSQUES) return Promise.resolve(window.PK_MOSQUES);
    if (!pkLoad) pkLoad = new Promise(function (ok) {
      var s = document.createElement('script');
      s.src = 'mosques-pk.js';
      s.onload = function () { ok(window.PK_MOSQUES || []); };
      s.onerror = function () { pkLoad = null; s.remove(); ok([]); };
      document.head.appendChild(s);
    });
    return pkLoad;
  }
  /* PK_MOSQUES is flat: lat*1e5, lng*1e5, name, lat*1e5, … */
  function nearFromList(L, lat, lng, km) {
    var dLat = km / 110, dLng = dLat / Math.max(0.2, Math.cos(lat * Math.PI / 180)), hit = [];
    for (var i = 0; i < L.length; i += 3) {
      var la = L[i] / 1e5, lo = L[i + 1] / 1e5;
      if (Math.abs(la - lat) > dLat || Math.abs(lo - lng) > dLng) continue;
      var d = Core.distKm(lat, lng, la, lo);
      if (d <= km) hit.push({ d: d, e: { type: 'p', id: i, lat: la, lon: lo, tags: { name: L[i + 2] } } });
    }
    hit.sort(function (a, b) { return a.d - b.d; });
    return hit.slice(0, 150).map(function (h) { return h.e; });
  }
  /* where the person is right now; falls back to the place chosen in the app */
  function whereNow() {
    return new Promise(function (ok) {
      var done = false, l = state.loc;
      function end(o) { if (!done) { done = true; ok(o); } }
      function saved() { end({ lat: l.lat, lng: l.lng, live: false }); }
      function got(p) { end({ lat: p.coords.latitude, lng: p.coords.longitude, live: true }); }
      if (!navigator.geolocation) return saved();
      setTimeout(saved, 25000);
      navigator.geolocation.getCurrentPosition(got, function (e) {
        if (e && e.code === 1) return saved();
        navigator.geolocation.getCurrentPosition(got, saved, { enableHighAccuracy: false, timeout: 6000, maximumAge: 600000 });
      }, { enableHighAccuracy: true, timeout: 9000, maximumAge: 60000 });
    });
  }
  function distText(km) { return km < 1 ? ur(Math.round(km * 1000)) + ' میٹر' : ur(km.toFixed(1)) + ' کلومیٹر'; }
  function mapsLink(w) {
    return '<a class="btn" style="display:block;text-align:center;text-decoration:none;margin-top:12px" href="https://www.google.com/maps/search/mosque/@' + w.lat.toFixed(5) + ',' + w.lng.toFixed(5) +
      ',15z" target="_blank" rel="noopener">گوگل میپ پر مساجد دیکھیں</a>';
  }
  function paintMosques(box, r, w, n) {
    var note = w.live ? '' : '<p class="hint">آپ کا موجودہ مقام نہیں مل سکا، اس لیے فاصلہ ' + escapeHtml(state.loc.name) + ' سے لیا گیا ہے۔ درست نتیجے کے لیے فون کی لوکیشن آن کریں اور دوبارہ تلاش کریں۔</p>';
    box.innerHTML = note + r.slice(0, n).map(function (m) {
      var nm = m.name || 'مسجد (نام درج نہیں)';
      var url = 'https://www.google.com/maps/dir/?api=1&destination=' + m.lat + ',' + m.lng + (m.dist < 2 ? '&travelmode=walking' : '');
      return '<div class="row2"><span class="m"><span><bdi>' + escapeHtml(nm) + '</bdi></span><small>' + distText(m.dist) + ' · ' + Core.dirName(m.bearing) + ' کی طرف' +
        (m.street ? ' · ' + escapeHtml(m.street) : '') + '</small></span><a href="' + url + '" target="_blank" rel="noopener">راستہ</a></div>';
    }).join('') + (r.length > n ? '<button class="btn" id="mosqMore" style="margin-top:12px">مزید مساجد دکھائیں</button>' : '') + mapsLink(w);
    var more = $('#mosqMore');
    if (more) more.addEventListener('click', function () { paintMosques(box, r, w, n + 15); });
  }
  function findMosques() {
    var box = $('#mosqList'), btn = $('#mosqBtn'), w = null;
    btn.disabled = true; box.innerHTML = '<div class="empty">آپ کا مقام معلوم کیا جا رہا ہے…</div>';
    whereNow().then(function (x) {
      w = x; box.innerHTML = '<div class="empty">تلاش ہو رہی ہے…</div>';
      return loadPkMosques();
    }).then(function (L) {
      var near = nearFromList(L, w.lat, w.lng, 10);
      if (near.length >= 5) return near;
      return onlineMosques(w.lat, w.lng).then(function (o) { return o.length ? o : nearFromList(L, w.lat, w.lng, 50); },
        function (e) { var far = nearFromList(L, w.lat, w.lng, 50); if (far.length) return far; throw e; });
    }).then(function (els) {
      var r = Core.parseMosques({ elements: els }, w.lat, w.lng);
      if (r.length) paintMosques(box, r, w, 15);
      else box.innerHTML = '<div class="empty">ہماری فہرست میں اس علاقے کی کوئی مسجد نہیں ملی۔ گوگل میپ پر دیکھ لیں۔</div>' + mapsLink(w);
    }).catch(function () {
      box.innerHTML = '<div class="empty">تلاش نہیں ہو سکی۔ انٹرنیٹ چیک کر کے دوبارہ کوشش کریں، یا گوگل میپ پر دیکھ لیں۔</div>' + (w ? mapsLink(w) : '');
    }).then(function () { btn.disabled = false; });
  }
  $('#mosqBtn').addEventListener('click', findMosques);

  /* ---------- click sound (all buttons) ---------- */
  var clickOn = store('click') !== false;
  var actx = null;
  function tick(strong) {
    if (!clickOn) return;
    try {
      actx = actx || new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === 'suspended') actx.resume();
      var o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = 'triangle'; o.frequency.setValueAtTime(strong ? 900 : 1300, t); o.frequency.exponentialRampToValueAtTime(strong ? 420 : 700, t + 0.05);
      g.gain.setValueAtTime(strong ? 0.28 : 0.14, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.07);
      o.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + 0.08);
    } catch (e) { /* audio unavailable */ }
    if (navigator.vibrate) { try { navigator.vibrate(strong ? 14 : 8); } catch (e2) { /* ignore */ } }
  }
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('button, summary, [role="tab"], a');
    if (el && el.id !== 'tasTap') tick(false);
  }, true);
  function paintClick() { var b = $('#clickBtn'); b.setAttribute('aria-pressed', String(clickOn)); b.textContent = clickOn ? 'آن' : 'بند'; }
  $('#clickBtn').addEventListener('click', function () { clickOn = !clickOn; store('click', clickOn); paintClick(); if (clickOn) tick(false); });
  paintClick();

  /* ---------- tasbeeh and darood ---------- */
  var DAROOD_IBRAHIMI = 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ';
  var PHRASES = [
    { n: 'سبحان اللہ', ar: 'سُبْحَانَ اللَّهِ', ur: 'اللہ پاک ہے', clip: 'subhan' },
    { n: 'الحمد للہ', ar: 'الْحَمْدُ لِلَّهِ', ur: 'تمام تعریفیں اللہ کے لیے ہیں', clip: 'hamd' },
    { n: 'اللہ اکبر', ar: 'اللَّهُ أَكْبَرُ', ur: 'اللہ سب سے بڑا ہے', clip: 'akbar' },
    { n: 'لا الٰہ الا اللہ', ar: 'لَا إِلَهَ إِلَّا اللَّهُ', ur: 'اللہ کے سوا کوئی معبود نہیں' },
    { n: 'استغفراللہ', ar: 'أَسْتَغْفِرُ اللَّهَ', ur: 'میں اللہ سے بخشش مانگتا ہوں', listen: 'istighfar' },
    { n: 'درود ابراہیمی', ar: DAROOD_IBRAHIMI, ur: 'درودِ ابراہیمی (نماز میں پڑھا جانے والا درود)', listen: 'darood', sm: true },
    { n: 'مختصر درود', ar: 'صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ', ur: 'اللہ کی رحمت اور سلامتی ہو آپ ﷺ پر' },
    { n: 'درود و سلام', ar: 'اللَّهُمَّ صَلِّ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ وَسَلِّمْ', ur: 'اے اللہ! ہمارے سردار محمد ﷺ اور ان کی آل و اصحاب پر رحمت اور سلام بھیج', sm: true },
    { n: 'لا حول', ar: 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', ur: 'گناہ سے بچنے کی طاقت اور نیکی کی توفیق اللہ ہی کی طرف سے ہے' }
  ];
  var tas = store('tas') || { p: 0, c: 0, t: 33 };
  if (tas.p < 0 || tas.p >= PHRASES.length || tas.v !== 2) { tas.p = 0; tas.c = 0; tas.v = 2; }
  var tasVoice = store('tasVoice') !== false;
  var clips = {}, clipNow = '';
  function clip(name) {
    if (!clips[name]) { clips[name] = new Audio('audio/' + name + '.mp3'); clips[name].preload = 'auto'; clips[name].addEventListener('ended', paintListen); clips[name].addEventListener('pause', paintListen); }
    return clips[name];
  }
  function stopClips() { Object.keys(clips).forEach(function (k) { try { clips[k].pause(); clips[k].currentTime = 0; } catch (e) { /* ignore */ } }); clipNow = ''; }
  function paintListen() {
    var P = PHRASES[tas.p], name = P.listen || P.clip, b = $('#tasListen');
    b.hidden = !name;
    var on = name && clips[name] && !clips[name].paused;
    b.textContent = on ? '⏹ روکیں' : '▶ آواز سنیں';
    $('#tasVoice').hidden = !P.clip;
  }
  function paintTas() {
    var P = PHRASES[tas.p];
    $('#tasCnt').textContent = ur(tas.c);
    $('#tasAr').textContent = P.ar; $('#tasAr').className = 'tar' + (P.sm ? ' sm' : '');
    $('#tasUr').textContent = P.ur;
    $('#tasTap').textContent = 'گنیں';
    $('#tasPhrase').innerHTML = PHRASES.map(function (p, i) { return '<button data-p="' + i + '" aria-pressed="' + (i === tas.p) + '">' + p.n + '</button>'; }).join('');
    $$('[data-t]', $('#tab-more')).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.t === tas.t)); });
    $('#tasVoice').setAttribute('aria-pressed', String(tasVoice));
    paintListen();
  }
  function playClip(name, restart) {
    if (!audio.paused) audio.pause();
    Object.keys(clips).forEach(function (k) { if (k !== name) { try { clips[k].pause(); clips[k].currentTime = 0; } catch (e) { /* ignore */ } } });
    var c = clip(name); if (restart) { try { c.currentTime = 0; } catch (e) { /* ignore */ } }
    var p = c.play(); if (p && p.catch) p.catch(function () { toast('آواز نہیں چل سکی'); });
  }
  $('#tasTap').addEventListener('click', function () {
    tas.c++;
    var done = tas.c % tas.t === 0;
    tick(true);
    if (navigator.vibrate && done) { try { navigator.vibrate([80, 60, 80]); } catch (e) { /* ignore */ } }
    var P = PHRASES[tas.p];
    if (tasVoice && P.clip) playClip(P.clip, true);
    if (done) toast(ur(tas.c) + ' مکمل ہوئے');
    store('tas', tas); paintTas();
  });
  $('#tasListen').addEventListener('click', function () {
    var P = PHRASES[tas.p], name = P.listen || P.clip; if (!name) return;
    var c = clip(name);
    if (!c.paused) { c.pause(); c.currentTime = 0; } else playClip(name, true);
    paintListen();
  });
  $('#tasVoice').addEventListener('click', function () { tasVoice = !tasVoice; store('tasVoice', tasVoice); if (!tasVoice) stopClips(); paintTas(); });
  $('#tasReset').addEventListener('click', function () { tas.c = 0; store('tas', tas); paintTas(); });
  $('#tasPhrase').addEventListener('click', function (e) {
    var b = e.target.closest('[data-p]'); if (!b) return;
    stopClips(); tas.p = +b.dataset.p; tas.c = 0; store('tas', tas); paintTas();
  });
  $('#tab-more').addEventListener('click', function (e) {
    var b = e.target.closest('[data-t]'); if (!b) return;
    tas.t = +b.dataset.t; store('tas', tas); paintTas();
  });

  /* ---------- hadith ---------- */
  var HD = window.HADITH || [], HT = window.HADITH_TOPICS || {};
  var hfav = store('hfav') || [], hst = { topic: 'all', q: '' };
  function hadithOfDay() { var d = new Date(), n = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5); return (n + d.getFullYear()) % HD.length; }
  function normAr(s) { return String(s).replace(/[ً-ٰٟۖ-ۭـ]/g, '').replace(/[أإآٱ]/g, 'ا').replace(/ى/g, 'ي').replace(/ۃ|ہ/g, 'ه').replace(/ک/g, 'ك').replace(/ی/g, 'ي'); }
  function hEsc(s) { return String(s).replace(/[&<>]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]; }); }
  function paintHadith(focus) {
    var q = normAr(hst.q.trim()), shown = 0;
    $('#hTopics').innerHTML = Object.keys(HT).map(function (k) { return '<button data-ht="' + k + '" aria-pressed="' + (hst.topic === k) + '">' + HT[k] + '</button>'; }).join('') + '<button data-ht="fav" aria-pressed="' + (hst.topic === 'fav') + '">★ پسندیدہ</button>';
    var html = HD.map(function (h, i) {
      if (hst.topic === 'fav' ? hfav.indexOf(i) < 0 : (hst.topic !== 'all' && h[0] !== hst.topic)) return '';
      if (q && normAr(h[1] + ' ' + h[2] + ' ' + h[3]).indexOf(q) < 0) return '';
      shown++;
      var on = hfav.indexOf(i) > -1;
      return '<div class="hcard" id="hd' + i + '"><div class="ht"><span>' + HT[h[0]] + '</span><span>' + ur(i + 1) + '</span></div><div class="har">' + hEsc(h[1]) + '</div><div class="hur">' + hEsc(h[2]) + '</div><div class="hs">' + hEsc(h[3]) + '</div><div class="hact">' + (h[4] && window.TaqweemKutub ? '<button data-kref="' + h[4][0] + ':' + h[4][1] + '">کتاب میں پڑھیں</button>' : '') + '<button data-hfav="' + i + '" aria-pressed="' + on + '">' + (on ? '★ پسندیدہ' : '☆ پسندیدہ') + '</button><button data-hcard="' + i + '">🖼️ کارڈ</button><button data-hshare="' + i + '">شیئر</button></div></div>';
    }).join('');
    var full = window.TaqweemKutub && hst.topic !== 'fav' ? '<button class="kfull" data-kopen="' + (q ? 'find" data-q="' + hEsc(hst.q.trim()).replace(/"/g, '&quot;') : 'shelf') + '"><b>' + (q ? 'مکمل کتبِ حدیث میں تلاش کریں' : 'مکمل کتبِ حدیث پڑھیں') + '</b><small>' + ur(TaqweemKutub.total) + ' احادیث، حدیث نمبر کے ساتھ: بخاری، مسلم، ابو داؤد، ترمذی، نسائی، ابن ماجہ، موطا</small></button>' : '';
    $('#hList').innerHTML = full + html + (shown ? '<p class="hnote">ترجمہ و حوالہ مختصر ہے۔ مکمل تفصیل کے لیے مستند کتبِ حدیث اور اہلِ علم سے رجوع کریں۔</p>' : '<div class="empty">کوئی حدیث نہیں ملی۔</div>');
    $('#hCount').textContent = '(' + ur(shown) + ')';
    if (focus != null) { var el = document.getElementById('hd' + focus); if (el) { el.scrollIntoView({ block: 'start' }); el.classList.add('flash'); } }
  }
  function openHadith(focus) { hst = { topic: 'all', q: '' }; $('#hSearch').value = ''; $('#hadith').hidden = false; paintHadith(focus); if (focus == null) $('#hList').scrollTop = 0; }
  function shareHadith(i) {
    var h = HD[i], text = h[1] + '\n\n' + h[2] + '\n\n— ' + h[3] + '\n(تقویم، Developed by SMAA)';
    if (navigator.share) { navigator.share({ text: text }).catch(function () { /* cancelled */ }); }
    else if (navigator.clipboard) { navigator.clipboard.writeText(text).then(function () { toast('نقل کر لی گئی'); }).catch(function () { toast('شیئر نہیں ہو سکا'); }); }
  }
  function paintHdayHome() { if (!HD.length) return; var h = HD[hadithOfDay()]; $('#hdAr').textContent = h[1]; $('#hdUr').textContent = h[2]; }
  $('#hBack').addEventListener('click', function () { $('#hadith').hidden = true; });
  $('#hSearch').addEventListener('input', function () { hst.q = this.value; paintHadith(); });
  $('#hadith').addEventListener('click', function (e) {
    var t = e.target.closest('[data-ht]');
    if (t) { hst.topic = t.dataset.ht; paintHadith(); return; }
    t = e.target.closest('[data-hfav]');
    if (t) { var i = +t.dataset.hfav, ix = hfav.indexOf(i); if (ix > -1) hfav.splice(ix, 1); else hfav.push(i); store('hfav', hfav); var y = $('#hList').scrollTop; paintHadith(); $('#hList').scrollTop = y; return; }
    t = e.target.closest('[data-hshare]'); if (t) shareHadith(+t.dataset.hshare);
    t = e.target.closest('[data-hcard]'); if (t && window.TaqweemDaily) { var hh = HD[+t.dataset.hcard]; window.TaqweemDaily.post({ label: 'حدیثِ مبارکہ', ar: hh[1], ur: hh[2], ref: hh[3] }); }
  });
  document.addEventListener('click', function (e) {
    if (e.target.closest('[data-hday]')) openHadith(hadithOfDay());
    else if (e.target.closest('[data-hadith]')) openHadith(null);
  });
  paintHdayHome();

  /* ---------- naat ---------- */
  var NT = [], naatAudio = new Audio(), iaState = { res: [], free: true };
  /* the built-in list plus naat links the person added (kept on the phone), with hamd last */
  function nBuild() {
    var base = window.NAATS || [], mine = [];
    try { mine = (JSON.parse(localStorage.getItem('taqweem.naatMine') || '[]') || []).map(function (m, i) { return { id: 'my' + i, t: m.t, poet: '', kind: 'نعت', audio: m.url, mine: i, v: [] }; }); } catch (x) { mine = []; }
    function part(h, a) { return base.filter(function (n) { return (n.kind.indexOf('حمد') === 0) === h && !!n.audio === a; }); }
    NT = part(false, true).concat(mine, part(true, true), part(false, false), part(true, false)); /* what can be heard first, text only at the end */
  }
  function nDirect(u) {
    u = String(u || '').trim();
    var m = u.match(/drive\.google\.com\/(?:file\/d\/|open\?id=|uc\?(?:[^#]*&)?id=)([\w-]{10,})/) || u.match(/docs\.google\.com\/uc\?(?:[^#]*&)?id=([\w-]{10,})/);
    if (m) return 'https://drive.usercontent.google.com/download?id=' + m[1] + '&export=download';
    return /^https:\/\//i.test(u) ? u : '';
  }
  nBuild();
  naatAudio.preload = 'none';
  /* ---- Internet Archive: public search API and direct file URLs (streamed only, never downloaded) ---- */
  var IA = 'https://archive.org/';
  function iaGet(url) {
    var H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
    if (H && H.get) return H.get({ url: url, readTimeout: 30000, connectTimeout: 15000 }).then(function (r) { var d = r.data; if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = null; } } if (r.status !== 200 || !d) throw new Error('status ' + r.status); return d; });
    return fetch(url).then(function (r) { if (!r.ok) throw new Error('status ' + r.status); return r.json(); });
  }
  function iaFree(l) { return /creativecommons\.org|publicdomain|public domain/i.test(String(l || '')); }
  function iaSearch(q, onlyFree) {
    var url = IA + 'advancedsearch.php?q=' + encodeURIComponent('(' + q + ') AND mediatype:audio') + '&fl%5B%5D=identifier&fl%5B%5D=title&fl%5B%5D=creator&fl%5B%5D=licenseurl&sort%5B%5D=downloads+desc&rows=60&page=1&output=json';
    return iaGet(url).then(function (j) { var d = (j.response && j.response.docs) || []; return onlyFree ? d.filter(function (x) { return iaFree(x.licenseurl); }) : d; });
  }
  function iaTracks(id) {
    return iaGet(IA + 'metadata/' + encodeURIComponent(id)).then(function (j) {
      var fs = (j.files || []).filter(function (f) { return /\.(mp3|ogg|m4a)$/i.test(f.name || '') && f.source !== 'metadata'; });
      var seen = {}, out = [];
      fs.forEach(function (f) { var k = f.name.replace(/\.[^.]+$/, ''); if (seen[k] && !/mp3$/i.test(f.name)) return; seen[k] = 1; out.push({ name: f.name, title: (/^\s*(mp3|ogg|m4a|audio|track\s*\d*)?\s*$/i.test(f.title || '') ? f.name.replace(/\.[^.]+$/, '') : f.title) || f.name.replace(/\.[^.]+$/, ''), url: IA + 'download/' + encodeURIComponent(id) + '/' + f.name.split('/').map(encodeURIComponent).join('/') }); });
      return { tracks: out.slice(0, 40), lic: (j.metadata && j.metadata.licenseurl) || '', title: (j.metadata && j.metadata.title) || id, creator: (j.metadata && j.metadata.creator) || '' };
    });
  }
  function nTime(s) { if (!isFinite(s)) return '0:00'; s = Math.floor(s); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  /* ---------- naat: same screens as the recitation (list, small player, full player); every recording is streamed ---------- */
  var nBlob = '', nBan = $('#nBan'), nNow = null, nView = [], nFil = store('nby') || 'all', nSub = false, nTry = 0, nRep = false, nSl = 0, nSlT = 0, nDrag = false, miniWho = 'q';
  function isHamd(n) { return n.kind.indexOf('حمد') === 0; }
  function nAr(n) { return n.kind.indexOf('عربی') > -1; }
  function nSort(n) { return n.arc ? 'آڈیو' : isHamd(n) ? 'حمد' : n.kind.indexOf('سلام') === 0 ? 'سلام' : 'نعت'; }
  function nT(t) { return hEsc(t).replace(/ﷺ/g, '<span class="saw">ﷺ</span>'); }
  function nFind(id) { for (var i = 0; i < NT.length; i++) if (NT[i].id === id) return NT[i]; return null; }
  function nName(p) { return String(p || '').replace(/ رحمہ اللہ$/, ''); }
  /* who recites: chosen at the top like the qari of the recitation; groups and names always in the same order */
  var NBY = [['مظفر وارثی', 'نعت خواں اور شاعر · پاکستان'], ['قاری وحید ظفر قاسمی', 'قاری اور نعت خواں · پاکستان']];
  function nBy(n) { return typeof n.mine === 'number' ? '~mine' : n.arc ? '~arc' : n.audio ? nName(n.poet) || '~other' : '~text'; }
  function nGroups() {
    var by = {}, L = [], more = [];
    NT.forEach(function (n) { var k = nBy(n); (by[k] = by[k] || []).push(n); });
    Object.keys(by).forEach(function (k) { by[k].sort(function (x, y) { return isHamd(y) - isHamd(x) || (k.charAt(0) === '~' && k !== '~other' ? 0 : x.t.localeCompare(y.t, 'ur', { numeric: true })); }); });
    NBY.forEach(function (r) { if (by[r[0]]) L.push([r[0], r[0], r[1], by[r[0]]]); });
    Object.keys(by).forEach(function (k) { if (k.charAt(0) !== '~' && !NBY.some(function (r) { return r[0] === k; })) more.push([k, k, 'نعت خواں', by[k]]); });
    return L.concat(more, [['~other', 'دیگر نعت خواں', 'نعت خواں کا نام درج نہیں', by['~other']], ['~mine', 'میری نعتیں', 'آپ کی شامل کی ہوئی', by['~mine']], ['~arc', 'انٹرنیٹ سے', 'Internet Archive کی تلاش سے', by['~arc']], ['~text', 'لکھا ہوا کلام', 'پڑھنے کے لیے، آڈیو کے بغیر', by['~text']]].filter(function (g) { return g[3]; }));
  }
  function nPick() { var G = nGroups(); return G.filter(function (g) { return g[0] === nFil; })[0] || null; }
  function nRow(n, i) {
    return '<button class="srow' + (nNow && nNow.id === n.id ? ' playing' : '') + '" data-nid="' + hEsc(n.id) + '"><span class="num">' + ur(i + 1) + '</span><span class="mid"><span class="u">' + nT(n.t) + '</span><span class="a">' + (n.audio || !n.poet ? '' : hEsc(nName(n.poet)) + ' · ') + hEsc(n.kind) + '</span></span></button>';
  }
  function nRows() {
    var one = nPick(), q = $('#nSearch') ? norm($('#nSearch').value) : '', G = one && !q ? [one] : nGroups(), h = '';
    nView = [];
    G.forEach(function (g) {
      var l = g[3].filter(function (n) { return !q || norm(n.t + ' ' + n.poet + ' ' + n.kind).indexOf(q) > -1; }); if (!l.length) return;
      nView = nView.concat(l); h += (G.length > 1 ? '<h2 class="ngh">' + hEsc(g[1]) + '<small>' + ur(l.length) + '</small></h2>' : '') + l.map(nRow).join('');
    });
    $('#nRowsBox').innerHTML = h || '<div class="empty">کوئی نعت نہیں ملی۔</div>';
  }
  function nHead() {
    var G = nGroups(), g = nPick(), all = !g, l = g ? g[3] : NT.filter(function (n) { return n.audio; }), last = nNow || nFind(store('nlast'));
    if (last && (!last.audio || (g && l.indexOf(last) < 0))) last = null;
    $('#nAv').textContent = all ? 'ن' : g[1].replace(/^(قاری|امام)\s+/, '').charAt(0);
    $('#nNm').textContent = all ? 'تمام نعت خواں' : g[1];
    $('#nDs').textContent = (all ? '' : g[2] + ' · ') + ur(l.length) + (g && g[0] === '~text' ? ' کلام' : ' آڈیو');
    $('#nChips').innerHTML = [['all', 'سب']].concat(G).map(function (x) { return '<button data-nf="' + hEsc(x[0]) + '" aria-pressed="' + (all ? x[0] === 'all' : x[0] === g[0]) + '">' + hEsc(x[1].replace(/^قاری\s+/, '')) + '</button>'; }).join('');
    var on = $('#nChips [aria-pressed="true"]'); if (on && $('#nChips').offsetParent) $('#nChips').scrollLeft += on.getBoundingClientRect().left + on.offsetWidth / 2 - $('#nChips').getBoundingClientRect().left - $('#nChips').offsetWidth / 2;
    var first = last || (all ? G[0][3] : l).filter(function (n) { return n.audio; })[0];
    $('#nFirst').hidden = !first; if (first) { $('#nFirst').dataset.nid = first.id; $('#nFirstTxt').textContent = (last ? 'جاری رکھیں: ' : 'چلائیں: ') + first.t; }
  }
  function nList() {
    nBuild(); nSub = false; if (nNow && !nFind(nNow.id)) NT.push(nNow);
    $('#nBody').innerHTML = '<div id="nTop"></div><div class="reciter"><div class="who"><div class="avatar" id="nAv" aria-hidden="true"></div><div><span class="nm" id="nNm"></span><span class="ds" id="nDs"></span></div></div><div class="qlist" id="nChips" role="group" aria-label="نعت خواں چنیں"></div>' +
      '<button class="btn" id="nFirst"><svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg><span id="nFirstTxt"></span></button></div>' +
      '<div class="search"><input id="nSearch" type="search" placeholder="نعت یا نعت خواں تلاش کریں" aria-label="نعت تلاش کریں" autocomplete="off"></div><div id="nRowsBox"></div>' +
      '<details class="nadd" id="nArc"' + (iaState.res.length ? ' open' : '') + '><summary>انٹرنیٹ پر مزید نعتیں تلاش کریں</summary><div class="xf"><input id="nArcQ" type="search" placeholder="مثلاً naat، نعت، hamd" value="' + hEsc(iaState.q || '') + '"></div><label class="nfree"><input type="checkbox" id="nArcFree"' + (iaState.free ? ' checked' : '') + '> صرف کھلے لائسنس / پبلک ڈومین والی ریکارڈنگ</label><button class="btn ghost" id="nArcGo" style="margin-top:8px">تلاش کریں</button><div id="nArcRes">' + iaResHtml() + '</div><p class="hnote" style="margin:6px 0 0">آڈیو Internet Archive سے براہِ راست چلتی ہے۔ حقوق کی ذمہ داری وہاں اپلوڈ کرنے والے کی ہے۔</p></details>' +
      '<details class="nadd"><summary>اپنی نعت شامل کریں (لنک سے)</summary><div class="xf"><input id="nAddT" placeholder="نعت کا نام"></div><div class="xf"><input id="nAddU" type="url" inputmode="url" placeholder="Google Drive کا شیئر لنک یا mp3 کا https لنک" style="direction:ltr"></div><button class="btn ghost" id="nAddGo" style="margin-top:8px">شامل کریں</button><p class="hnote" style="margin:6px 0 0">Drive فائل کو "Anyone with the link" پر شیئر ہونا چاہیے۔ یوٹیوب لنک یہاں نہیں چلتے۔</p></details>' +
      '<p class="hnote">لکھے ہوئے کلام کے اشعار منتخب ہیں۔ مکمل اور درست متن کے لیے مستند دیوان سے ملا لیں۔</p>';
    $('#nTop').appendChild(nBan); $('#nTitle').textContent = 'نعت و سلام';
    nHead(); nRows();
  }
  function iaResHtml() {
    if (iaState.msg) return '<p class="hnote">' + hEsc(iaState.msg) + '</p>';
    return iaState.res.map(function (x, k) { return '<button class="srow" data-niaopen="' + k + '"><span class="num">' + ur(k + 1) + '</span><span class="mid"><span class="u">' + hEsc(x.title || x.identifier) + '</span><span class="a">' + (x.creator ? hEsc([].concat(x.creator).join('، ')) + ' · ' : '') + (iaFree(x.licenseurl) ? 'کھلا لائسنس' : 'لائسنس درج نہیں') + '</span></span></button>'; }).join('');
  }
  function nState(m, bad) { var e = $('#nState'); e.textContent = m || ''; e.className = 'pstate' + (bad ? ' err' : ''); }
  function nIdx() { for (var i = 0; i < nView.length; i++) if (nNow && nView[i].id === nNow.id) return i; return -1; }
  function nStep(d) { for (var i = nIdx() + d; i >= 0 && i < nView.length; i += d) if (nView[i].audio) return nView[i]; return null; }
  function nPaint() {
    if (!nNow) return;
    var on = !naatAudio.paused && !naatAudio.ended && !naatAudio.error, d = naatAudio.duration, c = naatAudio.currentTime, ok = isFinite(d) && d > 0;
    ['#nPlay', '#nMiniPlay'].concat(miniWho === 'n' ? ['#miniPlay'] : []).forEach(function (s) { $(s).innerHTML = on ? ICON_PAUSE : ICON_PLAY; $(s).setAttribute('aria-label', on ? 'روکیں' : 'چلائیں'); });
    if (nDrag) return;
    $('#nCur').textContent = fmtTime(c); $('#nDur').textContent = fmtTime(ok ? d : 0);
    var v = ok ? c / d * 1000 : 0; $('#nSeek').value = v; $('#nSeek').style.setProperty('--p', (v / 10) + '%');
  }
  function nShow() { /* fills the full player for the chosen naat */
    var n = nNow, arabic = nAr(n), P = $('#nPl');
    $('#nPCover').textContent = nSort(n); $('#nPT').innerHTML = nT(n.t); $('#nPA').textContent = (n.poet ? nName(n.poet) + ' · ' : '') + n.kind;
    P.classList.toggle('silent', !n.audio); P.classList.toggle('txt', n.v.length > 0);
    $('#nPrev').disabled = !nStep(-1); $('#nNext').disabled = !nStep(1); $('#nPrev').style.opacity = nStep(-1) ? '1' : '.35'; $('#nNext').style.opacity = nStep(1) ? '1' : '.35';
    $('#nText').hidden = !n.v.length;
    $('#nText').innerHTML = n.v.map(function (c, k) { return '<div class="nc"><div class="' + (arabic ? 'ar' : '') + '">' + hEsc(c[0]) + '</div><div class="' + (arabic ? 'ar' : '') + '">' + hEsc(c[1]) + '</div>' + (n.m && n.m[k] ? '<p>' + hEsc(n.m[k]) + '</p>' : '') + '</div>'; }).join('');
    $('#nActs').innerHTML = (n.v.length && !n.audio && 'speechSynthesis' in window ? '<button id="nSpeak">متن پڑھ کر سنائیں</button>' : '') + '<button data-nstat="1">اسٹیٹس کارڈ</button>' + (n.v.length ? '<button data-nshare="1">شیئر کریں</button>' : '') + (n.arc ? '<button data-narcsave="1">اپنی فہرست میں رکھیں</button>' : '') + (typeof n.mine === 'number' ? '<button data-ndel="1">فہرست سے ہٹائیں</button>' : '');
    $('#nNote').textContent = n.arc ? 'ماخذ: Internet Archive (' + n.arc + ')' + (n.lic ? ' · لائسنس: ' + n.lic : '') : n.audio ? '' : 'اس کلام کی ریکارڈنگ شامل نہیں، صرف متن ہے۔';
    nState(''); P.scrollTop = 0;
  }
  function nMini() {
    var s = !!(nNow && nNow.audio); $('#nMini').hidden = !s; if (!s) return;
    $('#nMiniT').textContent = nNow.t;
    if (miniWho === 'n') { $('#mini').hidden = false; $('#miniAr').textContent = nSort(nNow); $('#miniU').textContent = nNow.t; }
  }
  function nPlayIt(n) {
    nStop(); nNow = n; if (!nFind(n.id)) NT.push(n);
    if (n.audio) {
      nTry = 0; miniWho = 'n'; store('nlast', n.id);
      naatAudio.src = n.audio; nShow(); nState('لوڈ ہو رہا ہے…');
      var p = naatAudio.play(); if (p && p.catch) p.catch(function (e) { if (e && e.name === 'NotAllowedError') nState('چلانے کے لیے پلے کا بٹن دبائیں'); });
      if ('mediaSession' in navigator && window.MediaMetadata) try { navigator.mediaSession.metadata = new MediaMetadata({ title: n.t, artist: nName(n.poet) || n.kind, album: 'تقویم' }); } catch (x) { /* ignore */ }
    } else nShow();
    nMini(); nPaint(); if ($('#nRowsBox') && !nSub) { nHead(); $$('#nRowsBox .srow').forEach(function (b) { b.classList.toggle('playing', b.dataset.nid === n.id); }); }
  }
  function nOpenPl() { if (nNow) $('#nPl').hidden = false; }
  function nToggle() { if (!nNow || !nNow.audio) return; if (naatAudio.paused) { if (naatAudio.error) { nPlayIt(nNow); return; } var p = naatAudio.play(); if (p && p.catch) p.catch(function () { nState('آواز نہیں چل سکی۔ دوبارہ کوشش کریں۔', true); }); } else naatAudio.pause(); }
  ['timeupdate', 'play', 'pause', 'loadedmetadata', 'ended'].forEach(function (ev) { naatAudio.addEventListener(ev, nPaint); });
  naatAudio.addEventListener('playing', function () { nState(''); });
  naatAudio.addEventListener('waiting', function () { nState('لوڈ ہو رہا ہے…'); });
  naatAudio.addEventListener('error', function () {
    if (!nNow || !naatAudio.src) return;
    if (!nTry && nNow.alt) { nTry = 1; naatAudio.src = nNow.alt; naatAudio.play().catch(function () { /* the error event answers */ }); return; } /* second server */
    if (nTry < 2 && typeof nNow.mine === 'number') { nTry = 2; if (nDrive(nNow)) { nPaint(); return; } }
    nState(/^https:\/\/drive\./.test(nNow.audio) ? 'Google Drive کی نعت صرف فون ایپ میں چلتی ہے۔ mp3 کا سیدھا لنک ہر جگہ چلتا ہے۔' : 'نعت لوڈ نہیں ہو سکی۔ انٹرنیٹ یا لنک چیک کریں، پھر پلے دبائیں۔', true); nPaint();
  });
  function nDrive(n) { /* Google Drive refuses to play inside other pages; the phone app fetches the file itself and plays it from memory */
    var H = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.CapacitorHttp;
    if (!H || !H.get || !/^https:\/\/drive\.usercontent\.google\.com\//.test(n.audio)) return false;
    nState('لوڈ ہو رہا ہے…');
    H.get({ url: n.audio, responseType: 'blob', readTimeout: 60000, connectTimeout: 15000 }).then(function (r) {
      if (r.status !== 200 || typeof r.data !== 'string') throw new Error('status ' + r.status);
      var b = atob(r.data.replace(/\s/g, '')), a = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) a[i] = b.charCodeAt(i);
      if (nNow !== n) return;
      if (nBlob) URL.revokeObjectURL(nBlob); nBlob = URL.createObjectURL(new Blob([a], { type: 'audio/mpeg' }));
      naatAudio.src = nBlob; naatAudio.play().catch(function () { nPaint(); });
    }).catch(function () { if (nNow === n) nState('نعت لوڈ نہیں ہو سکی۔ Drive فائل "Anyone with the link" پر شیئر ہونی چاہیے۔', true); });
    return true;
  }
  naatAudio.addEventListener('ended', function () { if (nRep) { naatAudio.currentTime = 0; naatAudio.play(); return; } var x = nStep(1); if (x) nPlayIt(x); });
  naatAudio.addEventListener('play', function () { if (!audio.paused) audio.pause(); stopClips(); miniWho = 'n'; nMini(); nPaint(); });
  audio.addEventListener('play', function () { if (!naatAudio.paused) naatAudio.pause(); if (miniWho === 'n') { miniWho = 'q'; updateNowPlaying(); updatePlayUI(); } });
  function nStop() { try { if ('speechSynthesis' in window) window.speechSynthesis.cancel(); } catch (x) { /* ignore */ } var b = $('#nSpeak'); if (b) b.textContent = 'متن پڑھ کر سنائیں'; }
  function nSpeak() {
    var b = $('#nSpeak'), n = nNow; if (!b || !n) return;
    if (window.speechSynthesis.speaking) { nStop(); return; }
    if (!naatAudio.paused) naatAudio.pause();
    var arabic = nAr(n), lines = [];
    n.v.forEach(function (c) { lines.push(c[0]); if (c[1] && (!arabic || !/[a-zA-Z]/.test(c[1]))) lines.push(c[1]); });
    window.speechSynthesis.cancel();
    lines.forEach(function (l, i) {
      var u = new SpeechSynthesisUtterance(l); u.lang = arabic ? 'ar-SA' : 'ur-PK'; u.rate = 0.8;
      if (i === lines.length - 1) u.onend = function () { nStop(); };
      window.speechSynthesis.speak(u);
    });
    b.textContent = 'روکیں';
  }
  function nArcPlay(id, tr, r) {
    if (/^(mp3|ogg|m4a|audio|track\s*\d*)$/i.test(tr.title) || tr.title.length < 4) tr = { name: tr.name, url: tr.url, title: r.title };
    nPlayIt({ id: 'ia:' + id + '/' + tr.name, t: tr.title, poet: [].concat(r.creator || '').join('، '), kind: 'آڈیو', audio: tr.url, arc: id, lic: r.lic, v: [] }); nOpenPl();
  }
  document.addEventListener('taqweem:quiet', function () { [audio, naatAudio, tfAudio].forEach(function (a) { if (a && !a.paused) a.pause(); }); stopClips(); });
  function openNaat() { $('#naat').hidden = false; nList(); nMini(); }
  $('#nBack').addEventListener('click', function () { if (nSub) nList(); else $('#naat').hidden = true; });
  $('#nPBack').addEventListener('click', function () { nStop(); $('#nPl').hidden = true; });
  $('#nMiniOpen').addEventListener('click', nOpenPl);
  $('#nMiniPlay').addEventListener('click', nToggle);
  $('#nPlay').addEventListener('click', nToggle);
  $('#nPrev').addEventListener('click', function () { var x = nStep(-1); if (x) nPlayIt(x); });
  $('#nNext').addEventListener('click', function () { var x = nStep(1); if (x) nPlayIt(x); });
  $('#nRepB').addEventListener('click', function () { nRep = !nRep; this.setAttribute('aria-pressed', String(nRep)); });
  $('#nSlB').addEventListener('click', function () {
    nSl = SLEEP_STEPS[(SLEEP_STEPS.indexOf(nSl) + 1) % SLEEP_STEPS.length]; clearTimeout(nSlT);
    function lab() { $('#nSlB').setAttribute('aria-pressed', String(!!nSl)); $('#nSlTx').textContent = nSl ? ur(nSl) + ' منٹ' : 'نیند ٹائمر'; }
    if (nSl) nSlT = setTimeout(function () { naatAudio.pause(); nSl = 0; lab(); toast('نیند ٹائمر کے مطابق نعت روک دی گئی'); }, nSl * 60000);
    lab();
  });
  $('#nSeek').addEventListener('input', function () { nDrag = true; this.style.setProperty('--p', (this.value / 10) + '%'); if (isFinite(naatAudio.duration)) $('#nCur').textContent = fmtTime(this.value / 1000 * naatAudio.duration); });
  $('#nSeek').addEventListener('change', function () { if (isFinite(naatAudio.duration)) naatAudio.currentTime = this.value / 1000 * naatAudio.duration; nDrag = false; });
  $('#naat').addEventListener('input', function (e) { if (e.target.id === 'nSearch') nRows(); });
  function nMine(f) { try { var L = JSON.parse(localStorage.getItem('taqweem.naatMine') || '[]') || []; if (f(L) === false) return false; localStorage.setItem('taqweem.naatMine', JSON.stringify(L)); return true; } catch (x) { toast('محفوظ نہیں ہو سکا'); return false; } }
  $('#naat').addEventListener('click', function (e) {
    var t = e.target.closest('[data-nid]'); if (t) { var it0 = nFind(t.dataset.nid); if (!it0) return; if (nNow && nNow.id === it0.id && it0.audio && !naatAudio.error) { if (naatAudio.paused) nToggle(); } else nPlayIt(it0); nOpenPl(); return; }
    t = e.target.closest('[data-nf]'); if (t) { nFil = t.dataset.nf; store('nby', nFil); nHead(); nRows(); return; }
    if (e.target.closest('#nArcGo')) {
      var q = $('#nArcQ').value.trim(); if (!q) { toast('تلاش کا لفظ لکھیں'); return; }
      iaState.q = q; iaState.free = $('#nArcFree').checked; iaState.msg = 'تلاش ہو رہی ہے…'; iaState.res = []; $('#nArcRes').innerHTML = iaResHtml();
      iaSearch(q, iaState.free).then(function (d) { iaState.res = d; iaState.msg = d.length ? '' : (iaState.free ? 'کھلے لائسنس والی کوئی ریکارڈنگ نہیں ملی۔ نشان ہٹا کر سب نتائج دیکھ سکتے ہیں۔' : 'کچھ نہیں ملا۔'); var el = $('#nArcRes'); if (el) el.innerHTML = iaResHtml(); }, function () { iaState.msg = 'انٹرنیٹ سے رابطہ نہیں ہو سکا، دوبارہ کوشش کریں۔'; var el = $('#nArcRes'); if (el) el.innerHTML = iaResHtml(); });
      return;
    }
    t = e.target.closest('[data-niaopen]');
    if (t) {
      var it = iaState.res[+t.dataset.niaopen]; if (!it) return; toast('لوڈ ہو رہا ہے…');
      iaTracks(it.identifier).then(function (r) {
        if (!r.tracks.length) { toast('اس میں چلنے والی آڈیو فائل نہیں ملی'); return; }
        if (r.tracks.length === 1) return nArcPlay(it.identifier, r.tracks[0], r);
        nSub = true; $('#nTitle').textContent = r.title.slice(0, 40);
        $('#nBody').innerHTML = r.tracks.map(function (tr, k) { return '<button class="srow" data-niatr="' + k + '"><span class="num">' + ur(k + 1) + '</span><span class="mid"><span class="u">' + hEsc(tr.title) + '</span></span></button>'; }).join(''); $('#nBody').scrollTop = 0;
        iaState.cur = { id: it.identifier, r: r };
      }, function () { toast('انٹرنیٹ سے رابطہ نہیں ہو سکا'); });
      return;
    }
    t = e.target.closest('[data-niatr]'); if (t && iaState.cur) return nArcPlay(iaState.cur.id, iaState.cur.r.tracks[+t.dataset.niatr], iaState.cur.r);
    if (e.target.closest('#nAddGo')) {
      var nm = $('#nAddT').value.trim(), url = nDirect($('#nAddU').value);
      if (!nm || !url) { toast('نام اور درست https لنک درکار ہے'); return; }
      if (nMine(function (L) { L.push({ t: nm, url: url }); })) { toast('نعت شامل ہو گئی'); nFil = '~mine'; nList(); }
    }
  });
  $('#nPl').addEventListener('click', function (e) {
    var n = nNow; if (!n) return;
    if (e.target.closest('#nSpeak')) { nSpeak(); return; }
    if (e.target.closest('[data-narcsave]')) { nMine(function (L) { if (L.some(function (x) { return x.url === n.audio; })) { toast('پہلے سے فہرست میں ہے'); return false; } L.push({ t: n.t, url: n.audio }); toast('فہرست میں شامل ہو گئی'); }); return; }
    if (e.target.closest('[data-ndel]')) { if (confirm('اس نعت کو فہرست سے ہٹائیں؟') && nMine(function (L) { L.splice(n.mine, 1); })) { naatAudio.pause(); naatAudio.removeAttribute('src'); nNow = null; if (miniWho === 'n') { miniWho = 'q'; if (player.n) { updateNowPlaying(); updatePlayUI(); } else $('#mini').hidden = true; } nMini(); $('#nPl').hidden = true; nFil = 'all'; nList(); } return; }
    if (e.target.closest('[data-nstat]') && window.TaqweemDaily) {
      var lines = n.v.slice(0, 3).map(function (c) { return [].concat(c).join('\n'); }).join('\n\n'), dr = /drive\.usercontent\.google\.com\/download\?id=([\w-]+)/.exec(n.audio || '');
      var link = n.arc ? 'https://archive.org/details/' + n.arc : dr ? 'https://drive.google.com/file/d/' + dr[1] + '/view' : !n.alt && /^https:/.test(n.audio || '') ? n.audio : '';
      window.TaqweemDaily.post({ link: link, label: isHamd(n) ? 'حمدِ باری تعالیٰ' : 'نعتِ رسول ﷺ', ar: '', ur: lines || n.t, ref: lines ? n.t + (n.poet ? ' — ' + n.poet : '') : (n.poet || (isHamd(n) ? 'حمد' : 'نعت')) });
      return;
    }
    if (e.target.closest('[data-nshare]')) { var text = n.t + '\n' + n.poet + '\n\n' + n.v.map(function (c) { return c[0] + '\n' + c[1]; }).join('\n\n') + '\n\n— تقویم، Developed by SMAA'; if (navigator.share) navigator.share({ text: text }).catch(function () { /* cancelled */ }); else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('نقل کر لی گئی'); }); }
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-naat]')) openNaat(); });

  /* ---------- mushaf: 604 pages, 15 lines (Madani layout; page starts from Tanzil data) ---------- */
  var MP = window.QPAGES || [], QJ = window.QJUZ || [], mCur = Math.min(604, Math.max(1, +store('mpage') || 1)), mTrOn = false;
  var BISM = 'بِسْمِ ٱللَّهِ ٱلرَّحْمَـٰنِ ٱلرَّحِيمِ';
  function qcmp(x, y) { return x[0] - y[0] || x[1] - y[1]; }
  function pageOfAyah(s, a) {
    var lo = 1, hi = 604;
    while (lo < hi) { var mid = (lo + hi + 1) >> 1; if (qcmp(MP[mid - 1], [s, a]) <= 0) lo = mid; else hi = mid - 1; }
    return lo;
  }
  function juzOf(s, a) { var j = 1; for (var i = 1; i <= 30; i++) { if (qcmp(QJ[i - 1], [s, a]) <= 0) j = i; } return j; }
  function arDigits(n) { return String(n).replace(/\d/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function mItems(p) {
    var st = MP[p - 1], en = MP[p], items = [], s = st[0], a = st[1], guard = 0;
    while (qcmp([s, a], en) < 0 && guard++ < 400) {
      var cnt = SURAHS[s - 1][2];
      if (a === 1) { items.push({ t: 'h', s: s }); if (s !== 1 && s !== 9) items.push({ t: 'b' }); }
      items.push({ t: 'a', s: s, a: a, text: ayText(arab.map, s, a) });
      a++; if (a > cnt) { s++; a = 1; }
    }
    return items;
  }
  var mCtx = null;
  function mWidth(txt, font) { if (!mCtx) mCtx = document.createElement('canvas').getContext('2d'); mCtx.font = font; return mCtx.measureText(txt).width; }
  function mRender() {
    var box = $('#mPage'); if ($('#mushaf').hidden) return;
    if (!arab) { box.innerHTML = '<p class="noaudio" style="margin:auto">متن لوڈ ہو رہا ہے…</p>'; return; }
    var p = mCur, items = mItems(p), total = p <= 2 ? 8 : 15, words = [], heads = 0, i;
    items.forEach(function (it) {
      if (it.t === 'h' || it.t === 'b') heads++;
      else { it.text.split(/\s+/).filter(Boolean).forEach(function (w) { words.push({ w: w }); }); words.push({ w: arDigits(it.a), n: 1 }); }
    });
    var cs = getComputedStyle(box), W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight) - 4, H = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    var fam = getComputedStyle(document.documentElement).getPropertyValue('--arabic') || 'serif', font = '40px ' + fam;
    var n = Math.max(1, total - heads), sp = mWidth(' ', font) || 8, tot = 0;
    words.forEach(function (x) { x.px = (x.n ? 44 : mWidth(x.w, font)) + sp; tot += x.px; });
    n = Math.min(n, words.length);
    var target = tot / n, lines = [[]], cum = 0, k = 0;
    words.forEach(function (x) {
      if (k < n - 1 && lines[k].length && cum + x.px / 2 > (k + 1) * target) { lines.push([]); k++; }
      lines[k].push(x); cum += x.px;
    });
    var maxW = 0; lines.forEach(function (l) { var s = 0; l.forEach(function (x) { s += x.px; }); if (s > maxW) maxW = s; });
    var rowH = H / total, fs = Math.min(40 * W / (maxW || 1) * 0.96, rowH * 0.78);
    var rows = [], cumWords = 0;
    items.forEach(function (it) { if (it.t === 'a') { cumWords += it.text.split(/\s+/).filter(Boolean).length + 1; it.endIdx = cumWords; } });
    var idx = 0, hdrAt = {}, hq = [];
    items.forEach(function (it) {
      if (it.t === 'h' || it.t === 'b') hq.push(it);
      else { if (hq.length) { hdrAt[idx] = (hdrAt[idx] || []).concat(hq); hq = []; } idx = it.endIdx; }
    });
    var pos = 0;
    lines.forEach(function (l) { rows.push({ start: pos, l: l }); pos += l.length; });
    // header positions: each header group applies before the word at index = previous ayah end (hdrAt key); attach to the line that starts at or contains that index
    var out = '', used = {};
    rows.forEach(function (r) {
      Object.keys(hdrAt).forEach(function (key) {
        var kp = +key;
        if (!used[key] && kp >= r.start && kp < r.start + r.l.length) {
          used[key] = 1;
          hdrAt[key].forEach(function (it) { out += it.t === 'h' ? '<div class="mhd" style="height:' + (rowH * .9) + 'px;line-height:' + (rowH * .9) + 'px;font-size:' + (fs * .95) + 'px">سُورَةُ ' + hEsc(SURAHS[it.s - 1][1]) + '</div>' : '<div class="mbis" style="height:' + rowH + 'px;line-height:' + rowH + 'px;font-size:' + (fs * .95) + 'px">' + BISM + '</div>'; });
        }
      });
      out += '<div class="mln" style="height:' + rowH + 'px;line-height:' + rowH + 'px;font-size:' + fs + 'px"><span class="mi">' + r.l.map(function (x) { return x.n ? '<span class="n">' + x.w + '</span>' : hEsc(x.w); }).join(' ') + '</span></div>';
    });
    box.innerHTML = out;
    $$('#mPage .mln').forEach(function (ln) {
      var sp2 = ln.firstChild, gaps = (sp2.textContent.match(/ /g) || []).length + sp2.querySelectorAll('.n').length * 0, natural = sp2.getBoundingClientRect().width, extra = W - natural;
      var cnt = sp2.childNodes.length > 1 ? sp2.childNodes.length - 1 : 0, n2 = Math.max(1, (sp2.textContent.split(' ').length - 1));
      if (extra > 0 && n2 > 0) ln.style.wordSpacing = (extra / n2) + 'px'; else if (extra < 0) ln.style.wordSpacing = Math.max(extra / n2, -3) + 'px';
    });
    var f = items.filter(function (it) { return it.t === 'a'; })[0] || { s: MP[p - 1][0], a: MP[p - 1][1] };
    $('#mJuz').textContent = 'الجزء ' + arDigits(juzOf(f.s, f.a));
    $('#mSura').textContent = SURAHS[f.s - 1][1];
    $('#mNo').textContent = ur(p) + ' / ' + ur(604);
    $('#mPrev').disabled = p <= 1; $('#mNext').disabled = p >= 604;
    $('#mPrev').style.opacity = p <= 1 ? .4 : 1; $('#mNext').style.opacity = p >= 604 ? .4 : 1;
    var bms = store('mbm') || []; var on = bms.indexOf(p) >= 0;
    $('#mBm').textContent = on ? '★' : '☆'; $('#mBm').setAttribute('aria-pressed', String(on));
    store('mpage', p);
    if (mTrOn) mTransRender(items);
  }
  function mTransRender(items) {
    var box = $('#mTrans'); box.hidden = !mTrOn; $('#mTr').setAttribute('aria-pressed', String(mTrOn));
    if (!mTrOn) return;
    items = items || mItems(mCur);
    var h = '';
    items.forEach(function (it) { if (it.t === 'a') { var t = trans && trans.map[it.s] && trans.map[it.s][it.a - 1]; if (t) h += '<p><b>' + ur(it.s) + ':' + ur(it.a) + '</b>' + hEsc(t) + '</p>'; } });
    box.innerHTML = h || '<p>ترجمہ دستیاب نہیں۔</p>';
    box.scrollTop = 0;
  }
  function mGo(p) { mCur = Math.min(604, Math.max(1, p | 0)); mRender(); }
  window.TaqweemMushaf = { go: function (p) { openMushaf(); mGo(p); } };
  function openMushaf() { $('#mushaf').hidden = false; requestAnimationFrame(mRender); }
  var mTab = 's';
  function mSheetRender() {
    var b = $('#mSheetBody'), h = '';
    $$('#mSheet [data-mt]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.mt === mTab)); });
    if (mTab === 's') SURAHS.forEach(function (s, i) { h += '<button class="mi" data-mp="' + pageOfAyah(i + 1, 1) + '"><span>' + ur(i + 1) + '. ' + s[0] + '</span><small style="font-family:var(--arabic);font-size:16px;color:var(--accent)">' + s[1] + ' · ' + ur(pageOfAyah(i + 1, 1)) + '</small></button>'; });
    else if (mTab === 'j') for (var j = 1; j <= 30; j++) h += '<button class="mi" data-mp="' + pageOfAyah(QJ[j - 1][0], QJ[j - 1][1]) + '"><span>پارہ ' + ur(j) + '</span><small>صفحہ ' + ur(pageOfAyah(QJ[j - 1][0], QJ[j - 1][1])) + '</small></button>';
    else if (mTab === 'p') h = '<input id="mPageIn" type="number" inputmode="numeric" min="1" max="604" placeholder="صفحہ نمبر (1 سے 604)"><button class="btn" id="mPageGo">جائیں</button>';
    else { var bm = (store('mbm') || []).slice().sort(function (x, y) { return x - y; }); h = bm.length ? bm.map(function (p) { return '<button class="mi" data-mp="' + p + '"><span>صفحہ ' + ur(p) + '</span><small>' + hEsc(SURAHS[MP[p - 1][0] - 1][0]) + '</small></button>'; }).join('') : '<p class="noaudio">ابھی کوئی نشان نہیں۔ صفحے پر ☆ دبائیں۔</p>'; }
    b.innerHTML = h;
  }
  $('#mushaf').addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('#mBack')) { $('#mushaf').hidden = true; return; }
    if (t.closest('#mNext')) return mGo(mCur + 1);
    if (t.closest('#mPrev')) return mGo(mCur - 1);
    if (t.closest('#mBm')) { var b = store('mbm') || [], i = b.indexOf(mCur); if (i >= 0) b.splice(i, 1); else b.push(mCur); store('mbm', b); return mRender(); }
    if (t.closest('#mTr')) { mTrOn = !mTrOn; return mTransRender(); }
    if (t.closest('#mIndex')) { $('#mSheet').hidden = false; mSheetRender(); return; }
    if (t.closest('#mSheetClose') || t === $('#mSheet')) { $('#mSheet').hidden = true; return; }
    var tab = t.closest('[data-mt]'); if (tab) { mTab = tab.dataset.mt; return mSheetRender(); }
    var mp = t.closest('[data-mp]'); if (mp) { $('#mSheet').hidden = true; return mGo(+mp.dataset.mp); }
    if (t.closest('#mPageGo')) { var v = +$('#mPageIn').value; if (v >= 1 && v <= 604) { $('#mSheet').hidden = true; mGo(v); } else toast('صفحہ 1 سے 604 تک'); }
  });
  var mX = null;
  $('#mPage').addEventListener('touchstart', function (e) { mX = e.touches[0].clientX; }, { passive: true });
  $('#mPage').addEventListener('touchend', function (e) { if (mX === null) return; var dx = e.changedTouches[0].clientX - mX; mX = null; if (Math.abs(dx) > 60) mGo(mCur + (dx > 0 ? 1 : -1)); });
  document.addEventListener('keydown', function (e) { if ($('#mushaf').hidden) return; if (e.key === 'ArrowLeft') mGo(mCur + 1); else if (e.key === 'ArrowRight') mGo(mCur - 1); });
  window.addEventListener('resize', function () { mRender(); });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-mushaf]')) openMushaf(); });
  window.mTest = { go: mGo, render: mRender };


  /* ---------- tafseer (streamed from archive.org, needs internet) ---------- */
  var TF_ITEM = 'Tafheem-ul-QuranBySyedAbulAlaMoududi-48kBitss', TF_BASE = 'https://archive.org/download/' + TF_ITEM + '/';
  var tfList = null, tfCur = -1, tfAudio = new Audio(), tfLoading = false, tfErr = '';
  tfAudio.preload = 'none';
  function tfLoad() {
    if (tfList || tfLoading) return;
    tfLoading = true; tfErr = '';
    $('#tfBody').innerHTML = '<p class="noaudio">فہرست لوڈ ہو رہی ہے…</p>';
    fetch('https://archive.org/metadata/' + TF_ITEM).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) {
      var list = (j.files || []).filter(function (f) { return /\.mp3$/i.test(f.name || ''); }).map(function (f) {
        return { file: f.name, name: f.name.replace(/\.mp3$/i, '').replace(/_/g, ' '), mb: Math.round((+f.size || 0) / 1048576) };
      });
      list.sort(function (x, y) { return x.file.localeCompare(y.file, undefined, { numeric: true }); });
      if (!list.length) throw new Error('no mp3 files');
      tfList = list; tfPaint();
    }).catch(function (err) {
      tfErr = String(err && err.message || err);
      $('#tfBody').innerHTML = '<p class="noaudio">فہرست نہیں مل سکی۔ انٹرنیٹ دیکھیں اور دوبارہ کوشش کریں۔<br><span style="direction:ltr;display:block;font-size:12px">' + hEsc(tfErr) + '</span></p><button class="btn ghost" id="tfRetry">دوبارہ کوشش</button>';
    }).then(function () { tfLoading = false; });
  }
  function tfPaint() {
    if (!tfList) return;
    $('#tfBody').innerHTML = (tfCur >= 0 ? '<div class="nplay"><button id="tfPlay" aria-label="چلائیں">▶</button><span id="tfCurT">0:00</span><input id="tfSeek" type="range" min="0" max="100" value="0" aria-label="آگے پیچھے"><span id="tfDur">0:00</span></div><p class="noaudio" id="tfNow"></p>' : '') +
      tfList.map(function (t, i) { return '<button class="ncard" data-tfi="' + i + '"' + (i === tfCur ? ' style="border-color:var(--accent)"' : '') + '><b style="direction:ltr;text-align:left">' + hEsc(t.name) + '</b><small>' + (t.mb ? ur(t.mb) + ' MB · ' : '') + 'انٹرنیٹ سے چلے گی</small></button>'; }).join('') +
      '<p class="hnote">یہ تفسیر انٹرنیٹ (archive.org) سے چلتی ہے اور موبائل ڈیٹا خرچ کرتی ہے۔ آڈیو ایپ کا حصہ نہیں۔</p>';
    tfTick();
  }
  function tfTick() {
    var b = $('#tfPlay'); if (!b) return;
    b.textContent = tfAudio.paused ? '▶' : '⏸';
    $('#tfCurT').textContent = nTime(tfAudio.currentTime); $('#tfDur').textContent = nTime(tfAudio.duration);
    $('#tfSeek').value = tfAudio.duration ? Math.round(tfAudio.currentTime / tfAudio.duration * 100) : 0;
  }
  ['timeupdate', 'play', 'pause', 'loadedmetadata', 'ended'].forEach(function (ev) { tfAudio.addEventListener(ev, tfTick); });
  tfAudio.addEventListener('play', function () { if (!audio.paused) audio.pause(); if (!naatAudio.paused) naatAudio.pause(); stopClips(); });
  audio.addEventListener('play', function () { if (!tfAudio.paused) tfAudio.pause(); });
  naatAudio.addEventListener('play', function () { if (!tfAudio.paused) tfAudio.pause(); });
  tfAudio.addEventListener('error', function () { var n = $('#tfNow'); if (tfAudio.src) { toast('آڈیو نہیں چل سکی'); if (n) n.textContent = 'آڈیو نہیں چل سکی۔ انٹرنیٹ دیکھیں۔'; } });
  tfAudio.addEventListener('ended', function () { if (tfList && tfCur + 1 < tfList.length) tfPlay(tfCur + 1); });
  function tfPlay(i) {
    var t = tfList[i]; tfCur = i; tfPaint(); $('#tfNow').textContent = t.name;
    tfAudio.src = TF_BASE + encodeURIComponent(t.file);
    var p = tfAudio.play(); if (p && p.catch) p.catch(function () { /* error event reports it */ });
  }
  $('#tfBack').addEventListener('click', function () { $('#tafseer').hidden = true; });
  $('#tafseer').addEventListener('click', function (e) {
    var t = e.target.closest('[data-tfi]'); if (t) return tfPlay(+t.dataset.tfi);
    if (e.target.closest('#tfPlay')) { if (tfAudio.paused) tfAudio.play().catch(function () { /* ignore */ }); else tfAudio.pause(); return; }
    if (e.target.closest('#tfRetry')) tfLoad();
  });
  $('#tafseer').addEventListener('input', function (e) { if (e.target.id === 'tfSeek' && tfAudio.duration) tfAudio.currentTime = tfAudio.duration * e.target.value / 100; });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-tf]')) { $('#tafseer').hidden = false; tfList ? tfPaint() : tfLoad(); } });



  /* ---------- prayer tracker + qaza ---------- */
  var trk = store('trk') || {};
  var qaza = typeof store('qaza') === 'number' ? store('qaza') : 0;
  var TRK_NAMES = ['فجر', 'ظہر', 'عصر', 'مغرب', 'عشاء'];
  function todayKey() { var n = new Date(); return Core.dateKey(n.getFullYear(), n.getMonth() + 1, n.getDate()); }
  function paintTrk() {
    var mask = trk[todayKey()] || 0;
    $('#trkBtns').innerHTML = TRK_NAMES.map(function (n, i) {
      return '<button data-i="' + i + '" aria-pressed="' + !!(mask & (1 << i)) + '">' + n + '</button>';
    }).join('');
    var n = new Date();
    $('#trkStreak').textContent = ur(Core.computeStreak(trk, n.getFullYear(), n.getMonth() + 1, n.getDate()));
    $('#qazaVal').textContent = ur(qaza);
    var wk = '', tot = 0;
    for (var w = 6; w >= 0; w--) {
      var dd = new Date(n.getFullYear(), n.getMonth(), n.getDate() - w), m2 = trk[Core.dateKey(dd.getFullYear(), dd.getMonth() + 1, dd.getDate())] || 0, c = 0;
      for (var b2 = 0; b2 < 5; b2++) if (m2 & (1 << b2)) c++;
      tot += c;
      wk += '<div><i><u style="height:' + (c * 20) + '%"></u></i>' + Data.WEEKDAYS[dd.getDay()] + '</div>';
    }
    $('#trkWeek').innerHTML = wk; $('#trkWk').textContent = ur(tot) + ' / ' + ur(35);
  }
  $('#trkBtns').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-i]'); if (!b) return;
    var k = todayKey();
    trk[k] = (trk[k] || 0) ^ (1 << +b.dataset.i);
    var keys = Object.keys(trk).sort();
    while (keys.length > 120) delete trk[keys.shift()];
    store('trk', trk); paintTrk();
    if (trk[k] & (1 << +b.dataset.i)) cancelChk(+b.dataset.i, new Date());
  });
  $('#qazaPlus').addEventListener('click', function () { qaza++; store('qaza', qaza); paintTrk(); });
  $('#qazaMinus').addEventListener('click', function () { qaza = Math.max(0, qaza - 1); store('qaza', qaza); paintTrk(); });

  /* ---------- zakat ---------- */
  var ZF = ['zCash', 'zGold', 'zSilver', 'zGoods', 'zDebt', 'zGP', 'zSP'];
  var zs = store('zakat') || {};
  function num(id) { var v = parseFloat(latinDigits($('#' + id).value).replace(/,/g, '')); return isFinite(v) && v > 0 ? v : 0; }
  function money(x) { return ur(Math.round(x).toLocaleString('en-US')); }
  function calcZakat() {
    ZF.forEach(function (id) { zs[id] = $('#' + id).value; });
    store('zakat', zs);
    var gp = num('zGP'), sp = num('zSP');
    if (!sp) { $('#zRes').textContent = 'نصاب معلوم کرنے کے لیے آج چاندی کا ریٹ فی گرام لکھیں۔'; return; }
    var total = num('zCash') + num('zGoods') + num('zGold') * gp + num('zSilver') * sp - num('zDebt');
    var nisab = 612.36 * sp;
    $('#zRes').innerHTML = 'کل قابلِ زکوٰۃ مال: <b>' + money(Math.max(0, total)) + '</b> روپے<br>نصاب (چاندی): ' + money(nisab) + ' روپے<br>' +
      (total >= nisab ? 'زکوٰۃ (۲.۵٪): <b>' + money(total * 0.025) + '</b> روپے' : 'مال نصاب سے کم ہے، زکوٰۃ فرض نہیں ہوتی۔');
  }
  ZF.forEach(function (id) { $('#' + id).value = zs[id] || ''; $('#' + id).addEventListener('input', calcZakat); });
  calcZakat();

  /* ---------- settings: theme, size, fasting reminders ---------- */
  function applyLook() {
    var TH = { dark: '#0A1B19', emerald: '#071a1b', night: '#0a1030', desert: '#F2E7CC', light: '#EDE6D3' }, th = store('theme'), zm = +store('zoom') || 0;
    if (!TH[th]) th = 'dark';
    document.documentElement.setAttribute('data-theme', th);
    document.documentElement.setAttribute('data-zoom', String(zm));
    var mt = document.querySelector('meta[name="theme-color"]'); if (mt) mt.content = TH[th];
    $$('[data-theme]', $('#tab-more')).forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.theme === th)); });
    $$('[data-zoom]', $('#tab-more')).forEach(function (b) { b.setAttribute('aria-pressed', String(+b.dataset.zoom === zm)); });
  }
  $('#tab-more').addEventListener('click', function (e) {
    var t = e.target.closest('button[data-theme]'), z = e.target.closest('button[data-zoom]');
    if (t) { store('theme', t.dataset.theme); applyLook(); }
    if (z) { store('zoom', +z.dataset.zoom); applyLook(); }
  });
  var azanAudio = null;
  function stopAzan() { if (azanAudio) { azanAudio.pause(); azanAudio = null; } $('#azanTest').textContent = 'اذان سنیں'; }
  function setupAzan() {
    function paint() { var on = azanOn(); $('#azanBtn').setAttribute('aria-pressed', String(on)); $('#azanBtn').textContent = on ? 'اذان' : 'عام آواز'; }
    paint();
    if (nativeLN()) $('#azanRow').hidden = false;
    $('#azanBtn').addEventListener('click', function () { store('azan', !azanOn()); paint(); scheduleReminders(); toast(azanOn() ? 'نماز کے وقت اذان کی آواز آئے گی' : 'عام نوٹیفکیشن آواز'); });
    $('#azanTest').addEventListener('click', function () {
      if (azanAudio) { stopAzan(); return; }
      azanAudio = new Audio('azan.mp3');
      azanAudio.addEventListener('ended', stopAzan);
      azanAudio.play().then(function () { $('#azanTest').textContent = 'روکیں'; }).catch(function () { azanAudio = null; toast('اذان نہیں چل سکی'); });
    });
  }
  /* Browser use only: the app plays the adhan itself. On Android the notification carries the sound. */
  function inAppAzan() {
    if (nativeLN() || !azanOn() || !audio.paused) return;
    try { var z = new Audio('azan.mp3'); z.play().catch(function () { /* blocked until the user taps the page */ }); } catch (e) { /* ignore */ }
  }

  function setupFastReminders() {
    var LN = nativeLN();
    if (!LN) return;
    $('#fastRemRow').hidden = false;
    var btn = $('#fastRemBtn');
    function paint() { var on = !!store('fastrem'); btn.setAttribute('aria-pressed', String(on)); btn.textContent = on ? 'چالو' : 'بند'; }
    paint();
    btn.addEventListener('click', function () {
      if (store('fastrem')) { store('fastrem', false); paint(); scheduleReminders(); toast('روزے کی یاد دہانی بند'); return; }
      LN.requestPermissions().then(function (r) {
        if (r && r.display === 'granted') { store('fastrem', true); paint(); scheduleReminders(); toast('روزے سے ایک رات پہلے یاد دہانی آئے گی'); }
        else toast('نوٹیفکیشن کی اجازت نہیں ملی');
      }).catch(function () { toast('یاد دہانی چالو نہیں ہو سکی'); });
    });
  }

  /* ---------- favourites + continue listening ---------- */
  var favs = store('favs') || [];
  function renderFavChips() {
    var el = $('#favChips');
    el.hidden = !favs.length;
    el.innerHTML = favs.slice().sort(function (a, b) { return a - b; }).map(function (n) {
      return '<button data-n="' + n + '">' + SURAHS[n - 1][0] + '</button>';
    }).join('');
  }
  $('#favChips').addEventListener('click', function (e) {
    var b = e.target.closest('button[data-n]'); if (b) { playSurah(+b.dataset.n); openPlayer(); }
  });

  /* ---------- home ---------- */
  function renderHome() {
    var tn = todayNum(), ht = Core.hijriFromDayNum(tn, state.hoff), now = new Date(), hr = now.getHours();
    $('#hGreet').textContent = hr < 12 ? 'صبح بخیر' : hr < 18 ? 'السلام علیکم' : 'شام بخیر';
    $('#h-home').textContent = ht ? ur(ht.d) + ' ' + Data.HIJRI_MONTHS[ht.m - 1] + ' ' + ur(ht.y) + 'ھ' : '—';
    $('#hGreg').textContent = Data.WEEKDAYS[now.getDay()] + '، ' + gregText({ d: now.getDate(), m: now.getMonth() + 1, y: now.getFullYear() }) + ' · ' + state.loc.name;
    var t = dayTimes(now);
    if (t) {
      var f = clock(t.fajr), m = clock(t.maghrib);
      $('#hMini').innerHTML = '<div><small>سحری ختم</small><b>' + f.t + ' ' + f.p + '</b></div><div><small>افطار</small><b>' + m.t + ' ' + m.p + '</b></div>';
    }
    var fa = fastFor(tn), fb = fastFor(tn + 1), parts = [];
    if (fa) parts.push('آج: ' + fa.text);
    if (fb) parts.push('کل: ' + fb.text);
    $('#hFast').hidden = !parts.length; $('#hFast').innerHTML = parts.join('<br>');
    var b = Core.qiblaBearing(state.loc.lat, state.loc.lng);
    $('#hQibla').textContent = ur(Math.round(b)) + '° · ' + ur(Math.round(Core.distanceKm(state.loc.lat, state.loc.lng, Core.KAABA.lat, Core.KAABA.lng)).toLocaleString('en-US')) + ' کلومیٹر';
    var last = store('last');
    $('#hRecite').textContent = last ? 'جاری رکھیں: سورۃ ' + SURAHS[last - 1][0] : 'شیخ السدیس کی تلاوت';
    var items = [];
    if (ht) Data.OCCASIONS.forEach(function (o) {
      [ht.y, ht.y + 1].some(function (y) {
        var n = Core.monthStartDayNum(y, o[0], state.hoff, tn) + o[1] - 1;
        if (n >= tn) { items.push({ n: n, name: o[2] }); return true; }
        return false;
      });
    });
    items.sort(function (x, y) { return x.n - y.n; });
    $('#hOcc').textContent = items.length ? items[0].name + ' · ' + (items[0].n - tn === 0 ? 'آج' : ur(items[0].n - tn) + ' دن') : 'اسلامی ایام';
    if (window.TaqweemExtras) window.TaqweemExtras.paintHome();
    tickHome();
  }
  function tickHome() {
    if (state.tab !== 'home') return;
    var now = new Date();
    if (!nextInfo || nextInfo.at <= now) renderPrayer();
    if (!nextInfo) return;
    var c = clock(nextInfo.at);
    $('#hnName').textContent = prayerLabel(nextInfo.key, nextInfo.at);
    $('#hnTime').textContent = c.t; $('#hnPer').textContent = c.p;
    $('#hnRem').textContent = remainText(nextInfo.at - now);
  }
  setInterval(tickHome, 1000);
  document.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (!g) return;
    showTab(g.dataset.go);
    if (g.dataset.open) { var d = document.getElementById(g.dataset.open); if (d) { d.open = true; d.scrollIntoView(); } }
  });


  /* ---------- masnoon duain ---------- */
  var DU = window.DUAS || [], DCATS = window.DUAS_CATS || {}, dst = { cat: 'all', q: '' }, dfav = store('dfav') || [];
  function duaBody(d) {
    if (!d[4]) return { ar: d[1], ur: d[2] };
    var q = d[4], ar = [], tr = [], i;
    for (i = q[1]; i <= q[2]; i++) {
      if (arab) ar.push(ayText(arab.map, q[0], i));
      if (trans && trans.map[q[0]] && trans.map[q[0]][i - 1]) tr.push(trans.map[q[0]][i - 1]);
    }
    return { ar: ar.join(' ') || 'متن لوڈ ہو رہا ہے…', ur: tr.join(' ') };
  }
  function duaShareText(d) { var b = duaBody(d); return b.ar + '\n\n' + b.ur + '\n\n— ' + d[3] + '\n(تقویم، Developed by SMAA)'; }
  function paintDuas() {
    var cats = Object.keys(DCATS).concat(['fav']);
    $('#dTopics').innerHTML = cats.map(function (k) {
      return '<button data-dt="' + k + '" aria-pressed="' + (dst.cat === k) + '">' + (k === 'fav' ? 'پسندیدہ' : DCATS[k]) + '</button>';
    }).join('');
    var q = dst.q.trim(), out = [];
    DU.forEach(function (d, i) {
      if (dst.cat === 'fav' ? dfav.indexOf(i) < 0 : (dst.cat !== 'all' && d[0] !== dst.cat)) return;
      var b = duaBody(d);
      if (q && (b.ar + ' ' + b.ur + ' ' + d[3]).indexOf(q) < 0) return;
      out.push('<div class="hcard dcard"><div class="ht"><span>' + hEsc(DCATS[d[0]] || '') + '</span></div><div class="har">' + hEsc(b.ar) + '</div><div class="hur">' + hEsc(b.ur) + '</div><div class="hs">' + hEsc(d[3]) + '</div>' +
        '<div class="hact"><button data-dcopy="' + i + '">نقل کریں</button><button data-dshare="' + i + '">شیئر</button><button data-dfav="' + i + '" aria-pressed="' + (dfav.indexOf(i) >= 0) + '">پسندیدہ</button></div></div>');
    });
    $('#dCount').textContent = '(' + ur(out.length) + ')';
    $('#dList').innerHTML = out.join('') || '<p class="hnote">کوئی دعا نہیں ملی۔</p>';
  }
  function openDuas() { dst = { cat: 'all', q: '' }; $('#dSearch').value = ''; $('#duas').hidden = false; paintDuas(); $('#dList').scrollTop = 0; }
  $('#dBack').addEventListener('click', function () { $('#duas').hidden = true; });
  $('#dSearch').addEventListener('input', function () { dst.q = this.value; paintDuas(); });
  $('#duas').addEventListener('click', function (e) {
    var t = e.target.closest('[data-dt]');
    if (t) { dst.cat = t.dataset.dt; paintDuas(); return; }
    t = e.target.closest('[data-dfav]');
    if (t) { var i = +t.dataset.dfav, p = dfav.indexOf(i); if (p >= 0) dfav.splice(p, 1); else dfav.push(i); store('dfav', dfav); paintDuas(); return; }
    t = e.target.closest('[data-dcopy]');
    if (t) { var tx = duaShareText(DU[+t.dataset.dcopy]); if (navigator.clipboard) navigator.clipboard.writeText(tx).then(function () { toast('نقل کر لی گئی'); }).catch(function () { toast('نقل نہیں ہو سکی'); }); return; }
    t = e.target.closest('[data-dshare]');
    if (t) {
      var text = duaShareText(DU[+t.dataset.dshare]);
      if (navigator.share) navigator.share({ text: text }).catch(function () { /* cancelled */ });
      else if (navigator.clipboard) navigator.clipboard.writeText(text).then(function () { toast('نقل کر لی گئی'); }).catch(function () { toast('شیئر نہیں ہو سکا'); });
    }
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-duas]')) openDuas(); });

  /* ---------- kutub khana: books read in the app (kutub.js) first, then links to books that are still under copyright ---------- */
  var BK = window.BOOKS || [], BCATS = window.BOOK_CATS || {}, bst = { cat: 'all', q: '' }, bfav = store('bfav') || [];
  function bookCard(b, i) {
    return '<div class="hcard"><div class="bk"><div class="bt"><b>' + hEsc(b[1]) + '</b>' + (b[2] ? '<small>' + hEsc(b[2]) + '</small>' : '') + '</div><a class="rd" href="' + hEsc(b[3]) + '" target="_blank" rel="noopener">ویب پر</a></div>' +
      '<div class="hact"><button data-bfav="' + i + '" aria-pressed="' + (bfav.indexOf(i) >= 0) + '">پسندیدہ</button></div></div>';
  }
  function paintBooks() {
    $('#bkTopics').innerHTML = Object.keys(BCATS).concat(['fav']).map(function (k) {
      return '<button data-bt="' + k + '" aria-pressed="' + (bst.cat === k) + '">' + (k === 'fav' ? 'پسندیدہ' : BCATS[k]) + '</button>';
    }).join('');
    var q = bst.q.trim(), html = '', n = 0, lastCat = '';
    var groups = bst.cat === 'all' || bst.cat === 'fav' || q;
    var sh = window.TaqweemKutub && (bst.cat === 'all' || bst.cat === 'had') ? TaqweemKutub.shelf(q) : { n: 0, html: '' };
    BK.forEach(function (b, i) {
      if (sh.html !== undefined && b[4] && bst.cat !== 'fav' && window.TaqweemKutub) return; /* the whole book is in the app */
      if (bst.cat === 'fav' ? bfav.indexOf(i) < 0 : (bst.cat !== 'all' && b[0] !== bst.cat)) return;
      if (q && (b[1] + ' ' + b[2] + ' ' + (window.BOOK_AUTH[b[0]] || '')).indexOf(q) < 0) return;
      if (groups && b[0] !== lastCat) { lastCat = b[0]; html += '<h2 class="bkh">' + hEsc(window.BOOK_AUTH[b[0]] || '') + '</h2>'; }
      html += bookCard(b, i); n++;
    });
    $('#bkCount').textContent = '(' + ur(n + sh.n) + ')';
    if (html) html = '<details class="kweb"' + (sh.n ? '' : ' open') + '><summary>ویب سائٹ پر کھلنے والی کتابیں (' + ur(n) + ')</summary><p class="hnote">ان کتابوں کے حقوق محفوظ ہیں، اس لیے ان کا متن ایپ میں نہیں رکھا جا سکتا۔ یہ Rekhta کی ویب سائٹ پر کھلتی ہیں۔</p>' + html + '</details>';
    $('#bkList').innerHTML = (sh.html + html || '<p class="hnote">کوئی کتاب نہیں ملی۔</p>') + (sh.n ? '<p class="hnote">کتاب ایپ کے اندر ہی کھلتی ہے۔ پہلی بار انٹرنیٹ چاہیے؛ حدیث کا جو باب کھل جائے وہ فون میں رہتا ہے۔</p>' : '');
  }
  function openBooks() { bst = { cat: 'all', q: '' }; $('#bkSearch').value = ''; $('#books').hidden = false; paintBooks(); $('#bkList').scrollTop = 0; }
  $('#bkBack').addEventListener('click', function () { $('#books').hidden = true; });
  $('#bkSearch').addEventListener('input', function () { bst.q = this.value; paintBooks(); });
  $('#books').addEventListener('click', function (e) {
    var t = e.target.closest('[data-bt]');
    if (t) { bst.cat = t.dataset.bt; paintBooks(); return; }
    t = e.target.closest('[data-bfav]');
    if (t) { var i = +t.dataset.bfav, p = bfav.indexOf(i); if (p >= 0) bfav.splice(p, 1); else bfav.push(i); store('bfav', bfav); paintBooks(); }
  });
  document.addEventListener('click', function (e) { if (e.target.closest('[data-books]')) openBooks(); });

  /* ---------- after-prayer adhkar ---------- */
  var AS = window.AFTER_SALAH || [], asCount = [];
  function openAfterSalah() {
    asCount = AS.map(function () { return 0; });
    $('#aList').innerHTML = AS.map(function (d, i) {
      var b = duaBody([0, d[0], d[1], d[3], d[4]]);
      return '<div class="hcard"><div class="har">' + hEsc(b.ar) + '</div><div class="hur">' + hEsc(b.ur) + '</div><div class="hs">' + hEsc(d[3]) + '</div>' +
        (d[2] > 1 ? '<button class="acount" data-ai="' + i + '" data-done="0">' + ur(0) + ' / ' + ur(d[2]) + '</button>' : '') + '</div>';
    }).join('') + '<p class="hnote">اللہ قبول فرمائے۔</p>';
    $('#asalah').hidden = false; $('#aList').scrollTop = 0;
  }
  $('#aBack').addEventListener('click', function () { $('#asalah').hidden = true; });
  $('#aList').addEventListener('click', function (e) {
    var t = e.target.closest('[data-ai]'); if (!t) return;
    var i = +t.dataset.ai, max = AS[i][2];
    if (asCount[i] < max) asCount[i]++;
    t.textContent = ur(asCount[i]) + ' / ' + ur(max);
    if (asCount[i] >= max) { t.dataset.done = '1'; t.textContent += ' ✓'; }
    try { if (navigator.vibrate) navigator.vibrate(asCount[i] >= max ? 60 : 10); } catch (x) { /* ignore */ }
  });

  /* ---------- "did you pray?" check-in before each prayer time ends ---------- */
  function chkMin() { var m = +store('chkmin'); return m >= 5 ? m : 30; }
  function prayerWindow(i, date) {
    var t = dayTimes(date); if (!t) return null;
    var k = REM_KEYS[i], end;
    if (k === 'fajr') end = t.sunrise;
    else if (k === 'dhuhr') end = t.asr;
    else if (k === 'asr') end = t.maghrib;
    else if (k === 'maghrib') end = t.isha;
    else { var nx = dayTimes(new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1)); if (!nx) return null; end = new Date((t.maghrib.getTime() + nx.fajr.getTime()) / 2); }
    var start = t[k], at = new Date(end.getTime() - chkMin() * 60000);
    if (at.getTime() < start.getTime() + 10 * 60000) at = new Date(start.getTime() + 10 * 60000);
    return { start: start, end: end, at: at };
  }
  function dkOf(date) { return Core.dateKey(date.getFullYear(), date.getMonth() + 1, date.getDate()); }
  function chkId(i, date) { return 2000 + (Core.dayNumOf(date.getFullYear(), date.getMonth() + 1, date.getDate()) % 100) * 10 + i; }
  function leftText(ms) { var m = Math.max(1, Math.round(ms / 60000)); return m >= 60 ? ur(Math.floor(m / 60)) + ' گھنٹے ' + (m % 60 ? ur(m % 60) + ' منٹ' : '') : ur(m) + ' منٹ'; }

  function chkList() {
    var now = new Date(), list = [];
    for (var d = 0; d < 7; d++) {
      var date = new Date(now.getFullYear(), now.getMonth(), now.getDate() + d), dk = dkOf(date);
      REM_KEYS.forEach(function (k, i) {
        var w = prayerWindow(i, date);
        if (!w || w.at <= now) return;
        if (d === 0 && (trk[dk] || 0) & (1 << i)) return;
        list.push({ id: chkId(i, date), title: 'کیا آپ نے ' + prayerLabel(k, w.start) + ' کی نماز ادا کر لی؟', body: 'وقت ختم ہونے میں تقریباً ' + leftText(w.end - w.at) + ' باقی ہیں', channelId: 'prayerchk', actionTypeId: 'PRAYERCHK', extra: { k: i, dk: dk }, schedule: { at: w.at, allowWhileIdle: true } });
      });
    }
    return list;
  }
  function cancelChk(i, date) {
    var LN = nativeLN(); if (!LN) return;
    try { LN.cancel({ notifications: [{ id: chkId(i, date) }, { id: 4000 + i }] }).catch(function () { /* ignore */ }); } catch (e) { /* ignore */ }
  }
  var chkSnooze = {}, chkDismiss = {}, chkNow = null, chkCount = {};
  function markPrayer(i, dk) {
    trk[dk] = (trk[dk] || 0) | (1 << i);
    var keys = Object.keys(trk).sort();
    while (keys.length > 120) delete trk[keys.shift()];
    store('trk', trk); paintTrk();
    var p = dk.split('-'); cancelChk(i, new Date(+p[0], +p[1] - 1, +p[2]));
  }
  function snoozeChk(i, dk, minutes) {
    var p = dk.split('-'), date = new Date(+p[0], +p[1] - 1, +p[2]), w = prayerWindow(i, date), key = dk + '#' + i, now = Date.now();
    chkCount[key] = (chkCount[key] || 0) + 1;
    var at = now + minutes * 60000;
    if (!w || chkCount[key] > 3 || at > w.end.getTime() - 3 * 60000) { chkSnooze[key] = Infinity; toast('اللہ توفیق دے'); return; }
    chkSnooze[key] = at;
    toast(ur(minutes) + ' منٹ بعد دوبارہ یاد دلاؤں گا');
    var LN = nativeLN();
    if (LN) LN.schedule({ notifications: [{ id: 4000 + i, title: 'کیا آپ نے ' + prayerLabel(REM_KEYS[i], w.start) + ' کی نماز ادا کر لی؟', body: 'وقت ختم ہونے میں ' + leftText(w.end.getTime() - at) + ' باقی ہیں', channelId: 'prayerchk', actionTypeId: 'PRAYERCHK', extra: { k: i, dk: dk }, schedule: { at: new Date(at), allowWhileIdle: true } }] }).catch(function () { /* ignore */ });
  }
  function showChk(i, dk) {
    var p = dk.split('-'), date = new Date(+p[0], +p[1] - 1, +p[2]), w = prayerWindow(i, date); if (!w) return;
    chkNow = { i: i, dk: dk };
    $('#chkT').textContent = 'کیا آپ نے ' + prayerLabel(REM_KEYS[i], w.start) + ' کی نماز ادا کر لی؟';
    var left = w.end.getTime() - Date.now(), c = clock(w.end);
    $('#chkS').textContent = (left > 0 ? 'وقت ختم ہونے میں ' + leftText(left) + ' باقی ہیں' : 'وقت ختم ہو چکا ہے') + ' (' + c.t + ' ' + c.p + ')';
    $('#chk').hidden = false;
  }
  function checkDue() {
    if (!store('chk') || !$('#chk').hidden) return;
    var now = new Date(), dk = dkOf(now), hit = -1;
    REM_KEYS.forEach(function (k, i) {
      var w = prayerWindow(i, now), key = dk + '#' + i;
      if (!w || (trk[dk] || 0) & (1 << i) || chkDismiss[key]) return;
      if (now >= w.at && now < w.end && (chkSnooze[key] || 0) <= now.getTime()) hit = i;
    });
    if (hit >= 0) showChk(hit, dk);
  }
  function chkAnswer(act) {
    var c = chkNow; $('#chk').hidden = true; if (!c) return;
    if (act === 'yes') {
      markPrayer(c.i, c.dk); toast('ماشاء اللہ، اللہ قبول فرمائے');
      if (store('chkad') !== false) openAfterSalah();
    } else if (act === 'no') snoozeChk(c.i, c.dk, 20);
    else if (act === 'later') snoozeChk(c.i, c.dk, 10);
    else chkDismiss[c.dk + '#' + c.i] = true;
    chkNow = null;
  }
  $('#chkYes').addEventListener('click', function () { chkAnswer('yes'); });
  $('#chkNo').addEventListener('click', function () { chkAnswer('no'); });
  $('#chkLater').addEventListener('click', function () { chkAnswer('later'); });
  $('#chkClose').addEventListener('click', function () { chkAnswer('close'); });
  setInterval(checkDue, 30000);
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'visible') setTimeout(checkDue, 500); });

  function setupChk() {
    var LN = nativeLN(), btn = $('#chkBtn'), sel = $('#chkMin'), ad = $('#chkAdhkar');
    function paint() { var on = !!store('chk'); btn.setAttribute('aria-pressed', String(on)); btn.textContent = on ? 'چالو' : 'بند'; sel.value = String(chkMin()); var a = store('chkad') !== false; ad.setAttribute('aria-pressed', String(a)); ad.textContent = a ? 'آن' : 'بند'; }
    $('#chkRow').hidden = false; paint();
    btn.addEventListener('click', function () {
      if (store('chk')) { store('chk', false); paint(); scheduleReminders(); toast('یاد دہانی بند کر دی'); return; }
      function on() { store('chk', true); paint(); scheduleReminders(); toast('وقت ختم ہونے سے پہلے پوچھوں گا'); checkDue(); }
      if (!LN) return on();
      LN.requestPermissions().then(function (r) { if (r && r.display === 'granted') on(); else { store('chk', true); paint(); toast('نوٹیفکیشن کی اجازت نہیں ملی، صرف ایپ کھلنے پر پوچھوں گا'); } }).catch(function () { toast('چالو نہیں ہو سکا'); });
    });
    sel.addEventListener('change', function () { store('chkmin', +sel.value); scheduleReminders(); });
    ad.addEventListener('click', function () { store('chkad', store('chkad') === false); paint(); });
    if (LN && LN.registerActionTypes) {
      LN.registerActionTypes({ types: [{ id: 'PRAYERCHK', actions: [{ id: 'yes', title: 'جی ادا کر لی' }, { id: 'no', title: 'ابھی نہیں' }, { id: 'later', title: '10 منٹ بعد' }] }] }).catch(function () { /* ignore */ });
      LN.addListener('localNotificationActionPerformed', function (ev) {
        var ex = ev && ev.notification && ev.notification.extra; if (!ex || ex.k == null || !ex.dk) return;
        if (ev.actionId === 'yes') { markPrayer(+ex.k, ex.dk); toast('ماشاء اللہ، اللہ قبول فرمائے'); if (store('chkad') !== false) openAfterSalah(); }
        else if (ev.actionId === 'no') snoozeChk(+ex.k, ex.dk, 20);
        else if (ev.actionId === 'later') snoozeChk(+ex.k, ex.dk, 10);
        else if (!((trk[ex.dk] || 0) & (1 << +ex.k))) showChk(+ex.k, ex.dk);
      });
    }
  }
  window.chkTest = { prayerWindow: prayerWindow, showChk: showChk, checkDue: checkDue, openAfterSalah: openAfterSalah, openDuas: openDuas, openBooks: openBooks, chkList: chkList };

  /* ---------- start ---------- */
  var last = store('last');
  if (last && last >= 1 && last <= 114) $('#playFirstTxt').textContent = 'سورۃ ' + SURAHS[last - 1][0] + ' سے جاری رکھیں';
  $$('.locname').forEach(function (el) { el.textContent = state.loc.name; });
  renderQibla();
  initCompass();
  setupReminders(); setupRemTimes();
  setupFastReminders();
  setupChk();
  setupAzan();
  applyLook();
  renderFavChips();
  updatePlayUI();
  showTab('home');
  window.TQ_LOCATE = function () { if (state.loc.src === 'default') locate(true); }; /* asked after the introduction, not on top of it */
  window.TQ_READY = true;
  if (window.TQ_SHOWN) window.requestAnimationFrame(function () { window.requestAnimationFrame(window.TQ_SHOWN); });

  setTimeout(checkDue, 2600);
  setTimeout(function () {
    var s = $('#splash');
    s.classList.add('gone');
    setTimeout(function () { s.remove(); }, 700);
  }, 350);

  if (!window.SMAA_BUILD && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register('sw.js').catch(function () { /* offline cache unavailable */ });
  }
})();
