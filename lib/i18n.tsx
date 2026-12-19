'use client'

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'

export interface Language {
  code: string
  label: string
  native: string
  region: string
}

export const languages: Language[] = [
  { code: 'en', label: 'English', native: 'English', region: 'Global' },
  { code: 'sw', label: 'Swahili', native: 'Kiswahili', region: 'East Africa' },
  { code: 'fr', label: 'French', native: 'Français', region: 'West & Central Africa' },
  { code: 'ar', label: 'Arabic', native: 'العربية', region: 'North Africa' },
  { code: 'ha', label: 'Hausa', native: 'Hausa', region: 'West Africa' },
  { code: 'am', label: 'Amharic', native: 'አማርኛ', region: 'Horn of Africa' },
  { code: 'pt', label: 'Portuguese', native: 'Português', region: 'Lusophone Africa' },
  { code: 'yo', label: 'Yoruba', native: 'Yorùbá', region: 'West Africa' },
]

type Dict = Record<string, string>

// Focused demo translation set covering the most visible UI strings.
const translations: Record<string, Dict> = {
  en: {
    'nav.home': 'Home',
    'nav.map': 'Map',
    'nav.network': 'Network',
    'nav.profile': 'Profile',
    'nav.match': 'Match',
    'home.welcome': 'Welcome back',
    'home.newMatches': 'new AI matches for you',
    'home.view': 'View',
    'action.connect': 'Connect',
    'action.message': 'Message',
    'action.requestServices': 'Request Services',
    'action.language': 'Language',
    'map.title': 'Map',
    'collab.title': 'Ways to collaborate',
    'trust.title': 'Trust & Performance',
    'request.title': 'Request Services',
    'request.subtitle': 'Tell them what you need. This is a prototype request.',
    'request.send': 'Send Request',
    'request.sent': 'Request sent',
  },
  sw: {
    'nav.home': 'Nyumbani',
    'nav.map': 'Ramani',
    'nav.network': 'Mtandao',
    'nav.profile': 'Wasifu',
    'nav.match': 'Linganisha',
    'home.welcome': 'Karibu tena',
    'home.newMatches': 'ulinganishi mpya wa AI kwako',
    'home.view': 'Tazama',
    'action.connect': 'Unganisha',
    'action.message': 'Ujumbe',
    'action.requestServices': 'Omba Huduma',
    'action.language': 'Lugha',
    'map.title': 'Ramani',
    'collab.title': 'Njia za kushirikiana',
    'trust.title': 'Uaminifu na Utendaji',
    'request.title': 'Omba Huduma',
    'request.subtitle': 'Waambie unachohitaji. Hii ni ombi la mfano.',
    'request.send': 'Tuma Ombi',
    'request.sent': 'Ombi limetumwa',
  },
  fr: {
    'nav.home': 'Accueil',
    'nav.map': 'Carte',
    'nav.network': 'Réseau',
    'nav.profile': 'Profil',
    'nav.match': 'Match',
    'home.welcome': 'Bon retour',
    'home.newMatches': 'nouveaux matchs IA pour vous',
    'home.view': 'Voir',
    'action.connect': 'Connecter',
    'action.message': 'Message',
    'action.requestServices': 'Demander des services',
    'action.language': 'Langue',
    'map.title': 'Carte',
    'collab.title': 'Façons de collaborer',
    'trust.title': 'Confiance et performance',
    'request.title': 'Demander des services',
    'request.subtitle': 'Dites-leur ce dont vous avez besoin. Ceci est un prototype.',
    'request.send': 'Envoyer la demande',
    'request.sent': 'Demande envoyée',
  },
  ar: {
    'nav.home': 'الرئيسية',
    'nav.map': 'الخريطة',
    'nav.network': 'الشبكة',
    'nav.profile': 'الملف',
    'nav.match': 'مطابقة',
    'home.welcome': 'مرحبًا بعودتك',
    'home.newMatches': 'مطابقات ذكاء جديدة لك',
    'home.view': 'عرض',
    'action.connect': 'اتصال',
    'action.message': 'رسالة',
    'action.requestServices': 'طلب الخدمات',
    'action.language': 'اللغة',
    'map.title': 'الخريطة',
  },
  ha: {
    'nav.home': 'Gida',
    'nav.map': 'Taswira',
    'nav.network': 'Cibiya',
    'nav.profile': 'Bayani',
    'nav.match': 'Daidaita',
    'home.welcome': 'Barka da dawowa',
    'home.newMatches': 'sabbin daidaiton AI a gare ka',
    'home.view': 'Duba',
    'action.connect': 'Haɗa',
    'action.message': 'Saƙo',
    'action.requestServices': 'Nemi Ayyuka',
    'action.language': 'Harshe',
    'map.title': 'Taswira',
  },
  am: {
    'nav.home': 'መነሻ',
    'nav.map': 'ካርታ',
    'nav.network': 'መረብ',
    'nav.profile': 'መገለጫ',
    'nav.match': 'ተዛማጅ',
    'home.welcome': 'እንኳን ደህና መጡ',
    'home.newMatches': 'አዲስ የ AI ተዛማጆች ለእርስዎ',
    'home.view': 'ይመልከቱ',
    'action.connect': 'አገናኝ',
    'action.message': 'መልእክት',
    'action.requestServices': 'አገልግሎት ይጠይቁ',
    'action.language': 'ቋንቋ',
    'map.title': 'ካርታ',
  },
  pt: {
    'nav.home': 'Início',
    'nav.map': 'Mapa',
    'nav.network': 'Rede',
    'nav.profile': 'Perfil',
    'nav.match': 'Match',
    'home.welcome': 'Bem-vindo de volta',
    'home.newMatches': 'novos matches de IA para você',
    'home.view': 'Ver',
    'action.connect': 'Conectar',
    'action.message': 'Mensagem',
    'action.requestServices': 'Solicitar serviços',
    'action.language': 'Idioma',
    'map.title': 'Mapa',
  },
  yo: {
    'nav.home': 'Ilé',
    'nav.map': 'Àwòrán ilẹ̀',
    'nav.network': 'Nẹ́tíwọ̀kì',
    'nav.profile': 'Àbùdá',
    'nav.match': 'Ìbámu',
    'home.welcome': 'Káàbọ̀ padà',
    'home.newMatches': 'àwọn ìbámu AI tuntun fún ọ',
    'home.view': 'Wò ó',
    'action.connect': 'Sopọ̀',
    'action.message': 'Ìránṣẹ́',
    'action.requestServices': 'Béèrè Iṣẹ́',
    'action.language': 'Èdè',
    'map.title': 'Àwòrán ilẹ̀',
  },
}

interface LanguageContextValue {
  lang: Language
  setLang: (code: string) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextValue>({
  lang: languages[0],
  setLang: () => {},
  t: (k) => k,
})

export function useLanguage() {
  return useContext(LanguageContext)
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [code, setCode] = useState('en')

  const setLang = useCallback((next: string) => setCode(next), [])

  const value = useMemo<LanguageContextValue>(() => {
    const lang = languages.find((l) => l.code === code) ?? languages[0]
    const dict = translations[code] ?? translations.en
    const t = (key: string) => dict[key] ?? translations.en[key] ?? key
    return { lang, setLang, t }
  }, [code, setLang])

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>
}
