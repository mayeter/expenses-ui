import type { Locale } from "./messages";

const tr = {
  signIn: "Giriş yap",
  signUp: "Kayıt ol",
  heroTitle: "Ortak masrafların tek listesi.",
  heroBody:
    "Evin faturası, tatilin yemeği, haftanın marketi. Masrafı saniyeler içinde yaz, listeyi email ile paylaş, toplamı herkes aynı yerden görsün.",
  cta: "İlk listeni oluştur",
  receiptTitle: "Ev masrafları",
  receiptNote: "Örnek liste",
  receiptTotal: "Toplam",
  receiptPrompt: "Fişe bir masraf ekle:",
  items: {
    groceries: "Haftalık market",
    power: "Elektrik faturası",
    dinner: "Akşam yemeği",
    taxi: "Taksi",
    cinema: "Sinema",
    pharmacy: "Eczane",
  },
  shareTitle: "Kimin ne yapabileceğine sen karar ver",
  shareBody:
    "Email adresini yaz, yetkisini seç. Katkıda bulunan masraf ekler, salt okunur yalnızca bakar. Fikrin değişirse erişimi tek dokunuşla kaldır.",
  shareRoles: ["Sahip", "Katkıda bulunan", "Salt okunur"],
  chartTitle: "Para nereye gitmiş, bir bakışta",
  chartBody:
    "Son 7 gün, son 30 gün ya da seçtiğin aralık. Harcamaların kategorilere ayrılır; çubuk veya pasta grafikte görürsün.",
  chartLabel: "Örnek grafik: bir haftanın kategorilere göre günlük harcamaları",
  days: ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"],
  categories: ["Market", "Yeme / İçme", "Ulaşım", "Eğlence"],
  listsTitle: "Her şeyin kendi listesi var",
  listsBody:
    "Evi, tatili ve kendi harcamalarını birbirine karıştırma. Her listenin para birimi ve kategorileri ayrı.",
  lists: ["Ev masrafları", "Roma tatili", "Kişisel"],
  listTags: [
    ["Market", "Faturalar", "Kira"],
    ["Müze", "Ulaşım", "Gelato"],
    ["Kahve", "Sağlık", "Kitap"],
  ],
  details: [
    ["Telefonunda", "Ana ekrana ekle, uygulama gibi aç. Mağazadan indirmek gerekmez."],
    ["Aradığını bul", "Nota veya kategoriye göre ara, yanlış girdiğini sonradan düzelt."],
    ["Türkçe ve İngilizce", "Dili istediğin an değiştir, tutarlar ve tarihler de uyum sağlar."],
  ],
  closingTitle: "Bir sonraki fişi buraya yaz.",
  haveAccount: "Zaten hesabın var mı?",
};

const en: typeof tr = {
  signIn: "Sign in",
  signUp: "Sign up",
  heroTitle: "One list for the costs you share.",
  heroBody:
    "The electricity bill, dinner on holiday, this week’s groceries. Write it down in seconds, share the list by email, and everyone sees the same total.",
  cta: "Create your first list",
  receiptTitle: "Household",
  receiptNote: "Sample list",
  receiptTotal: "Total",
  receiptPrompt: "Add an expense to the receipt:",
  items: {
    groceries: "Weekly groceries",
    power: "Electricity bill",
    dinner: "Dinner out",
    taxi: "Taxi",
    cinema: "Cinema",
    pharmacy: "Pharmacy",
  },
  shareTitle: "You decide who can do what",
  shareBody:
    "Enter an email and pick a role. Contributors add expenses, read-only members just look. Change your mind and revoke access in one tap.",
  shareRoles: ["Owner", "Contributor", "Read-only"],
  chartTitle: "See where the money went",
  chartBody:
    "The last 7 days, the last 30, or any range you pick. Spending is split by category, as bars or as a pie.",
  chartLabel: "Sample chart: one week of daily spending by category",
  days: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
  categories: ["Groceries", "Food & drink", "Transport", "Entertainment"],
  listsTitle: "Everything gets its own list",
  listsBody:
    "Keep home, holidays and personal spending apart. Each list has its own currency and categories.",
  lists: ["Household", "Rome trip", "Personal"],
  listTags: [
    ["Groceries", "Bills", "Rent"],
    ["Museums", "Transport", "Gelato"],
    ["Coffee", "Health", "Books"],
  ],
  details: [
    ["On your phone", "Add it to your home screen and open it like an app. No store download."],
    ["Find anything", "Search by note or category, and fix a wrong entry later."],
    ["Turkish and English", "Switch any time; amounts and dates follow."],
  ],
  closingTitle: "Put the next receipt here.",
  haveAccount: "Already have an account?",
};

export const landingCopy: Record<Locale, typeof tr> = { tr, en };
