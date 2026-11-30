const STYLE_ID = "acrylicfox-text";
const PAGE_STYLE_ID = "acrylicfox-page";
const FROST_ATTR = "data-acrylicfox-frost";
const RING_ATTR = "data-acrylicfox-ring";
const BORDER_ATTR = "data-acrylicfox-border";
const FLAT_ATTR = "data-acrylicfox-flat";
const POPUP_ATTR = "data-acrylicfox-popup";
const RING_VAR = "--acrylicfox-ring";
// Must match frostKey and pageKey in hypr/acrylicfox.lua.
const FROST_KEY = "rgb(16, 12, 26)";
const PAGE_KEY = "rgb(18, 14, 22)";
// Exactly 2x the page key: the shader reads it as a card shade, so it turns
// into lighter, more opaque glass. Lower the Shades slider far enough and it
// falls out of the card range and shows solid, which still stands out.
const POPUP_KEY = "rgb(36, 28, 44)";
const PAGE_CSS = `
:root [${FROST_ATTR}] { background: ${FROST_KEY} !important; }
:root [${RING_ATTR}] { box-shadow: inset 0 0 0 2px var(${RING_VAR}) !important; }
:root [${BORDER_ATTR}] { border-width: 2px !important; }
:root [${FLAT_ATTR}] { background-image: none !important; background-color: ${PAGE_KEY} !important; }
:root [${POPUP_ATTR}] { background-image: none !important; background-color: ${POPUP_KEY} !important; }
`;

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

// A blurred pane over a glass page would blur glass into the same glass, so
// the pane gets painted in the frost key and the shader gives it more grain.
// Soft shadows and gradients don't read on glass, so they become flat edges and
// page colour.
let pageObserver = null;
let pagePending = false;

function setMark(el, attr, on) {
  if (on !== el.hasAttribute(attr)) el.toggleAttribute(attr, on);
}

// Tailwind gives most elements a transparent "0 0 #0000" shadow.
function shadowRing(boxShadow) {
  for (const color of boxShadow.match(/rgba?\([^)]*\)/g) ?? []) {
    const [r, g, b, a = "1"] = color.match(/[\d.]+/g);
    if (parseFloat(a) > 0) return `rgb(${r}, ${g}, ${b})`;
  }
  return null;
}

function hasBorder(style) {
  return ["Top", "Right", "Bottom", "Left"].some(
    (side) => style[`border${side}Style`] !== "none" && parseFloat(style[`border${side}Width`]) > 0,
  );
}

const DIALOG_SELECTOR = 'dialog[open], [role="dialog"], [role="alertdialog"], [aria-modal="true"], :popover-open';

// Fixed elements that aren't a top bar or a full-screen dimming layer. The
// outermost one is enough; nested ones would stack lighter shades.
function isPopup(el, style) {
  if (el.parentElement?.closest(`[${POPUP_ATTR}]`)) return false;
  if (el.matches(DIALOG_SELECTOR)) return true;
  if (style.position !== "fixed") return false;
  const rect = el.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return false;
  if (rect.width >= innerWidth * 0.9 && rect.height >= innerHeight * 0.9) return false;
  return !(rect.top <= 0 && rect.height < innerHeight * 0.2);
}

function markPage() {
  pagePending = false;
  for (const el of document.querySelectorAll("*")) {
    const style = getComputedStyle(el);
    setMark(el, FROST_ATTR, style.backdropFilter.includes("blur("));
    setMark(el, BORDER_ATTR, hasBorder(style));

    const ring = shadowRing(style.boxShadow);
    if (ring && el.style.getPropertyValue(RING_VAR) !== ring) el.style.setProperty(RING_VAR, ring);
    setMark(el, RING_ATTR, !!ring);

    // Once flattened the gradient is gone from the computed style, so the
    // mark stays put; dropping it would bring the gradient back and loop.
    if (style.backgroundImage.includes("gradient(")) setMark(el, FLAT_ATTR, true);
    setMark(el, POPUP_ATTR, isPopup(el, style));
  }
}

function schedulePage() {
  if (pagePending) return;
  pagePending = true;
  requestIdleCallback(markPage, { timeout: 1000 });
}

function applyPage(settings) {
  const on = settings.enabled && settings.pageOn;
  let style = document.getElementById(PAGE_STYLE_ID);
  if (!on) {
    pageObserver?.disconnect();
    pageObserver = null;
    style?.remove();
    for (const attr of [FROST_ATTR, RING_ATTR, BORDER_ATTR, FLAT_ATTR, POPUP_ATTR]) {
      for (const el of document.querySelectorAll(`[${attr}]`)) el.removeAttribute(attr);
    }
    for (const el of document.querySelectorAll("[style]")) el.style.removeProperty(RING_VAR);
    return;
  }
  if (!style) {
    style = document.createElement("style");
    style.id = PAGE_STYLE_ID;
    style.textContent = PAGE_CSS;
    document.documentElement.appendChild(style);
  }
  if (!pageObserver) {
    // Sites often add a blur or shadow on scroll, or open a popup, by swapping a class.
    pageObserver = new MutationObserver(schedulePage);
    pageObserver.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "style"],
    });
  }
  schedulePage();
}

async function refreshText() {
  const settings = effectiveSettings(await loadSettings(), hostOf(pageUrl()));
  applyText(settings);
  applyPage(settings);
}

browser.storage.onChanged.addListener(refreshText);
browser.runtime.onMessage.addListener((message) => {
  if (message.type !== "preview-text") return;
  applyText(message.settings);
  applyPage(message.settings);
});
refreshText();
