# Expenses Web (MVP)

Harcama kaydı, liste, filtreleme, düzenleme ve **çubuk + pasta** grafikleri; **Türkçe / İngilizce** arayüz; **PWA** (manifest + ikon). Mobile-first.

## Stack

| Katman | Seçim |
|--------|--------|
| Framework | **Next.js 15** (App Router) |
| Dil | TypeScript |
| Stil | **Tailwind CSS** |
| Grafik | **Recharts** |
| Dil (i18n) | Özel context + `localStorage` (`expenses-locale`) |

## Özellikler (güncel)

- **Anasayfa:** `/` herkese açık tanıtım sayfası (metinler `src/lib/i18n/landing.ts`); oturumu açık kullanıcı `/lists`e yönlenir.
- Harcama ekleme; **düzenleme** (modal); silme.
- Liste: **tarih aralığı** (üst bölüm), **kategori** + **metin araması** (not / kategori adı).
- **Grafikler:** Çubuk / pasta; çubukta **günlük toplam çubuğu** anahtarı (kategori / tek toplam); lejant ile vurgu (pasta: kategori dilimleri, ayrı “toplam dilimi” yok).
- **Listeler:** Ad, para birimi, paylaşım, kategoriler ve silme `/list/:id/settings` (Düzenle) sayfasında.
- **Paylaşım:** Email ile; BFF adresi Clerk üzerinden kullanıcı kimliğine çevirir (kişinin hesabı olmalı, `CLERK_SECRET_KEY` gerekir).
- **Dil:** TR / EN — başlıktaki anahtar; `formatTry` / `formatDateTime` locale’e göre (`tr-TR` / `en-US`).
- **PWA:** `app/manifest.ts`, `public/brand-icon.svg` (logo kaynağı), `icon-512.png` ve `apple-icon-180.png` (ondan üretilen kare ikonlar).
- **Geliştirme:** İsteğe bağlı `DEV_LAN_HOSTNAME` — `next.config.ts` içinde `allowedDevOrigins` (LAN IP ile `next dev`).

## Mobil stratejisi

1. **Şimdi:** Responsive web + PWA; telefon tarayıcısı hedefi.
2. **Sonra:** Native uygulama aynı Go API + **Clerk JWT** ile mümkün; web tarafında **BFF** (Route Handler → Go + sunucu sırrı) planı `ROADMAP.md` içinde.

## Yerel geliştirme

```bash
cp .env.local.example .env.local
npm install
npm run dev
```

`.env.local` içinde en azından `NEXT_PUBLIC_API_URL` (Go kökü, sonda `/` yok). İsteğe bağlı: `DEV_LAN_HOSTNAME` (ör. `10.0.0.5`).

## Vercel

- Root: `expenses-frontend`.
- `NEXT_PUBLIC_API_URL`: production backend URL’i.
- Özel domain: DNS’te `cname.vercel-dns.com` kullanımı; `https` zorunlu.

## Planlanan (auth)

- **Clerk** (Google) + Next üzerinden oturum; istemcinin Go’yu doğrudan çağırmaması hedefi (**BFF**). Detay üst `ROADMAP.md`.

## Repo

Bu dizin bağımsız bir **git** deposu olabilir.
