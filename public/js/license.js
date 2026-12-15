/**
 * License management for LaunchFrame Pro
 */
(function () {
  const STORAGE_KEY = "launchframe_pro_license_v1";

  function getLicense() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return { active: false, key: "", plan: "free" };
      const parsed = JSON.parse(raw);
      return {
        active: Boolean(parsed.active),
        key: parsed.key || "",
        plan: parsed.active ? "pro" : "free",
        activatedAt: parsed.activatedAt || null,
      };
    } catch {
      return { active: false, key: "", plan: "free" };
    }
  }

  function isPro() {
    return getLicense().active;
  }

  function saveLicense(key) {
    const payload = {
      active: true,
      key,
      plan: "pro",
      activatedAt: new Date().toISOString(),
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return payload;
  }

  function clearLicense() {
    localStorage.removeItem(STORAGE_KEY);
  }

  async function activateLicense(rawKey) {
    const key = (rawKey || "").trim();
    if (!key) {
      return { ok: false, error: "Please enter a license key." };
    }
    if (key.length < 6 || key.length > 200) {
      return { ok: false, error: "License key format is invalid." };
    }

    const cfg = window.LAUNCHFRAME_CONFIG || {};

    // Localhost-only demo key for safe offline/local testing
    if (cfg.ALLOW_DEMO_KEY && key.toUpperCase() === (cfg.DEMO_KEY || "").toUpperCase()) {
      saveLicense(key.toUpperCase());
      return { ok: true, mode: "demo", message: "Pro Demo License activated!" };
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);

    try {
      const res = await fetch(cfg.VERIFY_ENDPOINT || "/api/verify-license", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          license_key: key,
          provider: cfg.LICENSE_PROVIDER || "lemonsqueezy",
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        return {
          ok: false,
          error: data.error || "Invalid or expired license key.",
        };
      }

      if (data && data.valid) {
        saveLicense(key);
        return { ok: true, mode: "live", message: "LaunchFrame Pro activated!" };
      }

      return { ok: false, error: data.error || "License key could not be verified." };
    } catch (err) {
      if (err && err.name === "AbortError") {
        return { ok: false, error: "License server timed out. Please try again." };
      }
      return {
        ok: false,
        error: cfg.ALLOW_DEMO_KEY
          ? "Could not reach license server. For local testing, use: " + (cfg.DEMO_KEY || "PRO-DEMO-2026")
          : "Could not reach license verification server. Please check your connection.",
      };
    } finally {
      clearTimeout(timer);
    }
  }

  window.LAUNCHFRAME_LICENSE = {
    getLicense,
    isPro,
    activateLicense,
    clearLicense,
  };
})();
