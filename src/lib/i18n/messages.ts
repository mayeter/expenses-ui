export type Locale = "tr" | "en";

const tr = {
  "app.title": "Harcamalar",
  "app.subtitle": "TL · tek liste (MVP)",
  "lang.tr": "TR",
  "lang.en": "EN",
  "lang.switch": "Dil",

  "nav.add": "Ekle",
  "nav.chart": "Grafik",
  "nav.list": "Liste",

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
  "app.subtitle": "TRY · single list (MVP)",
  "lang.tr": "TR",
  "lang.en": "EN",
  "lang.switch": "Language",

  "nav.add": "Add",
  "nav.chart": "Charts",
  "nav.list": "List",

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
  "form.amount": "Amount (TRY)",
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
