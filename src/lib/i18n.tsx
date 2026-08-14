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

    'inventory.filter.priceRange': 'Price range',
    'inventory.filter.marque': 'Marque',
    'inventory.filter.bodyType': 'Body type',
    'inventory.filter.transmission': 'Transmission',
    'inventory.filter.fuel': 'Fuel',
    'inventory.filter.reset': 'Reset all filters',
    'inventory.sort.featured': 'Featured',
    
    // Drivetrain
    'spec.FWD': 'FWD',
    'spec.RWD': 'RWD',
    'spec.AWD': 'AWD',
    // Transmission
    'spec.Automatic': 'Automatic',
    'spec.Manual': 'Manual',
    'spec.Any': 'Any',
    // Fuel
    'spec.Petrol': 'Petrol',
    'spec.Electric': 'Electric',
    // Body types
    'spec.Sedan': 'Sedan',
    'spec.Coupe': 'Coupe',
    'spec.SUV': 'SUV',
    'spec.Hatchback': 'Hatchback',
    'spec.Wagon': 'Wagon',

    // HomePage additions
    'home.whyUs.subtitle': 'Beyond the drive',
    'home.whyUs.title': 'Not every car makes the cut.',
    'home.whyUs.description': 'We believe buying a car should feel considered, not complicated. Our collection is built around carefully selected vehicles, transparent information, and a straightforward experience from the first visit to the final drive.',
    'home.whyUs.showroomButton': 'Visit our showroom',
    'home.whyUs.step1.title': 'Curated inventory',
    'home.whyUs.step1.desc': 'A focused selection of vehicles chosen for their condition, specification, and character.',
    'home.whyUs.step2.title': 'Clear information',
    'home.whyUs.step2.desc': 'Know what you\'re looking at before you arrive. Straightforward pricing, specifications, and vehicle history.',
    'home.whyUs.step3.title': 'Personal service',
    'home.whyUs.step3.desc': 'Take your time, ask questions, and experience the vehicle properly. No pressure. Just the right car.',

    'home.standard.subtitle': 'Behind every vehicle',
    'home.standard.title': 'Confidence comes standard.',
    'home.standard.description': 'Every vehicle deserves a closer look. We take the time to inspect the details, verify the essentials, and present every car honestly — so you can make your decision with confidence.',
    'home.standard.processButton': 'Our process',
    'home.standard.step1.title': 'Inspected',
    'home.standard.step1.desc': 'Every vehicle receives a detailed condition check before joining our collection.',
    'home.standard.step2.title': 'Verified',
    'home.standard.step2.desc': 'Vehicle specifications and history are reviewed for complete transparency.',
    'home.standard.step3.title': 'Prepared',
    'home.standard.step3.desc': 'Every car is professionally prepared and ready for its next journey.',

    // Testimonials additions
    'testimonials.subtitle': 'Word of mouth',
    'testimonials.title': 'Drivers who found the right car.',
    'testimonials.rating': 'from 620+ verified buyers',
    'testimonials.r1.name': 'Marcus Whitfield',
    'testimonials.r1.text': 'The inspection report matched the car to the smallest detail. No surprises, no pressure — I flew in, drove it, and signed within the hour.',
    'testimonials.r2.name': 'Elena Vasquez',
    'testimonials.r2.text': 'Every question answered before I asked it. The history file was on the seat when I arrived. This is how buying a car should feel.',
    'testimonials.r3.name': 'James Okafor',
    'testimonials.r3.text': 'Traded in and financed in one visit. The valuation was fair, the paperwork was ready, and I was on the road the same afternoon.',

    // Finance CTA additions
    'finance.subtitle': 'Financing',
    'finance.title': 'Know your number before you visit.',
    'finance.description': 'Most of our drivers arrange finance before they ever step into the showroom. A two-minute pre-approval tells you exactly where you stand.',
    'finance.preApproved': 'Get pre-approved',
    'finance.browseBudget': 'Browse within budget',
    'finance.disclaimer': 'Representative example: 4.9% APR, 20% deposit, 48 months. Finance subject to status. Terms apply.',
    'finance.step1.title': 'Soft credit check',
    'finance.step1.desc': 'Pre-approval in minutes — no impact on your score.',
    'finance.step2.title': 'Tailored terms',
    'finance.step2.desc': '12–60 month plans from 4.9% APR, shaped around you.',
    'finance.step3.title': 'Drive away',
    'finance.step3.desc': 'Sign at the showroom or remotely. Same-day handover.',
    
    // DetailPage additions
    'detail.backToInventory': 'Back to inventory',
    'detail.overview': 'Overview',
    'detail.specs': 'Specifications',
    'detail.history': 'Vehicle History',
    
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
    'garage.saved': 'Saved to your garage',
    'garage.save': 'Save to your garage',
    'garage.refundable': 'Fully refundable within 48 hours',
    'garage.related': 'Also in the showroom',
    'inventory.noShowroom': 'Nothing in the showroom',
    'inventory.noShowroomSub': 'Loosen a filter or two — the right car is close.',
    'inventory.resetFilters': 'Reset filters',
    'inventory.filter.title': 'Filters',
    'nav.saved': 'Saved',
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

    'inventory.filter.priceRange': 'Gamme de prix',
    'inventory.filter.marque': 'Marque',
    'inventory.filter.bodyType': 'Type de carrosserie',
    'inventory.filter.transmission': 'Boîte de vitesses',
    'inventory.filter.fuel': 'Carburant',
    'inventory.filter.reset': 'Réinitialiser tous les filtres',
    'inventory.sort.featured': 'En vedette',
    
    // Drivetrain
    'spec.FWD': 'Traction',
    'spec.RWD': 'Propulsion',
    'spec.AWD': 'Intégrale',
    // Transmission
    'spec.Automatic': 'Automatique',
    'spec.Manual': 'Manuelle',
    'spec.Any': 'Tous',
    // Fuel
    'spec.Petrol': 'Essence',
    'spec.Electric': 'Électrique',
    // Body types
    'spec.Sedan': 'Berline',
    'spec.Coupe': 'Coupé',
    'spec.SUV': 'SUV',
    'spec.Hatchback': 'Bicorps',
    'spec.Wagon': 'Break',

    // HomePage additions
    'home.whyUs.subtitle': 'Au-delà de la conduite',
    'home.whyUs.title': 'Toutes les voitures ne passent pas le filtre.',
    'home.whyUs.description': 'Nous pensons que l\'achat d\'une voiture doit être réfléchi et non compliqué. Notre collection est construite au-delà de véhicules soigneusement sélectionnés, d\'informations transparentes et d\'une expérience simple, de la première visite à la livraison finale.',
    'home.whyUs.showroomButton': 'Visiter notre showroom',
    'home.whyUs.step1.title': 'Inventaire sélectionné',
    'home.whyUs.step1.desc': 'Une sélection rigoureuse de véhicules choisis pour leur état, leurs spécifications et leur caractère.',
    'home.whyUs.step2.title': 'Informations claires',
    'home.whyUs.step2.desc': 'Sachez ce que vous regardez avant d\'arriver. Tarifs, caractéristiques et historique du véhicule transparents.',
    'home.whyUs.step3.title': 'Service personnalisé',
    'home.whyUs.step3.desc': 'Prenez votre temps, posez des questions et découvrez le véhicule correctement. Sans pression. Juste la bonne voiture.',

    'home.standard.subtitle': 'Derrière chaque véhicule',
    'home.standard.title': 'La confiance est standard.',
    'home.standard.description': 'Chaque véhicule mérite un examen approfondi. Nous prenons le temps d\'inspecter les détails, de vérifier l\'essentiel et de présenter chaque voiture honnêtement — pour que vous puissiez prendre votre décision en toute confiance.',
    'home.standard.processButton': 'Notre processus',
    'home.standard.step1.title': 'Inspecté',
    'home.standard.step1.desc': 'Chaque véhicule fait l\'objet d\'un contrôle détaillé de son état avant de rejoindre notre collection.',
    'home.standard.step2.title': 'Vérifié',
    'home.standard.step2.desc': 'Les caractéristiques et l\'historique du véhicule sont examinés pour une transparence totale.',
    'home.standard.step3.title': 'Préparé',
    'home.standard.step3.desc': 'Chaque voiture est préparée par des professionnels et prête pour son prochain voyage.',

    // Testimonials additions
    'testimonials.subtitle': 'Bouche à oreille',
    'testimonials.title': 'Des conducteurs qui ont trouvé la bonne voiture.',
    'testimonials.rating': 'sur plus de 620 acheteurs vérifiés',
    'testimonials.r1.name': 'Marcus Whitfield',
    'testimonials.r1.text': 'Le rapport d\'inspection correspondait au véhicule dans les moindres détails. Pas de surprise, pas de pression — j\'ai pris l\'avion, je l\'ai conduite et j\'ai signé en moins d\'une heure.',
    'testimonials.r2.name': 'Elena Vasquez',
    'testimonials.r2.text': 'Toutes les questions ont trouvé réponse avant même que je ne les pose. Le dossier d\'historique était sur le siège à mon arrivée. C\'est ainsi que l\'achat d\'une voiture devrait se dérouler.',
    'testimonials.r3.name': 'James Okafor',
    'testimonials.r3.text': 'Reprise et financement effectués en une seule visite. L\'estimation était juste, les documents étaient prêts et j\'étais sur la route le après-midi même.',

    // Finance CTA additions
    'finance.subtitle': 'Financement',
    'finance.title': 'Connaissez votre budget avant de vous déplacer.',
    'finance.description': 'La plupart de nos clients préparent leur financement avant même d\'entrer dans le showroom. Une pré-approbation en deux minutes vous indique exactement où vous en êtes.',
    'finance.preApproved': 'Obtenir une pré-approbation',
    'finance.browseBudget': 'Parcourir selon mon budget',
    'finance.disclaimer': 'Exemple représentatif : TAEG fixe de 4,9 %, apport de 20 %, 48 mois. Financement sous réserve d\'acceptation. Des conditions s\'appliquent.',
    'finance.step1.title': 'Simulation de crédit rapide',
    'finance.step1.desc': 'Pré-approbation en quelques minutes — sans impact sur votre score.',
    'finance.step2.title': 'Conditions sur mesure',
    'finance.step2.desc': 'Des contrats de 12 à 60 mois à partir de 4,9 % de TAEG, adaptés à vos besoins.',
    'finance.step3.title': 'Repartez au volant',
    'finance.step3.desc': 'Signez au showroom ou à distance. Livraison le jour même.',
    
    // DetailPage additions
    'detail.backToInventory': 'Retour à l\'inventaire',
    'detail.overview': 'Aperçu',
    'detail.specs': 'Spécifications',
    'detail.history': 'Historique du véhicule',
    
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
    'garage.saved': 'Enregistré dans votre garage',
    'garage.save': 'Enregistrer dans votre garage',
    'garage.refundable': 'Entièrement remboursable sous 48 heures',
    'garage.related': 'Également dans le showroom',
    'inventory.noShowroom': 'Rien dans la salle d\'exposition',
    'inventory.noShowroomSub': 'Modifiez un filtre ou deux — la bonne voiture n\'est pas loin.',
    'inventory.resetFilters': 'Réinitialiser les filtres',
    'inventory.filter.title': 'Filtres',
    'nav.saved': 'Enregistrés',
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

    'inventory.filter.priceRange': 'نطاق السعر',
    'inventory.filter.marque': 'الماركة',
    'inventory.filter.bodyType': 'نوع الهيكل',
    'inventory.filter.transmission': 'ناقل الحركة',
    'inventory.filter.fuel': 'الوقود',
    'inventory.filter.reset': 'إعادة تعيين كافة الفلاتر',
    'inventory.sort.featured': 'متميز',
    
    // Drivetrain
    'spec.FWD': 'دفع أمامي',
    'spec.RWD': 'دفع خلفي',
    'spec.AWD': 'دفع رباعي',
    // Transmission
    'spec.Automatic': 'أوتوماتيك',
    'spec.Manual': 'يدوي',
    'spec.Any': 'الكل',
    // Fuel
    'spec.Petrol': 'بنزين',
    'spec.Electric': 'كهرباء',
    // Body types
    'spec.Sedan': 'سيدان',
    'spec.Coupe': 'كوبيه',
    'spec.SUV': 'سيارة رياضية متعددة الاستخدامات',
    'spec.Hatchback': 'هاتشباك',
    'spec.Wagon': 'واجن',

    // HomePage additions
    'home.whyUs.subtitle': 'ما وراء القيادة',
    'home.whyUs.title': 'ليست كل سيارة تستحق الانضمام إلينا.',
    'home.whyUs.description': 'نعتقد أن شراء سيارة يجب أن يكون مدروساً وليس معقداً. تم بناء مجموعتنا حول سيارات مختارة بعناية، ومعلومات شفافة، وتجربة مباشرة وسلسة من الزيارة الأولى وحتى القيادة النهائية.',
    'home.whyUs.showroomButton': 'قم بزيارة صالة العرض الخاصة بنا',
    'home.whyUs.step1.title': 'مخزون منتقى بعناية',
    'home.whyUs.step1.desc': 'مجموعة مركزة من السيارات المختارة بناءً على حالتها ومواصفاتها وطابعها الخاص.',
    'home.whyUs.step2.title': 'معلومات واضحة',
    'home.whyUs.step2.desc': 'اعرف ما الذي تبحث عنه قبل وصولك. تسعير ومواصفات وتاريخ شفاف للسيارة.',
    'home.whyUs.step3.title': 'خدمة شخصية',
    'home.whyUs.step3.desc': 'خذ وقتك، واسأل، واختبر السيارة بشكل صحيح. بدون أي ضغوط. فقط السيارة المناسبة.',

    'home.standard.subtitle': 'خلف كل سيارة',
    'home.standard.title': 'الثقة تأتي كميزة أساسية.',
    'home.standard.description': 'كل سيارة تستحق نظرة فاحصة. نحن نأخذ الوقت الكافي لفحص التفاصيل والتحقق من الأساسيات وتقديم كل سيارة بأمانة - حتى تتمكن من اتخاذ قرارك بكل ثقة.',
    'home.standard.processButton': 'عمليتنا',
    'home.standard.step1.title': 'مفحوصة',
    'home.standard.step1.desc': 'تخضع كل سيارة لفحص دقيق لحالتها قبل الانضمام إلى مجموعتنا.',
    'home.standard.step2.title': 'موثقة',
    'home.standard.step2.desc': 'يتم مراجعة مواصفات السيارة وتاريخها لضمان الشفافية الكاملة.',
    'home.standard.step3.title': 'جاهزة',
    'home.standard.step3.desc': 'يتم إعداد كل سيارة بشكل احترافي وجعلها جاهزة لرحلتها القادمة.',

    // Testimonials additions
    'testimonials.subtitle': 'آراء العملاء',
    'testimonials.title': 'سائقون وجدوا السيارة المناسبة.',
    'testimonials.rating': 'من أكثر من 620 مشترياً تم التحقق منهم',
    'testimonials.r1.name': 'ماركوس ويتفيلد',
    'testimonials.r1.text': 'طابق تقرير الفحص السيارة حتى أصغر التفاصيل. لا مفاجآت، لا ضغوط - طرت إلى هناك، وقدتها، ووقعت في غضون ساعة.',
    'testimonials.r2.name': 'إيلينا فاسكيز',
    'testimonials.r2.text': 'تمت الإجابة على كل سؤال قبل أن أسأله. كان ملف تاريخ السيارة على المقعد عند وصولي. هذا ما يجب أن يكون عليه شراء السيارة.',
    'testimonials.r3.name': 'جيمس أوكافور',
    'testimonials.r3.text': 'تم الاستبدال والتمويل في زيارة واحدة. كان التقييم عادلاً، والأوراق جاهزة، وانطلقت في نفس فترة بعد الظهر.',

    // Finance CTA additions
    'finance.subtitle': 'التمويل',
    'finance.title': 'اعرف ميزانيتك قبل الزيارة.',
    'finance.description': 'يرتب معظم عملائنا التمويل قبل أن يطأوا صالة العرض. الموافقة المسبقة التي تستغرق دقيقتين تخبرك بالضبط بوضعك.',
    'finance.preApproved': 'احصل على موافقة مسبقة',
    'finance.browseBudget': 'تصفح ضمن الميزانية',
    'finance.disclaimer': 'مثال توضيحي: معدل فائدة سنوي 4.9%، دفعة أولى 20%، 48 شهراً. التمويل خاضع للشروط والأحكام.',
    'finance.step1.title': 'فحص ائتماني سريع',
    'finance.step1.desc': 'موافقة مسبقة في دقائق - دون أي تأثير على تقييمك الائتماني.',
    'finance.step2.title': 'شروط مخصصة',
    'finance.step2.desc': 'خطط تمويل تتراوح بين 12 إلى 60 شهراً تبدأ من 4.9%، مصممة خصيصاً لك.',
    'finance.step3.title': 'انطلق بسيارتك',
    'finance.step3.desc': 'وقع في صالة العرض أو عن بعد. تسليم في نفس اليوم.',
    
    // DetailPage additions
    'detail.backToInventory': 'العودة للمخزون',
    'detail.overview': 'نظرة عامة',
    'detail.specs': 'المواصفات',
    'detail.history': 'تاريخ السيارة',
    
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
    'garage.saved': 'تم الحفظ في جراجك',
    'garage.save': 'حفظ في جراجك',
    'garage.refundable': 'قابل للاسترداد بالكامل خلال 48 ساعة',
    'garage.related': 'أيضاً في صالة العرض',
    'inventory.noShowroom': 'لا يوجد شيء في صالة العرض',
    'inventory.noShowroomSub': 'خفف بعض خيارات التصفية — السيارة المناسبة قريبة.',
    'inventory.resetFilters': 'إعادة تعيين الفلاتر',
    'inventory.filter.title': 'الفلاتر',
    'nav.saved': 'المحفوظة',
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
