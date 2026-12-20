/**
 * Lightweight EN / TR Internationalization for LaunchFrame
 */
(function () {
  const STORAGE_KEY = "launchframe_lang_v1";

  const DICT = {
    en: {
      // Landing
      nav_features: "Features",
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
      feat_title: "Everything you need to ship visuals faster",
      feat_sub: "Skip Figma boilerplate. Go from raw screenshot to Product Hunt gallery in 15 seconds.",
      feat1_t: "Platform-Ready Presets",
      feat1_p: "One-click sizing for Product Hunt (1270×760), X/Twitter (1600×900), LinkedIn OG (1200×630), and Instagram.",
      feat2_t: "iPhone, macOS & 3D Tilt",
      feat2_p: "Wrap desktop or mobile UIs in realistic macOS, Glass, or iPhone frames with smooth 3D perspective tilt.",
      feat3_t: "Custom Brand & 2x Export",
      feat3_p: "Press Cmd+V to paste, remove watermarks or add your own brand logo, and export crisp 2x Retina PNG/WebP.",
      price_title: "Simple, founder-friendly pricing",
      price_sub: "Start free forever. Pay once to unlock 4K Retina exports, custom branding, and remove watermarks.",
      // Studio
      btn_upload: "Upload Image",
      btn_sample: "Sample UI",
      btn_copy: "Copy",
      btn_export_1x: "Export 1x",
      btn_export_2x: "Export 2x HD",
      btn_reset: "Reset Settings",
      sec_canvas: "Canvas & Platform",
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
      btn_clear_logo: "Clear Logo",
      viewport_hint: "Tip: Drag & drop any PNG/JPG here or press Cmd+V / Ctrl+V to paste from clipboard.",
    },
    tr: {
      // Landing
      nav_features: "Özellikler",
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
      feat_title: "Görselleri daha hızlı yayınlamak için gereken her şey",
      feat_sub: "Figma ile vakit kaybetme. Ham ekran görüntüsünden 15 saniyede sunuma hazır görsele geç.",
      feat1_t: "Platforma Özel Boyutlar",
      feat1_p: "Product Hunt (1270×760), X/Twitter (1600×900), LinkedIn OG (1200×630) ve Instagram için tek tıkla boyutlandırma.",
      feat2_t: "iPhone, macOS ve 3D Perspektif",
      feat2_p: "Masaüstü veya mobil arayüzleri gerçekçi macOS, Glass veya iPhone çerçevelerine alıp 3D açı ver.",
      feat3_t: "Özel Marka Logosu ve 2x HD",
      feat3_p: "Cmd+V ile yapıştır, filigranı kaldırıp kendi marka logonu ekle ve 2x Retina PNG/WebP olarak indir.",
      price_title: "Basit, girişimci dostu fiyatlandırma",
      price_sub: "Ücretsiz başla. Filigranı kaldırmak, özel logo eklemek ve 2x HD dışa aktarmak için tek sefer öde.",
      // Studio
      btn_upload: "Görsel Yükle",
      btn_sample: "Örnek UI",
      btn_copy: "Kopyala",
      btn_export_1x: "1x İndir",
      btn_export_2x: "2x HD İndir",
      btn_reset: "Ayarları Sıfırla",
      sec_canvas: "Tuval ve Platform",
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
      btn_clear_logo: "Logoyu Kaldır",
      viewport_hint: "İpucu: PNG/JPG sürükleyip bırakabilir veya Cmd+V / Ctrl+V ile panodan yapıştırabilirsiniz.",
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
