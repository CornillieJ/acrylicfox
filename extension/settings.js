const DEFAULTS = Object.freeze({
  pageOn: false,
  uiTint: 0.5,
  panelTint: 0.8,
  pageTint: 0.6,
  cardTint: 0.85,
  frost: 0.75,
  grain: 0.5,
  minSize: 3,
  shades: 1,
  textShadow: 0.5,
});

async function loadSettings() {
  const stored = await browser.storage.local.get({ enabled: true, default: {}, sites: {} });
  return { enabled: stored.enabled, default: { ...DEFAULTS, ...stored.default }, sites: stored.sites };
}

function saveSettings(all) {
  return browser.storage.local.set({ enabled: all.enabled, default: all.default, sites: all.sites });
}

function hostOf(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.hostname : "";
  } catch {
    return "";
  }
}

function effectiveSettings(all, host) {
  const scoped = host && all.sites[host] ? { ...all.default, ...all.sites[host] } : all.default;
  return { ...scoped, enabled: all.enabled };
}
