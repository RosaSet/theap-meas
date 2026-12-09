/* ==========================================================================
   Template Catalog, Animated Background Presets, 12 Ceremony Icons & Defaults
   ========================================================================== */

function svgDataUri(svg) {
  return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg.trim())}`;
}

window.BG_PRESETS = [
  {
    id: 'royal-silk-gold',
    nameKm: 'សូត្រក្រហម & ពន្លឺមាស',
    url: svgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200">
        <defs>
          <radialGradient id="g1" cx="50%" cy="22%" r="75%">
            <stop offset="0%" stop-color="#9e2238"/>
            <stop offset="55%" stop-color="#5a101e"/>
            <stop offset="100%" stop-color="#2b060d"/>
          </radialGradient>
          <radialGradient id="orb" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#ffe7a8" stop-opacity="0.65"/>
            <stop offset="100%" stop-color="#d4a243" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="1200" fill="url(#g1)"/>
        <circle cx="150" cy="220" r="180" fill="url(#orb)"/>
        <circle cx="660" cy="340" r="220" fill="url(#orb)"/>
        <circle cx="240" cy="860" r="210" fill="url(#orb)"/>
        <circle cx="640" cy="1020" r="190" fill="url(#orb)"/>
        <path d="M0 300 Q400 200 800 320 T800 620 Q400 500 0 640 Z" fill="#d4a243" fill-opacity="0.07"/>
        <path d="M0 780 Q400 680 800 820 T800 1120 Q400 980 0 1100 Z" fill="#ffd98a" fill-opacity="0.06"/>
      </svg>
    `)
  },
  {
    id: 'rose-garden',
    nameKm: 'សួនផ្កាកុលាបរ៉ូមែនទិក',
    url: '/images/bg-blush-floral.jpg'
  },
  {
    id: 'starry-night',
    nameKm: 'រាត្រីដួងតារាមាស',
    url: svgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200">
        <defs>
          <radialGradient id="sn" cx="50%" cy="18%" r="80%">
            <stop offset="0%" stop-color="#223254"/>
            <stop offset="55%" stop-color="#11192c"/>
            <stop offset="100%" stop-color="#070b14"/>
          </radialGradient>
          <radialGradient id="st" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f8dc94" stop-opacity="0.55"/>
            <stop offset="100%" stop-color="#d4a853" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="1200" fill="url(#sn)"/>
        <circle cx="620" cy="220" r="190" fill="url(#st)"/>
        <circle cx="180" cy="700" r="220" fill="url(#st)"/>
        <circle cx="140" cy="140" r="3" fill="#ffe7a8"/>
        <circle cx="290" cy="90" r="2.5" fill="#ffe7a8"/>
        <circle cx="520" cy="180" r="3.5" fill="#ffe7a8"/>
        <circle cx="700" cy="420" r="3" fill="#ffe7a8"/>
        <circle cx="120" cy="540" r="2.5" fill="#ffe7a8"/>
        <circle cx="440" cy="640" r="3" fill="#ffe7a8"/>
        <circle cx="670" cy="880" r="3.5" fill="#ffe7a8"/>
        <circle cx="220" cy="1050" r="3" fill="#ffe7a8"/>
      </svg>
    `)
  },
  {
    id: 'emerald-lotus',
    nameKm: 'បៃតងមរកត & ផ្កាឈូកមាស',
    url: svgDataUri(`
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1200">
        <defs>
          <radialGradient id="em" cx="50%" cy="25%" r="78%">
            <stop offset="0%" stop-color="#1d6d55"/>
            <stop offset="60%" stop-color="#0f4132"/>
            <stop offset="100%" stop-color="#072119"/>
          </radialGradient>
          <radialGradient id="eg" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f7dc94" stop-opacity="0.5"/>
            <stop offset="100%" stop-color="#c99b44" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="800" height="1200" fill="url(#em)"/>
        <circle cx="640" cy="240" r="210" fill="url(#eg)"/>
        <circle cx="160" cy="860" r="220" fill="url(#eg)"/>
      </svg>
    `)
  }
];

/* ================= 12 KHMER WEDDING CEREMONY ICONS ================= */
window.CEREMONY_ICONS = [
  {
    id: 'krong_peali',
    label: '🏮 ក្រុងពាលី (Krong Peali)',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 22h20l-2 5H8l-2-5z"/>
      <path d="M10 22c0-4 3-7 6-7s6 3 6 7"/>
      <path d="M16 15V7"/>
      <path d="M12 10c0-2 2-3 4-5 2 2 4 3 4 5"/>
      <path d="M9 13l-2-3M23 13l2-3"/>
    </svg>`
  },
  {
    id: 'monk_blessing',
    label: '🪷 សូត្រមន្តចម្រើនព្រះបរិត្ត',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 6c-3 5-4 9-4 13a4 4 0 0 0 8 0c0-4-1-8-4-13z"/>
      <path d="M12 19c-4-1-7-4-8-8 4 0 7 2 8 5"/>
      <path d="M20 19c4-1 7-4 8-8-4 0-7 2-8 5"/>
      <path d="M7 25h18"/>
    </svg>`
  },
  {
    id: 'procession',
    label: '🎁 ពិធីហែជំនូន (កំណត់)',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M5 19h22l-3 7H8l-3-7z"/>
      <path d="M9 19c0-5 3-9 7-12 4 3 7 7 7 12"/>
      <path d="M16 7V4"/>
      <circle cx="16" cy="14" r="2"/>
    </svg>`
  },
  {
    id: 'rings',
    label: '💍 ពិធីបំពាក់ចិញ្ចៀន',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="18" r="6"/>
      <circle cx="20" cy="18" r="6"/>
      <path d="M10 10l2-3 2 3-2 2-2-2z"/>
      <path d="M18 10l2-3 2 3-2 2-2-2z"/>
    </svg>`
  },
  {
    id: 'hair_cutting',
    label: '✂️ ពិធីកាត់សក់បង្កក់សិរី',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="9" cy="22" r="3"/>
      <circle cx="23" cy="22" r="3"/>
      <path d="M11.2 19.8L22 7"/>
      <path d="M20.8 19.8L10 7"/>
      <circle cx="16" cy="14" r="1.2" fill="currentColor"/>
    </svg>`
  },
  {
    id: 'knot_tying',
    label: '🕯️ សំពះផ្ទឹម & បង្វិលពពិល',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 5c2.2 2.5 3 4.5 3 6.2a3 3 0 0 1-6 0C13 9.5 13.8 7.5 16 5z"/>
      <path d="M16 14v11"/>
      <path d="M10 21c2 2 4 3 6 3s4-1 6-3"/>
      <path d="M12 27h8"/>
    </svg>`
  },
  {
    id: 'breakfast',
    label: '🍵 អាហារពេលព្រឹក',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M6 14h15v5a6 6 0 0 1-6 6h-3a6 6 0 0 1-6-6v-5z"/>
      <path d="M21 15h3a2.5 2.5 0 0 1 0 5h-3"/>
      <path d="M10 10c0-2 1.5-2 1.5-4M15 10c0-2 1.5-2 1.5-4"/>
    </svg>`
  },
  {
    id: 'dinner',
    label: '🥂 ពិសាភោជនាហារ',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M7 6h7l-1 8a2.5 2.5 0 0 1-5 0L7 6z"/>
      <path d="M10.5 16.5V26M7.5 26h6"/>
      <path d="M18 6h7l-1 8a2.5 2.5 0 0 1-5 0L18 6z"/>
      <path d="M21.5 16.5V26M18.5 26h6"/>
    </svg>`
  },
  {
    id: 'welcome',
    label: '🙏 ទទួលស្វាគមន៍ភ្ញៀវ',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M16 6l-5 10 5 10 5-10-5-10z"/>
      <path d="M6 16h5M21 16h5"/>
      <circle cx="16" cy="16" r="2"/>
    </svg>`
  },
  {
    id: 'photo',
    label: '📸 ថតរូបអនុស្សាវរីយ៍',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="5" y="10" width="22" height="15" rx="3"/>
      <path d="M11 10l2-3h6l2 3"/>
      <circle cx="16" cy="17.5" r="4"/>
    </svg>`
  },
  {
    id: 'music',
    label: '🎵 ភ្លេងពិណពាទ្យ / តន្ត្រី',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <path d="M13 23V9l12-3v14"/>
      <circle cx="10" cy="23" r="3"/>
      <circle cx="22" cy="20" r="3"/>
    </svg>`
  },
  {
    id: 'cake',
    label: '🎂 កាត់នំមង្គលការ',
    svg: `<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <rect x="6" y="18" width="20" height="8" rx="2"/>
      <rect x="9" y="12" width="14" height="6" rx="1.5"/>
      <path d="M16 12V8M16 5c1 1 1 2 0 3-1-1-1-2 0-3z"/>
    </svg>`
  }
];

window.WEDDING_TEMPLATES = [
  {
    id: 'khmer-gold',
    className: 'tpl-khmer-gold',
    defaultBgId: 'royal-silk-gold',
    defaultEnvelope: 'envelope-vertical',
    category: 'khmer',
    categoryLabel: 'ប្រពៃណីខ្មែរ',
    nameKm: 'មាសប្រពៃណីខ្មែរ',
    nameEn: 'Royal Khmer Gold',
    descKm: 'ពណ៌ក្រហមឆ្អិនឆ្អៅ និងមាសភ្លឺថ្លា លម្អដោយផ្ទៃខាងក្រោយសូត្រមានចលនា និងក្បាច់ខ្មែរប្រពៃណី។',
    thumbBg: 'linear-gradient(135deg, #5e1120 0%, #8e2336 100%)',
    miniBg: 'radial-gradient(circle at top, #7f1b2c, #490d18)',
    miniColor: '#fae8be',
    miniBorder: '#d4a64a',
    petalChar: '✦'
  },
  {
    id: 'blush-floral',
    className: 'tpl-blush-floral',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-horizontal',
    category: 'floral',
    categoryLabel: 'ផ្កា & រ៉ូមែនទិក',
    nameKm: 'សួនផ្កាភ្លឺថ្លា',
    nameEn: 'Blush Floral Garden',
    descKm: 'ពណ៌ផ្កាឈូកស្រាល លម្អដោយផ្កាកុលាបរ៉ូមែនទិក ទន់ភ្លន់ និងផ្អែមល្ហែម សម្រាប់គូស្នេហ៍សម័យថ្មី។',
    thumbBg: 'linear-gradient(135deg, #f8dde2 0%, #f1c6cf 100%)',
    miniBg: 'linear-gradient(180deg, #fff8f9, #f9e3e7)',
    miniColor: '#8d3c4c',
    miniBorder: '#d48c98',
    petalChar: '✿'
  },
  {
    id: 'midnight-gold',
    className: 'tpl-midnight-gold',
    defaultBgId: 'starry-night',
    defaultEnvelope: 'cinema-poster',
    category: 'luxury',
    categoryLabel: 'ទំនើបប្រណីត',
    nameKm: 'ប្រណីតខ្មៅមាស',
    nameEn: 'Midnight Velvet & Gold',
    descKm: 'ស្ទាយ៍រាត្រីដួងតារាមាសចែងចាំង ប្រណីតដូចពិធីជប់លៀងរាជវង្សពេលល្ងាច។',
    thumbBg: 'linear-gradient(135deg, #0d1321 0%, #1d2b49 100%)',
    miniBg: 'radial-gradient(circle at top, #1f2e4d, #0f1523)',
    miniColor: '#f3d796',
    miniBorder: '#d4a853',
    petalChar: '✧'
  },
  {
    id: 'ivory-minimal',
    className: 'tpl-ivory-minimal',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-horizontal',
    category: 'minimal',
    categoryLabel: 'សាមញ្ញស្អាត',
    nameKm: 'សាមញ្ញទំនើប',
    nameEn: 'Ivory Minimalist',
    descKm: 'រចនាបថសាមញ្ញ ស្អាត ទាន់សម័យ ពណ៌សស្រាលបែប Editorial ងាយស្រួលអាន និងថ្លៃថ្នូរ។',
    thumbBg: 'linear-gradient(135deg, #ebe5dc 0%, #ddd4c7 100%)',
    miniBg: 'linear-gradient(180deg, #ffffff, #f5f1ea)',
    miniColor: '#2d2a26',
    miniBorder: '#a89986',
    petalChar: '•'
  },
  {
    id: 'royal-emerald',
    className: 'tpl-royal-emerald',
    defaultBgId: 'emerald-lotus',
    defaultEnvelope: 'gate-curtain',
    category: 'khmer',
    categoryLabel: 'ប្រពៃណីខ្មែរ',
    nameKm: 'ផ្កាឈូករាជវង្ស',
    nameEn: 'Royal Lotus & Emerald',
    descKm: 'ពណ៌បៃតងមរកតលាយមាសប្រណីត តំណាងឱ្យភាពត្រជាក់ត្រជុំ និងសុភមង្គលយូរអង្វែង។',
    thumbBg: 'linear-gradient(135deg, #0f3d2f 0%, #1d6b53 100%)',
    miniBg: 'radial-gradient(circle at top, #1a634d, #0c3327)',
    miniColor: '#f9e6ba',
    miniBorder: '#c99b44',
    petalChar: '❀'
  },
  {
    id: 'terracotta',
    className: 'tpl-terracotta',
    defaultBgId: 'royal-silk-gold',
    defaultEnvelope: 'envelope-vertical',
    category: 'floral',
    categoryLabel: 'ផ្កា & រ៉ូមែនទិក',
    nameKm: 'រដូវស្លឹកឈើជ្រុះ',
    nameEn: 'Terracotta Rustic',
    descKm: 'ពណ៌ដីឥដ្ឋកក់ក្តៅ បែបធម្មជាតិ Rustic សមស្របសម្រាប់ពិធីមង្គលការក្រៅអគារ ឬសួនច្បារ។',
    thumbBg: 'linear-gradient(135deg, #8c3b20 0%, #c66b47 100%)',
    miniBg: 'linear-gradient(160deg, #a64b2c, #692914)',
    miniColor: '#fceadb',
    miniBorder: '#e2a382',
    petalChar: '❦'
  },
  {
    id: 'chinese-imperial',
    className: 'tpl-chinese-imperial',
    defaultBgId: 'royal-silk-gold',
    defaultEnvelope: 'gate-curtain',
    category: 'khmer',
    categoryLabel: 'ប្រពៃណីខ្មែរ-ចិន',
    nameKm: 'មង្គលចិន-ខ្មែរ (囍)',
    nameEn: 'Imperial Red & 囍',
    descKm: 'ពណ៌ក្រហមចិនចែងចាំង លម្អដោយអក្សរមង្គល 囍 មាស និងគោមក្រហម សម្រាប់គូស្នេហ៍កាត់ចិន-ខ្មែរ។',
    thumbBg: 'linear-gradient(135deg, #8e0d12 0%, #c81d25 100%)',
    miniBg: 'radial-gradient(circle at top, #b5121b, #61070c)',
    miniColor: '#ffe7a3',
    miniBorder: '#f0c453',
    petalChar: '囍'
  },
  {
    id: 'white-marble',
    className: 'tpl-white-marble',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-horizontal',
    category: 'luxury',
    categoryLabel: 'ទំនើបប្រណីត',
    nameKm: 'ថ្មម៉ាបស & ខ្សែមាស',
    nameEn: 'White Marble & Gold',
    descKm: 'ផ្ទៃថ្មម៉ាបសប្រណីតដូចសណ្ឋាគារ 5 ផ្កាយ លាយខ្សែមាសរលោង សាមញ្ញតែថ្លៃថ្នូរខ្ពស់។',
    thumbBg: 'linear-gradient(135deg, #f3f1ed 0%, #dfd9ce 100%)',
    miniBg: 'linear-gradient(160deg, #ffffff, #ece6dc)',
    miniColor: '#2d251e',
    miniBorder: '#c99b44',
    petalChar: '✦'
  },
  {
    id: 'dusty-blue',
    className: 'tpl-dusty-blue',
    defaultBgId: 'starry-night',
    defaultEnvelope: 'envelope-vertical',
    category: 'minimal',
    categoryLabel: 'សាមញ្ញស្អាត',
    nameKm: 'ខៀវស្រាលអឺរ៉ុប',
    nameEn: 'Dusty Blue & Silver',
    descKm: 'ពណ៌ខៀវស្រាលទន់ភ្លន់ លាយពណ៌ប្រាក់គុជខ្យង បែបអឺរ៉ុបសម័យថ្មី ស្ងប់ស្ងាត់ និងរ៉ូមែនទិក។',
    thumbBg: 'linear-gradient(135deg, #4b6982 0%, #83a0b8 100%)',
    miniBg: 'linear-gradient(160deg, #5d7c96, #32495e)',
    miniColor: '#f2f7fb',
    miniBorder: '#c8d9e8',
    petalChar: '✧'
  },
  {
    id: 'royal-lavender',
    className: 'tpl-royal-lavender',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-horizontal',
    category: 'floral',
    categoryLabel: 'ផ្កា & រ៉ូមែនទិក',
    nameKm: 'ស្វាយឡាវេនឌឺ & គុជ',
    nameEn: 'Royal Lavender & Pearl',
    descKm: 'ពណ៌ស្វាយឡាវេនឌឺស្រទន់ លាយពន្លឺគុជខ្យង និងផ្កាស្វាយរ៉ូមែនទិក សុភាព និងទាក់ទាញ។',
    thumbBg: 'linear-gradient(135deg, #62467e 0%, #9b7cb8 100%)',
    miniBg: 'linear-gradient(160deg, #745594, #432d59)',
    miniColor: '#f8f0ff',
    miniBorder: '#dec6f5',
    petalChar: '✿'
  },
  {
    id: 'theap-meas-navy',
    className: 'tpl-theap-meas-navy',
    defaultBgId: 'starry-night',
    defaultEnvelope: 'envelope-horizontal',
    category: 'luxury',
    categoryLabel: 'ទំនើបប្រណីត',
    nameKm: 'ធៀបមាសរាជវង្ស',
    nameEn: 'Theap Meas Navy & Gold',
    descKm: 'ស្ទាយ៍ពិសេសប្រចាំធៀបមាស៖ ពណ៌ខៀវរាជវង្សលាយមាស 24k ប្រណីត ថ្លៃថ្នូរ និងលេចធ្លោជាងគេ។',
    thumbBg: 'linear-gradient(135deg, #0b1830 0%, #1c3561 100%)',
    miniBg: 'radial-gradient(circle at top, #18315c, #091326)',
    miniColor: '#fce7a8',
    miniBorder: '#e2b655',
    petalChar: '✦'
  },
  {
    id: 'champagne-rose',
    className: 'tpl-champagne-rose',
    eventType: 'wedding',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-vertical',
    category: 'minimal',
    categoryLabel: 'សាមញ្ញស្អាត',
    nameKm: 'សំប៉ាញមាស & កុលាប',
    nameEn: 'Champagne Gold & Rose',
    descKm: 'ពណ៌សំប៉ាញមាសស្រទន់ លាយកុលាប Pastel ដ៏ផ្អែមល្ហែម សមសម្រាប់គូស្នេហ៍សម័យថ្មី។',
    thumbBg: 'linear-gradient(135deg, #e7d2bd 0%, #d8b5a0 100%)',
    miniBg: 'linear-gradient(160deg, #fff9f2, #f1dfd0)',
    miniColor: '#6d3e34',
    miniBorder: '#c99768',
    petalChar: '❀'
  },

  /* ================= 6 ENGAGEMENT TEMPLATES (កម្មវិធីភ្ជាប់ពាក្យ) ================= */
  {
    id: 'eng-sakura-blush',
    className: 'tpl-eng-sakura',
    eventType: 'engagement',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-horizontal',
    category: 'floral',
    categoryLabel: 'ភ្ជាប់ពាក្យ • ផ្កា',
    nameKm: 'ផ្កាសាគូរ៉ាភ្ជាប់និស្ស័យ',
    nameEn: 'Sakura Promise',
    descKm: 'ផ្កាសាគូរ៉ាពណ៌ផ្កាឈូកស្រទន់ លាយមាសកុលាប ផ្អែមល្ហែមសម្រាប់ពិធីភ្ជាប់ពាក្យដ៏រ៉ូមែនទិក។',
    thumbBg: 'linear-gradient(135deg, #f9d5df 0%, #f1b5c6 100%)',
    miniBg: 'linear-gradient(180deg, #fff5f8, #f7d8e2)',
    miniColor: '#8c2d48',
    miniBorder: '#d97a96',
    petalChar: '🌸'
  },
  {
    id: 'eng-jade-gold',
    className: 'tpl-eng-jade',
    eventType: 'engagement',
    defaultBgId: 'emerald-lotus',
    defaultEnvelope: 'envelope-vertical',
    category: 'khmer',
    categoryLabel: 'ភ្ជាប់ពាក្យ • ប្រពៃណី',
    nameKm: 'មរកតភ្ជាប់ពាក្យ',
    nameEn: 'Royal Jade & Gold',
    descKm: 'ពណ៌បៃតងត្បូងមរកតភ្លឺថ្លា លាយស៊ុមមាស ២ ជាន់ ថ្លៃថ្នូរតាមប្រពៃណីពិធីចូលស្តីដណ្តឹងខ្មែរ។',
    thumbBg: 'linear-gradient(135deg, #165e50 0%, #2a8573 100%)',
    miniBg: 'radial-gradient(circle at top, #1f7363, #0e4238)',
    miniColor: '#fae8bc',
    miniBorder: '#dbb051',
    petalChar: '✦'
  },
  {
    id: 'eng-pearl-champagne',
    className: 'tpl-eng-pearl',
    eventType: 'engagement',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'cinema-poster',
    category: 'minimal',
    categoryLabel: 'ភ្ជាប់ពាក្យ • ទំនើប',
    nameKm: 'គុជសំប៉ាញប្រណីត',
    nameEn: 'Pearl Champagne',
    descKm: 'ពណ៌គុជសំប៉ាញភ្លឺរលោង ស្ទាយ៍ Editorial ទំនើបសាមញ្ញតែប្រណីតខ្ពស់។',
    thumbBg: 'linear-gradient(135deg, #efe6da 0%, #dfd0bc 100%)',
    miniBg: 'linear-gradient(160deg, #fffdf9, #f3e9db)',
    miniColor: '#4c3a2b',
    miniBorder: '#bfa074',
    petalChar: '✧'
  },
  {
    id: 'eng-burgundy-velvet',
    className: 'tpl-eng-burgundy',
    eventType: 'engagement',
    defaultBgId: 'royal-silk-gold',
    defaultEnvelope: 'gate-curtain',
    category: 'luxury',
    categoryLabel: 'ភ្ជាប់ពាក្យ • រាជវង្ស',
    nameKm: 'កំម្ញីក្រហមមាស',
    nameEn: 'Burgundy Promise',
    descKm: 'ពណ៌ក្រហមស្រាក្រហមជ្រៅ លាយមាសចែងចាំង និងទ្វារវាំងនន 3D ដ៏អធិកអធម។',
    thumbBg: 'linear-gradient(135deg, #541024 0%, #87203d 100%)',
    miniBg: 'radial-gradient(circle at top, #731833, #3d0918)',
    miniColor: '#fce5b3',
    miniBorder: '#e0ad48',
    petalChar: '✦'
  },
  {
    id: 'eng-peach-garden',
    className: 'tpl-eng-peach',
    eventType: 'engagement',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-horizontal',
    category: 'floral',
    categoryLabel: 'ភ្ជាប់ពាក្យ • ផ្កាភីច',
    nameKm: 'សួនផ្កាភីចរ៉ូមែនទិក',
    nameEn: 'Peach Blossom',
    descKm: 'ពណ៌ផ្កាភីចកក់ក្តៅ លាយបៃតងស្លឹកឈើស្រាល ស្រស់ថ្លា និងទន់ភ្លន់សម្រាប់ពិធីពេលព្រឹក។',
    thumbBg: 'linear-gradient(135deg, #f8d4c2 0%, #ebb49b 100%)',
    miniBg: 'linear-gradient(180deg, #fff8f4, #f8dfd1)',
    miniColor: '#8d442b',
    miniBorder: '#d98c6c',
    petalChar: '✿'
  },
  {
    id: 'eng-sapphire-star',
    className: 'tpl-eng-sapphire',
    eventType: 'engagement',
    defaultBgId: 'starry-night',
    defaultEnvelope: 'envelope-vertical',
    category: 'luxury',
    categoryLabel: 'ភ្ជាប់ពាក្យ • រាត្រី',
    nameKm: 'រាត្រីត្បូងកណ្តៀង',
    nameEn: 'Sapphire Starlight',
    descKm: 'ពណ៌ខៀវត្បូងកណ្តៀងជ្រៅ លាយពន្លឺប្រាក់-មាស សម្រាប់ពិធីភ្ជាប់ពាក្យបែបទំនើបប្រណីត។',
    thumbBg: 'linear-gradient(135deg, #10254a 0%, #234680 100%)',
    miniBg: 'radial-gradient(circle at top, #1d3c70, #0b1933)',
    miniColor: '#eef4ff',
    miniBorder: '#8fb4e8',
    petalChar: '✧'
  },

  /* ================= 6 HOUSEWARMING TEMPLATES (ឡើងគេហដ្ឋានថ្មី) ================= */
  {
    id: 'hw-golden-villa',
    className: 'tpl-hw-villa',
    eventType: 'housewarming',
    defaultBgId: 'royal-silk-gold',
    defaultEnvelope: 'gate-curtain',
    category: 'luxury',
    categoryLabel: 'ឡើងផ្ទះថ្មី • ប្រណីត',
    nameKm: 'ភូមិគ្រឹះមាសសិរី',
    nameEn: 'Golden Villa Prosperity',
    descKm: 'ពណ៌ឈើប្រណីតលាយមាស 24k តំណាងឱ្យភាពរុងរឿង ស្ថិតស្ថេរ និងសិរីមង្គលក្នុងគេហដ្ឋានថ្មី។',
    thumbBg: 'linear-gradient(135deg, #4a2e19 0%, #7d502d 100%)',
    miniBg: 'radial-gradient(circle at top, #6b4324, #362010)',
    miniColor: '#fce8b6',
    miniBorder: '#dca947',
    petalChar: '✦'
  },
  {
    id: 'hw-emerald-prosperity',
    className: 'tpl-hw-emerald',
    eventType: 'housewarming',
    defaultBgId: 'emerald-lotus',
    defaultEnvelope: 'envelope-vertical',
    category: 'khmer',
    categoryLabel: 'ឡើងផ្ទះថ្មី • ត្រជាក់ត្រជុំ',
    nameKm: 'មរកតត្រជាក់ត្រជុំ',
    nameEn: 'Emerald Serenity',
    descKm: 'ពណ៌បៃតងមរកតត្រជាក់ភ្នែក លាយមាស តំណាងឱ្យភាពសុខសាន្ត និងត្រជាក់ត្រជុំដល់គ្រួសារ។',
    thumbBg: 'linear-gradient(135deg, #124734 0%, #257559 100%)',
    miniBg: 'radial-gradient(circle at top, #1e634b, #0c3325)',
    miniColor: '#f8e6b8',
    miniBorder: '#cfa248',
    petalChar: '❀'
  },
  {
    id: 'hw-modern-marble',
    className: 'tpl-hw-marble',
    eventType: 'housewarming',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-horizontal',
    category: 'minimal',
    categoryLabel: 'ឡើងផ្ទះថ្មី • ទំនើប',
    nameKm: 'គេហដ្ឋានថ្មម៉ាបទំនើប',
    nameEn: 'Modern Stone Marble',
    descKm: 'ស្ទាយ៍ស្ថាបត្យកម្មទំនើប ពណ៌ថ្មម៉ាបប្រផេះស្រាល លាយអក្សរមាស សមសម្រាប់ផ្ទះវីឡា និងខុនដូ។',
    thumbBg: 'linear-gradient(135deg, #d7d5d0 0%, #b8b4ac 100%)',
    miniBg: 'linear-gradient(160deg, #ffffff, #e8e5df)',
    miniColor: '#26292e',
    miniBorder: '#9c865b',
    petalChar: '•'
  },
  {
    id: 'hw-lotus-blessing',
    className: 'tpl-hw-lotus',
    eventType: 'housewarming',
    defaultBgId: 'royal-silk-gold',
    defaultEnvelope: 'envelope-vertical',
    category: 'khmer',
    categoryLabel: 'ឡើងផ្ទះថ្មី • សូត្រមន្ត',
    nameKm: 'ផ្កាឈូកចម្រើនព្រះបរិត្ត',
    nameEn: 'Sacred Lotus Blessing',
    descKm: 'ពណ៌លឿងទុំមាសប្រពៃណី លាយផ្កាឈូកសិរីមង្គល សមស្របបំផុតសម្រាប់ពិធីសូត្រមន្តឡើងផ្ទះថ្មី។',
    thumbBg: 'linear-gradient(135deg, #b86f18 0%, #e09c38 100%)',
    miniBg: 'linear-gradient(160deg, #cf8321, #8a4f0d)',
    miniColor: '#fff6dc',
    miniBorder: '#ffe08a',
    petalChar: '✿'
  },
  {
    id: 'hw-nordic-sage',
    className: 'tpl-hw-sage',
    eventType: 'housewarming',
    defaultBgId: 'rose-garden',
    defaultEnvelope: 'envelope-horizontal',
    category: 'minimal',
    categoryLabel: 'ឡើងផ្ទះថ្មី • សួនធម្មជាតិ',
    nameKm: 'សួនបៃតងទំនើប',
    nameEn: 'Nordic Sage & Linen',
    descKm: 'ពណ៌បៃតងស្លឹកអូលីវស្រាល លាយពណ៌ Linen កក់ក្តៅ បែបធម្មជាតិទាន់សម័យ។',
    thumbBg: 'linear-gradient(135deg, #839782 0%, #a9bba8 100%)',
    miniBg: 'linear-gradient(180deg, #f8faf6, #e5ece2)',
    miniColor: '#2f4530',
    miniBorder: '#839c83',
    petalChar: '❦'
  },
  {
    id: 'hw-royal-navy-home',
    className: 'tpl-hw-navy',
    eventType: 'housewarming',
    defaultBgId: 'starry-night',
    defaultEnvelope: 'cinema-poster',
    category: 'luxury',
    categoryLabel: 'ឡើងផ្ទះថ្មី • VIP',
    nameKm: 'វិមានខៀវមាស',
    nameEn: 'Royal Navy Residence',
    descKm: 'ពណ៌ខៀវរាជវង្សជ្រៅលាយមាសសំប៉ាញ ប្រណីតកម្រិត VIP សម្រាប់ពិធីជប់លៀងឡើងគេហដ្ឋានពេលល្ងាច។',
    thumbBg: 'linear-gradient(135deg, #0d1d38 0%, #1d3966 100%)',
    miniBg: 'radial-gradient(circle at top, #19345e, #0a162b)',
    miniColor: '#fce7ad',
    miniBorder: '#dfb050',
    petalChar: '✦'
  }
];

window.LUXURY_COLOR_SWATCHES = [
  { name: 'ក្រហមរាជវង្ស', bg: '#faf2e4', accent: '#c99738', swatch: '#721222' },
  { name: 'បៃតងមរកត', bg: '#eef6f2', accent: '#cca044', swatch: '#0f4a38' },
  { name: 'ផ្កាឈូកស្រាល', bg: '#fff5f8', accent: '#cf7d8d', swatch: '#e8a8b5' },
  { name: 'ពណ៌សំបកស៊ុត', bg: '#f7f3eb', accent: '#96816a', swatch: '#dfd5c5' },
  { name: 'ខៀវរាត្រី', bg: '#0b1224', accent: '#e5be6a', swatch: '#14203b' },
  { name: 'ដីឥដ្ឋកក់ក្តៅ', bg: '#fbf1e7', accent: '#cc7c52', swatch: '#983f22' },
  { name: 'ស្វាយរ៉ូមែនទិក', bg: '#f7f2fa', accent: '#9a6bb8', swatch: '#6d3f8c' },
  { name: 'ខ្មៅមាសប្រណីត', bg: '#12100e', accent: '#d8aa4c', swatch: '#1c1815' }
];

window.EVENT_PRESETS = {
  wedding: {
    titleKm: 'សិរីសួស្ដីអាពាហ៍ពិពាហ៍',
    titleEn: 'The Wedding Celebration',
    invitationText: 'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម អ្នកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីមង្គល វិបុលសុខ មហាប្រសើរ ដល់គូស្វាមីភរិយាថ្មី។',
    day1Title: 'ថ្ងៃទី ១ ៖ ថ្ងៃចូលរោង',
    day1Schedule: [
      { icon: 'krong_peali', time: '03:00 រសៀល', title: 'ពិធីក្រុងពាលី និងសែនព្រេនបួងសួងសុំសេចក្តីសុខ' },
      { icon: 'monk_blessing', time: '04:00 រសៀល', title: 'ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត' },
      { icon: 'dinner', time: '06:00 ល្ងាច', title: 'ពិធីពិសាអាហារពេលល្ងាច (ថ្ងៃចូលរោង)' }
    ],
    day2Title: 'ថ្ងៃទី ២ ៖ ថ្ងៃសិរីមង្គល (ថ្ងៃការ)',
    day2Schedule: [
      { icon: 'procession', time: '06:30 ព្រឹក', title: 'ជួបជុំភ្ញៀវកិត្តិយស និងពិធីហែជំនូន (កំណត់)' },
      { icon: 'rings', time: '08:00 ព្រឹក', title: 'ពិធីពិសាអាហារពេលព្រឹក និងពិធីបំពាក់ចិញ្ចៀន' },
      { icon: 'hair_cutting', time: '09:30 ព្រឹក', title: 'ពិធីកាត់សក់បង្កក់សិរី' },
      { icon: 'knot_tying', time: '10:30 ព្រឹក', title: 'ពិធីសំពះផ្ទឹម ចងដៃ និងបង្វិលពពិល' },
      { icon: 'dinner', time: '05:00 ល្ងាច', title: 'ពិធីពិសាភោជនាហារ' }
    ]
  },
  engagement: {
    titleKm: 'សិរីមង្គលពិធីភ្ជាប់ពាក្យ',
    titleEn: 'The Engagement Celebration',
    invitationText: 'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា ចូលរួមជាភ្ញៀវកិត្តិយស និងជាសាក្សីក្នុងពិធីភ្ជាប់ពាក្យ និងប្រសិទ្ធពរជ័យដល់គូដណ្ដឹងថ្មី។',
    day1Title: 'កម្មវិធីពិធីភ្ជាប់ពាក្យ (ពេលព្រឹក)',
    day1Schedule: [
      { icon: 'welcome', time: '07:00 ព្រឹក', title: 'ជួបជុំភ្ញៀវកិត្តិយស និងរៀបចំក្បួនហែជំនូន' },
      { icon: 'procession', time: '08:00 ព្រឹក', title: 'ពិធីហែជំនូន និងនិយាយជើងការ' },
      { icon: 'rings', time: '09:30 ព្រឹក', title: 'ពិធីបំពាក់ចិញ្ចៀនភ្ជាប់ពាក្យ និងថតរូបអនុស្សាវរីយ៍' }
    ],
    day2Title: 'កម្មវិធីពិសាភោជនាហារ',
    day2Schedule: [
      { icon: 'photo', time: '11:00 ព្រឹក', title: 'ថតរូបជុំគ្រួសារ និងភ្ញៀវកិត្តិយស' },
      { icon: 'dinner', time: '11:30 ព្រឹក', title: 'អញ្ជើញភ្ញៀវកិត្តិយសពិសាអាហារថ្ងៃត្រង់ដោយមេត្រីភាព' }
    ]
  },
  housewarming: {
    titleKm: 'សិរីមង្គលឡើងគេហដ្ឋានថ្មី',
    titleEn: 'Housewarming Celebration',
    invitationText: 'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ លោក លោកស្រី អ្នកនាងកញ្ញា និងមិត្តភក្តិទាំងអស់ ចូលរួមអបអរសាទរពិធីសូត្រមន្តឡើងគេហដ្ឋានថ្មី និងពិសាភោជនាហារដោយមេត្រីភាព។',
    day1Title: 'កម្មវិធីសូត្រមន្តពេលរសៀល',
    day1Schedule: [
      { icon: 'krong_peali', time: '03:30 រសៀល', title: 'ពិធីក្រុងពាលី និងអុជធូបបួងសួងសុំសេចក្តីសុខ' },
      { icon: 'monk_blessing', time: '04:30 រសៀល', title: 'និមន្តព្រះសង្ឃសូត្រមន្តចម្រើនព្រះបរិត្ត' }
    ],
    day2Title: 'កម្មវិធីជប់លៀងពេលល្ងាច',
    day2Schedule: [
      { icon: 'welcome', time: '05:30 ល្ងាច', title: 'ទទួលស្វាគមន៍ភ្ញៀវកិត្តិយស' },
      { icon: 'dinner', time: '06:00 ល្ងាច', title: 'ពិសាភោជនាហារ និងរាំលេងកម្សាន្ត' }
    ]
  },
  birthday: {
    titleKm: 'ពិធីខួបកំណើតដ៏រីករាយ',
    titleEn: 'Happy Birthday Celebration',
    invitationText: 'សូមគោរពអញ្ជើញមិត្តភក្តិ បងប្អូន និងអ្នកជាទីស្រឡាញ់ទាំងអស់ ចូលរួមអបអរសាទរពិធីខួបកំណើត និងបង្កើតអនុស្សាវរីយ៍ដ៏សប្បាយរីករាយជាមួយគ្នា!',
    day1Title: 'កម្មវិធីពិធីជប់លៀងខួបកំណើត',
    day1Schedule: [
      { icon: 'welcome', time: '05:30 ល្ងាច', title: 'ទទួលស្វាគមន៍ភ្ញៀវកិត្តិយស និងថតរូប Check-in' },
      { icon: 'dinner', time: '06:30 ល្ងាច', title: 'ពិសាអាហារពេលល្ងាច និងភេសជ្ជៈ' },
      { icon: 'cake', time: '07:30 ល្ងាច', title: 'ពិធីផ្លុំទៀន កាត់នំខួបកំណើត និងច្រៀងជូនពរ' },
      { icon: 'music', time: '08:00 ល្ងាច', title: 'តន្ត្រីកម្សាន្ត និងកម្មវិធីសប្បាយៗ' }
    ],
    day2Title: '',
    day2Schedule: []
  }
};

window.LUXURY_GRADIENT_PRESETS = [
  { name: 'Champagne Gold', c1: '#fdf7eb', c2: '#f0dab1', accent: '#c99738' },
  { name: 'Rose Pearl', c1: '#fff6f8', c2: '#f6d8e1', accent: '#cf7d8d' },
  { name: 'Emerald Mist', c1: '#eef7f2', c2: '#cde4d8', accent: '#1a6b52' },
  { name: 'Sunset Coral', c1: '#fff5ec', c2: '#f4d3bc', accent: '#b85635' },
  { name: 'Lavender Dew', c1: '#f8f4fc', c2: '#e3d4f2', accent: '#8e62b5' },
  { name: 'Midnight Velvet', c1: '#0a1020', c2: '#1b2847', accent: '#e5be6a' }
];

window.DEFAULT_WEDDING_DATA = {
  id: '',
  eventType: 'wedding',
  templateId: 'khmer-gold',
  envelopeStyle: 'khmer-ribbon-scroll',
  scheduleStyle: 'center-icon',
  butterflyEnabled: true,
  snowEnabled: true,
  khmerFont: "'Moul', serif",
  particleType: 'auto',
  dressCodeEnabled: true,
  dressCodeNote: 'សូមអញ្ជើញភ្ញៀវកិត្តិយសស្លៀកពាក់តាមពណ៌ណែនាំខាងក្រោម',
  dressCodeColors: ['#d4a64a', '#f3ccd5', '#f7f2e7', '#154d3c'],
  customBgColor: '',
  customBgColor2: '#f3d9b1',
  bgGradientEnabled: false,
  bgGradientAngle: 145,
  bgPattern: 'none',
  customAccentColor: '',
  bgPresetId: 'royal-silk-gold',
  customBgPhoto: '',
  customEnvelopeImage: '',
  customMusicUrl: '',
  videoUrl: '',
  loveStoryEnabled: true,
  loveStory: [
    { year: '២០២២', title: 'ថ្ងៃជួបគ្នាដំបូង', text: 'យើងបានស្គាល់គ្នាជាលើកដំបូង និងចាប់ផ្តើមមិត្តភាពដ៏កក់ក្តៅ។' },
    { year: '២០២៤', title: 'ថ្ងៃស្នើសុំរៀបការ', text: 'គ្រាដ៏រ៉ូមែនទិកបំផុតដែលយើងបានសន្យារួមដំណើរជីវិតជាមួយគ្នា។' },
    { year: '២០២៦', title: 'ថ្ងៃសិរីមង្គលអាពាហ៍ពិពាហ៍', text: 'ថ្ងៃដែលយើងកសាងគ្រួសារដ៏មានសុភមង្គលក្រោមការជូនពរពីអ្នកទាំងអស់គ្នា។' }
  ],
  bgMotionEnabled: true,
  slideshowEnabled: true,
  titleKm: 'សិរីសួស្ដីអាពាហ៍ពិពាហ៍',
  titleEn: 'The Wedding Celebration',
  groomKm: 'សុខ សុវណ្ណារ៉ា',
  groomEn: 'Sovannara Sok',
  groomParents: 'លោក សុខ វិជ្ជា និង លោកស្រី ចាន់ សុភាព',
  brideKm: 'លីម ចន្ទ្រា',
  brideEn: 'Chantrea Lim',
  brideParents: 'លោក លីម រតនា និង លោកស្រី កែវ ម៉ាលី',
  guestName: 'លោក សុខ វិបុល និងភរិយា',
  invitationText: 'យើងខ្ញុំមានកិត្តិយសសូមគោរពអញ្ជើញ ឯកឧត្តម អ្នកឧកញ៉ា លោកជំទាវ លោក លោកស្រី អ្នកនាងកញ្ញា ចូលរួមជាអធិបតី និងជាភ្ញៀវកិត្តិយស ដើម្បីប្រសិទ្ធពរជ័យ សិរីមង្គល វិបុលសុខ មហាប្រសើរ ដល់គូស្វាមីភរិយាថ្មី។',
  weddingDate: '2026-12-20',
  weddingTime: '17:00',
  dateDisplayKm: 'ថ្ងៃអាទិត្យ ទី២០ ខែធ្នូ ឆ្នាំ២០២៦',
  venueName: 'មជ្ឈមណ្ឌលសន្និបាត និងពិព័រណ៍កោះពេជ្រ (អគារ G)',
  venueAddress: 'សង្កាត់ទន្លេបាសាក់ ខណ្ឌចំការមន រាជធានីភ្នំពេញ',
  mapUrl: 'https://maps.google.com/?q=Koh+Pich+Phnom+Penh',
  mapQrEnabled: true,
  contactPhone: '012 345 678 / 016 987 654',

  /* ថ្ងៃទី ១ ៖ ថ្ងៃចូលរោង */
  day1Title: 'ថ្ងៃទី ១ ៖ ថ្ងៃចូលរោង',
  day1Date: 'ថ្ងៃសៅរ៍ ទី១៩ ខែធ្នូ ឆ្នាំ២០២៦',
  day1Schedule: [
    { icon: 'krong_peali', time: '03:00 រសៀល', title: 'ពិធីក្រុងពាលី និងសែនព្រេនបួងសួងសុំសេចក្តីសុខ' },
    { icon: 'monk_blessing', time: '04:00 រសៀល', title: 'ពិធីសូត្រមន្តចម្រើនព្រះបរិត្ត' },
    { icon: 'dinner', time: '06:00 ល្ងាច', title: 'ពិធីពិសាអាហារពេលល្ងាច (ថ្ងៃចូលរោង)' }
  ],

  /* ថ្ងៃទី ២ ៖ ថ្ងៃសិរីមង្គល (ថ្ងៃការ) */
  day2Title: 'ថ្ងៃទី ២ ៖ ថ្ងៃសិរីមង្គល (ថ្ងៃការ)',
  day2Date: 'ថ្ងៃអាទិត្យ ទី២០ ខែធ្នូ ឆ្នាំ២០២៦',
  day2Schedule: [
    { icon: 'procession', time: '06:30 ព្រឹក', title: 'ជួបជុំភ្ញៀវកិត្តិយស និងពិធីហែជំនូន (កំណត់)' },
    { icon: 'rings', time: '08:00 ព្រឹក', title: 'ពិធីពិសាអាហារពេលព្រឹក និងពិធីបំពាក់ចិញ្ចៀន' },
    { icon: 'hair_cutting', time: '09:30 ព្រឹក', title: 'ពិធីកាត់សក់បង្កក់សិរី' },
    { icon: 'knot_tying', time: '10:30 ព្រឹក', title: 'ពិធីសំពះផ្ទឹម ចងដៃ និងបង្វិលពពិល' },
    { icon: 'dinner', time: '05:00 ល្ងាច', title: 'ពិធីពិសាភោជនាហារ នៅមជ្ឈមណ្ឌលកោះពេជ្រ អគារ G' }
  ],

  coverPhoto: '/images/couple-portrait.jpg',
  galleryPhotos: ['/images/couple-portrait.jpg'],
  musicEnabled: true,
  petalsEnabled: true,
  coverEnabled: true,
  giftEnabled: true,
  bankName: 'ABA Bank (KHQR)',
  accountName: 'SOVANNARA & CHANTREA',
  accountNumber: '001 234 567',
  qrImage: '',
  wishes: [
    {
      name: 'សុខ ដារ៉ា',
      status: 'ចូលរួម',
      guests: 2,
      message: 'សូមជូនពរគូស្វាមីភរិយាថ្មី ជួបតែសេចក្តីសុខ សុភមង្គល និងស្រឡាញ់គ្នាជារៀងរហូត!'
    },
    {
      name: 'កញ្ញា ស្រីនាង',
      status: 'ចូលរួម',
      guests: 1,
      message: 'អបអរសាទរថ្ងៃមង្គលការ! រង់ចាំចូលរួមអបអរសាទរយ៉ាងសប្បាយរីករាយ!'
    }
  ]
};

window.INV_SVGS = {
  corner: `<svg viewBox="0 0 80 80" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M6 6H62C46 6 38 15 36 25C35 16 26 11 17 15C11 18 11 27 18 30C10 31 6 39 6 62V6Z" stroke="currentColor" stroke-width="1.6" fill="currentColor" fill-opacity="0.14"/>
    <path d="M12 12H44C34 12 28 18 28 24C22 24 12 30 12 44V12Z" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"/>
    <circle cx="18" cy="18" r="3" fill="currentColor"/>
    <circle cx="30" cy="12" r="1.6" fill="currentColor"/>
    <circle cx="12" cy="30" r="1.6" fill="currentColor"/>
    <path d="M6 40C16 38 24 30 30 22" stroke="currentColor" stroke-width="1.2" stroke-linecap="round"/>
  </svg>`,
  emblem: `<svg viewBox="0 0 96 96" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="48" cy="48" r="43" stroke="currentColor" stroke-width="1.2" stroke-dasharray="3 4"/>
    <circle cx="48" cy="48" r="37" stroke="currentColor" stroke-width="1.6"/>
    <circle cx="48" cy="48" r="32" stroke="currentColor" stroke-width="0.9" stroke-opacity="0.65"/>
    <path d="M48 18C53 30 63 38 74 48C63 58 53 66 48 78C43 66 33 58 22 48C33 38 43 30 48 18Z" fill="currentColor" fill-opacity="0.16" stroke="currentColor" stroke-width="1.5"/>
    <path d="M48 28L55 48L48 68L41 48L48 28Z" stroke="currentColor" stroke-width="1.2" fill="currentColor" fill-opacity="0.22"/>
    <circle cx="48" cy="48" r="5" fill="currentColor"/>
  </svg>`,
  topFlourish: `<svg viewBox="0 0 180 48" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M12 30C34 30 48 12 72 20C82 23 87 28 90 34C93 28 98 23 108 20C132 12 146 30 168 30" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M36 24C52 16 68 24 90 12C112 24 128 16 144 24" stroke="currentColor" stroke-width="1" stroke-opacity="0.65"/>
    <path d="M90 4L97 18L90 26L83 18L90 4Z" fill="currentColor"/>
    <circle cx="54" cy="21" r="2.4" fill="currentColor"/>
    <circle cx="126" cy="21" r="2.4" fill="currentColor"/>
    <circle cx="24" cy="28" r="1.8" fill="currentColor"/>
    <circle cx="156" cy="28" r="1.8" fill="currentColor"/>
  </svg>`,
  houseEmblem: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="54" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 4" stroke-opacity="0.75"/>
    <circle cx="60" cy="60" r="47" stroke="currentColor" stroke-width="1.8" fill="currentColor" fill-opacity="0.08"/>
    <path d="M26 59L60 30L94 59" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M35 54V86H85V54" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="currentColor" fill-opacity="0.1"/>
    <path d="M52 86V67C52 63.5 55.5 61 60 61C64.5 61 68 63.5 68 67V86" stroke="currentColor" stroke-width="2.2" fill="currentColor" fill-opacity="0.18"/>
    <path d="M60 20L64 27L60 31L56 27L60 20Z" fill="currentColor"/>
    <circle cx="43" cy="67" r="3" stroke="currentColor" stroke-width="1.6"/>
    <circle cx="77" cy="67" r="3" stroke="currentColor" stroke-width="1.6"/>
    <path d="M22 86H98" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
  </svg>`,
  engagementEmblem: `<svg viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
    <circle cx="60" cy="60" r="54" stroke="currentColor" stroke-width="1.4" stroke-dasharray="4 4" stroke-opacity="0.75"/>
    <circle cx="60" cy="60" r="47" stroke="currentColor" stroke-width="1.8" fill="currentColor" fill-opacity="0.08"/>
    <circle cx="48" cy="68" r="19" stroke="currentColor" stroke-width="2.8" fill="currentColor" fill-opacity="0.07"/>
    <circle cx="72" cy="68" r="19" stroke="currentColor" stroke-width="2.8" fill="currentColor" fill-opacity="0.07"/>
    <path d="M48 33L56 44L48 51L40 44L48 33Z" stroke="currentColor" stroke-width="2.2" fill="currentColor" fill-opacity="0.25"/>
    <path d="M72 37L78 45L72 50L66 45L72 37Z" stroke="currentColor" stroke-width="2" fill="currentColor" fill-opacity="0.2"/>
    <path d="M60 22L62.5 28L60 32L57.5 28L60 22Z" fill="currentColor"/>
  </svg>`,
  sampleQr: `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
    <rect width="120" height="120" rx="8" fill="#ffffff"/>
    <rect x="10" y="10" width="30" height="30" rx="4" fill="none" stroke="#111" stroke-width="5"/>
    <rect x="18" y="18" width="14" height="14" rx="2" fill="#111"/>
    <rect x="80" y="10" width="30" height="30" rx="4" fill="none" stroke="#111" stroke-width="5"/>
    <rect x="88" y="18" width="14" height="14" rx="2" fill="#111"/>
    <rect x="10" y="80" width="30" height="30" rx="4" fill="none" stroke="#111" stroke-width="5"/>
    <rect x="18" y="88" width="14" height="14" rx="2" fill="#111"/>
    <rect x="50" y="12" width="8" height="8" fill="#111"/>
    <rect x="62" y="20" width="8" height="8" fill="#111"/>
    <rect x="50" y="30" width="12" height="8" fill="#111"/>
    <rect x="14" y="50" width="8" height="16" fill="#111"/>
    <rect x="28" y="54" width="10" height="8" fill="#111"/>
    <rect x="48" y="48" width="24" height="24" rx="5" fill="#b91c1c"/>
    <text x="60" y="64" text-anchor="middle" fill="#fff" font-size="9" font-weight="bold" font-family="sans-serif">KHQR</text>
    <rect x="82" y="50" width="10" height="10" fill="#111"/>
    <rect x="98" y="56" width="10" height="14" fill="#111"/>
    <rect x="52" y="82" width="10" height="10" fill="#111"/>
    <rect x="68" y="84" width="14" height="8" fill="#111"/>
    <rect x="86" y="80" width="12" height="12" fill="#111"/>
    <rect x="54" y="98" width="20" height="10" fill="#111"/>
    <rect x="82" y="98" width="24" height="10" fill="#111"/>
  </svg>`
};
