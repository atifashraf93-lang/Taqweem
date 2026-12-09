/* Taqweem: Asma ul Husna, the 99 Names of Allah (order of Jami at-Tirmidhi 3507).
   Arabic, transliteration, English and Urdu meaning; mark names as learned. */
(function () {
  'use strict';
  var N = [
    ['الرَّحْمَٰنُ', 'Ar-Rahman', 'The Most Merciful', 'نہایت مہربان'],
    ['الرَّحِيمُ', 'Ar-Raheem', 'The Especially Merciful', 'بے حد رحم فرمانے والا'],
    ['الْمَلِكُ', 'Al-Malik', 'The King', 'حقیقی بادشاہ'],
    ['الْقُدُّوسُ', 'Al-Quddus', 'The Most Holy', 'ہر عیب سے پاک'],
    ['السَّلَامُ', 'As-Salam', 'The Source of Peace', 'سلامتی دینے والا'],
    ['الْمُؤْمِنُ', 'Al-Mu\'min', 'The Giver of Security', 'امن دینے والا'],
    ['الْمُهَيْمِنُ', 'Al-Muhaymin', 'The Guardian', 'نگہبان'],
    ['الْعَزِيزُ', 'Al-Aziz', 'The Almighty', 'سب پر غالب، عزت والا'],
    ['الْجَبَّارُ', 'Al-Jabbar', 'The Compeller', 'زبردست، ٹوٹے کو جوڑنے والا'],
    ['الْمُتَكَبِّرُ', 'Al-Mutakabbir', 'The Supreme in Greatness', 'بڑائی والا'],
    ['الْخَالِقُ', 'Al-Khaliq', 'The Creator', 'پیدا کرنے والا'],
    ['الْبَارِئُ', 'Al-Bari', 'The Maker', 'ٹھیک ٹھیک بنانے والا'],
    ['الْمُصَوِّرُ', 'Al-Musawwir', 'The Fashioner of Forms', 'صورت گری کرنے والا'],
    ['الْغَفَّارُ', 'Al-Ghaffar', 'The Ever-Forgiving', 'بار بار بخشنے والا'],
    ['الْقَهَّارُ', 'Al-Qahhar', 'The Subduer', 'سب کو قابو میں رکھنے والا'],
    ['الْوَهَّابُ', 'Al-Wahhab', 'The Bestower', 'بے حساب عطا کرنے والا'],
    ['الرَّزَّاقُ', 'Ar-Razzaq', 'The Provider', 'رزق دینے والا'],
    ['الْفَتَّاحُ', 'Al-Fattah', 'The Opener', 'رحمت کے دروازے کھولنے والا'],
    ['الْعَلِيمُ', 'Al-Aleem', 'The All-Knowing', 'سب کچھ جاننے والا'],
    ['الْقَابِضُ', 'Al-Qabid', 'The Withholder', 'روزی تنگ کرنے والا'],
    ['الْبَاسِطُ', 'Al-Basit', 'The Extender', 'روزی کشادہ کرنے والا'],
    ['الْخَافِضُ', 'Al-Khafid', 'The Abaser', 'پست کرنے والا'],
    ['الرَّافِعُ', 'Ar-Rafi', 'The Exalter', 'بلند کرنے والا'],
    ['الْمُعِزُّ', 'Al-Mu\'izz', 'The Giver of Honour', 'عزت دینے والا'],
    ['الْمُذِلُّ', 'Al-Mudhill', 'The Giver of Disgrace', 'ذلت دینے والا'],
    ['السَّمِيعُ', 'As-Samee', 'The All-Hearing', 'سب کچھ سننے والا'],
    ['الْبَصِيرُ', 'Al-Baseer', 'The All-Seeing', 'سب کچھ دیکھنے والا'],
    ['الْحَكَمُ', 'Al-Hakam', 'The Judge', 'فیصلہ کرنے والا'],
    ['الْعَدْلُ', 'Al-Adl', 'The Utterly Just', 'سراپا انصاف'],
    ['اللَّطِيفُ', 'Al-Lateef', 'The Subtle, the Kind', 'باریک بین، لطف فرمانے والا'],
    ['الْخَبِيرُ', 'Al-Khabeer', 'The All-Aware', 'ہر بات کی خبر رکھنے والا'],
    ['الْحَلِيمُ', 'Al-Haleem', 'The Forbearing', 'بردبار'],
    ['الْعَظِيمُ', 'Al-Azeem', 'The Magnificent', 'عظمت والا'],
    ['الْغَفُورُ', 'Al-Ghafoor', 'The All-Forgiving', 'بہت بخشنے والا'],
    ['الشَّكُورُ', 'Ash-Shakoor', 'The Most Appreciative', 'قدر دان'],
    ['الْعَلِيُّ', 'Al-Aliyy', 'The Most High', 'بلند و برتر'],
    ['الْكَبِيرُ', 'Al-Kabeer', 'The Most Great', 'سب سے بڑا'],
    ['الْحَفِيظُ', 'Al-Hafeez', 'The Preserver', 'حفاظت کرنے والا'],
    ['الْمُقِيتُ', 'Al-Muqeet', 'The Sustainer', 'سب کو روزی پہنچانے والا'],
    ['الْحَسِيبُ', 'Al-Haseeb', 'The Reckoner', 'حساب لینے والا، کافی'],
    ['الْجَلِيلُ', 'Al-Jaleel', 'The Majestic', 'جلال والا'],
    ['الْكَرِيمُ', 'Al-Kareem', 'The Most Generous', 'بڑا کرم کرنے والا'],
    ['الرَّقِيبُ', 'Ar-Raqeeb', 'The Watchful', 'نگرانی کرنے والا'],
    ['الْمُجِيبُ', 'Al-Mujeeb', 'The Responsive', 'دعائیں قبول کرنے والا'],
    ['الْوَاسِعُ', 'Al-Wasi', 'The All-Encompassing', 'وسعت والا'],
    ['الْحَكِيمُ', 'Al-Hakeem', 'The All-Wise', 'حکمت والا'],
    ['الْوَدُودُ', 'Al-Wadood', 'The Most Loving', 'بہت محبت کرنے والا'],
    ['الْمَجِيدُ', 'Al-Majeed', 'The Most Glorious', 'بزرگی و شان والا'],
    ['الْبَاعِثُ', 'Al-Ba\'ith', 'The Resurrector', 'مُردوں کو اٹھانے والا'],
    ['الشَّهِيدُ', 'Ash-Shaheed', 'The Witness', 'ہر چیز پر گواہ'],
    ['الْحَقُّ', 'Al-Haqq', 'The Truth', 'حق، سچا'],
    ['الْوَكِيلُ', 'Al-Wakeel', 'The Trustee', 'کارساز'],
    ['الْقَوِيُّ', 'Al-Qawiyy', 'The All-Strong', 'بڑی قوت والا'],
    ['الْمَتِينُ', 'Al-Mateen', 'The Firm', 'نہایت مضبوط'],
    ['الْوَلِيُّ', 'Al-Waliyy', 'The Protecting Friend', 'دوست اور مددگار'],
    ['الْحَمِيدُ', 'Al-Hameed', 'The Praiseworthy', 'ہر تعریف کے لائق'],
    ['الْمُحْصِي', 'Al-Muhsi', 'The Accounter', 'ہر چیز کا شمار رکھنے والا'],
    ['الْمُبْدِئُ', 'Al-Mubdi', 'The Originator', 'پہلی بار پیدا کرنے والا'],
    ['الْمُعِيدُ', 'Al-Mu\'eed', 'The Restorer', 'دوبارہ پیدا کرنے والا'],
    ['الْمُحْيِي', 'Al-Muhyi', 'The Giver of Life', 'زندگی دینے والا'],
    ['الْمُمِيتُ', 'Al-Mumeet', 'The Taker of Life', 'موت دینے والا'],
    ['الْحَيُّ', 'Al-Hayy', 'The Ever-Living', 'ہمیشہ زندہ'],
    ['الْقَيُّومُ', 'Al-Qayyum', 'The Self-Sustaining', 'سب کو قائم رکھنے والا'],
    ['الْوَاجِدُ', 'Al-Wajid', 'The Finder', 'ہر چیز پانے والا، جسے کوئی کمی نہیں'],
    ['الْمَاجِدُ', 'Al-Majid', 'The Noble', 'بزرگی والا'],
    ['الْوَاحِدُ', 'Al-Wahid', 'The One', 'ایک'],
    ['الْأَحَدُ', 'Al-Ahad', 'The Unique', 'یکتا'],
    ['الصَّمَدُ', 'As-Samad', 'The Eternal Refuge', 'بے نیاز، سب اس کے محتاج'],
    ['الْقَادِرُ', 'Al-Qadir', 'The All-Capable', 'قدرت والا'],
    ['الْمُقْتَدِرُ', 'Al-Muqtadir', 'The All-Powerful', 'کامل قدرت والا'],
    ['الْمُقَدِّمُ', 'Al-Muqaddim', 'The Expediter', 'آگے کرنے والا'],
    ['الْمُؤَخِّرُ', 'Al-Mu\'akhkhir', 'The Delayer', 'پیچھے کرنے والا'],
    ['الْأَوَّلُ', 'Al-Awwal', 'The First', 'سب سے پہلا'],
    ['الْآخِرُ', 'Al-Akhir', 'The Last', 'سب کے بعد رہنے والا'],
    ['الظَّاهِرُ', 'Az-Zahir', 'The Manifest', 'ظاہر'],
    ['الْبَاطِنُ', 'Al-Batin', 'The Hidden', 'پوشیدہ'],
    ['الْوَالِي', 'Al-Wali', 'The Governor', 'ہر چیز کا منتظم'],
    ['الْمُتَعَالِي', 'Al-Muta\'ali', 'The Self-Exalted', 'سب سے بلند'],
    ['الْبَرُّ', 'Al-Barr', 'The Source of Goodness', 'بڑا احسان کرنے والا'],
    ['التَّوَّابُ', 'At-Tawwab', 'The Accepter of Repentance', 'توبہ قبول کرنے والا'],
    ['الْمُنْتَقِمُ', 'Al-Muntaqim', 'The Avenger', 'بدلہ لینے والا'],
    ['الْعَفُوُّ', 'Al-Afuww', 'The Pardoner', 'بہت معاف کرنے والا'],
    ['الرَّءُوفُ', 'Ar-Ra\'oof', 'The Most Kind', 'نہایت شفیق'],
    ['مَالِكُ الْمُلْكِ', 'Malik-ul-Mulk', 'Owner of All Sovereignty', 'ساری بادشاہی کا مالک'],
    ['ذُو الْجَلَالِ وَالْإِكْرَامِ', 'Dhul-Jalali wal-Ikram', 'Lord of Majesty and Honour', 'جلال اور اکرام والا'],
    ['الْمُقْسِطُ', 'Al-Muqsit', 'The Equitable', 'انصاف کرنے والا'],
    ['الْجَامِعُ', 'Al-Jami', 'The Gatherer', 'سب کو جمع کرنے والا'],
    ['الْغَنِيُّ', 'Al-Ghaniyy', 'The Self-Sufficient', 'بے نیاز، غنی'],
    ['الْمُغْنِي', 'Al-Mughni', 'The Enricher', 'غنی کر دینے والا'],
    ['الْمَانِعُ', 'Al-Mani', 'The Preventer', 'روکنے والا'],
    ['الضَّارُّ', 'Ad-Darr', 'The Distresser', 'نقصان کا مالک'],
    ['النَّافِعُ', 'An-Nafi', 'The Benefactor', 'نفع پہنچانے والا'],
    ['النُّورُ', 'An-Noor', 'The Light', 'نور'],
    ['الْهَادِي', 'Al-Hadi', 'The Guide', 'ہدایت دینے والا'],
    ['الْبَدِيعُ', 'Al-Badee', 'The Incomparable Originator', 'بے مثال پیدا کرنے والا'],
    ['الْبَاقِي', 'Al-Baqi', 'The Everlasting', 'ہمیشہ باقی رہنے والا'],
    ['الْوَارِثُ', 'Al-Warith', 'The Inheritor', 'سب کا وارث'],
    ['الرَّشِيدُ', 'Ar-Rasheed', 'The Guide to the Right Path', 'سیدھی راہ دکھانے والا'],
    ['الصَّبُورُ', 'As-Saboor', 'The Most Patient', 'بڑا صبر کرنے والا']
  ];
  var DIG = '۰۱۲۳۴۵۶۷۸۹';
  function ur(n) { return String(n).replace(/\d/g, function (d) { return DIG[+d]; }); }
  function get() { try { return JSON.parse(localStorage.getItem('taqweem.names') || '{}') || {}; } catch (e) { return {}; } }
  function put(o) { try { localStorage.setItem('taqweem.names', JSON.stringify(o)); } catch (e) { /* ignore */ } }
  function norm(s) {
    return String(s || '').toLowerCase().replace(/[ً-ْٰـ'\-\s]/g, '')
      .replace(/[يى]/g, 'ی').replace(/ك/g, 'ک').replace(/[هة]/g, 'ہ').replace(/[أإآٱ]/g, 'ا');
  }
  function todayIdx() { var d = new Date(); return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % 99; }

  var ov = null, q = '', only = false;
  function card(n, i, learned) {
    return '<button class="aname' + (learned ? ' learned' : '') + '" data-ai="' + i + '"><em>' + ur(i + 1) + '</em><b>' + n[0] + '</b><i>' + n[1] + '</i><span>' + n[3] + '</span><small>' + n[2] + '</small></button>';
  }
  function paint() {
    var L = get(), done = Object.keys(L).length, t = todayIdx(), qq = norm(q);
    var list = N.map(function (n, i) { return [n, i]; }).filter(function (x) {
      if (only && !L[x[1]]) return false;
      return !qq || norm(x[0].join(' ')).indexOf(qq) >= 0 || String(x[1] + 1) === q.trim();
    });
    var grid = ov.querySelector('#anGrid');
    ov.querySelector('#anProg').innerHTML = '<i style="width:' + Math.round(done / 99 * 100) + '%"></i>';
    ov.querySelector('#anCount').textContent = ur(done) + ' / ۹۹ یاد کیے';
    grid.innerHTML = list.length ? list.map(function (x) { return card(x[0], x[1], L[x[1]]); }).join('') : '<div class="empty">کوئی نام نہیں ملا</div>';
    ov.querySelector('#anToday').innerHTML = '<small>آج کا اسم · Name of the day</small><b>' + N[t][0] + '</b><span>' + N[t][1] + ' — ' + N[t][3] + '</span>';
  }
  function detail(i) {
    var n = N[i], L = get(), d = ov.querySelector('#anDetail');
    d.innerHTML = '<div class="andet"><em>' + ur(i + 1) + ' / ۹۹</em><b>' + n[0] + '</b><i>' + n[1] + '</i><span>' + n[3] + '</span><small>' + n[2] + '</small>' +

      '<div class="andbtn"><button class="btn' + (L[i] ? ' ghost' : '') + '" data-alearn="' + i + '">' + (L[i] ? '✓ یاد ہے (ہٹائیں)' : 'یاد کر لیا') + '</button>' +
      '<button class="btn ghost" data-anav="' + ((i + 98) % 99) + '">‹ پچھلا</button><button class="btn ghost" data-anav="' + ((i + 1) % 99) + '">اگلا ›</button></div>' +
      '<button class="btn ghost" data-aclose style="margin-top:8px">بند کریں</button></div>';
    d.hidden = false;
  }
  function open() {
    if (!ov) {
      ov = document.createElement('div'); ov.id = 'xnames'; ov.className = 'xov';
      ov.innerHTML = '<button class="back" data-tb aria-label="واپس">→ واپس</button><div class="hl">' +
        '<h1 class="xh1">اسماء الحسنیٰ <small>The 99 Names of Allah</small></h1>' +
        '<p class="xp">رسول اللہ ﷺ نے فرمایا: اللہ کے ننانوے نام ہیں، جس نے انہیں یاد کیا وہ جنت میں داخل ہوگا۔ (بخاری، مسلم)</p>' +
        '<div class="antoday" id="anToday"></div>' +
        '<div class="xbar" id="anProg"><i></i></div><div class="ancount"><span id="anCount"></span><button class="chip" data-aonly aria-pressed="false">صرف یاد کیے</button></div>' +
        '<input id="anSearch" type="search" placeholder="تلاش کریں / Search (Rahman, رحیم, 17)" aria-label="نام تلاش کریں">' +
        '<div class="angrid" id="anGrid"></div></div><div class="andwrap" id="anDetail" hidden></div>';
      (document.getElementById('app') || document.body).appendChild(ov);
      ov.querySelector('#anSearch').addEventListener('input', function (e) { q = e.target.value; paint(); });
      ov.addEventListener('click', function (e) {
        var b;
        if (e.target.closest('[data-tb]')) { ov.hidden = true; return; }
        if (e.target.closest('[data-aclose]') || e.target.id === 'anDetail') { ov.querySelector('#anDetail').hidden = true; return; }
        if ((b = e.target.closest('[data-aonly]'))) { only = !only; b.setAttribute('aria-pressed', String(only)); paint(); return; }
        if ((b = e.target.closest('[data-alearn]'))) { var L = get(), i = +b.dataset.alearn; if (L[i]) delete L[i]; else L[i] = 1; put(L); paint(); detail(i); return; }
        if ((b = e.target.closest('[data-anav]'))) { detail(+b.dataset.anav); return; }
        if ((b = e.target.closest('[data-ai]'))) { detail(+b.dataset.ai); return; }
        if (e.target.closest('#anToday')) detail(todayIdx());
      });
    }
    q = ''; ov.querySelector('#anSearch').value = ''; ov.querySelector('#anDetail').hidden = true;
    paint(); ov.hidden = false;
  }
  document.addEventListener('click', function (e) { if (e.target.closest('[data-names]')) open(); });
  window.TaqweemNames = { open: open, list: N, todayIdx: todayIdx };
})();
