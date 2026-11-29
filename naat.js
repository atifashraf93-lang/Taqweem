/* Naat and salam: classical texts whose authors died long ago (public domain). Arabic items include an Urdu meaning.
   To add a recording, put the mp3 in the naat/ folder and set audio: 'naat/<file>.mp3' on the entry. */
window.NAATS = [
  { id: 'mustafa', t: 'مصطفیٰ جانِ رحمت پہ لاکھوں سلام', poet: 'امام احمد رضا خان بریلوی', kind: 'سلام', audio: null, v: [
    ['مصطفیٰ جانِ رحمت پہ لاکھوں سلام', 'شمعِ بزمِ ہدایت پہ لاکھوں سلام'],
    ['شہریارِ ارم تاجدارِ حرم', 'نوبہارِ شفاعت پہ لاکھوں سلام'],
    ['وہ دہن جس کی ہر بات وحیِ خدا', 'چشمۂ علم و حکمت پہ لاکھوں سلام'],
    ['جس کے ماتھے شفاعت کا سہرا رہا', 'اس جبینِ سعادت پہ لاکھوں سلام'],
    ['جس طرف اٹھ گئی دم میں دم آ گیا', 'اس نگاہِ عنایت پہ لاکھوں سلام'],
    ['کل جہاں ملک اور جو کی روٹی غذا', 'اس شکمِ قناعت پہ لاکھوں سلام']
  ] },
  { id: 'lam-yati', t: 'لم یات نظیرک فی نظر', poet: 'امام احمد رضا خان بریلوی', kind: 'نعت', audio: null, v: [
    ['لَمْ یَاتِ نَظِیْرُکَ فِیْ نَظَرٍ مِثْلِ تو نہ شد پیدا جانا', 'جگ راج کو تاج تورے سر سوہے تجھ کو شہ دوسرا جانا'],
    ['اَلْبَحْرُ عَلَا وَالْمَوْجُ طَغٰی من بے کس و طوفاں ہوش ربا', 'منجدھار میں ہوں بگڑی ہے ہوا موری نیا پار لگا جانا']
  ] },
  { id: 'hali', t: 'وہ نبیوں میں رحمت لقب پانے والا', poet: 'الطاف حسین حالیؔ', kind: 'نعت', audio: null, v: [
    ['وہ نبیوں میں رحمت لقب پانے والا', 'مرادیں غریبوں کی بر لانے والا'],
    ['مصیبت میں غیروں کے کام آنے والا', 'وہ اپنے پرائے کا غم کھانے والا'],
    ['فقیروں کا ملجا ضعیفوں کا ماویٰ', 'یتیموں کا والی غلاموں کا مولیٰ']
  ] },
  { id: 'iqbal', t: 'وہ دانائے سبل، ختم الرسل', poet: 'علامہ محمد اقبالؔ', kind: 'نعتیہ اشعار', audio: null, v: [
    ['وہ دانائے سبل، ختم الرسل، مولائے کل جس نے', 'غبارِ راہ کو بخشا فروغِ وادیٔ سینا'],
    ['نگاہِ عشق و مستی میں وہی اول، وہی آخر', 'وہی قرآں، وہی فرقاں، وہی یٰسیں، وہی طٰہٰ']
  ] },
  { id: 'hassan', t: 'وَأَحْسَنُ مِنْكَ لَمْ تَرَ قَطُّ عَيْنِي', poet: 'حضرت حسان بن ثابت رضی اللہ عنہ', kind: 'نعت (عربی)', audio: null, v: [
    ['وَأَحْسَنُ مِنْكَ لَمْ تَرَ قَطُّ عَيْنِي', 'وَأَجْمَلُ مِنْكَ لَمْ تَلِدِ النِّسَاءُ'],
    ['خُلِقْتَ مُبَرَّأً مِنْ كُلِّ عَيْبٍ', 'كَأَنَّكَ قَدْ خُلِقْتَ كَمَا تَشَاءُ']
  ], m: ['آپ ﷺ سے حسین تر کو میری آنکھ نے کبھی نہیں دیکھا، اور آپ ﷺ سے زیادہ جمیل کو کسی ماں نے نہیں جنا۔', 'آپ ﷺ ہر عیب سے پاک پیدا کیے گئے، گویا آپ ﷺ کو ویسا ہی بنایا گیا جیسا آپ نے چاہا۔'] },
  { id: 'burda', t: 'مَوْلَايَ صَلِّ وَسَلِّمْ (قصیدہ بردہ سے)', poet: 'امام بوصیریؒ', kind: 'قصیدہ (عربی)', audio: null, v: [
    ['مَوْلَايَ صَلِّ وَسَلِّمْ دَائِمًا أَبَدًا', 'عَلَى حَبِيبِكَ خَيْرِ الْخَلْقِ كُلِّهِمِ'],
    ['مُحَمَّدٌ سَيِّدُ الْكَوْنَيْنِ وَالثَّقَلَيْنِ', 'وَالْفَرِيقَيْنِ مِنْ عُرْبٍ وَمِنْ عَجَمِ'],
    ['هُوَ الْحَبِيبُ الَّذِي تُرْجَى شَفَاعَتُهُ', 'لِكُلِّ هَوْلٍ مِنَ الْأَهْوَالِ مُقْتَحِمِ']
  ], m: ['اے میرے مولا! اپنے حبیب ﷺ پر ہمیشہ درود و سلام بھیجتا رہ، جو تمام مخلوق میں بہترین ہیں۔', 'محمد ﷺ دونوں جہانوں، جن و انس اور عرب و عجم کے سردار ہیں۔', 'وہی حبیب ہیں جن کی شفاعت کی ہر مشکل گھڑی میں امید رکھی جاتی ہے۔'] },
  { id: 'tala', t: 'طَلَعَ الْبَدْرُ عَلَيْنَا', poet: 'اہلِ مدینہ کا استقبالی کلام', kind: 'نعت (عربی)', audio: null, v: [
    ['طَلَعَ الْبَدْرُ عَلَيْنَا', 'مِنْ ثَنِيَّاتِ الْوَدَاعِ'],
    ['وَجَبَ الشُّكْرُ عَلَيْنَا', 'مَا دَعَا لِلَّهِ دَاعِ'],
    ['أَيُّهَا الْمَبْعُوثُ فِينَا', 'جِئْتَ بِالْأَمْرِ الْمُطَاعِ']
  ], m: ['ہم پر وداع کی گھاٹیوں سے چودھویں کا چاند طلوع ہوا۔', 'ہم پر شکر واجب ہے جب تک اللہ کو پکارنے والا کوئی پکارتا رہے۔', 'اے ہم میں بھیجے گئے رسول! آپ ایسا حکم لائے جس کی اطاعت کی جاتی ہے۔'] },
  { id: 'salat', t: 'الصلاۃ والسلام علیک', poet: 'مشہور سلام', kind: 'سلام (عربی)', audio: null, v: [
    ['الصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا رَسُولَ اللَّهِ', 'الصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا حَبِيبَ اللَّهِ']
  ], m: ['اے اللہ کے رسول ﷺ! آپ پر درود و سلام ہو، اے اللہ کے حبیب ﷺ! آپ پر درود و سلام ہو۔'] },
  { id: 'habib', t: 'اے حبیبِ خدا', poet: '', kind: 'نعت', audio: 'naat/habib.ogg', v: [] },
  { id: 'aankh', t: 'آنکھ اٹھے تیرے لیے', poet: '', kind: 'نعت', audio: 'naat/aankh.ogg', v: [] },
  { id: 'azan', t: 'آتی ہے ہر اذاں سے', poet: '', kind: 'نعت', audio: 'naat/azan.ogg', v: [] },
  { id: 'makkah', t: 'مکہ میں ہے دل', poet: 'مظفر وارثی', kind: 'نعت', audio: 'naat/makkah.ogg', v: [] },
  { id: 'haq', t: 'حق موجود محمد ﷺ', poet: 'مظفر وارثی', kind: 'نعت', audio: 'naat/haq.ogg', v: [] },
  { id: 'hayya', t: 'حیّ علیٰ خیر العمل', poet: 'مظفر وارثی', kind: 'نعت', audio: 'naat/hayya.ogg', v: [] },
  { id: 'ilm', t: 'علمِ محمد ﷺ عدلِ محمد ﷺ', poet: 'مظفر وارثی', kind: 'نعت', audio: 'naat/ilm.ogg', v: [] },
  { id: 'chale', t: 'چلے نہ ایمان ایک قدم', poet: 'مظفر وارثی', kind: 'نعت', audio: 'naat/chale.ogg', v: [] },
  { id: 'jehal', t: 'Jehal Ka Sar Dare Iblak', poet: 'مظفر وارثی', kind: 'نعت', audio: 'naat/jehal.ogg', v: [] },
  { id: 'huzoor', t: 'حضور ایسا کوئی انتظام ہو جائے', poet: 'قاری وحید ظفر قاسمی', kind: 'نعت', audio: 'naat/huzoor.ogg', v: [] },
  { id: 'faslon', t: 'فاصلوں کو تکلف ہے ہم سے اگر', poet: 'قاری وحید ظفر قاسمی', kind: 'نعت', audio: 'naat/faslon.ogg', v: [] },
  { id: 'zahe', t: 'زہے مقدر حضور حق سے', poet: 'قاری وحید ظفر قاسمی', kind: 'نعت', audio: 'naat/zahe.ogg', v: [] },
  /* streamed from the Drive folder (shared by link); the title can be changed later */
  { id: 'drv-naat2', t: 'نعت ۲', poet: '', kind: 'نعت', audio: 'https://drive.usercontent.google.com/download?id=1Iq_-2MBpKLgY3Qv6mZH70r7TA9YoL-P5&export=download', drive: true, v: [] },
  { id: 'drv-naat3', t: 'نعت ۳', poet: '', kind: 'نعت', audio: 'https://drive.usercontent.google.com/download?id=17bQ_szE_T6cCe-Qfi0lp7BcmR6vSdhDL&export=download', drive: true, v: [] },
  { id: 'drv-naat4', t: 'نعت ۴', poet: '', kind: 'نعت', audio: 'https://drive.usercontent.google.com/download?id=1JmoMCwXJNtlAsnR1aMYyRMg8snz5G95-&export=download', drive: true, v: [] },
  { id: 'drv-naat5', t: 'نعت ۵', poet: '', kind: 'نعت', audio: 'https://drive.usercontent.google.com/download?id=1rg5eU_gfGJ93CnvOfVGaDSAAud8hOaY6&export=download', drive: true, v: [] },
  { id: 'drv-naat6', t: 'نعت ۶', poet: '', kind: 'نعت', audio: 'https://drive.usercontent.google.com/download?id=1G65fKJOTlyl-xLlfUDvuLJ8lrTl4uqnE&export=download', drive: true, v: [] },
  { id: 'drv-naat7', t: 'نعت ۷', poet: '', kind: 'نعت', audio: 'https://drive.usercontent.google.com/download?id=1DR5gOM9h5GLtEAwmIYZQPpwyHNO-BrKH&export=download', drive: true, v: [] },
  { id: 'hamd1', t: 'اے خدا ذات کا اپنی', poet: 'مظفر وارثی', kind: 'حمد', audio: 'naat/hamd1.ogg', v: [] },
  { id: 'hamd2', t: 'اے ہمارے خدا تو ہے', poet: 'مظفر وارثی', kind: 'حمد', audio: 'naat/hamd2.ogg', v: [] },
  { id: 'hamd3', t: 'اے خدا اے خدا', poet: 'مظفر وارثی', kind: 'حمد', audio: 'naat/hamd3.ogg', v: [] }
];
