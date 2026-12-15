import { LanguageCode } from '../types';

export interface UIStrings {
  // Themes & Languages
  themeWhite: string;
  themeDark: string;
  themeBrown: string;
  customerSettings: string;
  customerSettingsDesc: string;
  chooseLanguage: string;
  chooseTheme: string;
  close: string;

  // Navigation
  customerServices: string;
  shopkeeperSection: string;
  navHome: string;
  navProducts: string;
  navBooking: string;
  navOrder: string;
  navPayment: string;
  navAbout: string;
  shopkeeperLogin: string;
  shopkeeperPanel: string;
  shopkeeperLogout: string;
  contactAddress: string;
  previewBannerText: string;
  exitPreview: string;

  // Home
  heroBookBtn: string;
  cardProductsTitle: string;
  cardProductsSub: string;
  cardBookingTitle: string;
  cardBookingSub: string;
  cardOrderTitle: string;
  cardOrderEmptySub: string;
  cardOrderCountSub: (n: number) => string;
  cardPaymentTitle: string;
  cardPaymentSub: string;
  normalDeliveryTitle: (days: number) => string;
  normalDeliveryDesc: (days: number) => string;
  emergencyDeliveryTitle: (charge: string) => string;
  emergencyDeliveryDesc: (charge: string) => string;
  viewTimingsAddress: string;
  rateListTitle: string;
  rateListSub: (hourly: number) => string;
  bookSlotBtn: string;

  // Products
  productsHeading: string;
  productsDeliverySub: (days: number, charge: number) => string;
  searchPlaceholder: string;
  noProductsFound: string;
  noProductsHint: string;
  qualityLabel: string;
  outOfStock: string;
  askAtShop: string;
  itemsSelected: (n: number) => string;
  viewOrderBtn: string;

  // Order
  orderHeading: string;
  orderSub: string;
  cartEmptyTitle: string;
  cartEmptySub: string;
  browseProductsBtn: string;
  selectedItemsTitle: string;
  addMoreItems: string;
  itemsSubtotal: string;
  freeLabel: string;
  grandTotalLabel: string;
  chooseDeliveryTitle: string;
  deliveryNormalTitle: (days: number) => string;
  deliveryNormalDesc: (days: number) => string;
  deliveryEmergencyTitle: string;
  deliveryEmergencyDesc: string;
  deliveryPickupTitle: string;
  deliveryPickupDesc: string;
  customerDetailsTitle: string;
  nameLabel: string;
  tailorLabel: string;
  phoneLabel: string;
  addressRequiredLabel: string;
  addressOptionalLabel: string;
  payOnlineBtn: (total: string) => string;
  payShopBtn: (total: string) => string;
  payDeliveryShopBtn: (total: string) => string;

  // Booking
  bookingHeading: string;
  bookingSub: (rate: string) => string;
  bookingPriorityBadge: string;
  step1Day: string;
  step2Mode: string;
  modeMinutes: string;
  modeKaj: string;
  step3Slot: string;
  step3Hint: string;
  step4Details: string;
  holidayNotice: string;

  // Payment
  paymentHeading: string;
  paymentSub: string;
  copyBtn: string;
  copiedBtn: string;
  openUpiBtn: string;
  paymentStepsTitle: string;
  paymentSteps: string[];

  // About
  aboutHeading: string;
  aboutSub: string;
  timingsLabel: string;
  phoneWhatsappLabel: string;
  addressLabel: string;
  callBtn: string;
}

export const TRANSLATIONS: Record<LanguageCode, UIStrings> = {
  hi: {
    themeWhite: 'वाइट',
    themeDark: 'डार्क',
    themeBrown: 'ब्राउन',
    customerSettings: 'ग्राहक सेटिंग',
    customerSettingsDesc: 'अपनी पसंद की भाषा और रंग मोड चुनें',
    chooseLanguage: 'भाषा चुनें (Language)',
    chooseTheme: 'रंग मोड चुनें (Theme)',
    close: 'बंद करें',

    customerServices: 'ग्राहक सेवाएँ',
    shopkeeperSection: 'दुकानदार प्रबंधन',
    navHome: 'मुख्य पेज',
    navProducts: 'सामान (मेन्यू)',
    navBooking: 'काज बटन बुकिंग',
    navOrder: 'मेरा ऑर्डर',
    navPayment: 'भुगतान (UPI / QR)',
    navAbout: 'हमारे बारे में',
    shopkeeperLogin: 'दुकानदार लॉगिन',
    shopkeeperPanel: 'दुकानदार पैनल',
    shopkeeperLogout: 'दुकानदार लॉगआउट',
    contactAddress: 'संपर्क व पता',
    previewBannerText: 'ग्राहक प्रीव्यू मोड चालू है — वेबसाइट ग्राहकों को बिल्कुल ऐसी दिखेगी',
    exitPreview: 'दुकानदार सेटिंग पर लौटें',

    heroBookBtn: 'काज बटन बुक करें',
    cardProductsTitle: 'सामान',
    cardProductsSub: 'बेल्ट, पट्टी, हुक, चैन, कोन',
    cardBookingTitle: 'बुकिंग',
    cardBookingSub: 'काज-बटन का समय बुक करें',
    cardOrderTitle: 'ऑर्डर',
    cardOrderEmptySub: 'अपना सामान ऑर्डर देखें',
    cardOrderCountSub: (n) => `${n} सामान टोकरी में`,
    cardPaymentTitle: 'भुगतान',
    cardPaymentSub: 'UPI ID और QR कोड देखें',
    normalDeliveryTitle: (days) => `सामान्य डिलीवरी — ${days} दिन में (मुफ़्त)`,
    normalDeliveryDesc: (days) => `सामान ऑर्डर करने पर ${days} दिन के अंदर आपके पते पर पहुँचेगा।`,
    emergencyDeliveryTitle: (charge) => `इमरजेंसी / फ़ास्ट डिलीवरी — उसी दिन (${charge} चार्ज)`,
    emergencyDeliveryDesc: (charge) => `ज़रूरी सामान उसी दिन डिलीवर हो जाएगा (सिर्फ़ ${charge} फ़ास्ट चार्ज)।`,
    viewTimingsAddress: 'दुकान का पता व समय देखें',
    rateListTitle: 'काज-बटन रेट लिस्ट',
    rateListSub: (hourly) => `साफ़-सुथरा काम और तय रेट · बुकिंग रेट ₹${hourly} प्रति घंटा`,
    bookSlotBtn: 'समय बुक करें',

    productsHeading: 'सामान (मेन्यू)',
    productsDeliverySub: (days, charge) =>
      `सामान्य डिलीवरी ${days} दिन में (मुफ़्त) · इमरजेंसी सामान उसी दिन डिलीवर (+₹${charge})`,
    searchPlaceholder: 'सामान खोजें (जैसे बेल्ट, हुक, कोन)...',
    noProductsFound: 'कोई सामान नहीं मिला',
    noProductsHint: 'कृपया दूसरा नाम लिखकर खोजें।',
    qualityLabel: 'क्वालिटी',
    outOfStock: 'स्टॉक में नहीं',
    askAtShop: 'रेट दुकान पर पूछें (जल्द अपडेट होगा)',
    itemsSelected: (n) => `${n} आइटम चुने`,
    viewOrderBtn: 'ऑर्डर देखें',

    orderHeading: 'मेरा ऑर्डर',
    orderSub: 'चुने गए सामान की जाँच करें, डिलीवरी विकल्प चुनें और ऑर्डर पक्का करें',
    cartEmptyTitle: 'आपकी टोकरी अभी खाली है',
    cartEmptySub: 'सामान मेन्यू में जाकर अपनी ज़रूरत का सामान जोड़ें।',
    browseProductsBtn: 'सामान मेन्यू देखें',
    selectedItemsTitle: 'चुना गया सामान',
    addMoreItems: '+ और सामान जोड़ें',
    itemsSubtotal: 'सामान का कुल',
    freeLabel: 'मुफ़्त',
    grandTotalLabel: 'कुल देय रक़म',
    chooseDeliveryTitle: 'डिलीवरी का तरीका चुनें',
    deliveryNormalTitle: (days) => `सामान्य डिलीवरी (${days} दिन में)`,
    deliveryNormalDesc: (days) => `${days} दिन के अंदर सामान आपके पते पर पहुँचेगा`,
    deliveryEmergencyTitle: 'इमरजेंसी / फ़ास्ट डिलीवरी (उसी दिन)',
    deliveryEmergencyDesc: 'ज़रूरी सामान आज ही डिलीवर होगा',
    deliveryPickupTitle: 'दुकान से खुद लेंगे',
    deliveryPickupDesc: 'सामान तैयार होने पर दुकान से आकर ले जाएँ',
    customerDetailsTitle: 'ग्राहक का विवरण',
    nameLabel: 'आपका नाम *',
    tailorLabel: 'टेलर / दुकान का नाम *',
    phoneLabel: 'मोबाइल नंबर (10 अंक) *',
    addressRequiredLabel: 'डिलीवरी का पूरा पता *',
    addressOptionalLabel: 'पता (वैकल्पिक)',
    payOnlineBtn: (total) => `ऑनलाइन पैसे दें (${total})`,
    payShopBtn: (total) => `पैसे दुकान पर दूँगा (${total})`,
    payDeliveryShopBtn: (total) => `पैसे डिलीवरी / दुकान पर दूँगा (${total})`,

    bookingHeading: 'काज बटन बुकिंग',
    bookingSub: (rate) => `अपना दिन और समय पहले से बुक करें · रेट ${rate} प्रति घंटा`,
    bookingPriorityBadge: 'बुकिंग वाले का काम सबसे पहले',
    step1Day: '1. दिन चुनें (आज से 7 दिन)',
    step2Mode: '2. समय या काज की गिनती चुनें',
    modeMinutes: 'मिनट से',
    modeKaj: 'काज गिनती से',
    step3Slot: '3. शुरू होने का समय चुनें',
    step3Hint: 'कटे हुए समय बुक / बंद / बीत चुके हैं',
    step4Details: '4. अपना विवरण भरें',
    holidayNotice: 'इस तारीख़ को दुकान की छुट्टी है। कृपया कोई और दिन चुनें।',

    paymentHeading: 'भुगतान (UPI व QR कोड)',
    paymentSub: 'नीचे दी गई किसी भी UPI ID या QR कोड पर सुरक्षित ऑनलाइन भुगतान करें',
    copyBtn: 'कॉपी करें',
    copiedBtn: 'कॉपी हुआ',
    openUpiBtn: 'UPI ऐप से भुगतान खोलें',
    paymentStepsTitle: 'पैसे देने के आसान कदम',
    paymentSteps: [
      'ऊपर दी गई किसी भी UPI ID को कॉपी करें या QR कोड को PhonePe / Google Pay / Paytm से स्कैन करें।',
      'सही रक़म डालकर भुगतान पूरा करें।',
      'भुगतान के बाद स्क्रीनशॉट लेकर दुकानदार के WhatsApp नंबर पर भेज दें या दुकान पर दिखा दें।',
      'असली भुगतान की जाँच दुकानदार स्वयं हाथ से देखकर पक्की करेंगे।',
    ],

    aboutHeading: 'हमारे बारे में',
    aboutSub: 'असलम सन्स काज बटन शॉप — परिचय, समय और संपर्क जानकारी',
    timingsLabel: 'दुकान का समय',
    phoneWhatsappLabel: 'फ़ोन / WhatsApp',
    addressLabel: 'पता',
    callBtn: 'कॉल करें',
  },

  en: {
    themeWhite: 'White',
    themeDark: 'Dark',
    themeBrown: 'Brown',
    customerSettings: 'Customer Settings',
    customerSettingsDesc: 'Choose your preferred language and color mode',
    chooseLanguage: 'Select Language',
    chooseTheme: 'Select Theme Mode',
    close: 'Close',

    customerServices: 'Customer Menu',
    shopkeeperSection: 'Shopkeeper Panel',
    navHome: 'Home',
    navProducts: 'Products Menu',
    navBooking: 'Kaj Button Booking',
    navOrder: 'My Order',
    navPayment: 'Payment (UPI / QR)',
    navAbout: 'About Us',
    shopkeeperLogin: 'Shopkeeper Login',
    shopkeeperPanel: 'Shopkeeper Panel',
    shopkeeperLogout: 'Logout',
    contactAddress: 'Contact & Address',
    previewBannerText: 'Customer Preview Mode — Viewing the website exactly as customers see it',
    exitPreview: 'Return to Shopkeeper Settings',

    heroBookBtn: 'Book Kaj Button Slot',
    cardProductsTitle: 'Products',
    cardProductsSub: 'Belt rolls, patti, hooks, zippers, cones',
    cardBookingTitle: 'Booking',
    cardBookingSub: 'Book your kaj-button time slot',
    cardOrderTitle: 'My Order',
    cardOrderEmptySub: 'View your item cart & order',
    cardOrderCountSub: (n) => `${n} items in cart`,
    cardPaymentTitle: 'Payment',
    cardPaymentSub: 'UPI IDs & QR Codes',
    normalDeliveryTitle: (days) => `Normal Delivery — In ${days} Days (Free)`,
    normalDeliveryDesc: (days) => `Your items will be delivered within ${days} days at no extra cost.`,
    emergencyDeliveryTitle: (charge) => `Emergency / Fast Delivery — Same Day (${charge} charge)`,
    emergencyDeliveryDesc: (charge) => `Urgent items delivered the same day for just ${charge} fast charge.`,
    viewTimingsAddress: 'View Shop Timings & Address',
    rateListTitle: 'Kaj-Button Rate List',
    rateListSub: (hourly) => `Clean finishing & fixed rates · Booking rate ₹${hourly}/hour`,
    bookSlotBtn: 'Book Slot',

    productsHeading: 'Products Menu',
    productsDeliverySub: (days, charge) =>
      `Normal delivery in ${days} days (Free) · Emergency same-day delivery (+₹${charge})`,
    searchPlaceholder: 'Search products (belt, hook, cone)...',
    noProductsFound: 'No products found',
    noProductsHint: 'Try searching with a different keyword.',
    qualityLabel: 'Quality',
    outOfStock: 'Out of Stock',
    askAtShop: 'Rate updated soon (ask at shop)',
    itemsSelected: (n) => `${n} items selected`,
    viewOrderBtn: 'View Order',

    orderHeading: 'My Order',
    orderSub: 'Review your items, pick a delivery mode, and confirm your order',
    cartEmptyTitle: 'Your cart is empty',
    cartEmptySub: 'Visit the Products menu to add tailoring items.',
    browseProductsBtn: 'Browse Products',
    selectedItemsTitle: 'Selected Items',
    addMoreItems: '+ Add More Items',
    itemsSubtotal: 'Items Subtotal',
    freeLabel: 'Free',
    grandTotalLabel: 'Total Payable',
    chooseDeliveryTitle: 'Choose Delivery Option',
    deliveryNormalTitle: (days) => `Normal Delivery (${days} Days)`,
    deliveryNormalDesc: (days) => `Delivered to your address within ${days} days`,
    deliveryEmergencyTitle: 'Emergency / Fast Delivery (Same Day)',
    deliveryEmergencyDesc: 'Urgent items delivered today itself',
    deliveryPickupTitle: 'Self Pickup from Shop',
    deliveryPickupDesc: 'Collect directly from the shop when ready',
    customerDetailsTitle: 'Customer Details',
    nameLabel: 'Your Name *',
    tailorLabel: 'Tailor / Shop Name *',
    phoneLabel: 'Mobile Number (10 digits) *',
    addressRequiredLabel: 'Full Delivery Address *',
    addressOptionalLabel: 'Address (Optional)',
    payOnlineBtn: (total) => `Pay Online (${total})`,
    payShopBtn: (total) => `Pay at Shop (${total})`,
    payDeliveryShopBtn: (total) => `Pay on Delivery / Shop (${total})`,

    bookingHeading: 'Kaj Button Booking',
    bookingSub: (rate) => `Pre-book your day and slot · Rate ${rate}/hour`,
    bookingPriorityBadge: 'Booked Customers Served First',
    step1Day: '1. Select Day (Next 7 Days)',
    step2Mode: '2. Choose Duration or Kaj Count',
    modeMinutes: 'By Minutes',
    modeKaj: 'By Kaj Count',
    step3Slot: '3. Select Start Time',
    step3Hint: 'Crossed-out slots are booked, closed, or past',
    step4Details: '4. Enter Your Details',
    holidayNotice: 'Shop is closed on this date (Holiday). Please pick another day.',

    paymentHeading: 'Payment (UPI & QR Code)',
    paymentSub: 'Pay securely using either UPI ID or QR Code below',
    copyBtn: 'Copy',
    copiedBtn: 'Copied',
    openUpiBtn: 'Open UPI App to Pay',
    paymentStepsTitle: 'How to Pay',
    paymentSteps: [
      'Copy either UPI ID above or scan the QR code with PhonePe, Google Pay, or Paytm.',
      'Enter the exact amount and complete your payment.',
      'Share the payment screenshot on the shopkeeper’s WhatsApp number or show it at the shop.',
      'Actual payment verification is checked manually by the shopkeeper.',
    ],

    aboutHeading: 'About Us',
    aboutSub: 'Aslam Sons & Kaj Button Shop — Info, Timings & Contact',
    timingsLabel: 'Shop Timings',
    phoneWhatsappLabel: 'Phone / WhatsApp',
    addressLabel: 'Address',
    callBtn: 'Call Now',
  },

  ur: {
    themeWhite: 'وائٹ',
    themeDark: 'ڈارک',
    themeBrown: 'براؤن',
    customerSettings: 'کسٹمر سیٹنگ',
    customerSettingsDesc: 'اپنی پسند کی زبان اور رنگ موڈ منتخب کریں',
    chooseLanguage: 'زبان منتخب کریں',
    chooseTheme: 'رنگ موڈ منتخب کریں',
    close: 'بند کریں',

    customerServices: 'کسٹمر خدمات',
    shopkeeperSection: 'دکاندار پینل',
    navHome: 'ہوم پیج',
    navProducts: 'سامان (مینو)',
    navBooking: 'کاج بٹن بکنگ',
    navOrder: 'میرا آرڈر',
    navPayment: 'ادائیگی (UPI / QR)',
    navAbout: 'ہمارے بارے میں',
    shopkeeperLogin: 'دکاندار لاگ اِن',
    shopkeeperPanel: 'دکاندار پینل',
    shopkeeperLogout: 'لاگ آؤٹ',
    contactAddress: 'رابطہ اور پتہ',
    previewBannerText: 'کسٹمر پری ویو موڈ آن ہے — ویب سائٹ گاہکوں کو بالکل ایسی نظر آئے گی',
    exitPreview: 'دکاندار سیٹنگ پر واپس جائیں',

    heroBookBtn: 'کاج بٹن بک کریں',
    cardProductsTitle: 'سامان',
    cardProductsSub: 'بیلٹ رول، پٹی، ہک، چین، کون',
    cardBookingTitle: 'بکنگ',
    cardBookingSub: 'کاج بٹن کا وقت بک کریں',
    cardOrderTitle: 'آرڈر',
    cardOrderEmptySub: 'اپنا سامان آرڈر دیکھیں',
    cardOrderCountSub: (n) => `${n} سامان ٹوکری میں`,
    cardPaymentTitle: 'ادائیگی',
    cardPaymentSub: 'UPI ID اور QR کوڈ دیکھیں',
    normalDeliveryTitle: (days) => `نارمل ڈلیوری — ${days} دن میں (مفت)`,
    normalDeliveryDesc: (days) => `سامان آرڈر کرنے پر ${days} دن کے اندر آپ کے پتے پر پہنچ جائے گا۔`,
    emergencyDeliveryTitle: (charge) => `ایمرجنسی / فاسٹ ڈلیوری — اسی دن (${charge} چارج)`,
    emergencyDeliveryDesc: (charge) => `ضروری سامان اسی دن ڈلیور ہو جائے گا (صرف ${charge} فاسٹ چارج)۔`,
    viewTimingsAddress: 'دکان کا پتہ اور وقت دیکھیں',
    rateListTitle: 'کاج بٹن ریٹ لسٹ',
    rateListSub: (hourly) => `صفائی سے کام اور طے شدہ ریٹ · بکنگ ریٹ ₹${hourly} فی گھنٹہ`,
    bookSlotBtn: 'وقت بک کریں',

    productsHeading: 'سامان (مینو)',
    productsDeliverySub: (days, charge) =>
      `نارمل ڈلیوری ${days} دن میں (مفت) · ایمرجنسی سامان اسی دن ڈلیور (+₹${charge})`,
    searchPlaceholder: 'سامان تلاش کریں (بیلٹ، ہک، کون)...',
    noProductsFound: 'کوئی سامان نہیں ملا',
    noProductsHint: 'براہِ کرم دوسرا نام لکھ کر تلاش کریں۔',
    qualityLabel: 'کوالٹی',
    outOfStock: 'اسٹاک میں نہیں',
    askAtShop: 'ریٹ دکان پر پوچھیں',
    itemsSelected: (n) => `${n} آئٹم منتخب`,
    viewOrderBtn: 'آرڈر دیکھیں',

    orderHeading: 'میرا آرڈر',
    orderSub: 'منتخب سامان دیکھیں، ڈلیوری کا طریقہ چنیں اور آرڈر پکا کریں',
    cartEmptyTitle: 'آپ کی ٹوکری ابھی خالی ہے',
    cartEmptySub: 'سامان مینو میں جا کر اپنی ضرورت کا سامان شامل کریں۔',
    browseProductsBtn: 'سامان مینو دیکھیں',
    selectedItemsTitle: 'منتخب سامان',
    addMoreItems: '+ مزید سامان شامل کریں',
    itemsSubtotal: 'سامان کا کل',
    freeLabel: 'مفت',
    grandTotalLabel: 'کل واجب الادا رقم',
    chooseDeliveryTitle: 'ڈلیوری کا طریقہ منتخب کریں',
    deliveryNormalTitle: (days) => `نارمل ڈلیوری (${days} دن میں)`,
    deliveryNormalDesc: (days) => `${days} دن کے اندر سامان آپ کے پتے پر پہنچے گا`,
    deliveryEmergencyTitle: 'ایمرجنسی / فاسٹ ڈلیوری (اسی دن)',
    deliveryEmergencyDesc: 'ضروری سامان آج ہی ڈلیور ہو جائے گا',
    deliveryPickupTitle: 'دکان سے خود لیں گے',
    deliveryPickupDesc: 'سامان تیار ہونے پر دکان سے آ کر لے جائیں',
    customerDetailsTitle: 'گاہک کی تفصیلات',
    nameLabel: 'آپ کا نام *',
    tailorLabel: 'ٹیلر / دکان کا نام *',
    phoneLabel: 'موبائل نمبر (10 ہندسے) *',
    addressRequiredLabel: 'ڈلیوری کا مکمل پتہ *',
    addressOptionalLabel: 'پتہ (اختیاری)',
    payOnlineBtn: (total) => `آن لائن ادائیگی کریں (${total})`,
    payShopBtn: (total) => `پیسے دکان پر دوں گا (${total})`,
    payDeliveryShopBtn: (total) => `پیسے ڈلیوری / دکان پر دوں گا (${total})`,

    bookingHeading: 'کاج بٹن بکنگ',
    bookingSub: (rate) => `اپنا دن اور وقت پہلے سے بک کریں · ریٹ ${rate} فی گھنٹہ`,
    bookingPriorityBadge: 'بکنگ والے کا کام سب سے پہلے',
    step1Day: '1. دن منتخب کریں (آج سے 7 دن)',
    step2Mode: '2. وقت یا کاج کی گنتی منتخب کریں',
    modeMinutes: 'منٹ سے',
    modeKaj: 'کاج گنتی سے',
    step3Slot: '3. شروع ہونے کا وقت چنیں',
    step3Hint: 'کٹے ہوئے اوقات بک، بند یا گزر چکے ہیں',
    step4Details: '4. اپنی تفصیلات بھریں',
    holidayNotice: 'اس تاریخ کو دکان کی چھٹی ہے۔ براہِ کرم دوسرا دن چنیں۔',

    paymentHeading: 'ادائیگی (UPI اور QR کوڈ)',
    paymentSub: 'نیچے دی گئی کسی بھی UPI ID یا QR کوڈ پر محفوظ آن لائن ادائیگی کریں',
    copyBtn: 'کاپی کریں',
    copiedBtn: 'کاپی ہو گیا',
    openUpiBtn: 'UPI ایپ سے ادائیگی کھولیں',
    paymentStepsTitle: 'پیسے بھیجنے کے آسان مراحل',
    paymentSteps: [
      'اوپر دی گئی کسی بھی UPI ID کو کاپی کریں یا QR کوڈ کو PhonePe / Google Pay / Paytm سے اسکین کریں۔',
      'درست رقم درج کر کے ادائیگی مکمل کریں۔',
      'ادائیگی کا اسکرین شاٹ دکاندار کے WhatsApp پر بھیجیں یا دکان پر دکھائیں۔',
      'ادائیگی کی تصدیق دکاندار خود ہاتھ سے دیکھ کر کریں گے۔',
    ],

    aboutHeading: 'ہمارے بارے میں',
    aboutSub: 'اسلم سنز کاج بٹن شاپ — تعارف، اوقات اور رابطہ',
    timingsLabel: 'دکان کا وقت',
    phoneWhatsappLabel: 'فون / WhatsApp',
    addressLabel: 'پتہ',
    callBtn: 'کال کریں',
  },
};
