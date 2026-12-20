/**
 * High-DPI Canvas2D Rendering Engine for LaunchFrame
 * Supports macOS, iPhone 16 Pro, Glass frames, 3D perspective tilt, and Pro custom branding.
 */
(function () {
  let noisePatternCanvas = null;

  function getNoiseCanvas() {
    if (noisePatternCanvas) return noisePatternCanvas;
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");
    const imgData = ctx.createImageData(128, 128);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      const v = Math.floor(Math.random() * 255);
      data[i] = v;
      data[i + 1] = v;
      data[i + 2] = v;
      data[i + 3] = 14;
    }
    ctx.putImageData(imgData, 0, 0);
    noisePatternCanvas = c;
    return c;
  }

  function roundRectPath(ctx, x, y, w, h, r) {
    const radius = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + w - radius, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
    ctx.lineTo(x + w, y + h - radius);
    ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
    ctx.lineTo(x + radius, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
  }

  function drawBackground(ctx, width, height, state) {
    const presets = window.LAUNCHFRAME_PRESETS.BACKGROUNDS;
    if (state.backgroundId === "custom") {
      ctx.fillStyle = state.customColor || "#6366f1";
      ctx.fillRect(0, 0, width, height);
      return;
    }

    const bg = presets.find((b) => b.id === state.backgroundId) || presets[0];
    if (bg.type === "transparent") {
      ctx.clearRect(0, 0, width, height);
      return;
    }

    if (bg.type === "solid") {
      ctx.fillStyle = bg.colors[0];
      ctx.fillRect(0, 0, width, height);
      return;
    }

    const angleRad = ((bg.angle || 135) * Math.PI) / 180;
    const x1 = width / 2 - (Math.cos(angleRad) * width) / 2;
    const y1 = height / 2 - (Math.sin(angleRad) * height) / 2;
    const x2 = width / 2 + (Math.cos(angleRad) * width) / 2;
    const y2 = height / 2 + (Math.sin(angleRad) * height) / 2;

    const grad = ctx.createLinearGradient(x1, y1, x2, y2);
    bg.colors.forEach((col, idx) => {
      grad.addColorStop(idx / Math.max(1, bg.colors.length - 1), col);
    });
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    if (bg.type === "mesh" && bg.colors.length >= 3) {
      const blooms = [
        { cx: width * 0.2, cy: height * 0.25, r: width * 0.55, color: bg.colors[2] },
        { cx: width * 0.82, cy: height * 0.78, r: width * 0.6, color: bg.colors[bg.colors.length - 1] },
      ];
      blooms.forEach((b) => {
        const rg = ctx.createRadialGradient(b.cx, b.cy, 0, b.cx, b.cy, b.r);
        rg.addColorStop(0, b.color + "88");
        rg.addColorStop(1, b.color + "00");
        ctx.fillStyle = rg;
        ctx.fillRect(0, 0, width, height);
      });
    }
  }

  function isHexLight(hex) {
    if (!hex || !hex.startsWith("#") || (hex.length !== 7 && hex.length !== 4)) return false;
    let r, g, b;
    if (hex.length === 4) {
      r = parseInt(hex[1] + hex[1], 16);
      g = parseInt(hex[2] + hex[2], 16);
      b = parseInt(hex[3] + hex[3], 16);
    } else {
      r = parseInt(hex.slice(1, 3), 16);
      g = parseInt(hex.slice(3, 5), 16);
      b = parseInt(hex.slice(5, 7), 16);
    }
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance > 0.65;
  }

  function resolveTextColor(state) {
    if (state.textColorMode === "light") return "#ffffff";
    if (state.textColorMode === "dark") return "#0f172a";
    if (state.backgroundId === "custom") {
      return isHexLight(state.customColor) ? "#0f172a" : "#ffffff";
    }
    const presets = window.LAUNCHFRAME_PRESETS.BACKGROUNDS;
    const bg = presets.find((b) => b.id === state.backgroundId);
    return bg && bg.isLight ? "#0f172a" : "#ffffff";
  }

  function computeHeaderReserve(state) {
    let h = 0;
    if (state.badgeText) h += 44;
    if (state.headline) h += 48;
    if (state.subheadline) h += 36;
    return h > 0 ? h + 24 : 0;
  }

  function getCanvasDimensions(state, image) {
    const sizePreset = window.LAUNCHFRAME_PRESETS.CANVAS_SIZES.find(
      (s) => s.id === state.canvasSize
    );
    if (sizePreset && sizePreset.id !== "auto") {
      return { width: sizePreset.width, height: sizePreset.height };
    }
    if (image) {
      const headerReserve = computeHeaderReserve(state);
      const w = Math.max(800, Math.min(1800, image.width + state.padding * 2));
      const h = Math.max(540, Math.min(1480, image.height + state.padding * 2 + headerReserve));
      return { width: w, height: h };
    }
    return { width: 1270, height: 760 };
  }

  /**
   * Draws the framed mockup onto an isolated offscreen canvas so 3D tilt can warp it cleanly
   */
  function buildMockupCanvas(image, targetW, targetH, state, exportScale) {
    const mc = document.createElement("canvas");
    mc.width = Math.max(1, Math.round(targetW * exportScale));
    mc.height = Math.max(1, Math.round(targetH * exportScale));
    const mctx = mc.getContext("2d");
    mctx.imageSmoothingEnabled = true;
    mctx.imageSmoothingQuality = "high";
    mctx.scale(exportScale, exportScale);

    const isMac = state.frame === "macos-dark" || state.frame === "macos-light";
    const isIphone = state.frame === "iphone-dark" || state.frame === "iphone-light";
    const isGlass = state.frame === "glass";

    const barH = isMac ? 38 : 0;
    const bezel = isGlass ? 12 : isIphone ? 14 : 0;
    const radius = isIphone ? Math.max(28, Math.min(44, state.borderRadius + 16)) : state.borderRadius;

    mctx.save();
    roundRectPath(mctx, 0, 0, targetW, targetH, radius);
    if (isGlass) {
      mctx.fillStyle = "rgba(255, 255, 255, 0.18)";
    } else if (state.frame === "macos-light" || state.frame === "iphone-light") {
      mctx.fillStyle = state.frame === "iphone-light" ? "#e2e8f0" : "#ffffff";
    } else {
      mctx.fillStyle = isIphone ? "#14161f" : "#111318";
    }
    mctx.fill();
    mctx.clip();

    if (isMac) {
      const isDark = state.frame === "macos-dark";
      mctx.fillStyle = isDark ? "#1c1e26" : "#f1f5f9";
      mctx.fillRect(0, 0, targetW, barH);

      const dotY = barH / 2;
      ["#ff5f57", "#febc2e", "#28c840"].forEach((col, i) => {
        mctx.beginPath();
        mctx.arc(18 + i * 18, dotY, 5.5, 0, Math.PI * 2);
        mctx.fillStyle = col;
        mctx.fill();
      });

      if (state.windowTitle) {
        mctx.font = "500 12px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
        const titleW = Math.min(targetW * 0.45, Math.max(140, mctx.measureText(state.windowTitle).width + 32));
        const pillX = targetW / 2 - titleW / 2;
        roundRectPath(mctx, pillX, 8, titleW, barH - 16, 6);
        mctx.fillStyle = isDark ? "rgba(255,255,255,0.06)" : "rgba(15,23,42,0.06)";
        mctx.fill();

        mctx.fillStyle = isDark ? "rgba(255,255,255,0.55)" : "rgba(15,23,42,0.6)";
        mctx.textAlign = "center";
        mctx.textBaseline = "middle";
        mctx.fillText(state.windowTitle, targetW / 2, dotY + 0.5, titleW - 16);
      }

      mctx.fillStyle = isDark ? "rgba(255,255,255,0.08)" : "rgba(15,23,42,0.08)";
      mctx.fillRect(0, barH - 1, targetW, 1);
    }

    const imgX = bezel;
    const imgY = barH + bezel;
    const imgW = targetW - bezel * 2;
    const imgH = targetH - barH - bezel * 2;

    if (isGlass || isIphone) {
      mctx.save();
      roundRectPath(mctx, imgX, imgY, imgW, imgH, Math.max(8, radius - bezel + 2));
      mctx.clip();
      mctx.drawImage(image, imgX, imgY, imgW, imgH);
      mctx.restore();
    } else {
      mctx.drawImage(image, imgX, imgY, imgW, imgH);
    }

    if (isIphone) {
      // Dynamic Island pill at top center
      const diW = Math.min(96, imgW * 0.28);
      const diH = 20;
      roundRectPath(mctx, targetW / 2 - diW / 2, bezel + 8, diW, diH, diH / 2);
      mctx.fillStyle = "#09090b";
      mctx.fill();

      // Home indicator bar at bottom
      const hiW = Math.min(110, imgW * 0.34);
      roundRectPath(mctx, targetW / 2 - hiW / 2, targetH - bezel - 10, hiW, 4, 2);
      mctx.fillStyle = "rgba(255, 255, 255, 0.55)";
      mctx.fill();
    }

    if (state.showGlare) {
      const glare = mctx.createLinearGradient(0, 0, targetW * 0.65, targetH * 0.65);
      glare.addColorStop(0, "rgba(255, 255, 255, 0.10)");
      glare.addColorStop(0.5, "rgba(255, 255, 255, 0.02)");
      glare.addColorStop(1, "rgba(255, 255, 255, 0)");
      mctx.fillStyle = glare;
      mctx.fillRect(0, 0, targetW, targetH);
    }

    mctx.restore();

    // Outer 1px titanium/glass border
    mctx.save();
    roundRectPath(mctx, 0.5, 0.5, targetW - 1, targetH - 1, radius);
    mctx.strokeStyle =
      state.frame === "macos-light"
        ? "rgba(15, 23, 42, 0.14)"
        : state.frame === "iphone-light"
        ? "rgba(148, 163, 184, 0.7)"
        : "rgba(255, 255, 255, 0.20)";
    mctx.lineWidth = isIphone ? 2 : 1;
    mctx.stroke();
    mctx.restore();

    return mc;
  }

  function drawWith3DTilt(ctx, mockCanvas, boxX, boxY, targetW, targetH, tiltDeg, shadowIntensity, borderRadius) {
    const rad = (Math.abs(tiltDeg) * Math.PI) / 180;
    const compressX = Math.cos(rad * 0.75);
    const warpedW = targetW * compressX;
    const offsetX = boxX + (targetW - warpedW) / 2;
    const maxScaleDelta = Math.sin(rad) * 0.14;

    // Soft directional shadow behind tilted mockup
    ctx.save();
    const shadowAlpha = Math.min(0.65, (shadowIntensity / 100) * 0.55);
    ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlpha})`;
    ctx.shadowBlur = Math.max(0, shadowIntensity * 0.85);
    ctx.shadowOffsetX = tiltDeg > 0 ? -12 : 12;
    ctx.shadowOffsetY = Math.max(0, shadowIntensity * 0.38);
    roundRectPath(ctx, offsetX + 8, boxY + 8, warpedW - 16, targetH - 16, Math.max(4, borderRadius || 16));
    ctx.fillStyle = "rgba(0,0,0,0.25)";
    ctx.fill();
    ctx.restore();

    // Vertical strip perspective projection
    const stripW = 2;
    const srcW = mockCanvas.width;
    const srcH = mockCanvas.height;
    const steps = Math.ceil(warpedW / stripW);

    for (let i = 0; i < steps; i++) {
      const t = i / Math.max(1, steps - 1);
      const signedT = tiltDeg >= 0 ? t : 1 - t;
      const scaleY = 1 + maxScaleDelta * (0.5 - signedT);
      const sliceH = targetH * scaleY;
      const sliceY = boxY + (targetH - sliceH) / 2;

      const sx = Math.min(srcW - 1, Math.floor(t * srcW));
      const sw = Math.max(1, Math.ceil(srcW / steps));
      const dx = offsetX + i * stripW;

      ctx.drawImage(mockCanvas, sx, 0, sw, srcH, dx, sliceY, stripW + 0.6, sliceH);
    }
  }

  function drawBrandOrWatermark(ctx, width, height, state, options) {
    const isPro = Boolean(options.isPro);
    const logoImg = options.customLogoImage || null;
    const brandText = (state.customBrandText || "").trim();

    // Pro user with no custom brand -> zero watermark
    if (isPro && !logoImg && !brandText) {
      return;
    }

    const label = isPro
      ? brandText
      : (window.LAUNCHFRAME_CONFIG && window.LAUNCHFRAME_CONFIG.WATERMARK_TEXT) || "Made with LaunchFrame";

    ctx.save();
    ctx.font = "600 12px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
    const textW = label ? ctx.measureText(label).width : 0;
    const logoSize = logoImg ? 18 : 0;
    const gap = logoImg && label ? 8 : 0;
    const pw = Math.max(32, textW + logoSize + gap + 22);
    const ph = 28;
    const px = width - pw - 18;
    const py = height - ph - 16;

    roundRectPath(ctx, px, py, pw, ph, 14);
    ctx.fillStyle = "rgba(9, 9, 11, 0.72)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.18)";
    ctx.lineWidth = 1;
    ctx.stroke();

    let cursorX = px + 11;
    if (logoImg) {
      ctx.save();
      roundRectPath(ctx, cursorX, py + 5, logoSize, logoSize, 4);
      ctx.clip();
      ctx.drawImage(logoImg, cursorX, py + 5, logoSize, logoSize);
      ctx.restore();
      cursorX += logoSize + gap;
    }

    if (label) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.90)";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cursorX, py + ph / 2 + 0.5);
    }
    ctx.restore();
  }

  function renderToCanvas(canvas, image, state, options = {}) {
    const exportScale = options.exportScale || 1;
    const { width, height } = getCanvasDimensions(state, image);

    canvas.width = Math.round(width * exportScale);
    canvas.height = Math.round(height * exportScale);

    const ctx = canvas.getContext("2d");
    ctx.save();
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.scale(exportScale, exportScale);

    // 1. Background
    drawBackground(ctx, width, height, state);

    // 2. Optional grain/noise
    if (state.showNoise && state.backgroundId !== "transparent") {
      const pattern = ctx.createPattern(getNoiseCanvas(), "repeat");
      if (pattern) {
        ctx.fillStyle = pattern;
        ctx.fillRect(0, 0, width, height);
      }
    }

    // 3. Optional Header
    let topOffset = 0;
    const hasHeader = Boolean(state.headline || state.subheadline || state.badgeText);
    if (hasHeader) {
      const ink = resolveTextColor(state);
      const isDarkInk = ink === "#0f172a";
      ctx.save();
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      let cursorY = Math.max(36, state.padding * 0.55);

      if (state.badgeText) {
        ctx.font = "600 14px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
        const textW = ctx.measureText(state.badgeText).width;
        const pillW = textW + 28;
        const pillH = 28;
        const pillX = width / 2 - pillW / 2;
        roundRectPath(ctx, pillX, cursorY, pillW, pillH, 14);
        ctx.fillStyle = isDarkInk ? "rgba(15, 23, 42, 0.08)" : "rgba(255, 255, 255, 0.16)";
        ctx.fill();
        ctx.strokeStyle = isDarkInk ? "rgba(15, 23, 42, 0.16)" : "rgba(255, 255, 255, 0.28)";
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.fillStyle = ink;
        ctx.fillText(state.badgeText, width / 2, cursorY + pillH / 2 + 1);
        cursorY += pillH + 16;
      }

      if (state.headline) {
        ctx.font = "800 38px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillStyle = ink;
        ctx.fillText(state.headline, width / 2, cursorY + 20, width - 80);
        cursorY += 46;
      }

      if (state.subheadline) {
        ctx.font = "500 18px Inter, -apple-system, BlinkMacSystemFont, sans-serif";
        ctx.fillStyle = isDarkInk ? "rgba(15, 23, 42, 0.72)" : "rgba(255, 255, 255, 0.80)";
        ctx.fillText(state.subheadline, width / 2, cursorY + 12, width - 100);
        cursorY += 34;
      }

      topOffset = cursorY + 10;
      ctx.restore();
    }

    // 4. Mockup + Screenshot
    if (image) {
      const pad = state.padding;
      const availW = Math.max(120, width - pad * 2);
      const availH = Math.max(120, height - Math.max(pad, topOffset) - pad);

      const isMac = state.frame === "macos-dark" || state.frame === "macos-light";
      const isIphone = state.frame === "iphone-dark" || state.frame === "iphone-light";
      const isGlass = state.frame === "glass";
      const barH = isMac ? 38 : 0;
      const bezel = isGlass ? 12 : isIphone ? 14 : 0;

      const imgAspect = image.width / image.height;
      let targetW = availW * (state.scale / 100);
      let targetH = (targetW - bezel * 2) / imgAspect + barH + bezel * 2;

      if (targetH > availH * (state.scale / 100)) {
        targetH = availH * (state.scale / 100);
        const innerH = Math.max(40, targetH - barH - bezel * 2);
        targetW = innerH * imgAspect + bezel * 2;
      }

      const boxX = (width - targetW) / 2;
      const boxY = Math.max(pad, topOffset) + (availH - targetH) / 2;
      const tiltDeg = Number(state.tiltAngle || 0);
      const mockCanvas = buildMockupCanvas(image, targetW, targetH, state, exportScale);

      if (Math.abs(tiltDeg) >= 1) {
        drawWith3DTilt(ctx, mockCanvas, boxX, boxY, targetW, targetH, tiltDeg, state.shadowIntensity, state.borderRadius);
      } else {
        // Tight contact shadow + wide ambient bloom for physical depth
        const shadowAlpha = Math.min(0.72, (state.shadowIntensity / 100) * 0.60);
        if (shadowAlpha > 0.02) {
          ctx.save();
          ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlpha * 0.55})`;
          ctx.shadowBlur = Math.max(4, state.shadowIntensity * 0.25);
          ctx.shadowOffsetY = Math.max(2, state.shadowIntensity * 0.08);
          ctx.drawImage(mockCanvas, boxX, boxY, targetW, targetH);
          ctx.restore();
        }
        ctx.save();
        ctx.shadowColor = `rgba(0, 0, 0, ${shadowAlpha})`;
        ctx.shadowBlur = Math.max(0, state.shadowIntensity * 0.95);
        ctx.shadowOffsetY = Math.max(0, state.shadowIntensity * 0.36);
        ctx.drawImage(mockCanvas, boxX, boxY, targetW, targetH);
        ctx.restore();
      }
    }

    // 5. Pro Custom Brand or Free Watermark
    drawBrandOrWatermark(ctx, width, height, state, options);

    ctx.restore();
    return { width, height };
  }

  function generateSampleDashboard() {
    const c = document.createElement("canvas");
    c.width = 1120;
    c.height = 680;
    const ctx = c.getContext("2d");

    ctx.fillStyle = "#0b0f19";
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 0, 220, c.height);
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    ctx.fillRect(219, 0, 1, c.height);

    roundRectPath(ctx, 24, 24, 28, 28, 8);
    ctx.fillStyle = "#6366f1";
    ctx.fill();
    ctx.fillStyle = "#ffffff";
    ctx.font = "700 16px Inter, sans-serif";
    ctx.fillText("PulseMetrics", 64, 44);

    const navItems = ["Overview", "Revenue MRR", "Customers", "Funnels", "Experiments", "Settings"];
    navItems.forEach((item, i) => {
      const y = 96 + i * 44;
      if (i === 0) {
        roundRectPath(ctx, 16, y - 16, 188, 36, 8);
        ctx.fillStyle = "rgba(99, 102, 241, 0.18)";
        ctx.fill();
      }
      ctx.fillStyle = i === 0 ? "#a5b4fc" : "#9ca3af";
      ctx.font = "500 14px Inter, sans-serif";
      ctx.fillText(item, 32, y + 6);
    });

    ctx.fillStyle = "#f9fafb";
    ctx.font = "700 22px Inter, sans-serif";
    ctx.fillText("Revenue & Growth Overview", 256, 48);

    ctx.fillStyle = "#9ca3af";
    ctx.font = "400 13px Inter, sans-serif";
    ctx.fillText("Last 30 days • Real-time Stripe & Gumroad sync", 256, 72);

    const kpis = [
      { label: "Monthly Recurring Revenue", val: "$48,920", delta: "+24.8%", color: "#10b981" },
      { label: "Active Paid Users", val: "1,842", delta: "+18.2%", color: "#10b981" },
      { label: "Trial-to-Paid Conversion", val: "14.6%", delta: "+3.1%", color: "#818cf8" },
    ];
    kpis.forEach((k, idx) => {
      const x = 256 + idx * 276;
      const y = 104;
      roundRectPath(ctx, x, y, 256, 116, 12);
      ctx.fillStyle = "#111827";
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.08)";
      ctx.lineWidth = 1;
      ctx.stroke();

      ctx.fillStyle = "#9ca3af";
      ctx.font = "500 13px Inter, sans-serif";
      ctx.fillText(k.label, x + 20, y + 32);

      ctx.fillStyle = "#ffffff";
      ctx.font = "700 28px Inter, sans-serif";
      ctx.fillText(k.val, x + 20, y + 72);

      ctx.fillStyle = k.color;
      ctx.font = "600 13px Inter, sans-serif";
      ctx.fillText(k.delta + " vs last mo", x + 20, y + 98);
    });

    roundRectPath(ctx, 256, 244, 808, 396, 14);
    ctx.fillStyle = "#111827";
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.08)";
    ctx.stroke();

    ctx.fillStyle = "#f3f4f6";
    ctx.font = "600 16px Inter, sans-serif";
    ctx.fillText("Net New MRR Trajectory", 284, 282);

    const chartX = 290;
    const chartY = 320;
    const chartW = 740;
    const chartH = 260;

    for (let g = 0; g <= 4; g++) {
      const gy = chartY + (chartH / 4) * g;
      ctx.fillStyle = "rgba(255,255,255,0.05)";
      ctx.fillRect(chartX, gy, chartW, 1);
    }

    const points = [0.78, 0.72, 0.65, 0.68, 0.55, 0.48, 0.51, 0.38, 0.32, 0.24, 0.18, 0.10];
    ctx.beginPath();
    points.forEach((p, idx) => {
      const px = chartX + (chartW / (points.length - 1)) * idx;
      const py = chartY + chartH * p;
      if (idx === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    });
    ctx.strokeStyle = "#818cf8";
    ctx.lineWidth = 3.5;
    ctx.stroke();

    ctx.lineTo(chartX + chartW, chartY + chartH);
    ctx.lineTo(chartX, chartY + chartH);
    ctx.closePath();
    const areaGrad = ctx.createLinearGradient(0, chartY, 0, chartY + chartH);
    areaGrad.addColorStop(0, "rgba(129, 140, 248, 0.35)");
    areaGrad.addColorStop(1, "rgba(129, 140, 248, 0.0)");
    ctx.fillStyle = areaGrad;
    ctx.fill();

    return c;
  }

  window.LAUNCHFRAME_RENDERER = {
    renderToCanvas,
    generateSampleDashboard,
  };
})();
