/**
 * Lightweight EN / TR Internationalization for LaunchFrame
 */
(function () {
  const STORAGE_KEY = "launchframe_lang_v1";

  const DICT = {
    en: {
      // Nav & Hero
      nav_features: "Features",
      nav_usecases: "Use Cases",
      nav_pricing: "Pricing",
      nav_studio: "Open Studio",
      nav_cta: "Launch Studio Free",
      hero_pill: "✨ Built for Indie Hackers, SaaS Founders & Creators",
      hero_title_1: "Turn raw screenshots into ",
      hero_title_span: "launch-ready",
      hero_title_2: " visuals in seconds.",
      hero_sub:
        "Paste any screenshot, wrap it in a macOS, iPhone, or glass frame, add 3D tilt, studio mesh gradients and headlines, and export for Product Hunt, X, and LinkedIn.",
      hero_btn_free: "Open Studio Free — No Sign-Up",
      hero_btn_pro: "Get Pro Lifetime ($19)",
      hero_note: "100% private & browser-based. Your screenshots never leave your device.",
      // Features
      feat_title: "Everything you need to ship visuals faster",
      feat_sub: "Skip Figma boilerplate. Go from raw screenshot to Product Hunt gallery in 15 seconds.",
      feat1_t: "Platform-Ready Presets",
      feat1_p: "One-click sizing for Product Hunt (1270×760), X/Twitter (1600×900), LinkedIn OG (1200×630), and Instagram.",
      feat2_t: "iPhone, macOS & 3D Tilt",
      feat2_p: "Wrap desktop or mobile UIs in realistic macOS, Glass, or iPhone frames with smooth 3D perspective tilt.",
      feat3_t: "Custom Brand & 2x Export",
      feat3_p: "Press Cmd+V to paste, remove watermarks or add your own brand logo, and export crisp 2x Retina PNG/WebP.",
      // Before / After
      ba_title: "See the transformation in 10 seconds",
      ba_sub: "Drag the slider to compare a raw screenshot against a LaunchFrame studio render.",
      ba_before: "Raw Screenshot",
      ba_after: "With LaunchFrame",
      // Use Cases
      uc_title: "Where makers use LaunchFrame",
      uc_sub: "Designed for high-converting product visuals across every channel.",
      uc1_t: "Product Hunt & Launch Galleries",
      uc1_p: "Create crisp 1270×760 gallery slides with headlines and macOS frames that boost click-through rates.",
      uc2_t: "X, LinkedIn & Build-in-Public",
      uc2_p: "Turn ugly bug fixes or new feature screenshots into scroll-stopping 16:9 posts in 10 seconds.",
      uc3_t: "App Store & Landing Pages",
      uc3_p: "Frame mobile apps in iPhone 16 Pro mockups with 3D perspective tilt and transparent backgrounds.",
      // Pricing
      price_title: "Simple, founder-friendly pricing",
      price_sub: "Start free forever. Pay once to unlock 4K Retina exports, custom branding, and remove watermarks.",
      free_name: "Free Starter",
      free_desc: "Great for quick social posts",
      free_period: "forever",
      free_l1: "✓ All studio gradients, iPhone & macOS frames",
      free_l2: "✓ Product Hunt, X & LinkedIn presets",
      free_l3: "✓ 1x PNG/WebP download & clipboard copy",
      free_l4: "• Includes subtle LaunchFrame badge",
      free_btn: "Start Free Now",
      pro_name: "Pro Lifetime",
      pro_badge: "EARLY BIRD",
      pro_desc: "Pay once, own it forever",
      pro_period: "one-time",
      pro_l1: "✓ Everything in Free",
      pro_l2: "✓ Zero watermark on all exports",
      pro_l3: "✓ 2x / 4K Retina PNG & WebP exports",
      pro_l4: "✓ Custom brand logo & watermark text",
      pro_l5: "✓ All future frames & presets included",
      pro_btn: "Get Lifetime Access — $19",
      // FAQ
      faq_title: "Frequently Asked Questions",
      faq1_q: "Do my screenshots get uploaded to a server?",
      faq1_a: "No. Everything is rendered locally inside your browser using HTML5 Canvas. Your UI designs stay 100% private.",
      faq2_q: "How do I receive my Pro license key?",
      faq2_a: "Immediately after your $19 Gumroad checkout, your unique license key is displayed on screen and emailed to you.",
      faq3_q: "Can I use my own company logo instead of the watermark?",
      faq3_a: "Yes! Pro users can upload any PNG/SVG logo and custom brand name in the Pro Custom Branding panel.",
      // Studio
      btn_upload: "Upload Image",
      btn_sample: "Sample UI",
      btn_copy: "Copy",
      btn_export_1x: "Export 1x",
      btn_export_2x: "Export 2x HD",
      btn_share_x: "Share on X",
      btn_reset: "Reset Settings",
      sec_canvas: "Canvas & Platform",
      lbl_template: "1-Click Studio Template",
      lbl_aspect: "Aspect Ratio",
      lbl_frame: "Device / Window Frame",
      lbl_url: "Browser URL / Title",
      sec_bg: "Background",
      lbl_custom_color: "Custom Solid Color",
      sec_geo: "Geometry & 3D Lighting",
      lbl_padding: "Padding",
      lbl_scale: "Scale",
      lbl_radius: "Corner Radius",
      lbl_shadow: "Shadow Depth",
      lbl_tilt: "3D Perspective Tilt",
      lbl_noise: "Film Grain / Noise",
      lbl_glare: "Glass Glare Reflection",
      sec_copy: "Launch Copy Overlay",
      lbl_badge: "Pill Badge",
      lbl_headline: "Headline",
      lbl_subheadline: "Subheadline",
      lbl_contrast: "Text Contrast",
      sec_brand: "Pro Custom Branding",
      lbl_brand_text: "Brand Name (Replaces Watermark)",
      btn_upload_logo: "Upload Brand Logo (Pro)",
      btn_clear_logo: "Clear",
      viewport_hint: "Tip: Drag & drop any PNG/JPG here or press Cmd+V / Ctrl+V to paste (Cmd+S to quick export).",
    },
    tr: {
      // Nav & Hero
      nav_features: "Özellikler",
      nav_usecases: "Kullanım Alanları",
      nav_pricing: "Fiyatlandırma",
      nav_studio: "Stüdyoyu Aç",
      nav_cta: "Ücretsiz Başla",
      hero_pill: "✨ Girişimciler, SaaS Kurucuları ve İçerik Üreticileri İçin",
      hero_title_1: "Ham ekran görüntülerini saniyeler içinde ",
      hero_title_span: "lansmana hazır",
      hero_title_2: " görsellere dönüştür.",
      hero_sub:
        "Ekran görüntünü yapıştır; macOS, iPhone veya cam çerçeve, 3D perspektif eğimi, stüdyo gradyanları ve başlık ekleyip Product Hunt, X ve LinkedIn için dışa aktar.",
      hero_btn_free: "Stüdyoyu Ücretsiz Aç — Üyelik Yok",
      hero_btn_pro: "Pro Ömür Boyu Al ($19)",
      hero_note: "%100 gizli ve tarayıcı tabanlı. Görselleriniz cihazınızdan dışarı çıkmaz.",
      // Features
      feat_title: "Görselleri daha hızlı yayınlamak için gereken her şey",
      feat_sub: "Figma ile vakit kaybetme. Ham ekran görüntüsünden 15 saniyede sunuma hazır görsele geç.",
      feat1_t: "Platforma Özel Boyutlar",
      feat1_p: "Product Hunt (1270×760), X/Twitter (1600×900), LinkedIn OG (1200×630) ve Instagram için tek tıkla boyutlandırma.",
      feat2_t: "iPhone, macOS ve 3D Perspektif",
      feat2_p: "Masaüstü veya mobil arayüzleri gerçekçi macOS, Glass veya iPhone çerçevelerine alıp 3D açı ver.",
      feat3_t: "Özel Marka Logosu ve 2x HD",
      feat3_p: "Cmd+V ile yapıştır, filigranı kaldırıp kendi marka logonu ekle ve 2x Retina PNG/WebP olarak indir.",
      // Before / After
      ba_title: "10 saniyedeki farkı kendi gözünle gör",
      ba_sub: "Ham ekran görüntüsü ile LaunchFrame çıktısını karşılaştırmak için sürgüyü kaydır.",
      ba_before: "Ham Ekran Görüntüsü",
      ba_after: "LaunchFrame ile",
      // Use Cases
      uc_title: "LaunchFrame Nerelerde Kullanılır?",
      uc_sub: "Her kanalda yüksek dönüşüm getiren ürün görselleri için tasarlandı.",
      uc1_t: "Product Hunt & Lansman Galerileri",
      uc1_p: "Tıklama oranını artıran başlıklar ve macOS çerçeveleriyle 1270×760 galeri görselleri üret.",
      uc2_t: "X, LinkedIn & Build-in-Public",
      uc2_p: "Düz arayüz ve özellik ekran görüntülerini 10 saniyede dikkat çeken 16:9 gönderilere çevir.",
      uc3_t: "App Store & Açılış Sayfaları",
      uc3_p: "Mobil uygulamalarını iPhone 16 Pro çerçevesi, 3D eğim ve şeffaf arka planla sergile.",
      // Pricing
      price_title: "Basit, girişimci dostu fiyatlandırma",
      price_sub: "Ücretsiz başla. Filigranı kaldırmak, özel logo eklemek ve 2x HD dışa aktarmak için tek sefer öde.",
      free_name: "Ücretsiz Başlangıç",
      free_desc: "Hızlı sosyal medya paylaşımları için",
      free_period: "sonsuza kadar",
      free_l1: "✓ Tüm stüdyo gradyanları, iPhone ve macOS çerçeveleri",
      free_l2: "✓ Product Hunt, X ve LinkedIn boyutları",
      free_l3: "✓ 1x PNG/WebP indirme ve panoya kopyalama",
      free_l4: "• Küçük LaunchFrame rozeti içerir",
      free_btn: "Şimdi Ücretsiz Başla",
      pro_name: "Pro Ömür Boyu",
      pro_badge: "ERKEN ERİŞİM",
      pro_desc: "Tek sefer öde, ömür boyu kullan",
      pro_period: "tek seferlik",
      pro_l1: "✓ Ücretsiz plandaki her şey",
      pro_l2: "✓ Tüm dışa aktarmalarda sıfır filigran",
      pro_l3: "✓ 2x / 4K Retina PNG ve WebP indirme",
      pro_l4: "✓ Özel marka logosu ve marka adı ekleme",
      pro_l5: "✓ Gelecek tüm çerçeveler ve şablonlar dahil",
      pro_btn: "Ömür Boyu Erişim Al — $19",
      // FAQ
      faq_title: "Sıkça Sorulan Sorular",
      faq1_q: "Ekran görüntülerim bir sunucuya yükleniyor mu?",
      faq1_a: "Hayır. Her şey tarayıcınızın içinde HTML5 Canvas ile işlenir. Tasarımlarınız %100 gizli kalır.",
      faq2_q: "Pro lisans anahtarımı nasıl alırım?",
      faq2_a: "$19 Gumroad ödemesinden hemen sonra benzersiz lisans anahtarınız ekranda gösterilir ve e-postanıza gönderilir.",
      faq3_q: "Filigran yerine kendi şirket logomu koyabilir miyim?",
      faq3_a: "Evet! Pro kullanıcılar 'Pro Özel Marka' panelinden kendi PNG/SVG logosunu ve marka adını ekleyebilir.",
      // Studio
      btn_upload: "Görsel Yükle",
      btn_sample: "Örnek UI",
      btn_copy: "Kopyala",
      btn_export_1x: "1x İndir",
      btn_export_2x: "2x HD İndir",
      btn_share_x: "X'te Paylaş",
      btn_reset: "Ayarları Sıfırla",
      sec_canvas: "Tuval ve Platform",
      lbl_template: "Tek Tıkla Stüdyo Şablonu",
      lbl_aspect: "En-Boy Oranı",
      lbl_frame: "Cihaz / Pencere Çerçevesi",
      lbl_url: "Tarayıcı URL / Başlık",
      sec_bg: "Arka Plan",
      lbl_custom_color: "Özel Düz Renk",
      sec_geo: "Geometri ve 3D Işık",
      lbl_padding: "Kenar Boşluğu",
      lbl_scale: "Ölçek",
      lbl_radius: "Köşe Yuvarlaklığı",
      lbl_shadow: "Gölge Derinliği",
      lbl_tilt: "3D Perspektif Eğimi",
      lbl_noise: "Film Greni / Doku",
      lbl_glare: "Cam Yansıması",
      sec_copy: "Lansman Başlık Metni",
      lbl_badge: "Üst Rozet",
      lbl_headline: "Ana Başlık",
      lbl_subheadline: "Alt Başlık",
      lbl_contrast: "Metin Kontrastı",
      sec_brand: "Pro Özel Marka",
      lbl_brand_text: "Marka Adı (Filigran Yerine)",
      btn_upload_logo: "Marka Logosu Yükle (Pro)",
      btn_clear_logo: "Temizle",
      viewport_hint: "İpucu: PNG/JPG sürükleyip bırakabilir, Cmd+V ile yapıştırabilir veya Cmd+S ile hızlı indirebilirsiniz.",
    },
  };

  function getLang() {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved === "tr" || saved === "en") return saved;
    } catch {
      // ignore
    }
    return "en";
  }

  function setLang(lang) {
    const valid = lang === "tr" ? "tr" : "en";
    try {
      localStorage.setItem(STORAGE_KEY, valid);
    } catch {
      // ignore
    }
    applyTranslations(valid);
    return valid;
  }

  function applyTranslations(lang = getLang()) {
    const t = DICT[lang] || DICT.en;
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (t[key]) el.textContent = t[key];
    });
    document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
      btn.classList.toggle("active", btn.getAttribute("data-lang-btn") === lang);
    });
  }

  window.LAUNCHFRAME_I18N = {
    getLang,
    setLang,
    applyTranslations,
  };
})();
