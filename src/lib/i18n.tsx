import React, { createContext, useContext, useState, useEffect } from 'react'

export type Language = 'EN' | 'FR' | 'AR'

type Translations = Record<string, string>
type Dictionary = Record<Language, Translations>

const DICTIONARY: Dictionary = {
  EN: {
    'nav.inventory': 'Inventory',
    'nav.new': 'New',
    'nav.cpo': 'Certified',
    'nav.about': 'About',
    'nav.dashboard': 'Dashboard',
    'nav.language': 'Language',
    
    'hero.title': 'Discover your next dream car.',
    'hero.subtitle': 'Curated collection of the world\'s finest automobiles. Hand-selected for those who demand excellence.',
    'hero.viewInventory': 'View Inventory',
    'hero.searchPlaceholder': 'Search by make, model, or year...',
    'hero.search': 'Search',
    
    'home.browseByMarque': 'Browse by marque',
    'home.featuredStock': 'Featured stock',
    'home.thisWeeksArrivals': 'This week\'s arrivals',
    'home.viewAll': 'View all',
    'home.noCars': 'No cars available right now.',
    
    'inventory.title': 'Inventory',
    'inventory.showing': 'Showing',
    'inventory.cars': 'cars',
    'inventory.sort.newest': 'Newest Arrivals',
    'inventory.sort.priceHigh': 'Price: High to Low',
    'inventory.sort.priceLow': 'Price: Low to High',
    'inventory.sort.mileageLow': 'Mileage: Low to High',
    'inventory.filter.condition': 'Condition',
    'inventory.filter.all': 'All',
    'inventory.filter.new': 'New',
    'inventory.filter.used': 'Used',
    'inventory.filter.make': 'Make',
    'inventory.filter.year': 'Year',
    
    'car.price': 'Price',
    'car.mileage': 'Mileage',
    'car.year': 'Year',
    'car.power': 'Power',
    'car.drivetrain': 'Drivetrain',
    'car.transmission': 'Transmission',
    'car.fuel': 'Fuel',
    'car.seats': 'Seats',
    'car.body': 'Body',
    'car.condition': 'Condition',
    'car.bookTestDrive': 'Book Test Drive',
    'car.contactSales': 'Contact Sales',
    'car.similarVehicles': 'Similar Vehicles',
    
    'footer.contact': 'Contact',
    'footer.showrooms': 'Showrooms',
    'footer.browse': 'Browse',
    'footer.allVehicles': 'All vehicles',
    'footer.newArrivals': 'New arrivals',
    
    'booking.title': 'Book a Test Drive',
    'booking.subtitle': 'Select a date and time that works for you.',
    'booking.firstName': 'First Name',
    'booking.lastName': 'Last Name',
    'booking.email': 'Email',
    'booking.phone': 'Phone',
    'booking.date': 'Date',
    'booking.time': 'Time',
    'booking.submit': 'Request Booking',
    'booking.success': 'Booking requested successfully!',
  },
  FR: {
    'nav.inventory': 'Inventaire',
    'nav.new': 'Neuf',
    'nav.cpo': 'Certifié',
    'nav.about': 'À propos',
    'nav.dashboard': 'Tableau de bord',
    'nav.language': 'Langue',
    
    'hero.title': 'Découvrez votre prochaine voiture de rêve.',
    'hero.subtitle': 'Collection sélectionnée des plus belles automobiles du monde. Choisies pour ceux qui exigent l\'excellence.',
    'hero.viewInventory': 'Voir l\'inventaire',
    'hero.searchPlaceholder': 'Rechercher par marque, modèle ou année...',
    'hero.search': 'Rechercher',
    
    'home.browseByMarque': 'Parcourir par marque',
    'home.featuredStock': 'Stock en vedette',
    'home.thisWeeksArrivals': 'Arrivages de la semaine',
    'home.viewAll': 'Tout voir',
    'home.noCars': 'Aucune voiture disponible actuellement.',
    
    'inventory.title': 'Inventaire',
    'inventory.showing': 'Affichage de',
    'inventory.cars': 'voitures',
    'inventory.sort.newest': 'Plus récents',
    'inventory.sort.priceHigh': 'Prix : Décroissant',
    'inventory.sort.priceLow': 'Prix : Croissant',
    'inventory.sort.mileageLow': 'Kilométrage : Croissant',
    'inventory.filter.condition': 'État',
    'inventory.filter.all': 'Tous',
    'inventory.filter.new': 'Neuf',
    'inventory.filter.used': 'Occasion',
    'inventory.filter.make': 'Marque',
    'inventory.filter.year': 'Année',
    
    'car.price': 'Prix',
    'car.mileage': 'Kilométrage',
    'car.year': 'Année',
    'car.power': 'Puissance',
    'car.drivetrain': 'Transmission',
    'car.transmission': 'Boîte',
    'car.fuel': 'Carburant',
    'car.seats': 'Sièges',
    'car.body': 'Carrosserie',
    'car.condition': 'État',
    'car.bookTestDrive': 'Réserver un essai',
    'car.contactSales': 'Contacter les ventes',
    'car.similarVehicles': 'Véhicules similaires',
    
    'footer.contact': 'Contact',
    'footer.showrooms': 'Salles d\'exposition',
    'footer.browse': 'Parcourir',
    'footer.allVehicles': 'Tous les véhicules',
    'footer.newArrivals': 'Nouveautés',
    
    'booking.title': 'Réserver un essai',
    'booking.subtitle': 'Sélectionnez une date et une heure qui vous conviennent.',
    'booking.firstName': 'Prénom',
    'booking.lastName': 'Nom',
    'booking.email': 'E-mail',
    'booking.phone': 'Téléphone',
    'booking.date': 'Date',
    'booking.time': 'Heure',
    'booking.submit': 'Demander une réservation',
    'booking.success': 'Réservation demandée avec succès !',
  },
  AR: {
    'nav.inventory': 'المخزون',
    'nav.new': 'جديد',
    'nav.cpo': 'معتمد',
    'nav.about': 'معلومات عنا',
    'nav.dashboard': 'لوحة القيادة',
    'nav.language': 'اللغة',
    
    'hero.title': 'اكتشف سيارة أحلامك القادمة.',
    'hero.subtitle': 'مجموعة مختارة من أرقى السيارات في العالم. تم اختيارها بعناية لأولئك الذين يطلبون التميز.',
    'hero.viewInventory': 'عرض المخزون',
    'hero.searchPlaceholder': 'ابحث حسب الماركة، الموديل، أو السنة...',
    'hero.search': 'بحث',
    
    'home.browseByMarque': 'تصفح حسب الماركة',
    'home.featuredStock': 'الأسهم المميزة',
    'home.thisWeeksArrivals': 'وصول هذا الأسبوع',
    'home.viewAll': 'عرض الكل',
    'home.noCars': 'لا توجد سيارات متاحة حاليا.',
    
    'inventory.title': 'المخزون',
    'inventory.showing': 'عرض',
    'inventory.cars': 'سيارات',
    'inventory.sort.newest': 'الأحدث',
    'inventory.sort.priceHigh': 'السعر: من الأعلى للأقل',
    'inventory.sort.priceLow': 'السعر: من الأقل للأعلى',
    'inventory.sort.mileageLow': 'المسافة: من الأقل للأعلى',
    'inventory.filter.condition': 'الحالة',
    'inventory.filter.all': 'الكل',
    'inventory.filter.new': 'جديد',
    'inventory.filter.used': 'مستعمل',
    'inventory.filter.make': 'الماركة',
    'inventory.filter.year': 'السنة',
    
    'car.price': 'السعر',
    'car.mileage': 'المسافة المقطوعة',
    'car.year': 'السنة',
    'car.power': 'القوة',
    'car.drivetrain': 'نظام الدفع',
    'car.transmission': 'ناقل الحركة',
    'car.fuel': 'الوقود',
    'car.seats': 'المقاعد',
    'car.body': 'الهيكل',
    'car.condition': 'الحالة',
    'car.bookTestDrive': 'حجز تجربة قيادة',
    'car.contactSales': 'اتصل بالمبيعات',
    'car.similarVehicles': 'مركبات مشابهة',
    
    'footer.contact': 'اتصال',
    'footer.showrooms': 'صالات العرض',
    'footer.browse': 'تصفح',
    'footer.allVehicles': 'جميع المركبات',
    'footer.newArrivals': 'القادمون الجدد',
    
    'booking.title': 'حجز تجربة قيادة',
    'booking.subtitle': 'حدد التاريخ والوقت المناسب لك.',
    'booking.firstName': 'الاسم الأول',
    'booking.lastName': 'اسم العائلة',
    'booking.email': 'البريد الإلكتروني',
    'booking.phone': 'رقم الهاتف',
    'booking.date': 'التاريخ',
    'booking.time': 'الوقت',
    'booking.submit': 'طلب حجز',
    'booking.success': 'تم طلب الحجز بنجاح!',
  },
}

interface LanguageContextType {
  lang: Language
  setLang: (lang: Language) => void
  t: (key: string) => string
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined)

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem('autonums-lang') as Language
    return saved || 'EN'
  })

  useEffect(() => {
    localStorage.setItem('autonums-lang', lang)
    if (lang === 'AR') {
      document.documentElement.dir = 'rtl'
      document.documentElement.lang = 'ar'
    } else if (lang === 'FR') {
      document.documentElement.dir = 'ltr'
      document.documentElement.lang = 'fr'
    } else {
      document.documentElement.dir = 'ltr'
      document.documentElement.lang = 'en'
    }
  }, [lang])

  const setLang = (newLang: Language) => {
    setLangState(newLang)
  }

  const t = (key: string): string => {
    const translation = DICTIONARY[lang][key]
    if (!translation) {
      console.warn(`Missing translation for key: ${key} in language: ${lang}`)
      // Fallback to English
      return DICTIONARY['EN'][key] || key
    }
    return translation
  }

  return (
    <LanguageContext.Provider value={{ lang, setLang, t }}>
      {children}
    </LanguageContext.Provider>
  )
}

export function useLanguage() {
  const context = useContext(LanguageContext)
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider')
  }
  return context
}
