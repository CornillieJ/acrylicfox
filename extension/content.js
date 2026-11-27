const STYLE_ID = "acrylicfox-text";

// The shadow flips with the text: black behind light text, white behind dark
// text. The step is a luminance threshold blown up and clamped by rgb(). A faint
// green in the black keeps its blend with the page key off the key's line of
// shades, so the shadow stays solid instead of turning to glass too.
function shadowColor(alpha) {
  const flip = "(0.5 - (0.299 * r + 0.587 * g + 0.114 * b) / 255) * 9999";
  return `rgb(from currentColor calc(${flip}) max(10, ${flip}) calc(${flip}) / ${alpha})`;
}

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
  style.textContent = `*:not(svg, svg *) { text-shadow: 0 0 ${blur}px ${shadowColor(amount)}, 0 1px 1px ${shadowColor(near)} !important; }`;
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
