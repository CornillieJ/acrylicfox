const STYLE_ID = "acrylicfox-text";

// A faint green in the shadow keeps its blend with the page key off the key's
// line of shades, so the shadow stays solid instead of turning to glass too.
function applyText(settings) {
  const amount = settings.enabled && settings.pageOn ? settings.textShadow : 0;
  let style = document.getElementById(STYLE_ID);
  if (!amount) {
    style?.remove();
    return;
  }
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    document.documentElement.appendChild(style);
  }
  const blur = (0.5 + 2 * amount).toFixed(2);
  const near = Math.min(1, amount * 1.5).toFixed(2);
  style.textContent = `*:not(svg, svg *) { text-shadow: 0 0 ${blur}px rgba(0, 10, 0, ${amount}), 0 1px 1px rgba(0, 10, 0, ${near}) !important; }`;
}

// Frames follow the site's own settings, so they use the top page's address.
function pageUrl() {
  try {
    return window.top.location.href;
  } catch {
    return location.ancestorOrigins?.[location.ancestorOrigins.length - 1] ?? location.href;
  }
}

async function refreshText() {
  applyText(effectiveSettings(await loadSettings(), hostOf(pageUrl())));
}

browser.storage.onChanged.addListener(refreshText);
browser.runtime.onMessage.addListener((message) => {
  if (message.type === "preview-text") applyText(message.settings);
});
refreshText();
