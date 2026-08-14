import { useLanguage } from '@/lib/i18n'
import { Navbar, Footer } from '@/components/Chrome'
import type { Page } from '@/App'

export function TermsOfUsePage({ go, savedCount }: { go: (p: Page) => void; savedCount: number }) {
  const { lang } = useLanguage()

  const content = {
    EN: {
      title: 'Terms of Use',
      lastUpdated: 'Last Updated: August 2026',
      intro: 'Welcome to Autonums. By accessing or using our website, you agree to be bound by these Terms of Use and our Privacy Policy. If you do not agree to these terms, please do not use our services.',
      sections: [
        {
          title: '1. Use of the Site',
          text: 'You must be at least 18 years old to use this website. You agree to use the site only for lawful purposes and in a way that does not infringe the rights of, restrict or inhibit anyone else\'s use and enjoyment of the site.'
        },
        {
          title: '2. Vehicle Information',
          text: 'While we make every effort to ensure that the information on this website is accurate and up to date, we cannot guarantee its complete accuracy. Vehicle listings, pricing, specifications, and availability are subject to change without notice.'
        },
        {
          title: '3. Test Drives and Bookings',
          text: 'Submitting a test drive booking request does not guarantee a vehicle\'s availability or the confirmation of your requested time. Our team will contact you to confirm all appointments.'
        },
        {
          title: '4. Intellectual Property',
          text: 'All content on this website, including text, graphics, logos, images, and software, is the property of Autonums GmbH or its content suppliers and is protected by international copyright laws.'
        }
      ]
    },
    FR: {
      title: 'Conditions d\'utilisation',
      lastUpdated: 'Dernière mise à jour : Août 2026',
      intro: 'Bienvenue chez Autonums. En accédant à notre site Web ou en l\'utilisant, vous acceptez d\'être lié par ces Conditions d\'utilisation et notre Politique de confidentialité. Si vous n\'acceptez pas ces conditions, veuillez ne pas utiliser nos services.',
      sections: [
        {
          title: '1. Utilisation du site',
          text: 'Vous devez avoir au moins 18 ans pour utiliser ce site Web. Vous acceptez de n\'utiliser le site qu\'à des fins légales et d\'une manière qui ne viole pas les droits, ne restreint ni n\'empêche l\'utilisation et la jouissance du site par quiconque.'
        },
        {
          title: '2. Informations sur les véhicules',
          text: 'Bien que nous fassions tout notre possible pour nous assurer que les informations sur ce site Web sont exactes et à jour, nous ne pouvons garantir leur exactitude complète. Les listes de véhicules, les prix, les spécifications et la disponibilité sont sujets à changement sans préavis.'
        },
        {
          title: '3. Essais et réservations',
          text: 'La soumission d\'une demande de réservation d\'essai ne garantit pas la disponibilité d\'un véhicule ni la confirmation de l\'heure demandée. Notre équipe vous contactera pour confirmer tous les rendez-vous.'
        },
        {
          title: '4. Propriété intellectuelle',
          text: 'Tout le contenu de ce site Web, y compris les textes, graphiques, logos, images et logiciels, est la propriété d\'Autonums GmbH ou de ses fournisseurs de contenu et est protégé par les lois internationales sur le droit d\'auteur.'
        }
      ]
    },
    AR: {
      title: 'شروط الاستخدام',
      lastUpdated: 'آخر تحديث: أغسطس 2026',
      intro: 'مرحبًا بك في Autonums. من خلال الوصول إلى موقعنا الإلكتروني أو استخدامه، فإنك توافق على الالتزام بشروط الاستخدام هذه وسياسة الخصوصية الخاصة بنا. إذا كنت لا توافق على هذه الشروط، يرجى عدم استخدام خدماتنا.',
      sections: [
        {
          title: '1. استخدام الموقع',
          text: 'يجب أن يكون عمرك 18 عامًا على الأقل لاستخدام هذا الموقع. أنت توافق على استخدام الموقع فقط لأغراض قانونية وبطريقة لا تنتهك حقوق أو تقيد أو تمنع أي شخص آخر من استخدام الموقع والتمتع به.'
        },
        {
          title: '2. معلومات السيارة',
          text: 'في حين أننا نبذل قصارى جهدنا لضمان دقة المعلومات الواردة في هذا الموقع وتحديثها، لا يمكننا ضمان دقتها الكاملة. تخضع قوائم السيارات والأسعار والمواصفات والتوافر للتغيير دون إشعار.'
        },
        {
          title: '3. تجارب القيادة والحجوزات',
          text: 'إن تقديم طلب حجز تجربة قيادة لا يضمن توافر السيارة أو تأكيد الوقت المطلوب. سيتصل بك فريقنا لتأكيد جميع المواعيد.'
        },
        {
          title: '4. الملكية الفكرية',
          text: 'جميع المحتويات الموجودة على هذا الموقع، بما في ذلك النصوص والرسومات والشعارات والصور والبرامج، هي ملك لشركة Autonums GmbH أو موردي المحتوى التابعين لها وهي محمية بموجب قوانين حقوق النشر الدولية.'
        }
      ]
    }
  }

  const { title, lastUpdated, intro, sections } = content[lang]

  return (
    <div className="flex min-h-screen flex-col bg-[#0E1420] text-white">
      <Navbar go={go} variant="shell" savedCount={savedCount} current="" />
      <main className="flex-1 px-6 py-20 md:px-12 max-w-4xl mx-auto w-full">
        <h1 className="font-display text-4xl font-semibold mb-2">{title}</h1>
        <p className="text-white/60 mb-12 text-sm">{lastUpdated}</p>
        
        <div className="space-y-8 text-white/80 leading-relaxed">
          <p>{intro}</p>
          
          {sections.map((section, idx) => (
            <div key={idx}>
              <h2 className="font-display text-xl font-medium text-white mb-3">{section.title}</h2>
              <p>{section.text}</p>
            </div>
          ))}
        </div>
      </main>
      <Footer go={go} />
    </div>
  )
}
