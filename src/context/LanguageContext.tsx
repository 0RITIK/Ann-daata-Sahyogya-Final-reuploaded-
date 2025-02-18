import React, { createContext, useContext, useState, useEffect } from 'react';

type Language = 'en' | 'hi' | 'te' | 'ta' | 'kn' | 'fr' | 'de' | 'es' | 'zh' | 'ja';

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const translations: Record<Language, Record<string, string>> = {
  en: {
    'nav.home': 'Home',
    'nav.marketplace': 'Marketplace',
    'nav.predictions': 'Price Predictions',
    'nav.schemes': 'Subsidy Schemes',
    'nav.tracking': 'Delivery Tracking',
    'nav.profile': 'Profile',
    'nav.logout': 'Logout',
    'nav.login': 'Login',
  },
  hi: {
    'nav.home': 'होम',
    'nav.marketplace': 'बाज़ार',
    'nav.predictions': 'कीमत भविष्यवाणियाँ',
    'nav.schemes': 'सब्सिडी योजनाएँ',
    'nav.tracking': 'डिलीवरी ट्रैकिंग',
    'nav.profile': 'प्रोफ़ाइल',
    'nav.logout': 'लॉगआउट',
    'nav.login': 'लॉगिन',
  },
  te: {
    'nav.home': 'హోమ్',
    'nav.marketplace': 'మార్కెట్',
    'nav.predictions': 'ధర అంచనాలు',
    'nav.schemes': 'సబ్సిడీ స్కీమ్స్',
    'nav.tracking': 'డెలివరీ ట్రాకింగ్',
    'nav.profile': 'ప్రొఫైల్',
    'nav.logout': 'లాగ్ఔట్',
    'nav.login': 'లాగిన్',
  },
  ta: {
    'nav.home': 'முகப்பு',
    'nav.marketplace': 'சந்தை',
    'nav.predictions': 'விலை கணிப்பு',
    'nav.schemes': 'உதவித்தொகை திட்டங்கள்',
    'nav.tracking': 'விநியோக கண்காணிப்பு',
    'nav.profile': 'சுயவிவரம்',
    'nav.logout': 'வெளியேறு',
    'nav.login': 'உள்நுழைக',
  },
  kn: {
    'nav.home': 'ಮನೆ',
    'nav.marketplace': 'ಮಾರುಕಟ್ಟೆ',
    'nav.predictions': 'ಬೆಲೆ ಭವಿಷ್ಯವಾಣಿ',
    'nav.schemes': 'ಉಪಶೀರ್ಷಿಕೆ ಯೋಜನೆಗಳು',
    'nav.tracking': 'ವಿತರಣಾ ಟ್ರ್ಯಾಕಿಂಗ್',
    'nav.profile': 'ಪ್ರೊಫೈಲ್',
    'nav.logout': 'ಲಾಗ್ ಔಟ್',
    'nav.login': 'ಲಾಗಿನ್',
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.marketplace': 'Marché',
    'nav.predictions': 'Prévisions de prix',
    'nav.schemes': 'Programmes d’aide',
    'nav.tracking': 'Suivi de livraison',
    'nav.profile': 'Profil',
    'nav.logout': 'Déconnexion',
    'nav.login': 'Connexion',
  },
  de: {
    'nav.home': 'Startseite',
    'nav.marketplace': 'Marktplatz',
    'nav.predictions': 'Preisprognosen',
    'nav.schemes': 'Subventions',
    'nav.tracking': 'Lieferverfolgung',
    'nav.profile': 'Profil',
    'nav.logout': 'Abmelden',
    'nav.login': 'Anmelden',
  },
  es: {
    'nav.home': 'Inicio',
    'nav.marketplace': 'Mercado',
    'nav.predictions': 'Predicciones de precios',
    'nav.schemes': 'Esquemas de subsidios',
    'nav.tracking': 'Seguimiento de entrega',
    'nav.profile': 'Perfil',
    'nav.logout': 'Cerrar sesión',
    'nav.login': 'Iniciar sesión',
  },
  zh: {
    'nav.home': '首页',
    'nav.marketplace': '市场',
    'nav.predictions': '价格预测',
    'nav.schemes': '补贴计划',
    'nav.tracking': '交付跟踪',
    'nav.profile': '个人资料',
    'nav.logout': '登出',
    'nav.login': '登录',
  },
  ja: {
    'nav.home': 'ホーム',
    'nav.marketplace': 'マーケット',
    'nav.predictions': '価格予測',
    'nav.schemes': '助成金スキーム',
    'nav.tracking': '配達追跡',
    'nav.profile': 'プロフィール',
    'nav.logout': 'ログアウト',
    'nav.login': 'ログイン',
  },
};

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [language, setLanguage] = useState<Language>(() => {
    const saved = localStorage.getItem('language');
    return (saved as Language) || 'en';
  });

  useEffect(() => {
    localStorage.setItem('language', language);
    document.documentElement.lang = language;
  }, [language]);

  const t = (key: string): string => {
    return translations[language][key] || translations['en'][key] || key;
  };

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}

export const languageNames: Record<Language, string> = {
  en: 'English',
  hi: 'हिन्दी',
  te: 'తెలుగు',
  ta: 'தமிழ்',
  kn: 'ಕನ್ನಡ',
  fr: 'Français',
  de: 'Deutsch',
  es: 'Español',
  zh: '中文',
  ja: '日本語',
};
