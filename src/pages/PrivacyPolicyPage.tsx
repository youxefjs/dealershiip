import { useLanguage } from '@/lib/i18n'
import { Navbar, Footer } from '@/components/Chrome'
import type { Page } from '@/App'

export function PrivacyPolicyPage({ go, savedCount }: { go: (p: Page) => void; savedCount: number }) {
  const { lang } = useLanguage()

  const content = {
    EN: {
      title: 'Privacy Policy',
      lastUpdated: 'Last Updated: August 2026',
      intro: 'Autonums GmbH ("we", "our", or "us") is committed to protecting your privacy. This Privacy Policy explains how we collect, use, disclose, and safeguard your information when you visit our website or use our services.',
      sections: [
        {
          title: '1. Information We Collect',
          text: 'We may collect personal information that you provide to us, such as your name, email address, phone number, and any other information you choose to provide when booking a test drive or contacting us.'
        },
        {
          title: '2. How We Use Your Information',
          text: 'We use the information we collect to provide, maintain, and improve our services, process your requests (such as test drive bookings), communicate with you, and send you important updates.'
        },
        {
          title: '3. Data Security',
          text: 'We implement reasonable security measures to protect the security of your personal information. However, please be aware that no method of transmission over the Internet is 100% secure.'
        },
        {
          title: '4. Contact Us',
          text: 'If you have questions or comments about this Privacy Policy, please contact us at privacy@autonums.com.'
        }
      ]
    },
    FR: {
      title: 'Politique de confidentialité',
      lastUpdated: 'Dernière mise à jour : Août 2026',
      intro: 'Autonums GmbH ("nous", "notre" ou "nos") s\'engage à protéger votre vie privée. Cette politique de confidentialité explique comment nous recueillons, utilisons, divulguons et protégeons vos informations lorsque vous visitez notre site Web ou utilisez nos services.',
      sections: [
        {
          title: '1. Informations que nous recueillons',
          text: 'Nous pouvons recueillir des informations personnelles que vous nous fournissez, telles que votre nom, adresse e-mail, numéro de téléphone et toute autre information que vous choisissez de fournir lors de la réservation d\'un essai ou de votre contact.'
        },
        {
          title: '2. Comment nous utilisons vos informations',
          text: 'Nous utilisons les informations que nous recueillons pour fournir, maintenir et améliorer nos services, traiter vos demandes (telles que les réservations d\'essai), communiquer avec vous et vous envoyer des mises à jour importantes.'
        },
        {
          title: '3. Sécurité des données',
          text: 'Nous mettons en œuvre des mesures de sécurité raisonnables pour protéger la sécurité de vos informations personnelles. Cependant, veuillez noter qu\'aucune méthode de transmission sur Internet n\'est sûre à 100 %.'
        },
        {
          title: '4. Contactez-nous',
          text: 'Si vous avez des questions ou des commentaires sur cette politique de confidentialité, veuillez nous contacter à privacy@autonums.com.'
        }
      ]
    },
    AR: {
      title: 'سياسة الخصوصية',
      lastUpdated: 'آخر تحديث: أغسطس 2026',
      intro: 'تلتزم شركة Autonums GmbH ("نحن" أو "خاصتنا" أو "لنا") بحماية خصوصيتك. تشرح سياسة الخصوصية هذه كيف نقوم بجمع واستخدام والكشف عن وحماية معلوماتك عندما تزور موقعنا الإلكتروني أو تستخدم خدماتنا.',
      sections: [
        {
          title: '1. المعلومات التي نجمعها',
          text: 'قد نجمع المعلومات الشخصية التي تقدمها لنا، مثل اسمك وعنوان بريدك الإلكتروني ورقم هاتفك وأي معلومات أخرى تختار تقديمها عند حجز تجربة قيادة أو الاتصال بنا.'
        },
        {
          title: '2. كيف نستخدم معلوماتك',
          text: 'نستخدم المعلومات التي نجمعها لتقديم خدماتنا والحفاظ عليها وتحسينها، ومعالجة طلباتك (مثل حجوزات تجربة القيادة)، والتواصل معك، وإرسال تحديثات مهمة لك.'
        },
        {
          title: '3. أمن البيانات',
          text: 'نحن ننفذ تدابير أمنية معقولة لحماية أمن معلوماتك الشخصية. ومع ذلك، يرجى إدراك أنه لا توجد طريقة نقل عبر الإنترنت آمنة بنسبة 100٪.'
        },
        {
          title: '4. اتصل بنا',
          text: 'إذا كانت لديك أسئلة أو تعليقات حول سياسة الخصوصية هذه، يرجى الاتصال بنا على privacy@autonums.com.'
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
