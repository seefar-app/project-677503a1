import { I18nManager } from 'react-native';
import { Language } from '@/types';

type Dict = Record<string, { ar: string; fr: string }>;

export const dict: Dict = {
  book: { ar: 'احجز', fr: 'Réserver' },
  deliverTo: { ar: 'الموقع', fr: 'Autour de' },
  search: { ar: 'ابحث عن خدمة أو مركز', fr: 'Rechercher un soin ou un centre' },
  heroLine1: { ar: 'جمالك', fr: 'VOTRE BEAUTÉ' },
  heroLine2: { ar: 'في موعدها', fr: 'À VOTRE HEURE' },
  carnet: { ar: 'دفتر المواعيد', fr: 'Carnet de rendez-vous' },
  free: { ar: 'متاح', fr: 'Libre' },
  held: { ar: 'محجوز مؤقتا', fr: 'En attente' },
  booked: { ar: 'مشغول', fr: 'Pris' },
  freeCount: { ar: 'مواعيد متاحة', fr: 'créneaux libres' },
  categories: { ar: 'الفئات', fr: 'Catégories' },
  popular: { ar: 'مراكز قريبة', fr: 'Centres proches' },
  trust: { ar: 'دفع آمن عبر سطيف · CIB و الذهبية', fr: 'Paiement sécurisé SATIM · CIB et Edahabia' },
  home: { ar: 'الرئيسية', fr: 'Accueil' },
  bookings: { ar: 'حجوزاتي', fr: 'Mes RDV' },
  services: { ar: 'الخدمات', fr: 'Soins' },
  profile: { ar: 'حسابي', fr: 'Profil' },
  login: { ar: 'تسجيل الدخول', fr: 'Connexion' },
  signup: { ar: 'إنشاء حساب', fr: 'Créer un compte' },
  phone: { ar: 'رقم الهاتف', fr: 'Numéro de téléphone' },
  fullName: { ar: 'الاسم الكامل', fr: 'Nom complet' },
  centerName: { ar: 'اسم المركز', fr: 'Nom du centre' },
  continue: { ar: 'متابعة', fr: 'Continuer' },
  verify: { ar: 'تأكيد الرمز', fr: 'Vérifier le code' },
  resend: { ar: 'إعادة الإرسال', fr: 'Renvoyer le code' },
  customer: { ar: 'أنا زبونة', fr: 'Je suis cliente' },
  owner: { ar: 'أنا صاحبة مركز', fr: 'Je gère un centre' },
  chooseRole: { ar: 'اختاري دورك', fr: 'Choisissez votre rôle' },
  confirm: { ar: 'تأكيد الحجز', fr: 'Confirmer la réservation' },
  total: { ar: 'المجموع', fr: 'Total' },
  deposit: { ar: 'العربون', fr: 'Acompte' },
  payCard: { ar: 'بطاقة CIB / الذهبية', fr: 'Carte CIB / Edahabia' },
  payCash: { ar: 'الدفع في المركز', fr: 'Payer au centre' },
  holdLeft: { ar: 'الموعد محجوز لك لمدة', fr: 'Créneau réservé pendant' },
  cancel: { ar: 'إلغاء', fr: 'Annuler' },
  logout: { ar: 'تسجيل الخروج', fr: 'Se déconnecter' },
  upcoming: { ar: 'القادمة', fr: 'À venir' },
  past: { ar: 'السابقة', fr: 'Passés' },
  cancelled: { ar: 'الملغاة', fr: 'Annulés' },
  noBookings: { ar: 'لا توجد حجوزات هنا بعد', fr: 'Aucun rendez-vous ici pour le moment' },
  anyStaff: { ar: 'أي مختصة متاحة', fr: 'Première disponible' },
  agenda: { ar: 'جدول اليوم', fr: 'Agenda du jour' },
  myServices: { ar: 'خدماتي', fr: 'Mes soins' },
  ownerSpace: { ar: 'فضاء المركز', fr: 'Espace centre' },
  language: { ar: 'اللغة', fr: 'Langue' },
  success: { ar: 'تم تأكيد حجزك', fr: 'Réservation confirmée' },
  code: { ar: 'رمز الحجز', fr: 'Code de réservation' },
  directions: { ar: 'الاتجاهات', fr: 'Itinéraire' },
  pickSlot: { ar: 'اختاري موعدا', fr: 'Choisissez un créneau' },
  staff: { ar: 'المختصة', fr: 'Spécialiste' },
  duration: { ar: 'المدة', fr: 'Durée' },
  all: { ar: 'الكل', fr: 'Tous' },
  hair: { ar: 'شعر', fr: 'Coiffure' },
  skin: { ar: 'بشرة', fr: 'Visage' },
  nails: { ar: 'أظافر', fr: 'Ongles' },
  wax: { ar: 'إزالة الشعر', fr: 'Épilation' },
  bridal: { ar: 'عرائس', fr: 'Mariée' },
  err_phone: { ar: 'أدخلي رقم هاتف جزائري صحيح', fr: 'Entrez un numéro algérien valide' },
  err_name: { ar: 'أدخلي اسمك الكامل', fr: 'Entrez votre nom complet' },
  err_otp: { ar: 'الرمز غير صحيح، حاولي مجددا', fr: 'Code incorrect, réessayez' },
  err_center: { ar: 'أدخلي اسم المركز', fr: 'Entrez le nom du centre' },
  demoOtp: { ar: 'رمز التجربة: 123456', fr: 'Code de démonstration : 123456' },
  statusConfirmed: { ar: 'مؤكد', fr: 'Confirmé' },
  statusPending: { ar: 'بانتظار الدفع', fr: 'Paiement en attente' },
  statusCompleted: { ar: 'مكتمل', fr: 'Terminé' },
  statusCancelled: { ar: 'ملغى', fr: 'Annulé' },
  statusArrived: { ar: 'وصلت', fr: 'Arrivée' },
  statusProgress: { ar: 'قيد التنفيذ', fr: 'En cours' },
  markArrived: { ar: 'وصلت', fr: 'Arrivée' },
  markDone: { ar: 'اكتمل', fr: 'Terminer' },
  weekend: { ar: 'عطلة نهاية الأسبوع', fr: 'Week-end' },
  closed: { ar: 'مغلق', fr: 'Fermé' },
  reschedule: { ar: 'تغيير الموعد', fr: 'Déplacer' },
  cancelBooking: { ar: 'إلغاء الحجز', fr: 'Annuler le RDV' },
  contact: { ar: 'اتصال', fr: 'Appeler' },
  hours: { ar: 'ساعات العمل', fr: 'Horaires' },
  dzd: { ar: 'دج', fr: 'DA' },
  min: { ar: 'د', fr: 'min' },
};

export function t(key: string, lang: Language): string {
  const e = dict[key];
  if (!e) return key;
  return e[lang];
}

export function applyRTL(lang: Language) {
  const wantRTL = lang === 'ar';
  if (I18nManager.isRTL !== wantRTL) {
    I18nManager.allowRTL(wantRTL);
    I18nManager.forceRTL(wantRTL);
  }
}

export function formatDZD(value: number, lang: Language): string {
  const s = String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u202F');
  return lang === 'ar' ? `${s} دج` : `${s} DA`;
}

const WEEKDAYS_FR = ['dim', 'lun', 'mar', 'mer', 'jeu', 'ven', 'sam'];
const WEEKDAYS_AR = ['أحد', 'اثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
export function weekdayLabel(d: Date, lang: Language): string {
  return lang === 'ar' ? WEEKDAYS_AR[d.getDay()] : WEEKDAYS_FR[d.getDay()];
}