// Multi-language support (English, Amharic, Afaan Oromoo)
const translations = {
  en: {
    dashboard: 'Dashboard',
    rooms: 'Rooms',
    bookings: 'Bookings',
    customers: 'Customers',
    staff: 'Staff',
    payments: 'Payments',
    settings: 'Settings',
    logout: 'Logout',
    login: 'Login',
    register: 'Register',
    welcome: 'Welcome',
    totalRooms: 'Total Rooms',
    available: 'Available',
    occupied: 'Occupied',
    checkIn: 'Check-in',
    checkOut: 'Check-out',
    guest: 'Guest',
    amount: 'Amount',
    status: 'Status',
    actions: 'Actions',
    save: 'Save',
    cancel: 'Cancel',
    delete: 'Delete',
    edit: 'Edit',
    add: 'Add',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    invoice: 'Invoice',
    revenue: 'Revenue',
    today: 'Today',
    monthly: 'Monthly',
  },
  am: {
    dashboard: 'ዳሽቦርድ',
    rooms: 'ክፍሎች',
    bookings: 'ቦታ ማስያዝ',
    customers: 'ደንበኞች',
    staff: 'ሰራተኞች',
    payments: 'ክፍያዎች',
    settings: 'ቅንብሮች',
    logout: 'ውጣ',
    login: 'ግባ',
    register: 'ተመዝገብ',
    welcome: 'እንኳን ደህና መጡ',
    totalRooms: 'ጠቅላላ ክፍሎች',
    available: 'ዝግጁ',
    occupied: 'ተይዟል',
    checkIn: 'መግቢያ',
    checkOut: 'መውጫ',
    guest: 'እንግዳ',
    amount: 'መጠን',
    status: 'ሁኔታ',
    actions: 'ድርጊቶች',
    save: 'አስቀምጥ',
    cancel: 'ሰርዝ',
    delete: 'ሰርዝ',
    edit: 'አርትዕ',
    add: 'ጨምር',
    search: 'ፈልግ',
    filter: 'አጣራ',
    export: 'ላክ',
    invoice: 'ደረሰኝ',
    revenue: 'ገቢ',
    today: 'ዛሬ',
    monthly: 'ወርሃዊ',
  },
  om: {
    dashboard: 'Daashboordii',
    rooms: 'Kutaalee',
    bookings: 'Qabannoo',
    customers: 'Maamiltoota',
    staff: 'Hojjettoota',
    payments: 'Kaffaltii',
    settings: 'Qindaa\'ina',
    logout: 'Ba\'i',
    login: 'Seeni',
    register: 'Galmaa\'i',
    welcome: 'Baga nagaan dhuftan',
    totalRooms: 'Kutaalee Waliigalaa',
    available: 'Kan Argamu',
    occupied: 'Qabame',
    checkIn: 'Seensa',
    checkOut: 'Ba\'iinsa',
    guest: 'Keessummeessaa',
    amount: 'Hamma',
    status: 'Haala',
    actions: 'Gocha',
    save: 'Olkaa\'i',
    cancel: 'Haqi',
    delete: 'Balleessi',
    edit: 'Gulaali',
    add: 'Dabali',
    search: 'Barbaadi',
    filter: 'Calaltu',
    export: 'Ergi',
    invoice: 'Nagahee',
    revenue: 'Galii',
    today: 'Har\'a',
    monthly: 'Ji\'aan',
  }
};

export const languages = [
  { code: 'en', name: 'English' },
  { code: 'am', name: 'አማርኛ' },
  { code: 'om', name: 'Afaan Oromoo' },
];

export function t(key, lang = 'en') {
  return translations[lang]?.[key] || translations.en[key] || key;
}

export function getStoredLanguage() {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('language') || 'en';
  }
  return 'en';
}

export function setStoredLanguage(lang) {
  if (typeof window !== 'undefined') {
    localStorage.setItem('language', lang);
  }
}
