/**
 * LaunchFrame Configuration
 * Update CHECKOUT_URL and LICENSE_PROVIDER before deploying to production.
 */
(function () {
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const isLocalHost = host === "localhost" || host === "127.0.0.1" || host === "";

  window.LAUNCHFRAME_CONFIG = {
    APP_NAME: "LaunchFrame",
    TAGLINE: "Turn raw screenshots into high-converting launch assets in seconds.",
    PRICING: {
      PRO_PRICE: "$19",
      PRO_PERIOD: "one-time lifetime",
      ANCHOR_PRICE: "$49",
    },
    // Replace with your Lemon Squeezy, Gumroad, or Stripe Payment Link URL
    CHECKOUT_URL: "https://your-store.lemonsqueezy.com/buy/launchframe-pro",
    // Provider: "lemonsqueezy" | "gumroad" | "custom_api"
    LICENSE_PROVIDER: "lemonsqueezy",
    VERIFY_ENDPOINT: "/api/verify-license",
    // Demo key is strictly restricted to localhost so it cannot be abused in production
    ALLOW_DEMO_KEY: isLocalHost,
    DEMO_KEY: "PRO-DEMO-2026",
    WATERMARK_TEXT: "Made with LaunchFrame",
    isCheckoutConfigured() {
      return (
        typeof this.CHECKOUT_URL === "string" &&
        this.CHECKOUT_URL.startsWith("https://") &&
        !this.CHECKOUT_URL.includes("your-store.lemonsqueezy.com")
      );
    },
  };
})();
