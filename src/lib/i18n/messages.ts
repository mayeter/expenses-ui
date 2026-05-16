export type Locale = "tr" | "en";

const tr = {
  "app.title": "Harcamalar",
  "app.subtitle": "harcama takibi",
  "lang.tr": "TR",
  "lang.en": "EN",
  "lang.switch": "Dil",

  "nav.add": "Ekle",
  "nav.chart": "Grafik",
  "nav.list": "Liste",

  "category.market": "Market",
  "category.ulasim": "Ulaşım",
  "category.faturalar": "Faturalar",
  "category.yeme-icme": "Yeme / İçme",
  "category.eglence": "Eğlence",
  "category.saglik": "Sağlık",
  "category.diger": "Diğer",

  "lists.title": "Listelerim",
  "lists.subtitle": "Harcama listelerini seç veya yönet",
  "lists.filterMine": "Benim listelerim",
  "lists.filterShared": "Paylaşılanlar",
  "lists.sharedHint": "Paylaşım bir sonraki sürümde. Şimdilik burada liste görünmez.",
  "lists.newPlaceholder": "Yeni liste adı",
  "lists.create": "Liste oluştur",
  "lists.currency": "Para birimi",
  "lists.currencyTRY": "TRY (₺)",
  "lists.currencyUSD": "USD ($)",
  "lists.currencyEUR": "EUR (€)",
  "lists.currencyGBP": "GBP (£)",

  "categories.title": "Kategoriler",
  "categories.loading": "Kategoriler yükleniyor…",
  "categories.newPlaceholder": "Yeni kategori adı",
  "categories.add": "Kategori ekle",
  "categories.rename": "Yeniden adlandır",
  "categories.save": "Kaydet",
  "categories.deleteConfirm": "Bu kategoriyi silmek istediğine emin misin? Eski harcamalar kayıtlı kalır; silinen kategori olarak görünür.",

  "category.deleted": "silindi",

  "lists.open": "Aç",
  "lists.delete": "Sil",
  "lists.deleteConfirm": "Bu listeyi ve içindeki tüm harcamaları silmek istediğine emin misin?",
  "lists.favoriteOn": "Favorilere al",
  "lists.favoriteOff": "Favoriden çıkar",
  "lists.loading": "Listeler yükleniyor…",
  "lists.sessionLoading": "Oturum hazırlanıyor…",
  "lists.openingList": "Listen açılıyor…",
  "lists.signInCta": "Giriş yap",
  "lists.backToLists": "← Listeler",

  "range.title": "Aralık",
  "range.days7": "7 gün",
  "range.days30": "30 gün",
  "range.today": "Bugün",
  "range.from": "Başlangıç",
  "range.to": "Bitiş",
  "range.refresh": "Verileri yenile",
  "range.loading": "Yükleniyor…",

  "charts.title": "Grafikler",
  "charts.bar": "Çubuk",
  "charts.pie": "Pasta",
  "charts.dailyTotalBar": "Günlük toplam çubuğu",
  "charts.dailyTotalBarHint":
    "Kapalı: güne göre kategoriler. Açık: güne göre tek toplam.",
  "charts.loading": "Grafik yükleniyor…",

  "chart.noData":
    "Bu aralıkta grafiklenecek harcama yok. Ekle sekmesinden kayıt ekleyebilir veya tarih aralığını değiştirebilirsin.",
  "chart.pieEmpty": "Bu aralıkta kategori dağılımı yok.",
  "chart.pieHelp":
    "Dilimler kategori toplamlarıdır (ayrı bir “toplam dilimi” yok). Lejanta tıklayınca vurgu sabitlenir.",
  "chart.tooltipAmount": "Tutar",
  "chart.totalSeries": "Toplam",
  "chart.barTotalsHint":
    "Her çubuk seçili günün tüm kategorilerdeki toplam harcamasıdır.",
  "chart.barLegendHelp":
    "Lejanta tıklayınca o seri sabit kalır; aynısına tekrar tıklayınca hepsi normale döner.",

  "list.title": "Liste",
  "list.category": "Kategori",
  "list.all": "Tümü",
  "list.search": "Ara (not veya kategori adı)",
  "list.searchPlaceholder": "ör. market",
  "list.welcomeTitle": "Burada henüz kayıt yok",
  "list.welcomeBody":
    "İlk harcamanı ekleyerek başlayabilirsin. Tarih aralığını genişleterek bu pencerede görünen geçmişe de bakabilirsin.",
  "list.welcomeCta": "Harcama ekle",
  "list.emptyFilter": "Filtreye uyan harcama yok.",
  "list.categoryFallback": "Kategori",
  "list.edit": "Düzenle",
  "list.delete": "Sil",

  "form.newTitle": "Yeni harcama",
  "form.amount": "Tutar (TL)",
  "form.date": "Tarih",
  "form.category": "Kategori",
  "form.noCategory": "Kategori yok",
  "form.noteOptional": "Not (isteğe bağlı)",
  "form.save": "Kaydet",
  "form.saving": "Kaydediliyor…",

  "edit.title": "Harcamayı düzenle",
  "edit.note": "Not",
  "edit.cancel": "Vazgeç",

  "errors.loadFailed": "Yükleme hatası",
  "errors.invalidAmount": "Geçerli bir tutar girin.",
  "errors.pickCategory": "Kategori seçin.",
  "errors.saveFailed": "Kayıt başarısız",
  "errors.updateFailed": "Güncellenemedi",
} as const;

const en: Record<keyof typeof tr, string> = {
  "app.title": "Expenses",
  "app.subtitle": "expense tracking",
  "lang.tr": "TR",
  "lang.en": "EN",
  "lang.switch": "Language",

  "nav.add": "Add",
  "nav.chart": "Charts",
  "nav.list": "List",

  "category.market": "Groceries",
  "category.ulasim": "Transport",
  "category.faturalar": "Bills",
  "category.yeme-icme": "Food & drink",
  "category.eglence": "Entertainment",
  "category.saglik": "Health",
  "category.diger": "Other",

  "lists.title": "Your lists",
  "lists.subtitle": "Pick a list or manage them",
  "lists.filterMine": "My lists",
  "lists.filterShared": "Shared with me",
  "lists.sharedHint": "Sharing comes in a later release. Nothing to show here yet.",
  "lists.newPlaceholder": "New list name",
  "lists.create": "Create list",
  "lists.currency": "Currency",
  "lists.currencyTRY": "TRY (₺)",
  "lists.currencyUSD": "USD ($)",
  "lists.currencyEUR": "EUR (€)",
  "lists.currencyGBP": "GBP (£)",

  "categories.title": "Categories",
  "categories.loading": "Loading categories…",
  "categories.newPlaceholder": "New category name",
  "categories.add": "Add category",
  "categories.rename": "Rename",
  "categories.save": "Save",
  "categories.deleteConfirm": "Delete this category? Past expenses stay linked and show as a removed category.",

  "category.deleted": "removed",
  "lists.open": "Open",
  "lists.delete": "Delete",
  "lists.deleteConfirm": "Delete this list and all expenses inside it?",
  "lists.favoriteOn": "Add to favorites",
  "lists.favoriteOff": "Remove from favorites",
  "lists.loading": "Loading lists…",
  "lists.sessionLoading": "Preparing session…",
  "lists.openingList": "Opening your list…",
  "lists.signInCta": "Sign in",
  "lists.backToLists": "← Lists",

  "range.title": "Range",
  "range.days7": "7 days",
  "range.days30": "30 days",
  "range.today": "Today",
  "range.from": "Start",
  "range.to": "End",
  "range.refresh": "Refresh data",
  "range.loading": "Loading…",

  "charts.title": "Charts",
  "charts.bar": "Bar",
  "charts.pie": "Pie",
  "charts.dailyTotalBar": "Daily total bar",
  "charts.dailyTotalBarHint":
    "Off: per day by category. On: one total bar per day.",
  "charts.loading": "Loading chart…",

  "chart.noData":
    "Nothing to chart in this range yet. Add an expense from the Add tab or adjust your dates.",
  "chart.pieEmpty": "No category split in this range.",
  "chart.pieHelp":
    "Slices are category totals (no separate “total” slice). Tap legend to pin highlight.",
  "chart.tooltipAmount": "Amount",
  "chart.totalSeries": "Total",
  "chart.barTotalsHint":
    "Each bar is that day’s total across all categories.",
  "chart.barLegendHelp":
    "Tap legend to pin a series; tap again to reset.",

  "list.title": "List",
  "list.category": "Category",
  "list.all": "All",
  "list.search": "Search (note or category name)",
  "list.searchPlaceholder": "e.g. groceries",
  "list.welcomeTitle": "No entries yet",
  "list.welcomeBody":
    "Add your first expense to get started—or widen the date range to see more history in this window.",
  "list.welcomeCta": "Add an expense",
  "list.emptyFilter": "Nothing matches the filter.",
  "list.categoryFallback": "Category",
  "list.edit": "Edit",
  "list.delete": "Delete",

  "form.newTitle": "New expense",
  "form.amount": "Amount",
  "form.date": "Date",
  "form.category": "Category",
  "form.noCategory": "No categories",
  "form.noteOptional": "Note (optional)",
  "form.save": "Save",
  "form.saving": "Saving…",

  "edit.title": "Edit expense",
  "edit.note": "Note",
  "edit.cancel": "Cancel",

  "errors.loadFailed": "Failed to load",
  "errors.invalidAmount": "Enter a valid amount.",
  "errors.pickCategory": "Pick a category.",
  "errors.saveFailed": "Could not save",
  "errors.updateFailed": "Could not update",
};

export type MessageKey = keyof typeof tr;

export const messages: Record<Locale, Record<MessageKey, string>> = {
  tr: tr,
  en: en,
};
