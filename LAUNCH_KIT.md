# LaunchFrame — 15 Dakikada Yayına Al & Satışa Başla Rehberi

Bu proje sıfır bağımlılıklı (zero-build) olarak hazırlandı. Sabah uyandığında aşağıdaki **3 adımı** uygulayarak 15 dakikada ödeme almaya başlayabilirsin:

---

## 1. Ödeme Altyapısını Bağla (5 Dakika)
Türkiye'den global satış (USD) için en hızlı 2 seçenek: **Lemon Squeezy** veya **Gumroad**.
1. Lemon Squeezy (veya Gumroad) hesabında yeni bir ürün oluştur:
   - **Ürün Adı:** `LaunchFrame Pro (Lifetime)`
   - **Fiyat:** `$19` (Tek seferlik)
   - **License Keys (Lisans Anahtarı Üretimi):** Açık (Enabled) yap.
2. Ürünün Checkout URL'sini kopyala.
3. [`public/js/config.js`](public/js/config.js) dosyasını aç ve şu satırları güncelle:
   - `CHECKOUT_URL`: Kopyaladığın ödeme linkini yapıştır.
   - `LICENSE_PROVIDER`: `"lemonsqueezy"` (veya `"gumroad"`).
   - Not: `ALLOW_DEMO_KEY` otomatik olarak sadece `localhost` üzerinde aktiftir; canlı domainde demo anahtar otomatik kapanır.

## 2. Ücretsiz Yayınla (3 Dakika)
Herhangi bir build komutu yok (`node_modules` yok).
- **Seçenek A — Vercel (Önerilen, `/api/verify-license` otomatik çalışır):**
  1. Klasörü GitHub'a pushla veya Vercel'e import et.
  2. `vercel.json` hazır olduğu için Output Directory (`public`) ve güvenlik başlıkları otomatik uygulanır.
  3. Vercel **Environment Variables** kısmına güvenliği sıkılaştırmak için şunu ekle:
     - Lemon Squeezy için: `LEMONSQUEEZY_PRODUCT_ID` (başka bir ürünün lisans anahtarının bu uygulamayı açmasını engeller).
     - Gumroad için: `GUMROAD_PRODUCT_ID`.
- **Seçenek B — Cloudflare Pages / Netlify Drop:**
  - `public/` klasörünü sürükle-bırak ile yayınla.

## 3. İlk Müşterileri Getir (Hazır Paylaşım Metinleri)

### X (Twitter) Launch Thread (İngilizce — Global Pazar)
> I got tired of opening Figma just to make a clean screenshot for Product Hunt & X.
>
> So I built **LaunchFrame** in one night:
> • Paste any screenshot (Cmd+V)
> • Auto-size for Product Hunt, X & LinkedIn
> • Add macOS frames, mesh gradients & headlines
> • 100% browser-based & private
>
> Free to use, or $19 lifetime for 2x HD & no watermark: [LINK]

### X (Twitter) Paylaşımı (Türkçe)
> Sadece Product Hunt veya X paylaşımı için Figma açmaktan sıkıldım.
>
> Ekran görüntüsünü yapıştırıp (Cmd+V) 15 saniyede macOS çerçeveli, mesh arka planlı, yayına hazır görsele çeviren **LaunchFrame**'i yayına aldım.
>
> Tamamen tarayıcıda çalışıyor, ücretsiz deneyebilirsiniz: [LINK]

### Product Hunt / Reddit `r/SideProject`
- **Tagline:** Turn raw screenshots into launch-ready SaaS visuals in 15 seconds.
- **First Comment:** Hey makers! I built LaunchFrame so you can paste any UI screenshot (`Cmd+V`), pick a Product Hunt / X / LinkedIn preset, wrap it in a macOS or glass frame, and export at 2x Retina without touching Figma. Everything runs locally in your browser. Would love your feedback!
