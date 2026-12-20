/**
 * LaunchFrame Studio Interactive Controller
 */
(function () {
  const { PRESETS, RENDERER, LICENSE, CONFIG, I18N } = {
    PRESETS: window.LAUNCHFRAME_PRESETS,
    RENDERER: window.LAUNCHFRAME_RENDERER,
    LICENSE: window.LAUNCHFRAME_LICENSE,
    CONFIG: window.LAUNCHFRAME_CONFIG,
    I18N: window.LAUNCHFRAME_I18N,
  };

  const STATE_STORAGE_KEY = "launchframe_studio_state_v1";
  const MAX_FILE_BYTES = 25 * 1024 * 1024;

  function loadSavedState() {
    try {
      const raw = localStorage.getItem(STATE_STORAGE_KEY);
      if (!raw) return { ...PRESETS.DEFAULT_STATE };
      return { ...PRESETS.DEFAULT_STATE, ...JSON.parse(raw) };
    } catch {
      return { ...PRESETS.DEFAULT_STATE };
    }
  }

  function persistState() {
    try {
      localStorage.setItem(STATE_STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }

  let state = loadSavedState();
  let activeImage = null;
  let customLogoImage = null;

  const els = {};

  function showToast(msg, isError = false) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.className = "toast show" + (isError ? " toast-error" : "");
    clearTimeout(toast._timer);
    toast._timer = setTimeout(() => {
      toast.className = "toast";
    }, 3000);
  }

  function render() {
    if (!els.canvas) return;
    const isPro = LICENSE.isPro();
    const previewDpr = Math.min(2, window.devicePixelRatio || 1);
    const dims = RENDERER.renderToCanvas(els.canvas, activeImage, state, {
      exportScale: previewDpr,
      isPro,
      customLogoImage,
    });
    els.canvas.classList.toggle("transparent-preview", state.backgroundId === "transparent");
    if (els.dimBadge) {
      els.dimBadge.textContent = `${dims.width} × ${dims.height}px`;
    }
    updateProBadge();
    persistState();
  }

  function updateProBadge() {
    const isPro = LICENSE.isPro();
    const badge = document.getElementById("proStatusBadge");
    const upgradeBtn = document.getElementById("openUpgradeBtn");
    if (badge) {
      badge.textContent = isPro ? "PRO ACTIVE" : "FREE PLAN";
      badge.className = isPro ? "status-pill pro" : "status-pill free";
    }
    if (upgradeBtn) {
      upgradeBtn.textContent = isPro ? "Pro Unlocked ✓" : `Unlock Pro (${CONFIG.PRICING.PRO_PRICE})`;
    }
  }

  function loadImageFromFile(file, onLoaded) {
    if (!file || !file.type.startsWith("image/")) {
      showToast("Please drop a valid PNG, JPG, or WebP image.", true);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      showToast("Image exceeds 25MB limit. Please use a smaller file.", true);
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => onLoaded(img, e.target.result);
      img.onerror = () => showToast("Could not decode image file.", true);
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  }

  function restoreCustomLogo() {
    if (!state.customLogoDataUrl) return;
    const img = new Image();
    img.onload = () => {
      customLogoImage = img;
      render();
    };
    img.src = state.customLogoDataUrl;
  }

  function loadSample() {
    activeImage = RENDERER.generateSampleDashboard();
    render();
  }

  function getSelectedExportFormat() {
    const sel = document.getElementById("exportFormatSelect");
    return sel ? sel.value : "image/png";
  }

  function exportImage(scaleFactor = 1) {
    const isPro = LICENSE.isPro();
    if (scaleFactor > 1 && !isPro) {
      openProModal("2x / 4K Retina Export & Watermark Removal require LaunchFrame Pro.");
      return;
    }

    const format = getSelectedExportFormat();
    const offscreen = document.createElement("canvas");
    RENDERER.renderToCanvas(offscreen, activeImage, state, {
      exportScale: scaleFactor,
      isPro,
      customLogoImage,
    });

    const ext = format === "image/webp" ? "webp" : "png";
    const dataUrl = offscreen.toDataURL(format, 0.96);
    const link = document.createElement("a");
    link.download = `launchframe-${state.canvasSize}-${scaleFactor}x.${ext}`;
    link.href = dataUrl;
    link.click();
    showToast(`Exported ${scaleFactor}x ${ext.toUpperCase()}!`);
  }

  async function copyToClipboard() {
    const isPro = LICENSE.isPro();
    const scaleFactor = isPro ? 2 : 1;
    const offscreen = document.createElement("canvas");
    RENDERER.renderToCanvas(offscreen, activeImage, state, {
      exportScale: scaleFactor,
      isPro,
      customLogoImage,
    });

    try {
      const blob = await new Promise((resolve) => offscreen.toBlob(resolve, "image/png"));
      await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
      showToast(`Copied ${scaleFactor}x PNG to clipboard!`);
    } catch {
      showToast("Clipboard copy blocked by browser. Use Export instead.", true);
    }
  }

  function openProModal(subtitle) {
    const modal = document.getElementById("proModal");
    const sub = document.getElementById("proModalSubtitle");
    if (sub && subtitle) sub.textContent = subtitle;
    if (modal) modal.classList.add("open");
  }

  function closeProModal() {
    const modal = document.getElementById("proModal");
    if (modal) modal.classList.remove("open");
  }

  function buildBackgroundSwatches() {
    const grid = document.getElementById("bgGrid");
    if (!grid) return;
    grid.innerHTML = "";
    PRESETS.BACKGROUNDS.forEach((bg) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch" + (state.backgroundId === bg.id ? " active" : "");
      btn.title = bg.name;
      if (bg.type === "transparent") {
        btn.classList.add("swatch-transparent");
      } else if (bg.type === "solid") {
        btn.style.background = bg.colors[0];
      } else {
        btn.style.background = `linear-gradient(${bg.angle || 135}deg, ${bg.colors.join(", ")})`;
      }
      btn.addEventListener("click", () => {
        state.backgroundId = bg.id;
        document.querySelectorAll("#bgGrid .swatch").forEach((s) => s.classList.remove("active"));
        btn.classList.add("active");
        render();
      });
      grid.appendChild(btn);
    });
  }

  function bindControls() {
    els.canvas = document.getElementById("studioCanvas");
    els.dimBadge = document.getElementById("dimBadge");

    if (I18N) {
      I18N.applyTranslations();
      document.querySelectorAll("[data-lang-btn]").forEach((btn) => {
        btn.addEventListener("click", () => {
          I18N.setLang(btn.getAttribute("data-lang-btn"));
        });
      });
    }

    const tplSel = document.getElementById("templateSelect");
    if (tplSel && PRESETS.TEMPLATES) {
      PRESETS.TEMPLATES.forEach((tpl) => {
        const opt = document.createElement("option");
        opt.value = tpl.id;
        opt.textContent = tpl.label;
        tplSel.appendChild(opt);
      });
      tplSel.addEventListener("change", (e) => {
        const tpl = PRESETS.TEMPLATES.find((t) => t.id === e.target.value);
        if (!tpl) return;
        state = { ...state, ...tpl.patch };
        bindResetValues();
        render();
        showToast(`Applied template: ${tpl.label}`);
      });
    }

    const sizeSel = document.getElementById("canvasSizeSelect");
    if (sizeSel) {
      PRESETS.CANVAS_SIZES.forEach((s) => {
        const opt = document.createElement("option");
        opt.value = s.id;
        opt.textContent = s.label;
        if (s.id === state.canvasSize) opt.selected = true;
        sizeSel.appendChild(opt);
      });
      sizeSel.addEventListener("change", (e) => {
        state.canvasSize = e.target.value;
        render();
      });
    }

    const frameSel = document.getElementById("frameSelect");
    if (frameSel) {
      PRESETS.FRAMES.forEach((f) => {
        const opt = document.createElement("option");
        opt.value = f.id;
        opt.textContent = f.label;
        if (f.id === state.frame) opt.selected = true;
        frameSel.appendChild(opt);
      });
      frameSel.addEventListener("change", (e) => {
        state.frame = e.target.value;
        render();
      });
    }

    const textColorModeSel = document.getElementById("textColorModeSelect");
    if (textColorModeSel) {
      textColorModeSel.value = state.textColorMode || "auto";
      textColorModeSel.addEventListener("change", (e) => {
        state.textColorMode = e.target.value;
        render();
      });
    }

    buildBackgroundSwatches();

    const customColor = document.getElementById("customColorInput");
    if (customColor) {
      customColor.value = state.customColor;
      customColor.addEventListener("input", (e) => {
        state.customColor = e.target.value;
        state.backgroundId = "custom";
        document.querySelectorAll("#bgGrid .swatch").forEach((s) => s.classList.remove("active"));
        render();
      });
    }

    const ranges = [
      { id: "paddingRange", key: "padding", label: "paddingVal", suffix: "px" },
      { id: "radiusRange", key: "borderRadius", label: "radiusVal", suffix: "px" },
      { id: "shadowRange", key: "shadowIntensity", label: "shadowVal", suffix: "%" },
      { id: "scaleRange", key: "scale", label: "scaleVal", suffix: "%" },
      { id: "tiltRange", key: "tiltAngle", label: "tiltVal", suffix: "°" },
    ];
    ranges.forEach((r) => {
      const input = document.getElementById(r.id);
      const valEl = document.getElementById(r.label);
      if (!input) return;
      input.value = state[r.key] ?? 0;
      if (valEl) valEl.textContent = (state[r.key] ?? 0) + r.suffix;
      input.addEventListener("input", (e) => {
        state[r.key] = Number(e.target.value);
        if (valEl) valEl.textContent = state[r.key] + r.suffix;
        render();
      });
    });

    const noiseToggle = document.getElementById("noiseToggle");
    if (noiseToggle) {
      noiseToggle.checked = state.showNoise;
      noiseToggle.addEventListener("change", (e) => {
        state.showNoise = e.target.checked;
        render();
      });
    }

    const glareToggle = document.getElementById("glareToggle");
    if (glareToggle) {
      glareToggle.checked = state.showGlare;
      glareToggle.addEventListener("change", (e) => {
        state.showGlare = e.target.checked;
        render();
      });
    }

    [
      { id: "windowTitleInput", key: "windowTitle" },
      { id: "badgeTextInput", key: "badgeText" },
      { id: "headlineInput", key: "headline" },
      { id: "subheadlineInput", key: "subheadline" },
    ].forEach((t) => {
      const el = document.getElementById(t.id);
      if (!el) return;
      el.value = state[t.key] || "";
      el.addEventListener("input", (e) => {
        state[t.key] = e.target.value;
        render();
      });
    });

    // Pro Custom Branding
    const brandInput = document.getElementById("customBrandTextInput");
    if (brandInput) {
      brandInput.value = state.customBrandText || "";
      brandInput.addEventListener("input", (e) => {
        if (!LICENSE.isPro()) {
          e.target.value = "";
          openProModal("Custom brand watermark requires LaunchFrame Pro.");
          return;
        }
        state.customBrandText = e.target.value;
        render();
      });
    }

    const logoInput = document.getElementById("logoFileInput");
    const uploadLogoBtn = document.getElementById("uploadLogoBtn");
    if (uploadLogoBtn && logoInput) {
      uploadLogoBtn.addEventListener("click", () => {
        if (!LICENSE.isPro()) {
          openProModal("Uploading your own brand logo requires LaunchFrame Pro.");
          return;
        }
        logoInput.click();
      });
      logoInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) {
          loadImageFromFile(e.target.files[0], (img, dataUrl) => {
            customLogoImage = img;
            state.customLogoDataUrl = dataUrl;
            render();
            showToast("Custom brand logo applied!");
          });
        }
      });
    }

    document.getElementById("clearLogoBtn")?.addEventListener("click", () => {
      customLogoImage = null;
      state.customLogoDataUrl = "";
      state.customBrandText = "";
      if (brandInput) brandInput.value = "";
      render();
      showToast("Custom branding cleared.");
    });

    const fileInput = document.getElementById("fileInput");
    const uploadBtn = document.getElementById("uploadBtn");
    if (uploadBtn && fileInput) {
      uploadBtn.addEventListener("click", () => fileInput.click());
      fileInput.addEventListener("change", (e) => {
        if (e.target.files && e.target.files[0]) {
          loadImageFromFile(e.target.files[0], (img) => {
            activeImage = img;
            render();
            showToast("Screenshot loaded!");
          });
        }
      });
    }

    const sampleBtn = document.getElementById("sampleBtn");
    if (sampleBtn) {
      sampleBtn.addEventListener("click", () => {
        loadSample();
        showToast("Sample SaaS dashboard loaded.");
      });
    }

    const viewport = document.getElementById("canvasViewport");
    if (viewport) {
      viewport.addEventListener("dragover", (e) => {
        e.preventDefault();
        viewport.classList.add("drag-over");
      });
      viewport.addEventListener("dragleave", () => viewport.classList.remove("drag-over"));
      viewport.addEventListener("drop", (e) => {
        e.preventDefault();
        viewport.classList.remove("drag-over");
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
          loadImageFromFile(e.dataTransfer.files[0], (img) => {
            activeImage = img;
            render();
            showToast("Screenshot loaded!");
          });
        }
      });
    }

    window.addEventListener("paste", (e) => {
      const items = e.clipboardData && e.clipboardData.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          loadImageFromFile(item.getAsFile(), (img) => {
            activeImage = img;
            render();
            showToast("Screenshot pasted!");
          });
          break;
        }
      }
    });

    document.getElementById("export1xBtn")?.addEventListener("click", () => exportImage(1));
    document.getElementById("export2xBtn")?.addEventListener("click", () => exportImage(2));
    document.getElementById("copyBtn")?.addEventListener("click", copyToClipboard);

    document.getElementById("shareXBtn")?.addEventListener("click", () => {
      const shareUrl = encodeURIComponent(window.location.origin || "https://launchframe-tan.vercel.app");
      const text = encodeURIComponent("Just created a clean launch visual in seconds with LaunchFrame ✨");
      window.open(`https://twitter.com/intent/tweet?text=${text}&url=${shareUrl}`, "_blank", "noopener");
    });

    window.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        exportImage(LICENSE.isPro() ? 2 : 1);
      }
    });

    document.getElementById("resetBtn")?.addEventListener("click", () => {
      state = { ...PRESETS.DEFAULT_STATE };
      customLogoImage = null;
      localStorage.removeItem(STATE_STORAGE_KEY);
      bindResetValues();
      render();
      showToast("Reset to default studio settings.");
    });

    document.getElementById("openUpgradeBtn")?.addEventListener("click", () => openProModal());
    document.getElementById("closeModalBtn")?.addEventListener("click", closeProModal);
    document.getElementById("proModal")?.addEventListener("click", (e) => {
      if (e.target.id === "proModal") closeProModal();
    });

    const buyBtn = document.getElementById("buyProLink");
    if (buyBtn) {
      if (CONFIG.isCheckoutConfigured()) {
        buyBtn.href = CONFIG.CHECKOUT_URL;
      } else {
        buyBtn.href = "#";
        buyBtn.removeAttribute("target");
        buyBtn.addEventListener("click", (e) => {
          e.preventDefault();
          showToast("Set CHECKOUT_URL in public/js/config.js before going live.", true);
        });
      }
    }

    document.getElementById("activateKeyBtn")?.addEventListener("click", async () => {
      const keyInput = document.getElementById("licenseKeyInput");
      const msgEl = document.getElementById("licenseErrorMsg");
      if (msgEl) msgEl.textContent = "";
      const res = await LICENSE.activateLicense(keyInput ? keyInput.value : "");
      if (res.ok) {
        closeProModal();
        render();
        showToast(res.message || "LaunchFrame Pro unlocked!");
      } else if (msgEl) {
        msgEl.textContent = res.error;
      }
    });

    const fillDemoBtn = document.getElementById("fillDemoKeyBtn");
    if (fillDemoBtn) {
      if (!CONFIG.ALLOW_DEMO_KEY) {
        fillDemoBtn.style.display = "none";
      } else {
        fillDemoBtn.addEventListener("click", () => {
          const keyInput = document.getElementById("licenseKeyInput");
          if (keyInput) keyInput.value = CONFIG.DEMO_KEY || "PRO-DEMO-2026";
        });
      }
    }
  }

  function bindResetValues() {
    document.getElementById("canvasSizeSelect").value = state.canvasSize;
    document.getElementById("frameSelect").value = state.frame;
    document.getElementById("textColorModeSelect").value = state.textColorMode || "auto";
    document.getElementById("paddingRange").value = state.padding;
    document.getElementById("paddingVal").textContent = state.padding + "px";
    document.getElementById("radiusRange").value = state.borderRadius;
    document.getElementById("radiusVal").textContent = state.borderRadius + "px";
    document.getElementById("shadowRange").value = state.shadowIntensity;
    document.getElementById("shadowVal").textContent = state.shadowIntensity + "%";
    document.getElementById("scaleRange").value = state.scale;
    document.getElementById("scaleVal").textContent = state.scale + "%";
    document.getElementById("tiltRange").value = state.tiltAngle || 0;
    document.getElementById("tiltVal").textContent = (state.tiltAngle || 0) + "°";
    document.getElementById("noiseToggle").checked = state.showNoise;
    document.getElementById("glareToggle").checked = state.showGlare;
    document.getElementById("windowTitleInput").value = state.windowTitle;
    document.getElementById("badgeTextInput").value = state.badgeText;
    document.getElementById("headlineInput").value = state.headline;
    document.getElementById("subheadlineInput").value = state.subheadline;
    document.getElementById("customBrandTextInput").value = state.customBrandText || "";
    buildBackgroundSwatches();
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindControls();
    restoreCustomLogo();
    loadSample();
  });
})();
