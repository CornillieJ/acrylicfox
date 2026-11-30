const DEFAULTS = Object.freeze({
  pageOn: false,
  uiTint: 0.5,
  panelTint: 0.8,
  pageTint: 0.6,
  cardTint: 0.85,
  frost: 0.3,
  grain: 0.5,
  minSize: 3,
  shades: 1,
  textShadow: 0.5,
  textColor: true,
  brightness: 1,
});

// "exclude": no page glass on matching domains. "include": page glass only there.
const FILTER_DEFAULT = Object.freeze({ mode: "exclude", patterns: [] });

async function loadSettings() {
  const stored = await browser.storage.local.get({ enabled: true, default: {}, sites: {}, filter: null });
  return {
    enabled: stored.enabled,
    default: { ...DEFAULTS, ...stored.default },
    sites: stored.sites,
    filter: stored.filter ?? { ...FILTER_DEFAULT, patterns: [] },
  };
}

function saveSettings(all) {
  return browser.storage.local.set({ enabled: all.enabled, default: all.default, sites: all.sites, filter: all.filter });
}

// "*.example.com" matches example.com and every subdomain; "example.com" only
// that exact host.
function domainMatches(host, pattern) {
  const p = pattern.trim().toLowerCase();
  if (!p) return false;
  if (p.startsWith("*.")) {
    const base = p.slice(2);
    return host === base || host.endsWith(`.${base}`);
  }
  return host === p;
}

function filteredOut(all, host) {
  if (!host) return false;
  const hit = all.filter.patterns.some((pattern) => domainMatches(host, pattern));
  return all.filter.mode === "include" ? !hit : hit;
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
  const filtered = filteredOut(all, host);
  return { ...scoped, enabled: all.enabled, filtered, pageOn: scoped.pageOn && !filtered };
}
