import { LanguageCode, LanguageOption } from '../types';

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', locale: 'en-IN' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', locale: 'hi-IN' },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', locale: 'or-IN' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', locale: 'bn-IN' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', locale: 'mr-IN' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', locale: 'gu-IN' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', locale: 'pa-IN' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', locale: 'ta-IN' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', locale: 'te-IN' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', locale: 'kn-IN' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', locale: 'ml-IN' },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', locale: 'as-IN' },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', locale: 'ur-IN', rtl: true },
];

export interface TranslationDictionary {
  navHome: string;
  navServices: string;
  navCommunity: string;
  navBecomePro: string;
  navAbout: string;
  navLogin: string;
  navSignUp: string;
  navDashboard: string;
  navLogout: string;
  announcementText: string;
  heroHeadline: string;
  heroSubheading: string;
  ctaFindServices: string;
  ctaBecomePro: string;
  ctaCommunityHelp: string;
  searchServicePlaceholder: string;
  searchLocationPlaceholder: string;
  searchButton: string;
  popularCategoriesTitle: string;
  exploreAll: string;
  howItWorksTitle: string;
  step1Title: string;
  step2Title: string;
  step3Title: string;
  communityHeadline: string;
  featuredProsTitle: string;
  whyChooseTitle: string;
  becomeProHeadline: string;
  joinSevaButton: string;
  faqTitle: string;
  newsletterTitle: string;
  subscribeButton: string;
  viewProfile: string;
  bookNow: string;
  verifiedLabel: string;
  pendingVerificationLabel: string;
  freeCommunityLabel: string;
  demoPreviewBanner: string;
  sidebarOverview: string;
  sidebarFindServices: string;
  sidebarMyBookings: string;
  sidebarCommunityHelp: string;
  sidebarMessages: string;
  sidebarNotifications: string;
  sidebarSavedPros: string;
  sidebarPayments: string;
  sidebarReviews: string;
  sidebarProfile: string;
  sidebarSettings: string;
}

const EN: TranslationDictionary = {
  navHome: 'Home',
  navServices: 'Services',
  navCommunity: 'Community',
  navBecomePro: 'Join as Pro',
  navAbout: 'About',
  navLogin: 'Sign In',
  navSignUp: 'Sign Up',
  navDashboard: 'Dashboard',
  navLogout: 'Logout',
  announcementText: 'Preview Release: 0% fee on free Community Help · Transparent 2% commission on paid bookings.',
  heroHeadline: 'Helping People. Connecting Communities. Creating Opportunities.',
  heroSubheading: 'Discover trusted local services, offer your skills and make a difference in your community with SEVA.',
  ctaFindServices: 'Find Services',
  ctaBecomePro: 'Become a Professional',
  ctaCommunityHelp: 'Get Community Help',
  searchServicePlaceholder: 'What service do you need?',
  searchLocationPlaceholder: 'Enter your city or locality',
  searchButton: 'Search',
  popularCategoriesTitle: 'Popular Service Categories',
  exploreAll: 'Explore All',
  howItWorksTitle: 'How SEVA Works',
  step1Title: '01. Search for a service',
  step2Title: '02. Connect with a professional',
  step3Title: '03. Book and complete the service',
  communityHeadline: 'Small Help. Big Difference.',
  featuredProsTitle: 'Featured Local Professionals',
  whyChooseTitle: 'Why Choose SEVA',
  becomeProHeadline: 'Turn Your Skills Into Opportunities.',
  joinSevaButton: 'Join SEVA',
  faqTitle: 'Frequently Asked Questions',
  newsletterTitle: 'Stay updated with local SEVA community launches',
  subscribeButton: 'Subscribe',
  viewProfile: 'View Profile',
  bookNow: 'Book Now',
  verifiedLabel: 'Admin Verified',
  pendingVerificationLabel: 'Verification Pending',
  freeCommunityLabel: 'Free Community Assistance',
  demoPreviewBanner: 'Live Directory: Verified professionals, services, and community posts sync with Cloud Firestore. Payment gateway settlement is structured in preview mode.',
  sidebarOverview: 'Overview',
  sidebarFindServices: 'Find Services',
  sidebarMyBookings: 'My Bookings',
  sidebarCommunityHelp: 'Community Help',
  sidebarMessages: 'Messages',
  sidebarNotifications: 'Notifications',
  sidebarSavedPros: 'Saved Professionals',
  sidebarPayments: 'Payment History',
  sidebarReviews: 'Reviews',
  sidebarProfile: 'My Profile',
  sidebarSettings: 'Settings',
};

const TRANSLATIONS: Record<LanguageCode, Partial<TranslationDictionary>> = {
  en: EN,
  hi: {
    navHome: 'होम',
    navServices: 'सेवाएँ',
    navCommunity: 'समुदाय सहायता',
    navBecomePro: 'प्रोफेशनल बनें',
    navAbout: 'हमारे बारे में',
    navLogin: 'लॉग इन',
    navSignUp: 'साइन अप',
    navDashboard: 'डैशबोर्ड',
    navLogout: 'लॉग आउट',
    announcementText: 'प्रीव्यू: निःशुल्क सामुदायिक सहायता पर 0% शुल्क · भुगतान सेवाओं पर केवल 2% पारदर्शी शुल्क।',
    heroHeadline: 'लोगों की मदद। समुदायों को जोड़ना। नए अवसर बनाना।',
    heroSubheading: 'SEVA के साथ विश्वसनीय स्थानीय सेवाएँ खोजें, अपने कौशल साझा करें और अपने समुदाय में सकारात्मक बदलाव लाएँ।',
    ctaFindServices: 'सेवाएँ खोजें',
    ctaBecomePro: 'प्रोफेशनल बनें',
    ctaCommunityHelp: 'सामुदायिक सहायता लें',
    searchServicePlaceholder: 'आपको किस सेवा की आवश्यकता है?',
    searchLocationPlaceholder: 'अपना शहर या इलाका लिखें',
    searchButton: 'खोजें',
    popularCategoriesTitle: 'लोकप्रिय सेवा श्रेणियाँ',
    exploreAll: 'सभी देखें',
    howItWorksTitle: 'SEVA कैसे काम करता है',
    step1Title: '01. सेवा खोजें',
    step2Title: '02. विशेषज्ञ से जुड़ें',
    step3Title: '03. बुक करें और सेवा पूरी करें',
    communityHeadline: 'छोटी मदद। बड़ा बदलाव।',
    featuredProsTitle: 'प्रमुख स्थानीय पेशेवर',
    whyChooseTitle: 'SEVA क्यों चुनें',
    becomeProHeadline: 'अपने कौशल को अवसर में बदलें।',
    joinSevaButton: 'SEVA से जुड़ें',
    faqTitle: 'अक्सर पूछे जाने वाले प्रश्न',
    newsletterTitle: 'अपने शहर में SEVA अपडेट प्राप्त करें',
    subscribeButton: 'सदस्यता लें',
    viewProfile: 'प्रोफ़ाइल देखें',
    bookNow: 'बुक करें',
    verifiedLabel: 'सत्यापित',
    pendingVerificationLabel: 'सत्यापन लंबित',
    freeCommunityLabel: 'निःशुल्क सामुदायिक सहायता',
    sidebarOverview: 'अवलोकन',
    sidebarFindServices: 'सेवाएँ खोजें',
    sidebarMyBookings: 'मेरी बुकिंग',
    sidebarCommunityHelp: 'सामुदायिक सहायता',
    sidebarMessages: 'संदेश',
    sidebarNotifications: 'सूचनाएँ',
    sidebarSavedPros: 'सहेजे गए पेशेवर',
    sidebarPayments: 'भुगतान इतिहास',
    sidebarReviews: 'समीक्षाएँ',
    sidebarProfile: 'मेरी प्रोफ़ाइल',
    sidebarSettings: 'सेटिंग्स',
  },
  or: {
    navHome: 'ମୂଳ ପୃଷ୍ଠା',
    navServices: 'ସେବାଗୁଡ଼ିକ',
    navCommunity: 'ସମୁଦାୟ ସହାୟତା',
    navBecomePro: 'ପ୍ରଫେସନାଲ୍ ହୁଅନ୍ତୁ',
    navAbout: 'ଆମ ବିଷୟରେ',
    navLogin: 'ଲଗ୍ ଇନ୍',
    navSignUp: 'ସାଇନ୍ ଅପ୍',
    navDashboard: 'ଡ୍ୟାସବୋର୍ଡ',
    navLogout: 'ଲଗ୍ ଆଉଟ୍',
    heroHeadline: 'ଲୋକଙ୍କୁ ସାହାଯ୍ୟ। ସମୁଦାୟକୁ ଯୋଡ଼ିବା। ସୁଯୋଗ ସୃଷ୍ଟି।',
    heroSubheading: 'SEVA ମାଧ୍ୟମରେ ବିଶ୍ୱସ୍ତ ସ୍ଥାନୀୟ ସେବା ଖୋଜନ୍ତୁ, ନିଜ ଦକ୍ଷତା ପ୍ରଦାନ କରନ୍ତୁ ଏବଂ ସମାଜରେ ପରିବର୍ତ୍ତନ ଆଣନ୍ତୁ।',
    ctaFindServices: 'ସେବା ଖୋଜନ୍ତୁ',
    ctaBecomePro: 'ପ୍ରଫେସନାଲ୍ ହୁଅନ୍ତୁ',
    ctaCommunityHelp: 'ସମୁଦାୟ ସହାୟତା ପାଆନ୍ତୁ',
    searchServicePlaceholder: 'ଆପଣଙ୍କୁ କେଉଁ ସେବା ଦରକାର?',
    searchLocationPlaceholder: 'ଆପଣଙ୍କ ସହର କିମ୍ବା ଅଞ୍ଚଳ ଲେଖନ୍ତୁ',
    searchButton: 'ଖୋଜନ୍ତୁ',
    popularCategoriesTitle: 'ଲୋକପ୍ରିୟ ସେବା ବର୍ଗ',
    exploreAll: 'ସବୁ ଦେଖନ୍ତୁ',
    communityHeadline: 'ଛୋଟ ସାହାଯ୍ୟ। ବଡ଼ ପରିବର୍ତ୍ତନ।',
    becomeProHeadline: 'ଆପଣଙ୍କ ଦକ୍ଷତାକୁ ସୁଯୋଗରେ ପରିଣତ କରନ୍ତୁ।',
    joinSevaButton: 'SEVA ରେ ଯୋଗ ଦିଅନ୍ତୁ',
    bookNow: 'ବୁକ୍ କରନ୍ତୁ',
    viewProfile: 'ପ୍ରୋଫାଇଲ୍ ଦେଖନ୍ତୁ',
    verifiedLabel: 'ଯାଞ୍ଚ ହୋଇଛି',
  },
  bn: {
    navHome: 'হোম',
    navServices: 'পরিষেবা',
    navCommunity: 'সম্প্রদায় সহায়তা',
    navBecomePro: 'পেশাদার হন',
    navAbout: 'আমাদের সম্পর্কে',
    navLogin: 'লগ ইন',
    navSignUp: 'সাইন আপ',
    heroHeadline: 'মানুষকে সাহায্য। সম্প্রদায়কে সংযুক্ত করা। সুযোগ সৃষ্টি।',
    heroSubheading: 'SEVA-এর মাধ্যমে বিশ্বস্ত স্থানীয় পরিষেবা খুঁজুন, আপনার দক্ষতা ভাগ করুন এবং সমাজে পরিবর্তন আনুন।',
    ctaFindServices: 'পরিষেবা খুঁজুন',
    ctaBecomePro: 'পেশাদার হন',
    ctaCommunityHelp: 'সম্প্রদায় সহায়তা নিন',
    searchButton: 'খুঁজুন',
    communityHeadline: 'ছোট সাহায্য। বড় পরিবর্তন।',
    becomeProHeadline: 'আপনার দক্ষতাকে সুযোগে রূপান্তর করুন।',
    bookNow: 'বুক করুন',
  },
  mr: {
    navHome: 'मुख्यपृष्ठ',
    navServices: 'सेवा',
    navCommunity: 'समुदाय मदत',
    navBecomePro: 'व्यावसायिक व्हा',
    navAbout: 'आमच्याबद्दल',
    navLogin: 'लॉग इन',
    navSignUp: 'साइन अप',
    heroHeadline: 'लोकांना मदत. समुदायांना जोडणे. संधी निर्माण करणे.',
    ctaFindServices: 'सेवा शोधा',
    ctaBecomePro: 'व्यावसायिक व्हा',
    ctaCommunityHelp: 'समुदाय मदत मिळवा',
    searchButton: 'शोधा',
    communityHeadline: 'छोटी मदत. मोठा बदल.',
    becomeProHeadline: 'तुमच्या कौशल्याचे संधीत रूपांतर करा.',
    bookNow: 'बुक करा',
  },
  gu: {
    navHome: 'હોમ',
    navServices: 'સેવાઓ',
    navCommunity: 'સમુદાય મદદ',
    navBecomePro: 'પ્રોફેશનલ બનો',
    navAbout: 'અમારા વિશે',
    navLogin: 'લોગ ઇન',
    navSignUp: 'સાઇન અપ',
    heroHeadline: 'લોકોને મદદ. સમુદાયોને જોડવું. તકો ઊભી કરવી.',
    ctaFindServices: 'સેવાઓ શોધો',
    ctaCommunityHelp: 'સમુદાય મદદ મેળવો',
    searchButton: 'શોધો',
    communityHeadline: 'નાની મદદ. મોટો ફેરફાર.',
    bookNow: 'બુક કરો',
  },
  pa: {
    navHome: 'ਹੋਮ',
    navServices: 'ਸੇਵਾਵਾਂ',
    navCommunity: 'ਭਾਈਚਾਰਕ ਮਦਦ',
    navBecomePro: 'ਪ੍ਰੋਫੈਸ਼ਨਲ ਬਣੋ',
    navAbout: 'ਸਾਡੇ ਬਾਰੇ',
    navLogin: 'ਲੌਗ ਇਨ',
    navSignUp: 'ਸਾਈਨ ਅੱਪ',
    heroHeadline: 'ਲੋਕਾਂ ਦੀ ਮਦਦ। ਭਾਈਚਾਰਿਆਂ ਨੂੰ ਜੋੜਨਾ। ਮੌਕੇ ਪੈਦਾ ਕਰਨਾ।',
    ctaFindServices: 'ਸੇਵਾਵਾਂ ਲੱਭੋ',
    searchButton: 'ਖੋਜੋ',
    communityHeadline: 'ਛੋਟੀ ਮਦਦ। ਵੱਡਾ ਫ਼ਰਕ।',
    bookNow: 'ਬੁੱਕ ਕਰੋ',
  },
  ta: {
    navHome: 'முகப்பு',
    navServices: 'சேவைகள்',
    navCommunity: 'சமூக உதவி',
    navBecomePro: 'தொழில்முனைவோர் ஆகுங்கள்',
    navAbout: 'எங்களைப் பற்றி',
    navLogin: 'உள்நுழைய',
    navSignUp: 'பதிவு செய்க',
    heroHeadline: 'மக்களுக்கு உதவுதல். சமூகங்களை இணைத்தல். வாய்ப்புகளை உருவாக்குதல்.',
    ctaFindServices: 'சேவைகளைத் தேடுங்கள்',
    ctaCommunityHelp: 'சமூக உதவி பெறுங்கள்',
    searchButton: 'தேடு',
    communityHeadline: 'சிறிய உதவி. பெரிய மாற்றம்.',
    bookNow: 'முன்பதிவு செய்க',
  },
  te: {
    navHome: 'హోమ్',
    navServices: 'సేవలు',
    navCommunity: 'కమ్యూనిటీ సహాయం',
    navBecomePro: 'ప్రొఫెషనల్ అవ్వండి',
    navAbout: 'మా గురించి',
    navLogin: 'లాగిన్',
    navSignUp: 'సైన్ అప్',
    heroHeadline: 'ప్రజలకు సహాయం. సమాజాలను కలపడం. అవకాశాలు సృష్టించడం.',
    ctaFindServices: 'సేవలను కనుగొనండి',
    ctaCommunityHelp: 'కమ్యూనిటీ సహాయం పొందండి',
    searchButton: 'వెతకండి',
    communityHeadline: 'చిన్న సహాయం. పెద్ద మార్పు.',
    bookNow: 'బుక్ చేయండి',
  },
  kn: {
    navHome: 'ಮುಖಪುಟ',
    navServices: 'ಸೇವೆಗಳು',
    navCommunity: 'ಸಮುದಾಯ ನೆರವು',
    navBecomePro: 'ವೃತ್ತಿಪರರಾಗಿ',
    navAbout: 'ನಮ್ಮ ಬಗ್ಗೆ',
    navLogin: 'ಲಾಗಿನ್',
    navSignUp: 'ಸೈನ್ ಅಪ್',
    heroHeadline: 'ಜನರಿಗೆ ನೆರವು. ಸಮುದಾಯಗಳ ಸಂಪರ್ಕ. ಅವಕಾಶಗಳ ಸೃಷ್ಟಿ.',
    ctaFindServices: 'ಸೇವೆಗಳನ್ನು ಹುಡುಕಿ',
    searchButton: 'ಹುಡುಕಿ',
    communityHeadline: 'ಸಣ್ಣ ನೆರವು. ದೊಡ್ಡ ಬದಲಾವಣೆ.',
    bookNow: 'ಬುಕ್ ಮಾಡಿ',
  },
  ml: {
    navHome: 'ഹോം',
    navServices: 'സേവനങ്ങൾ',
    navCommunity: 'കമ്മ്യൂണിറ്റി സഹായം',
    navBecomePro: 'പ്രൊഫഷണൽ ആകുക',
    navAbout: 'ഞങ്ങളെക്കുറിച്ച്',
    navLogin: 'ലോഗിൻ',
    navSignUp: 'സൈൻ അപ്പ്',
    heroHeadline: 'ജനങ്ങളെ സഹായിക്കുക. സമൂഹങ്ങളെ ബന്ധിപ്പിക്കുക. അവസരങ്ങൾ സൃഷ്ടിക്കുക.',
    ctaFindServices: 'സേവനങ്ങൾ കണ്ടെത്തുക',
    searchButton: 'തിരയുക',
    communityHeadline: 'ചെറിയ സഹായം. വലിയ മാറ്റം.',
    bookNow: 'ബുക്ക് ചെയ്യുക',
  },
  as: {
    navHome: 'হোম',
    navServices: 'সেৱাসমূহ',
    navCommunity: 'সমাজ সহায়',
    navBecomePro: 'পেছাদাৰ হওক',
    navAbout: 'আমাৰ বিষয়ে',
    navLogin: 'লগ ইন',
    navSignUp: 'ছাইন আপ',
    heroHeadline: 'মানুহক সহায়। সমাজ সংযোগ। সুযোগ সৃষ্টি।',
    ctaFindServices: 'সেৱা বিচাৰক',
    searchButton: 'বিচাৰক',
    communityHeadline: 'সৰু সহায়। ডাঙৰ পৰিৱৰ্তন।',
    bookNow: 'বুক কৰক',
  },
  ur: {
    navHome: 'ہوم',
    navServices: 'خدمات',
    navCommunity: 'کمیونٹی مدد',
    navBecomePro: 'پروفیشنل بنیں',
    navAbout: 'ہمارے بارے میں',
    navLogin: 'لاگ ان',
    navSignUp: 'سائن اپ',
    heroHeadline: 'لوگوں کی مدد۔ برادریوں کو جوڑنا۔ مواقع پیدا کرنا۔',
    ctaFindServices: 'خدمات تلاش کریں',
    ctaCommunityHelp: 'کمیونٹی مدد حاصل کریں',
    searchButton: 'تلاش کریں',
    communityHeadline: 'چھوٹی مدد۔ بڑا فرق۔',
    bookNow: 'بک کریں',
  },
};

export function getT(lang: LanguageCode): TranslationDictionary {
  return { ...EN, ...(TRANSLATIONS[lang] || {}) };
}

export function formatINR(amount: number, lang: LanguageCode = 'en'): string {
  const locale = SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.locale || 'en-IN';
  try {
    return new Intl.NumberFormat(locale, {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(amount);
  } catch {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
}

export function formatLocalizedDate(isoOrDate: string, lang: LanguageCode = 'en'): string {
  const locale = SUPPORTED_LANGUAGES.find((l) => l.code === lang)?.locale || 'en-IN';
  try {
    const d = new Date(isoOrDate);
    if (isNaN(d.getTime())) return isoOrDate;
    return new Intl.DateTimeFormat(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(d);
  } catch {
    return isoOrDate;
  }
}
