# Expenses Web (MVP)

Günlük harcamaları kaydetme, listeleme ve günlük toplamlara göre **bar chart** gösterme arayüzü.

## Önerilen stack

| Katman | Seçim | Gerekçe |
|--------|--------|---------|
| Framework | **Next.js 15** (App Router) | Vercel’de tek tık deploy, React ekosistemi |
| Dil | TypeScript | Backend ile ortak zihinsel model |
| Stil | **Tailwind CSS** | Hızlı UI, tutarlı spacing |
| Grafik | **Recharts** | React ile basit bar chart |

İstemci, API taban URL’ini ortam değişkeninden okur (`NEXT_PUBLIC_API_URL`), böylece preview/production backend’e yönlendirilebilir.

## Mobil stratejisi (MVP)

**Üç ayrı build (web + Android + iOS)** genelde ya **native** (Swift/Kotlin) ya da **Expo/React Native** gibi ikinci bir istemci demek; MVP süresini ve bakımı ciddi artırır.

Bu proje için hedef:

1. **Tek kod tabanı — responsive web:** Viewport, dokunma için yeterli tıklama alanı (~44px), okunabilir tipografi, form ve liste akışının dar ekranda tek sütun çalışması. Bu, telefondan **Safari / Chrome** ile kullanım için çoğu harcama uygulaması MVP’sinde **yeterli** kabul edilir.
2. **İsteğe bağlı sonraki adım — PWA:** `manifest` + (gerekirse) service worker ile “Ana ekrana ekle”, tam ekrana yakın his; App Store / Play zorunluluğu yok.
3. **Daha sonra — native / mağaza:** Kullanım verisi veya iş gereksinimi netleşince değerlendirilir.

İlk tasarım kararı: **mobile-first layout** (önce dar ekran, sonra masaüstüne genişletme).

## Özellik özeti (MVP)

1. Harcama formu: tutar (TL), tarih, kategori (önceden tanımlı etiketler), opsiyonel not.
2. Liste: tarih / kategori filtreleri (minimal).
3. Grafik: seçilen aralıkta **güne göre toplam harcama** (bar chart).

## Yerel geliştirme (yakında)

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

*(İlk kod commit’inde `package.json` ve örnek env eklenecek.)*

## Vercel

- Root Directory: `expenses-frontend` (monorepo kökünden deploy ediyorsan).
- `NEXT_PUBLIC_API_URL`: deploy ettiğin backend URL’i.

## Bu repo

Bu dizin bağımsız bir **git** deposudur.
