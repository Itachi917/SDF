// ======================================================
// صَدف — Application Configuration
// ======================================================

const CONFIG = {
  appName: 'صَدف',
  appTagline: 'دعوات رقمية أنيقة صُممت لتجعل منسباتك أكثر تميزاً',

  // Admin credentials — change before deploy
  adminUser: 'admin',
  adminPass: 'sadaf2024',

  // PayPal
  paypalClientId: 'sb', // sandbox mode

  // Base currency (internal pricing)
  baseCurrency: 'OMR',

  // Exchange rates API (optional)
  exchangeApiKey: '',
  exchangeApiUrl: 'https://v6.exchangerate-api.com/v6/',

  // Static exchange rates (fallback — rates relative to 1 OMR)
  exchangeRates: {
    OMR: 1,
    AED: 9.53,
    SAR: 9.74,
    KWD: 0.80,
    BHD: 0.98,
    QAR: 9.46
  },

  currencySymbols: {
    OMR: 'ر.ع',
    AED: 'د.إ',
    SAR: 'ر.س',
    KWD: 'د.ك',
    BHD: 'د.ب',
    QAR: 'ر.ق'
  },

  currencyNames: {
    OMR: 'ريال عماني',
    AED: 'درهم إماراتي',
    SAR: 'ريال سعودي',
    KWD: 'دينار كويتي',
    BHD: 'دينار بحريني',
    QAR: 'ريال قطري'
  },

  // Default prices in OMR
  defaultPricePdf: 3,
  defaultPriceImg: 2,

  // Watermark defaults
  defaultWatermark: {
    text: 'صَدف',
    font: 'Amiri',
    size: 40,
    color: '#1E40AF',
    opacity: 0.12,
    rotation: -30,
    x: 50,
    y: 50,
    enabled: true
  },

  // Available fonts
  fonts: [
    { name: 'Amiri', family: 'Amiri' },
    { name: 'Cairo', family: 'Cairo' },
    { name: 'Tajawal', family: 'Tajawal' },
    { name: 'IBM Plex Arabic', family: 'IBM Plex Sans Arabic' },
    { name: 'Noto Kufi Arabic', family: 'Noto Kufi Arabic' },
    { name: 'Reem Kufi', family: 'Reem Kufi' },
    { name: 'Changa', family: 'Changa' },
    { name: 'Almarai', family: 'Almarai' }
  ],

  // Categories
  categories: [
    { id: 'birth', name: 'مواليد', icon: '👶' },
    { id: 'birthday', name: 'أعياد ميلاد', icon: '🎂' },
    { id: 'wedding', name: 'زواج', icon: '💍' },
    { id: 'graduation', name: 'تخرج', icon: '🎓' },
    { id: 'other', name: 'أخرى', icon: '🎉' }
  ]
};
