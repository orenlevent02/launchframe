/**
 * Serverless License Verification Endpoint (Vercel Node.js / Serverless compatible)
 * Supports Lemon Squeezy & Gumroad license verification APIs.
 */
function setCorsHeaders(res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Cache-Control", "no-store");
}

function parseBody(req) {
  if (!req.body) return {};
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return {};
    }
  }
  return req.body;
}

export default async function handler(req, res) {
  setCorsHeaders(res);

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  if (req.method !== "POST") {
    return res.status(405).json({ valid: false, error: "Method not allowed" });
  }

  const { license_key, provider = "lemonsqueezy" } = parseBody(req);
  if (!license_key || typeof license_key !== "string") {
    return res.status(400).json({ valid: false, error: "Missing license_key" });
  }

  const trimmedKey = license_key.trim();
  if (trimmedKey.length < 6 || trimmedKey.length > 200) {
    return res.status(400).json({ valid: false, error: "Invalid license key format" });
  }

  try {
    if (provider === "gumroad") {
      const configuredId = (process.env.GUMROAD_PRODUCT_ID || "yubkt").trim();
      const isShortPermalink = /^[a-z0-9_-]{3,16}$/i.test(configuredId);
      const body = new URLSearchParams({
        [isShortPermalink ? "product_permalink" : "product_id"]: configuredId,
        license_key: trimmedKey,
        increment_uses_count: "false",
      });
      const response = await fetch("https://api.gumroad.com/v2/licenses/verify", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body,
      });
      const data = await response.json();
      if (
        data.success &&
        !data.purchase?.refunded &&
        !data.purchase?.chargebacked &&
        !data.purchase?.disputed
      ) {
        return res.status(200).json({ valid: true, provider: "gumroad" });
      }
      return res.status(400).json({ valid: false, error: data.message || "Invalid Gumroad key" });
    }

    // Default: Lemon Squeezy
    const response = await fetch("https://api.lemonsqueezy.com/v1/licenses/validate", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ license_key: trimmedKey }),
    });
    const data = await response.json();

    if (!data.valid) {
      return res.status(400).json({ valid: false, error: data.error || "Invalid Lemon Squeezy key" });
    }

    // Optional strict product_id check to prevent keys from other products unlocking Pro
    const expectedProductId = process.env.LEMONSQUEEZY_PRODUCT_ID;
    if (expectedProductId && String(data.meta?.product_id) !== String(expectedProductId)) {
      return res.status(400).json({ valid: false, error: "License key does not belong to LaunchFrame Pro" });
    }

    return res.status(200).json({ valid: true, provider: "lemonsqueezy" });
  } catch {
    return res.status(502).json({ valid: false, error: "License verification service unavailable" });
  }
}
