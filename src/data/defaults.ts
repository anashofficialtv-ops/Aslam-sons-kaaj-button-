import { CustomerReview, Product, ShopSettings } from '../types';

export const HERO_SHOP_IMAGE = '/src/assets/images/hero_kaj_button_shop_1797248195707.jpg';
export const IMG_BELT_ROLL = '/src/assets/images/product_belt_roll_1797248195715.jpg';
export const IMG_THREAD_CONES = '/src/assets/images/product_thread_cones_1797248195739.jpg';
export const IMG_BUTTONS_HOOKS = '/src/assets/images/product_buttons_hooks_1797248199512.jpg';
export const IMG_FRONT_PATTI = '/src/assets/images/product_front_patti_1797248195249.jpg';

export const SHOP_GOOGLE_MAPS_URL =
  'https://www.google.com/maps/dir/?api=1&destination=Aslam+and+Sons+Kaaj+Button+Harun+Market+Hodal+Road+Adda+Wali+Masjid+Malai';
export const DEFAULT_SHOP_ADDRESS =
  'हारून मार्केट, गांव मलाई, होडल रोड, अड्डा वाली मस्जिद के सामने';
export const DEFAULT_PHONEPE_QR = '/assets/aistudio/Screenshot_2026_1215_071147_1370061f.jpg';

export const DEFAULT_SETTINGS: ShopSettings = {
  whatsappNumber: '919671513062',
  phoneDisplay: '9671513062',
  hourlyRate: 100,
  openTime: '08:00',
  closeTime: '20:00',
  minutesPerKaj: 4.5,
  penaltyPerDay: 10,
  graceDays: 0,
  normalDeliveryDays: 3,
  emergencyDeliveryCharge: 20,
  upiId1: '9671513062@ybl',
  upiLabel1: 'Aslam Sons (PhonePe / Primary QR)',
  upiId2: 'aslamsons@upi',
  upiLabel2: 'Aslam Sons (वैकल्पिक UPI)',
  qrImage1: DEFAULT_PHONEPE_QR,
  qrImage2: '',
  shopPhoto: HERO_SHOP_IMAGE,
  aboutText:
    'असलम सन्स काज बटन शॉप पर सभी दर्जी भाइयों के लिए बढ़िया क्वालिटी का टेलरिंग सामान, मशीन से सटीक काज-बटन का काम और समय पर सेवा उपलब्ध है। हम ईमानदारी, साफ़-सुथरे काम और भरोसेमंद रेट के लिए जाने जाते हैं।',
  address: DEFAULT_SHOP_ADDRESS,
  timingsText: 'सुबह 8:00 बजे से शाम 8:00 बजे तक (प्रतिदिन)',
  rateListText: [
    'कुर्ता काज बटन | ₹10 प्रति कुर्ता',
    'शर्ट काज बटन | ₹15 से ₹20',
    'पेंट में काज या बटन लगाना | ₹2 से ₹5',
    'जैकेट/कोट में काज | ₹10',
  ].join('\n'),
  rateMessages: [
    'फ़िलहाल महंगाई के हिसाब से हमें अपने रेट बढ़ाने पड़ रहे हैं, इसलिए सभी दर्जी भाई सहयोग करें। धन्यवाद।',
    'जैसा काम वैसा दाम, जैसा दाम वैसा काम।',
    'उधार की तारीख़ के बाद हर दिन ₹10 जुर्माना लगेगा।',
  ].join('\n'),
  holidays: [],
  blockedSlots: {},
  typography: {
    brandTitle: {
      text: 'Aslam Sons & Kaj Button Shop',
      color: '#FFFFFF',
      bold: true,
      italic: false,
      size: 'md',
      fontFamily: 'serif',
    },
    brandSubtitle: {
      text: 'असलम सन्स काज बटन शॉप',
      color: '#E8C25B',
      bold: false,
      italic: false,
      size: 'sm',
      fontFamily: 'devanagari',
    },
    heroTagline: {
      text: 'असलम सन्स काज बटन शॉप — बुकिंग वाले का काम सबसे पहले',
      color: '#E2E8F0',
      bold: false,
      italic: false,
      size: 'md',
      fontFamily: 'devanagari',
    },
    proverb: {
      text: '“आज नगद, कल उधार — प्रेम की कैंची है यार”',
      color: '#F5D98B',
      bold: true,
      italic: false,
      size: 'md',
      fontFamily: 'devanagari',
    },
    headingColor: '',
    headingBold: true,
    bodyScale: 'md',
  },
};

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-belt-roll',
    name: 'बेल्ट रोल',
    image: IMG_BELT_ROLL,
    fallbackIcon: 'belt',
    variants: [
      { id: 'v-belt-1', label: 'सादा रोल (टाइप 1)', price: 80, unit: 'रोल', stockText: '25 रोल', quality: 'सस्ता', inStock: true },
      { id: 'v-belt-2', label: 'मध्यम रोल (टाइप 2)', price: 90, unit: 'रोल', stockText: '30 रोल', quality: 'मध्यम', inStock: true },
      { id: 'v-belt-3', label: 'स्पेशल हैवी रोल (टाइप 3)', price: 150, unit: 'रोल', stockText: '20 रोल', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-front-patti',
    name: 'सामने की पट्टी',
    image: IMG_FRONT_PATTI,
    fallbackIcon: 'patti',
    variants: [
      { id: 'v-patti-1', label: 'टाइप 1', price: 50, unit: 'रोल', stockText: '40 रोल', quality: 'सस्ता', inStock: true },
      { id: 'v-patti-2', label: 'टाइप 2', price: 60, unit: 'रोल', stockText: '35 रोल', quality: 'मध्यम', inStock: true },
      { id: 'v-patti-3', label: 'टाइप 3 (प्रीमियम)', price: 70, unit: 'रोल', stockText: '30 रोल', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-hook',
    name: 'हुक',
    image: IMG_BUTTONS_HOOKS,
    fallbackIcon: 'hook',
    variants: [
      { id: 'v-hook-1', label: 'सादा हुक (डिब्बी)', price: 40, unit: 'डिब्बा', stockText: '50 डिब्बे', quality: 'मध्यम', inStock: true },
      { id: 'v-hook-2', label: 'बढ़िया स्टील हुक', price: 50, unit: 'डिब्बा', stockText: '45 डिब्बे', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-chain',
    name: 'चैन',
    image: IMG_BUTTONS_HOOKS,
    fallbackIcon: 'chain',
    variants: [
      { id: 'v-chain-1', label: 'साधारण चैन', price: 40, unit: 'दर्जन', stockText: '60 दर्जन', quality: 'मध्यम', inStock: true },
      { id: 'v-chain-2', label: 'मज़बूत ब्रास चैन', price: 50, unit: 'दर्जन', stockText: '40 दर्जन', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-panni',
    name: 'पन्नी',
    fallbackIcon: 'panni',
    variants: [
      { id: 'v-panni-1', label: '1 किलो पैकेट', price: 130, unit: 'किलो', stockText: '30 पैकेट', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-cone',
    name: 'कोन (धागा)',
    image: IMG_THREAD_CONES,
    fallbackIcon: 'cone',
    variants: [
      { id: 'v-cone-1', label: 'छोटा कोन (टाइप 1)', price: 25, unit: 'पीस', stockText: '120 पीस', quality: 'सस्ता', inStock: true },
      { id: 'v-cone-2', label: 'मध्यम कोन (टाइप 2)', price: 40, unit: 'पीस', stockText: '90 पीस', quality: 'मध्यम', inStock: true },
      { id: 'v-cone-3', label: 'बड़ा स्पेशल कोन (टाइप 3)', price: 50, unit: 'पीस', stockText: '80 पीस', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-pasting',
    name: 'पेस्टिंग',
    image: IMG_FRONT_PATTI,
    fallbackIcon: 'pasting',
    variants: [
      { id: 'v-pasting-1', label: 'पेस्टिंग टाइप 1 (हल्की)', price: 0, unit: 'मीटर', stockText: '50 मीटर', quality: 'सस्ता', inStock: true },
      { id: 'v-pasting-2', label: 'पेस्टिंग टाइप 2 (मध्यम)', price: 0, unit: 'मीटर', stockText: '50 मीटर', quality: 'मध्यम', inStock: true },
      { id: 'v-pasting-3', label: 'पेस्टिंग टाइप 3 (बढ़िया)', price: 0, unit: 'मीटर', stockText: '50 मीटर', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-chalk-patti',
    name: 'चौक की पट्टी',
    image: IMG_FRONT_PATTI,
    fallbackIcon: 'chalk',
    variants: [
      { id: 'v-cp-1', label: 'सादा पट्टी', price: 0, unit: 'पीस', stockText: 'स्टॉक उपलब्ध', quality: 'मध्यम', inStock: true },
      { id: 'v-cp-2', label: 'बढ़िया पट्टी', price: 0, unit: 'पीस', stockText: 'स्टॉक उपलब्ध', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-chalk-box',
    name: 'चौक के डिब्बे',
    image: IMG_FRONT_PATTI,
    fallbackIcon: 'chalk',
    variants: [
      { id: 'v-cb-1', label: 'छोटा डिब्बा', price: 0, unit: 'डिब्बा', stockText: 'स्टॉक उपलब्ध', quality: 'मध्यम', inStock: true },
      { id: 'v-cb-2', label: 'बड़ा डिब्बा', price: 0, unit: 'डिब्बा', stockText: 'स्टॉक उपलब्ध', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-eye',
    name: 'आई',
    fallbackIcon: 'eye',
    variants: [
      { id: 'v-eye-1', label: 'सादा आई पैकेट', price: 0, unit: 'पैकेट', stockText: 'स्टॉक उपलब्ध', quality: 'मध्यम', inStock: true },
      { id: 'v-eye-2', label: 'मज़बूत आई पैकेट', price: 0, unit: 'पैकेट', stockText: 'स्टॉक उपलब्ध', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-feeta',
    name: 'फीता (इंची टेप)',
    image: IMG_FRONT_PATTI,
    fallbackIcon: 'tape',
    variants: [
      { id: 'v-feeta-1', label: 'साधारण फीता', price: 0, unit: 'पीस', stockText: 'स्टॉक उपलब्ध', quality: 'सस्ता', inStock: true },
      { id: 'v-feeta-2', label: 'बढ़िया मोटा फीता', price: 0, unit: 'पीस', stockText: 'स्टॉक उपलब्ध', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-button',
    name: 'बटन',
    image: IMG_BUTTONS_HOOKS,
    fallbackIcon: 'button',
    variants: [
      { id: 'v-btn-1', label: 'शर्ट बटन (पत्ता/दर्जन)', price: 0, unit: 'दर्जन', stockText: 'स्टॉक उपलब्ध', quality: 'मध्यम', inStock: true },
      { id: 'v-btn-2', label: 'कुर्ता / कोट स्पेशल बटन', price: 0, unit: 'दर्जन', stockText: 'स्टॉक उपलब्ध', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-oil-kuppi',
    name: 'तेल की कुप्पी',
    fallbackIcon: 'oil',
    variants: [
      { id: 'v-oil-1', label: 'छोटी कुप्पी', price: 0, unit: 'पीस', stockText: 'स्टॉक उपलब्ध', quality: 'मध्यम', inStock: true },
      { id: 'v-oil-2', label: 'बड़ी मशीन ऑयल कुप्पी', price: 0, unit: 'पीस', stockText: 'स्टॉक उपलब्ध', quality: 'बढ़िया', inStock: true },
    ],
  },
  {
    id: 'prod-nali',
    name: 'नली (बॉबिन / धागा नली)',
    image: IMG_THREAD_CONES,
    fallbackIcon: 'bobbin',
    variants: [
      { id: 'v-nali-1', label: 'साधारण नली', price: 0, unit: 'दर्जन', stockText: 'स्टॉक उपलब्ध', quality: 'मध्यम', inStock: true },
      { id: 'v-nali-2', label: 'बढ़िया नली', price: 0, unit: 'दर्जन', stockText: 'स्टॉक उपलब्ध', quality: 'बढ़िया', inStock: true },
    ],
  },
];

export const INITIAL_REVIEWS: CustomerReview[] = [
  {
    id: 'rev-1',
    name: 'सलीम टेलर (मलाई)',
    rating: 5,
    comment: 'काज-बटन की फिनिशिंग बहुत ही साफ़-सुथरी है और बुकिंग करने पर काम तुरंत समय पर मिल जाता है।',
    dateISO: '2026-12-01',
    createdAt: '2026-12-01T10:00:00.000Z',
  },
  {
    id: 'rev-2',
    name: 'इमरान मास्टर (होडल रोड)',
    rating: 5,
    comment: 'बेल्ट रोल, धागा कोन और पेस्टिंग सब एक ही दुकान पर सही रेट में मिल जाता है। व्यवहार बहुत बढ़िया है।',
    dateISO: '2026-12-05',
    createdAt: '2026-12-05T11:30:00.000Z',
  },
  {
    id: 'rev-3',
    name: 'शाहिद अंसारी',
    rating: 5,
    comment: 'इमरजेंसी डिलीवरी से उसी दिन सामान दुकान पर पहुँच गया। सिलाई भाइयों के लिए सबसे भरोसेमंद जगह।',
    dateISO: '2026-12-09',
    createdAt: '2026-12-09T14:15:00.000Z',
  },
  {
    id: 'rev-4',
    name: 'राशिद खान (न्यू स्टार टेलर्स)',
    rating: 4,
    comment: 'कुर्ता और शर्ट के काज बहुत मज़बूत बनते हैं। ऑनलाइन बुकिंग सुविधा से समय की बहुत बचत होती है।',
    dateISO: '2026-12-12',
    createdAt: '2026-12-12T16:40:00.000Z',
  },
];
