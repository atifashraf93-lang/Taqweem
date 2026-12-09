/* Taqweem: cities around the world, each with its own time zone and the prayer-time method used there.
   Loaded after data.js and before app.js; it extends TaqweemData.CITIES in place. */
(function () {
  'use strict';
  var D = window.TaqweemData;
  if (!D || !D.CITIES) return;

  var PK_EN = { 'کراچی': 'Karachi', 'لاہور': 'Lahore', 'اسلام آباد': 'Islamabad', 'راولپنڈی': 'Rawalpindi', 'فیصل آباد': 'Faisalabad', 'ملتان': 'Multan',
    'پشاور': 'Peshawar', 'کوئٹہ': 'Quetta', 'حیدرآباد': 'Hyderabad', 'گوجرانوالہ': 'Gujranwala', 'سیالکوٹ': 'Sialkot', 'سکھر': 'Sukkur' };
  D.CITIES.forEach(function (c) {
    if (!c.tz) c.tz = 'Asia/Karachi';
    if (!c.method) c.method = 'karachi';
    if (!c.en) c.en = PK_EN[c.name] || '';
    if (!c.cu) { c.cu = 'پاکستان'; c.ce = 'Pakistan'; }
  });

  /* [Urdu name, English name, country (Urdu), country (English), lat, lng, time zone, method] */
  var W = [
    ['مکہ مکرمہ', 'Makkah', 'سعودی عرب', 'Saudi Arabia', 21.4225, 39.8262, 'Asia/Riyadh', 'makkah'],
    ['مدینہ منورہ', 'Madinah', 'سعودی عرب', 'Saudi Arabia', 24.4672, 39.6112, 'Asia/Riyadh', 'makkah'],
    ['ریاض', 'Riyadh', 'سعودی عرب', 'Saudi Arabia', 24.7136, 46.6753, 'Asia/Riyadh', 'makkah'],
    ['جدہ', 'Jeddah', 'سعودی عرب', 'Saudi Arabia', 21.4858, 39.1925, 'Asia/Riyadh', 'makkah'],
    ['دمام', 'Dammam', 'سعودی عرب', 'Saudi Arabia', 26.4207, 50.0888, 'Asia/Riyadh', 'makkah'],
    ['دبئی', 'Dubai', 'متحدہ عرب امارات', 'UAE', 25.2048, 55.2708, 'Asia/Dubai', 'dubai'],
    ['ابوظہبی', 'Abu Dhabi', 'متحدہ عرب امارات', 'UAE', 24.4539, 54.3773, 'Asia/Dubai', 'dubai'],
    ['شارجہ', 'Sharjah', 'متحدہ عرب امارات', 'UAE', 25.3463, 55.4209, 'Asia/Dubai', 'dubai'],
    ['دوحہ', 'Doha', 'قطر', 'Qatar', 25.2854, 51.5310, 'Asia/Qatar', 'qatar'],
    ['کویت', 'Kuwait City', 'کویت', 'Kuwait', 29.3759, 47.9774, 'Asia/Kuwait', 'kuwait'],
    ['مسقط', 'Muscat', 'عمان', 'Oman', 23.5880, 58.3829, 'Asia/Muscat', 'dubai'],
    ['منامہ', 'Manama', 'بحرین', 'Bahrain', 26.2285, 50.5860, 'Asia/Bahrain', 'makkah'],
    ['بغداد', 'Baghdad', 'عراق', 'Iraq', 33.3152, 44.3661, 'Asia/Baghdad', 'mwl'],
    ['عمان (اردن)', 'Amman', 'اردن', 'Jordan', 31.9454, 35.9284, 'Asia/Amman', 'egypt'],
    ['القدس', 'Al-Quds (Jerusalem)', 'فلسطین', 'Palestine', 31.7683, 35.2137, 'Asia/Jerusalem', 'egypt'],
    ['قاہرہ', 'Cairo', 'مصر', 'Egypt', 30.0444, 31.2357, 'Africa/Cairo', 'egypt'],
    ['استنبول', 'Istanbul', 'ترکی', 'Türkiye', 41.0082, 28.9784, 'Europe/Istanbul', 'turkey'],
    ['انقرہ', 'Ankara', 'ترکی', 'Türkiye', 39.9334, 32.8597, 'Europe/Istanbul', 'turkey'],
    ['تہران', 'Tehran', 'ایران', 'Iran', 35.6892, 51.3890, 'Asia/Tehran', 'tehran'],
    ['کابل', 'Kabul', 'افغانستان', 'Afghanistan', 34.5553, 69.2075, 'Asia/Kabul', 'karachi'],
    ['دہلی', 'Delhi', 'بھارت', 'India', 28.6139, 77.2090, 'Asia/Kolkata', 'karachi'],
    ['ممبئی', 'Mumbai', 'بھارت', 'India', 19.0760, 72.8777, 'Asia/Kolkata', 'karachi'],
    ['حیدرآباد دکن', 'Hyderabad (India)', 'بھارت', 'India', 17.3850, 78.4867, 'Asia/Kolkata', 'karachi'],
    ['ڈھاکہ', 'Dhaka', 'بنگلہ دیش', 'Bangladesh', 23.8103, 90.4125, 'Asia/Dhaka', 'karachi'],
    ['کولمبو', 'Colombo', 'سری لنکا', 'Sri Lanka', 6.9271, 79.8612, 'Asia/Colombo', 'mwl'],
    ['کوالالمپور', 'Kuala Lumpur', 'ملائیشیا', 'Malaysia', 3.1390, 101.6869, 'Asia/Kuala_Lumpur', 'singapore'],
    ['سنگاپور', 'Singapore', 'سنگاپور', 'Singapore', 1.3521, 103.8198, 'Asia/Singapore', 'singapore'],
    ['جکارتہ', 'Jakarta', 'انڈونیشیا', 'Indonesia', -6.2088, 106.8456, 'Asia/Jakarta', 'singapore'],
    ['تاشقند', 'Tashkent', 'ازبکستان', 'Uzbekistan', 41.2995, 69.2401, 'Asia/Tashkent', 'mwl'],
    ['باکو', 'Baku', 'آذربائیجان', 'Azerbaijan', 40.4093, 49.8671, 'Asia/Baku', 'mwl'],
    ['ماسکو', 'Moscow', 'روس', 'Russia', 55.7558, 37.6173, 'Europe/Moscow', 'russia'],
    ['لندن', 'London', 'برطانیہ', 'United Kingdom', 51.5074, -0.1278, 'Europe/London', 'mwl'],
    ['برمنگھم', 'Birmingham', 'برطانیہ', 'United Kingdom', 52.4862, -1.8904, 'Europe/London', 'mwl'],
    ['مانچسٹر', 'Manchester', 'برطانیہ', 'United Kingdom', 53.4808, -2.2426, 'Europe/London', 'mwl'],
    ['بریڈفورڈ', 'Bradford', 'برطانیہ', 'United Kingdom', 53.7950, -1.7594, 'Europe/London', 'mwl'],
    ['گلاسگو', 'Glasgow', 'برطانیہ', 'United Kingdom', 55.8642, -4.2518, 'Europe/London', 'mwl'],
    ['ڈبلن', 'Dublin', 'آئرلینڈ', 'Ireland', 53.3498, -6.2603, 'Europe/Dublin', 'mwl'],
    ['پیرس', 'Paris', 'فرانس', 'France', 48.8566, 2.3522, 'Europe/Paris', 'france'],
    ['برلن', 'Berlin', 'جرمنی', 'Germany', 52.5200, 13.4050, 'Europe/Berlin', 'mwl'],
    ['فرینکفرٹ', 'Frankfurt', 'جرمنی', 'Germany', 50.1109, 8.6821, 'Europe/Berlin', 'mwl'],
    ['ایمسٹرڈیم', 'Amsterdam', 'نیدرلینڈز', 'Netherlands', 52.3676, 4.9041, 'Europe/Amsterdam', 'mwl'],
    ['برسلز', 'Brussels', 'بیلجیم', 'Belgium', 50.8503, 4.3517, 'Europe/Brussels', 'mwl'],
    ['میڈرڈ', 'Madrid', 'اسپین', 'Spain', 40.4168, -3.7038, 'Europe/Madrid', 'mwl'],
    ['بارسلونا', 'Barcelona', 'اسپین', 'Spain', 41.3874, 2.1686, 'Europe/Madrid', 'mwl'],
    ['روم', 'Rome', 'اٹلی', 'Italy', 41.9028, 12.4964, 'Europe/Rome', 'mwl'],
    ['میلان', 'Milan', 'اٹلی', 'Italy', 45.4642, 9.1900, 'Europe/Rome', 'mwl'],
    ['ویانا', 'Vienna', 'آسٹریا', 'Austria', 48.2082, 16.3738, 'Europe/Vienna', 'mwl'],
    ['اوسلو', 'Oslo', 'ناروے', 'Norway', 59.9139, 10.7522, 'Europe/Oslo', 'mwl'],
    ['اسٹاک ہوم', 'Stockholm', 'سویڈن', 'Sweden', 59.3293, 18.0686, 'Europe/Stockholm', 'mwl'],
    ['کوپن ہیگن', 'Copenhagen', 'ڈنمارک', 'Denmark', 55.6761, 12.5683, 'Europe/Copenhagen', 'mwl'],
    ['ایتھنز', 'Athens', 'یونان', 'Greece', 37.9838, 23.7275, 'Europe/Athens', 'mwl'],
    ['سرائیوو', 'Sarajevo', 'بوسنیا', 'Bosnia', 43.8563, 18.4131, 'Europe/Sarajevo', 'mwl'],
    ['نیویارک', 'New York', 'امریکہ', 'USA', 40.7128, -74.0060, 'America/New_York', 'isna'],
    ['شکاگو', 'Chicago', 'امریکہ', 'USA', 41.8781, -87.6298, 'America/Chicago', 'isna'],
    ['ہیوسٹن', 'Houston', 'امریکہ', 'USA', 29.7604, -95.3698, 'America/Chicago', 'isna'],
    ['ڈیلس', 'Dallas', 'امریکہ', 'USA', 32.7767, -96.7970, 'America/Chicago', 'isna'],
    ['واشنگٹن', 'Washington DC', 'امریکہ', 'USA', 38.9072, -77.0369, 'America/New_York', 'isna'],
    ['لاس اینجلس', 'Los Angeles', 'امریکہ', 'USA', 34.0522, -118.2437, 'America/Los_Angeles', 'isna'],
    ['سان فرانسسکو', 'San Francisco', 'امریکہ', 'USA', 37.7749, -122.4194, 'America/Los_Angeles', 'isna'],
    ['ڈیٹرائٹ', 'Detroit', 'امریکہ', 'USA', 42.3314, -83.0458, 'America/Detroit', 'isna'],
    ['ٹورنٹو', 'Toronto', 'کینیڈا', 'Canada', 43.6532, -79.3832, 'America/Toronto', 'isna'],
    ['مسی ساگا', 'Mississauga', 'کینیڈا', 'Canada', 43.5890, -79.6441, 'America/Toronto', 'isna'],
    ['مونٹریال', 'Montreal', 'کینیڈا', 'Canada', 45.5019, -73.5674, 'America/Toronto', 'isna'],
    ['کیلگری', 'Calgary', 'کینیڈا', 'Canada', 51.0447, -114.0719, 'America/Edmonton', 'isna'],
    ['وینکوور', 'Vancouver', 'کینیڈا', 'Canada', 49.2827, -123.1207, 'America/Vancouver', 'isna'],
    ['سڈنی', 'Sydney', 'آسٹریلیا', 'Australia', -33.8688, 151.2093, 'Australia/Sydney', 'mwl'],
    ['میلبورن', 'Melbourne', 'آسٹریلیا', 'Australia', -37.8136, 144.9631, 'Australia/Melbourne', 'mwl'],
    ['پرتھ', 'Perth', 'آسٹریلیا', 'Australia', -31.9505, 115.8605, 'Australia/Perth', 'mwl'],
    ['آکلینڈ', 'Auckland', 'نیوزی لینڈ', 'New Zealand', -36.8485, 174.7633, 'Pacific/Auckland', 'mwl'],
    ['جوہانسبرگ', 'Johannesburg', 'جنوبی افریقہ', 'South Africa', -26.2041, 28.0473, 'Africa/Johannesburg', 'mwl'],
    ['کیپ ٹاؤن', 'Cape Town', 'جنوبی افریقہ', 'South Africa', -33.9249, 18.4241, 'Africa/Johannesburg', 'mwl'],
    ['نیروبی', 'Nairobi', 'کینیا', 'Kenya', -1.2921, 36.8219, 'Africa/Nairobi', 'mwl'],
    ['لاگوس', 'Lagos', 'نائجیریا', 'Nigeria', 6.5244, 3.3792, 'Africa/Lagos', 'mwl'],
    ['کاسابلانکا', 'Casablanca', 'مراکش', 'Morocco', 33.5731, -7.5898, 'Africa/Casablanca', 'mwl'],
    ['الجزائر', 'Algiers', 'الجزائر', 'Algeria', 36.7538, 3.0588, 'Africa/Algiers', 'mwl'],
    ['تونس', 'Tunis', 'تیونس', 'Tunisia', 36.8065, 10.1815, 'Africa/Tunis', 'mwl'],
    ['خرطوم', 'Khartoum', 'سوڈان', 'Sudan', 15.5007, 32.5599, 'Africa/Khartoum', 'egypt'],
    ['ٹوکیو', 'Tokyo', 'جاپان', 'Japan', 35.6762, 139.6503, 'Asia/Tokyo', 'mwl'],
    ['ہانگ کانگ', 'Hong Kong', 'ہانگ کانگ', 'Hong Kong', 22.3193, 114.1694, 'Asia/Hong_Kong', 'mwl']
  ];
  W.forEach(function (w) {
    D.CITIES.push({ name: w[0], en: w[1], cu: w[2], ce: w[3], lat: w[4], lng: w[5], tz: w[6], method: w[7] });
  });
})();
