import fs from 'fs'
import path from 'path'

const DASHBOARD_PATH = path.join(process.cwd(), 'src/sections/DashboardPage.tsx')
const I18N_PATH = path.join(process.cwd(), 'src/lib/i18n.tsx')

let dashboard = fs.readFileSync(DASHBOARD_PATH, 'utf-8')
let i18n = fs.readFileSync(I18N_PATH, 'utf-8')

// 1. Fix standard tailwind directional classes
dashboard = dashboard.replace(/\brounded-ts-/g, 'rounded-ss-')
dashboard = dashboard.replace(/\brounded-te-/g, 'rounded-se-')

// 2. Add useLanguage to DashboardPage
if (!dashboard.includes('const { t } = useLanguage()')) {
  dashboard = dashboard.replace(
    /import \{ Navbar, Footer \} from '@\/components\/Chrome'/,
    "import { Navbar, Footer } from '@/components/Chrome'\nimport { useLanguage } from '@/lib/i18n'"
  )
  dashboard = dashboard.replace(
    /export function DashboardPage\(\{[\s\S]*?\}\: Props\) \{/,
    "$& \n  const { t } = useLanguage()"
  )
}

// 3. Define the new translation dictionary
const newKeys = {
  'dashboard.title': { EN: 'Dashboard', FR: 'Tableau de bord', AR: 'لوحة القيادة' },
  'dashboard.showroom': { EN: 'Showroom', FR: "Salle d'exposition", AR: 'صالة العرض' },
  'dashboard.staffSignOut': { EN: 'Staff Sign Out', FR: 'Déconnexion du personnel', AR: 'تسجيل خروج الموظفين' },
  'dashboard.auth.title': { EN: 'Staff Authentication', FR: 'Authentification du personnel', AR: 'مصادقة الموظفين' },
  'dashboard.auth.desc': { EN: 'Sign in to access the showroom dashboard.', FR: "Connectez-vous pour accéder au tableau de bord de la salle d'exposition.", AR: 'قم بتسجيل الدخول للوصول إلى لوحة معلومات صالة العرض.' },
  'dashboard.auth.email': { EN: 'Staff Email', FR: 'E-mail du personnel', AR: 'البريد الإلكتروني للموظف' },
  'dashboard.auth.password': { EN: 'Password', FR: 'Mot de passe', AR: 'كلمة المرور' },
  'dashboard.auth.signIn': { EN: 'Sign In', FR: 'Se connecter', AR: 'تسجيل الدخول' },
  'dashboard.auth.forgot': { EN: 'Forgot Password?', FR: 'Mot de passe oublié ?', AR: 'هل نسيت كلمة المرور؟' },
  
  'dashboard.tab.overview': { EN: 'Overview', FR: 'Aperçu', AR: 'نظرة عامة' },
  'dashboard.tab.bookings': { EN: 'Bookings & Requests', FR: 'Réservations et demandes', AR: 'الحجوزات والطلبات' },
  'dashboard.tab.calendar': { EN: 'Calendar', FR: 'Calendrier', AR: 'التقويم' },
  'dashboard.tab.inventory': { EN: 'Inventory', FR: 'Inventaire', AR: 'المخزون' },

  'dashboard.staff.title': { EN: 'Staff Permissions & Roles', FR: 'Autorisations et rôles du personnel', AR: 'أذونات وأدوار الموظفين' },
  'dashboard.staff.desc': { EN: 'Manage access for the dashboard', FR: "Gérer l'accès au tableau de bord", AR: 'إدارة الوصول إلى لوحة القيادة' },
  'dashboard.staff.refresh': { EN: 'Refresh List', FR: 'Actualiser la liste', AR: 'تحديث القائمة' },
  'dashboard.staff.col.email': { EN: 'Email', FR: 'E-mail', AR: 'البريد الإلكتروني' },
  'dashboard.staff.col.role': { EN: 'Role', FR: 'Rôle', AR: 'الدور' },
  'dashboard.staff.col.canAdd': { EN: 'Can Add Listings', FR: 'Peut ajouter des annonces', AR: 'يمكن إضافة قوائم' },
  'dashboard.staff.col.canManage': { EN: 'Can Manage Bookings', FR: 'Peut gérer les réservations', AR: 'يمكن إدارة الحجوزات' },
  'dashboard.staff.superAdmin': { EN: 'Super Admin', FR: 'Super Admin', AR: 'مشرف متميز' },

  'dashboard.stats.pending': { EN: 'Pending requests', FR: 'Demandes en attente', AR: 'الطلبات المعلقة' },
  'dashboard.stats.accepted': { EN: 'Accepted', FR: 'Accepté', AR: 'مقبول' },
  'dashboard.stats.live': { EN: 'Live listings', FR: 'Annonces en direct', AR: 'القوائم المباشرة' },
  'dashboard.stats.declined': { EN: 'Declined', FR: 'Refusé', AR: 'مرفوض' },

  'dashboard.fin.totalValue': { EN: 'Total Inventory Value', FR: "Valeur totale de l'inventaire", AR: 'القيمة الإجمالية للمخزون' },
  'dashboard.fin.expected': { EN: 'Expected Revenue (Accepted Bookings)', FR: 'Revenus attendus (réservations acceptées)', AR: 'الإيرادات المتوقعة (الحجوزات المقبولة)' },
  'dashboard.fin.sold': { EN: 'Sold Revenue', FR: 'Revenus vendus', AR: 'إيرادات المبيعات' },

  'dashboard.inv.add': { EN: 'Add a listing', FR: 'Ajouter une annonce', AR: 'إضافة قائمة' },
  'dashboard.inv.cancel': { EN: 'Cancel listing', FR: "Annuler l'annonce", AR: 'إلغاء القائمة' },
  'dashboard.inv.liveInv': { EN: 'Live Inventory', FR: 'Inventaire en direct', AR: 'المخزون المباشر' },
  'dashboard.inv.hidden': { EN: 'Hidden Listings', FR: 'Annonces masquées', AR: 'القوائم المخفية' },
  'dashboard.inv.btn.sold': { EN: 'Sold', FR: 'Vendu', AR: 'مباع' },
  'dashboard.inv.btn.avail': { EN: 'Avail', FR: 'Dispo', AR: 'متاح' },
  'dashboard.inv.btn.modify': { EN: 'Modify', FR: 'Modifier', AR: 'تعديل' },
  
  'dashboard.bk.title': { EN: 'Booking requests', FR: 'Demandes de réservation', AR: 'طلبات الحجز' },
  'dashboard.bk.desc': { EN: 'Accepting a request removes that slot for everyone else.', FR: "L'acceptation d'une demande supprime cet emplacement pour tous les autres.", AR: 'قبول الطلب يزيل تلك الخانة للجميع.' },
  'dashboard.bk.empty': { EN: 'No bookings yet', FR: 'Aucune réservation pour le moment', AR: 'لا توجد حجوزات بعد' },
  'dashboard.bk.emptySub': { EN: 'Requests from the booking form will land here.', FR: 'Les demandes du formulaire de réservation atterriront ici.', AR: 'ستصل الطلبات من نموذج الحجز هنا.' },
  'dashboard.bk.btn.accept': { EN: 'Accept', FR: 'Accepter', AR: 'قبول' },
  'dashboard.bk.btn.decline': { EN: 'Decline', FR: 'Refuser', AR: 'رفض' },
  'dashboard.bk.btn.undo': { EN: 'Undo', FR: 'Annuler', AR: 'تراجع' },
  'dashboard.bk.btn.email': { EN: 'Send Email', FR: 'Envoyer e-mail', AR: 'إرسال بريد' },
  
  'dashboard.cal.title': { EN: 'Schedule Overview', FR: 'Aperçu du calendrier', AR: 'نظرة عامة على الجدول' },
  'dashboard.cal.req': { EN: 'Req', FR: 'Dem', AR: 'طلب' },
  'dashboard.cal.conf': { EN: 'Conf', FR: 'Conf', AR: 'مؤكد' },
  'dashboard.cal.select': { EN: 'Select a day', FR: 'Sélectionner un jour', AR: 'حدد يوما' },
  'dashboard.cal.selectSub': { EN: 'Click on a date in the calendar to view its bookings.', FR: 'Cliquez sur une date dans le calendrier pour voir ses réservations.', AR: 'انقر على تاريخ في التقويم لعرض حجوزاته.' },
  'dashboard.cal.none': { EN: 'No appointments scheduled for this day.', FR: 'Aucun rendez-vous prévu pour ce jour.', AR: 'لا توجد مواعيد مقررة لهذا اليوم.' },
}

// 4. Inject keys into i18n.tsx
let enKeys = ""
let frKeys = ""
let arKeys = ""
for (const [key, langs] of Object.entries(newKeys)) {
  enKeys += `    '${key}': '${langs.EN}',\n`
  frKeys += `    '${key}': '${langs.FR}',\n`
  arKeys += `    '${key}': '${langs.AR}',\n`
}

if (!i18n.includes("'dashboard.title'")) {
  i18n = i18n.replace(/('nav.saved': 'Saved',)/, `$1\n${enKeys}`)
  i18n = i18n.replace(/('nav.saved': 'Favoris',)/, `$1\n${frKeys}`)
  i18n = i18n.replace(/('nav.saved': 'المحفوظة',)/, `$1\n${arKeys}`)
}

// 5. Replace simple text in DashboardPage
const replacements = [
  { from: />Dashboard</g, to: '>{t("dashboard.title")}<' },
  { from: />Showroom</g, to: '>{t("dashboard.showroom")}<' },
  { from: /> Staff Sign Out</g, to: '> {t("dashboard.staffSignOut")}<' },
  { from: />Staff Authentication</g, to: '>{t("dashboard.auth.title")}<' },
  { from: />Sign in to access the showroom dashboard\.</g, to: '>{t("dashboard.auth.desc")}<' },
  { from: /placeholder="Staff Email"/g, to: 'placeholder={t("dashboard.auth.email")}' },
  { from: /placeholder="Password"/g, to: 'placeholder={t("dashboard.auth.password")}' },
  { from: /Failed to save listing\./g, to: 'Failed to save listing.' }, // ignored
  { from: /\{tab === 'bookings' \? 'Bookings & Requests' \: tab\}/g, to: "{tab === 'bookings' ? t('dashboard.tab.bookings') : t(`dashboard.tab.${tab}`)}" },
  { from: />Staff Permissions & Roles</g, to: '>{t("dashboard.staff.title")}<' },
  { from: />Manage access for the dashboard/g, to: '>{t("dashboard.staff.desc")}' },
  { from: />Refresh List</g, to: '>{t("dashboard.staff.refresh")}<' },
  { from: />Email<\/th>/g, to: '>{t("dashboard.staff.col.email")}</th\>' },
  { from: />Role<\/th>/g, to: '>{t("dashboard.staff.col.role")}</th\>' },
  { from: />Can Add Listings<\/th>/g, to: '>{t("dashboard.staff.col.canAdd")}</th\>' },
  { from: />Can Manage Bookings<\/th>/g, to: '>{t("dashboard.staff.col.canManage")}</th\>' },
  { from: />\s*Super Admin\s*</g, to: '>{t("dashboard.staff.superAdmin")}<' },
  { from: /'Pending requests'/g, to: 't("dashboard.stats.pending")' },
  { from: /'Accepted'/g, to: 't("dashboard.stats.accepted")' },
  { from: /'Live listings'/g, to: 't("dashboard.stats.live")' },
  { from: /'Declined'/g, to: 't("dashboard.stats.declined")' },
  { from: /'Total Inventory Value'/g, to: 't("dashboard.fin.totalValue")' },
  { from: /'Expected Revenue \(Accepted Bookings\)'/g, to: 't("dashboard.fin.expected")' },
  { from: /'Sold Revenue'/g, to: 't("dashboard.fin.sold")' },
  { from: /\{adding \? 'Cancel listing' : 'Add a listing'\}/g, to: "{adding ? t('dashboard.inv.cancel') : t('dashboard.inv.add')}" },
  { from: />Live Inventory</g, to: '>{t("dashboard.inv.liveInv")}<' },
  { from: />Hidden Listings</g, to: '>{t("dashboard.inv.hidden")}<' },
  { from: />Booking requests</g, to: '>{t("dashboard.bk.title")}<' },
  { from: />Accepting a request removes that slot for everyone else\.</g, to: '>{t("dashboard.bk.desc")}<' },
  { from: />No bookings yet</g, to: '>{t("dashboard.bk.empty")}<' },
  { from: />Requests from the booking form will land here\.</g, to: '>{t("dashboard.bk.emptySub")}<' },
  { from: />Schedule Overview</g, to: '>{t("dashboard.cal.title")}<' },
  { from: />No appointments scheduled for this day\.</g, to: '>{t("dashboard.cal.none")}<' },
  { from: />Select a day</g, to: '>{t("dashboard.cal.select")}<' },
  { from: />Click on a date in the calendar<br\/>to view its bookings\.</g, to: ' dangerouslySetInnerHTML={{ __html: t("dashboard.cal.selectSub") }} />' },
  { from: />\s*Accept\s*</g, to: '>{t("dashboard.bk.btn.accept")}<' },
  { from: />\s*Decline\s*</g, to: '>{t("dashboard.bk.btn.decline")}<' },
  { from: />\s*Undo\s*</g, to: '>{t("dashboard.bk.btn.undo")}<' },
  { from: /> Send Email</g, to: '> {t("dashboard.bk.btn.email")}<' },
  { from: /\{c\.status === 'sold' \? 'Sold' : 'Avail'\}/g, to: "{c.status === 'sold' ? t('dashboard.inv.btn.sold') : t('dashboard.inv.btn.avail')}" },
  { from: />\s*Modify\s*</g, to: '>{t("dashboard.inv.btn.modify")}<' },
  { from: /> Req</g, to: '> {t("dashboard.cal.req")}<' },
  { from: /> Conf</g, to: '> {t("dashboard.cal.conf")}<' }
]

for (const { from, to } of replacements) {
  dashboard = dashboard.replace(from, to)
}

fs.writeFileSync(DASHBOARD_PATH, dashboard)
fs.writeFileSync(I18N_PATH, i18n)
console.log('done')
