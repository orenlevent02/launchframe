/**
 * Curated presets for LaunchFrame Studio
 */
window.LAUNCHFRAME_PRESETS = {
  CANVAS_SIZES: [
    { id: "auto", label: "Auto Fit", width: 1400, height: 920 },
    { id: "ph", label: "Product Hunt (1270×760)", width: 1270, height: 760 },
    { id: "x", label: "X / Twitter (1600×900)", width: 1600, height: 900 },
    { id: "og", label: "LinkedIn / OG (1200×630)", width: 1200, height: 630 },
    { id: "ig_sq", label: "Instagram Square (1080×1080)", width: 1080, height: 1080 },
    { id: "ig_port", label: "Instagram Portrait (1080×1350)", width: 1080, height: 1350 },
  ],

  BACKGROUNDS: [
    {
      id: "hyper-indigo",
      name: "Hyper Indigo",
      type: "mesh",
      colors: ["#0f172a", "#312e81", "#7c3aed", "#ec4899"],
      angle: 135,
    },
    {
      id: "emerald-aurora",
      name: "Emerald Aurora",
      type: "mesh",
      colors: ["#022c22", "#065f46", "#10b981", "#38bdf8"],
      angle: 135,
    },
    {
      id: "sunset-ember",
      name: "Sunset Ember",
      type: "linear",
      colors: ["#f97316", "#ec4899", "#8b5cf6"],
      angle: 125,
    },
    {
      id: "ocean-glass",
      name: "Ocean Glass",
      type: "linear",
      colors: ["#0ea5e9", "#2563eb", "#1e1b4b"],
      angle: 140,
    },
    {
      id: "peach-cream",
      name: "Peach Cream",
      type: "linear",
      colors: ["#ffedd5", "#fda4af", "#c084fc"],
      angle: 130,
      isLight: true,
    },
    {
      id: "obsidian-slate",
      name: "Obsidian Slate",
      type: "linear",
      colors: ["#09090b", "#18181b", "#27272a"],
      angle: 160,
    },
    {
      id: "cyber-lime",
      name: "Cyber Lime",
      type: "mesh",
      colors: ["#09090b", "#14532d", "#84cc16", "#22d3ee"],
      angle: 120,
    },
    {
      id: "rose-gold",
      name: "Rose Gold",
      type: "linear",
      colors: ["#4c0519", "#be123c", "#fb7185", "#fda4af"],
      angle: 135,
    },
    {
      id: "clean-white",
      name: "Studio White",
      type: "solid",
      colors: ["#f8fafc"],
      isLight: true,
    },
    {
      id: "pitch-black",
      name: "Pitch Black",
      type: "solid",
      colors: ["#050507"],
    },
    {
      id: "transparent",
      name: "Transparent",
      type: "transparent",
      colors: [],
    },
  ],

  FRAMES: [
    { id: "macos-dark", label: "macOS Dark" },
    { id: "macos-light", label: "macOS Light" },
    { id: "glass", label: "Glass Bezel" },
    { id: "none", label: "Clean (No Frame)" },
  ],

  DEFAULT_STATE: {
    canvasSize: "ph",
    backgroundId: "hyper-indigo",
    customColor: "#6366f1",
    frame: "macos-dark",
    windowTitle: "app.launchframe.io/dashboard",
    padding: 72,
    borderRadius: 16,
    shadowIntensity: 65,
    scale: 100,
    showNoise: true,
    showGlare: true,
    headline: "",
    subheadline: "",
    badgeText: "",
    textColorMode: "auto",
    textColor: "#ffffff",
  },
};
