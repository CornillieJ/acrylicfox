const STYLE_ID = "acrylicfox-text";
const PAGE_STYLE_ID = "acrylicfox-page";
const FROST_ATTR = "data-acrylicfox-frost";
const RING_ATTR = "data-acrylicfox-ring";
const BORDER_ATTR = "data-acrylicfox-border";
const FLAT_ATTR = "data-acrylicfox-flat";
const POPUP_ATTR = "data-acrylicfox-popup";
const TINT_ATTR = "data-acrylicfox-tint";
const RING_VAR = "--acrylicfox-ring";
const TINT_VAR = "--acrylicfox-tint";
const CARD_ATTR = "data-acrylicfox-card";
const TEXT_ATTR = "data-acrylicfox-text";
const TEXT_VAR = "--acrylicfox-text";
const BORDER_VAR = "--acrylicfox-border";
const FORCED_ATTR = "data-acrylicfox-forced";
const PLAYER_ATTR = "data-acrylicfox-player";
const FIELD_ATTR = "data-acrylicfox-field";
const CARD_VAR = "--acrylicfox-card";
const BEFORE_ATTR = "data-acrylicfox-before";
const AFTER_ATTR = "data-acrylicfox-after";
const BEFORE_VAR = "--acrylicfox-before";
const AFTER_VAR = "--acrylicfox-after";
const FIELD_SELECTOR = [
  'input:not([type="checkbox"], [type="radio"], [type="range"], [type="button"], [type="submit"], [type="reset"], [type="color"], [type="file"], [type="image"], [type="hidden"])',
  "textarea",
  "select",
  '[contenteditable=""]',
  '[contenteditable="true"]',
  '[role="textbox"]',
  '[role="searchbox"]',
  "pre",
  "code:not(pre code)",
  "kbd",
].join(", ");
// Must match frostKey, fieldKey and pageKey in hypr/acrylicfox.lua.
const FROST_KEY = "rgb(16, 12, 26)";
const FIELD_KEY = "rgb(6, 10, 20)";
const PAGE_KEY = "rgb(18, 14, 22)";
// Exactly 2x the page key: the shader reads it as a card shade, so it turns
// into lighter, more opaque glass. Lower the Shades slider far enough and it
// falls out of the card range and shows solid, which still stands out.
const POPUP_KEY = "rgb(36, 28, 44)";
// Page glass only works with Dark Reader on, and a site switched off there must
// stay as it is. Every marked rule has the same specificity, so the later wins.
const DR = ":root[data-darkreader-mode]";
const PAGE_CSS = `
${DR}, ${DR} > body { background-color: ${PAGE_KEY} !important; }
${DR} body *:not(:where([${PLAYER_ATTR}] *)) { background-color: transparent !important; }
${DR} div:not(:where([${PLAYER_ATTR}] *))::before, ${DR} div:not(:where([${PLAYER_ATTR}] *))::after { background-color: ${PAGE_KEY} !important; backdrop-filter: none !important; }
${DR} [${BEFORE_ATTR}="tint"]::before { background: var(${BEFORE_VAR}) !important; opacity: 1 !important; }
${DR} [${AFTER_ATTR}="tint"]::after { background: var(${AFTER_VAR}) !important; opacity: 1 !important; }
${DR} [${BEFORE_ATTR}="clear"]::before, ${DR} [${AFTER_ATTR}="clear"]::after { background: none !important; }
${DR} [${TEXT_ATTR}] { color: var(${TEXT_VAR}) !important; }
${DR} [${BORDER_ATTR}] { border-width: 2px !important; border-color: var(${BORDER_VAR}) !important; }
${DR} [${RING_ATTR}] { box-shadow: inset 0 0 0 2px var(${RING_VAR}) !important; }
${DR} [${CARD_ATTR}] { background-color: var(${CARD_VAR}) !important; }
${DR} [${FLAT_ATTR}] { background-image: none !important; background-color: ${PAGE_KEY} !important; }
${DR} [${FROST_ATTR}] { background: ${FROST_KEY} !important; }
${DR} [${TINT_ATTR}] { background-image: none !important; background-color: var(${TINT_VAR}) !important; }
${DR} [${FIELD_ATTR}] { background-image: none !important; background-color: ${FIELD_KEY} !important; }
${DR} [${POPUP_ATTR}] { background-image: none !important; background-color: ${POPUP_KEY} !important; }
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
// page colour. Coloured backgrounds become glass in their own hue.
let pageObserver = null;
let pagePending = false;
let fullScan = true;
let lastScan = -Infinity;
const dirty = new Set();
// Per element: its original text colour. Kept between scans so a partial scan
// still knows the parent's.
const context = new WeakMap();
// Lightness of the site's own page background; cards are graded against it.
let pageLightness = 1;

function setMark(el, attr, on) {
  if (on !== el.hasAttribute(attr)) el.toggleAttribute(attr, on);
}

function setValue(el, attr, value) {
  if (value === null) {
    if (el.hasAttribute(attr)) el.removeAttribute(attr);
  } else if (el.getAttribute(attr) !== value) {
    el.setAttribute(attr, value);
  }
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

// Must match tintHue() in shader/acrylic.glsl: red picks 1 of 12 hues, blue
// picks strong or faint.
function tintKey(hue, strong) {
  return `rgb(${40 + 4 * (Math.round(hue / 30) % 12)}, 6, ${strong ? 30 : 34})`;
}

function parseColor(color) {
  const parts = color.match(/^rgba?\(([^)]*)\)$/)?.[1].split(/[\s,/]+/).filter(Boolean).map(parseFloat);
  if (!parts) return null;
  const [r, g, b] = parts.slice(0, 3).map((v) => v / 255);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  const h = d === 0 ? 0 : max === r ? 60 * (((g - b) / d + 6) % 6) : max === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return { h, s, l, d, a: parts[3] ?? 1 };
}

// By the spread between channels, not saturation: a dark muted green like
// #20342d is plainly coloured yet has a low saturation, and near-greys like
// #17171c have a higher one than their look suggests.
function isColourful(c) {
  return c.d >= 0.05 && c.l >= 0.04 && c.l <= 0.96;
}

function colorTint(color) {
  const c = parseColor(color);
  if (!c || c.a < 0.05 || !isColourful(c)) return null;
  return tintKey(c.h, c.a >= 0.3 && c.d >= 0.2);
}

function backgroundTint(color, image) {
  return colorTint(color) ?? image.match(/rgba?\([^)]*\)/g)?.map(colorTint).find(Boolean) ?? null;
}

const hsl = (c, l, a = c.a) => `hsl(${c.h.toFixed(0)} ${(c.s * 100).toFixed(0)}% ${(l * 100).toFixed(0)}% / ${a})`;

// Glass is dark, so dark text flips light and coloured text keeps its hue.
function textColor(color) {
  const c = parseColor(color);
  if (!c) return null;
  if (isColourful(c)) return hsl(c, Math.max(c.l, 0.72));
  return hsl(c, c.l < 0.5 ? 1 - c.l : c.l);
}

// Must stay on the shader's line of page shades: red 2k keeps it even, and
// k from 10 to 16 runs from just above the page key towards the popup key.
function cardKey(lightness) {
  const k = 10 + Math.min(6, Math.max(1, Math.round(Math.abs(lightness - pageLightness) * 40)));
  return `rgb(${2 * k}, ${Math.round((14 * k) / 9)}, ${Math.round((22 * k) / 9)})`;
}

// Only pseudo-elements that draw something. One behind its element (negative
// z-index) is a background layer and gets tinted. Any other gradient is
// usually a fade over an image and is dropped.
function pseudoStyle(el, which) {
  const p = getComputedStyle(el, which);
  if (p.content === "none" || p.content === "normal") return null;
  return { background: p.backgroundColor, image: p.backgroundImage, layer: parseInt(p.zIndex, 10) < 0 };
}

function markPseudo(el, attr, name, pseudo) {
  const tint = pseudo?.layer ? backgroundTint(pseudo.background, pseudo.image) : null;
  if (tint) setVar(el, name, tint);
  setValue(el, attr, tint ? "tint" : pseudo?.image.includes("gradient(") ? "clear" : null);
}

function borderColor(color) {
  const c = parseColor(color);
  if (!c) return null;
  if (isColourful(c)) return hsl(c, Math.min(Math.max(c.l, 0.45), 0.75));
  return `rgb(255 255 255 / ${Math.min(c.a, 0.2)})`;
}

// Dark Reader and the user CSS in it wipe out the colours that told elements
// apart, so the original colours are read with those sheets switched off.
// It all happens inside 1 task, so the page never paints in between.
function originalColors(elements) {
  const sheets = [...document.querySelectorAll(`style.darkreader, link.darkreader, #${PAGE_STYLE_ID}`)].filter(
    (sheet) => !sheet.disabled,
  );
  const forced = [...document.querySelectorAll(`[${FORCED_ATTR}]`)];
  for (const el of forced) el.style.removeProperty("background-color");
  for (const sheet of sheets) sheet.disabled = true;
  const colors = elements.map((el) => {
    const style = getComputedStyle(el);
    return {
      background: style.backgroundColor,
      image: style.backgroundImage,
      text: style.color,
      border: style.borderTopColor,
      before: pseudoStyle(el, "::before"),
      after: pseudoStyle(el, "::after"),
    };
  });
  for (const sheet of sheets) sheet.disabled = false;
  for (const el of forced) el.style.setProperty("background-color", expectedBackground(el), "important");
  return colors;
}

function setVar(el, name, value) {
  if (value && el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
}

function hasDirtyAncestor(el) {
  for (let p = el.parentElement; p; p = p.parentElement) if (dirty.has(p)) return true;
  return false;
}

// Switching the sheets off to read original colours restyles the whole page,
// so only what changed since the last scan is read again.
function scanTargets() {
  if (fullScan) {
    fullScan = false;
    dirty.clear();
    return [...document.querySelectorAll("*")];
  }
  const roots = [...dirty].filter((el) => el.isConnected && !hasDirtyAncestor(el));
  dirty.clear();
  roots.sort((a, b) => (a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING ? -1 : 1));
  return roots.flatMap((root) => [root, ...root.querySelectorAll("*")]);
}

const MARKS = [BEFORE_ATTR, AFTER_ATTR, FIELD_ATTR, FORCED_ATTR, FROST_ATTR, RING_ATTR, BORDER_ATTR, FLAT_ATTR, POPUP_ATTR, TINT_ATTR, CARD_ATTR, TEXT_ATTR];

function clearMarks(el) {
  if (el.hasAttribute(FORCED_ATTR)) el.style.removeProperty("background-color");
  for (const attr of MARKS) if (el.hasAttribute(attr)) el.removeAttribute(attr);
}

function sameSize(a, b) {
  return a.width <= b.width * 1.15 && a.height <= b.height * 1.15;
}

// Player controls sit on top of the video: a key colour there would cut a
// glass hole into it. The player is the highest box around a video that is
// still about the video's size.
function markPlayers() {
  let added = false;
  for (const video of document.querySelectorAll("video")) {
    const rect = video.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) continue;
    let root = video;
    while (root.parentElement && root.parentElement !== document.body && sameSize(root.parentElement.getBoundingClientRect(), rect)) {
      root = root.parentElement;
    }
    if (!root.hasAttribute(PLAYER_ATTR)) {
      root.setAttribute(PLAYER_ATTR, "");
      added = true;
    }
  }
  return added;
}

function markPage() {
  pagePending = false;
  lastScan = performance.now();
  // Every rule needs Dark Reader, so without it there is nothing to mark.
  if (!document.documentElement.hasAttribute("data-darkreader-mode")) return;
  if (markPlayers()) fullScan = true;
  const elements = scanTargets();
  if (!elements.length) return;
  const originals = originalColors(elements);
  const rootIndex = [document.body, document.documentElement].map((el) => elements.indexOf(el)).find((i) => {
    const bg = i >= 0 && parseColor(originals[i].background);
    return bg && bg.a >= 0.5;
  });
  if (rootIndex !== undefined) pageLightness = parseColor(originals[rootIndex].background).l;
  elements.forEach((el, i) => {
    const style = getComputedStyle(el);
    const original = originals[i];
    const parent = context.get(el.parentElement) ?? { text: null };
    if (el.closest(`[${PLAYER_ATTR}]`)) {
      clearMarks(el);
      context.set(el, parent);
      return;
    }

    setMark(el, FROST_ATTR, style.backdropFilter.includes("blur("));

    const ring = shadowRing(style.boxShadow);
    setVar(el, RING_VAR, ring);
    setMark(el, RING_ATTR, !!ring);

    const bordered = hasBorder(style);
    if (bordered) setVar(el, BORDER_VAR, borderColor(original.border));
    setMark(el, BORDER_ATTR, bordered);

    const tint = backgroundTint(original.background, original.image);
    setVar(el, TINT_VAR, tint);
    setMark(el, TINT_ATTR, !!tint);
    setMark(el, FLAT_ATTR, !tint && original.image.includes("gradient("));

    // Grey surfaces get a lighter glass the further they sit from the page's
    // own background, so a layered dark site keeps its layers.
    const bg = parseColor(original.background);
    const root = el === document.documentElement || el === document.body;
    const card = !root && !tint && bg && bg.a >= 0.5 && Math.abs(bg.l - pageLightness) > 0.012;
    if (card) setVar(el, CARD_VAR, cardKey(bg.l));
    setMark(el, CARD_ATTR, !!card);

    markPseudo(el, BEFORE_ATTR, BEFORE_VAR, original.before);
    markPseudo(el, AFTER_ATTR, AFTER_VAR, original.after);

    // Colour inherits, so only elements that set their own need one.
    const ownText = original.text !== parent.text;
    if (ownText) setVar(el, TEXT_VAR, textColor(original.text));
    setMark(el, TEXT_ATTR, ownText);

    setMark(el, FIELD_ATTR, el.matches(FIELD_SELECTOR));
    setMark(el, POPUP_ATTR, isPopup(el, style));
    context.set(el, { text: original.text });
  });
  forceBackgrounds(elements);
}

// Same order as PAGE_CSS: the first match is the rule that wins there.
function expectedBackground(el) {
  if (el.hasAttribute(POPUP_ATTR)) return POPUP_KEY;
  if (el.hasAttribute(FIELD_ATTR)) return FIELD_KEY;
  if (el.hasAttribute(TINT_ATTR)) return el.style.getPropertyValue(TINT_VAR);
  if (el.hasAttribute(FROST_ATTR)) return FROST_KEY;
  if (el.hasAttribute(FLAT_ATTR)) return PAGE_KEY;
  if (el.hasAttribute(CARD_ATTR)) return el.style.getPropertyValue(CARD_VAR);
  if (el === document.documentElement || el === document.body) return PAGE_KEY;
  return "rgba(0, 0, 0, 0)";
}

// On YouTube something outranks even these !important rules, and it isn't in
// any stylesheet the page or this script can see. Only an inline !important
// beats it, so that is the fallback wherever the rules didn't take.
function forceBackgrounds(elements) {
  for (const el of elements) {
    if (el.closest(`[${PLAYER_ATTR}]`)) continue;
    const expected = expectedBackground(el);
    const forced = el.hasAttribute(FORCED_ATTR);
    if (!forced && getComputedStyle(el).backgroundColor === expected) continue;
    if (el.style.getPropertyValue("background-color") !== expected || el.style.getPropertyPriority("background-color") !== "important") {
      el.style.setProperty("background-color", expected, "important");
    }
    if (!forced) el.setAttribute(FORCED_ATTR, "");
  }
}

function schedulePage() {
  if (pagePending) return;
  pagePending = true;
  const wait = Math.max(0, lastScan + 1000 - performance.now());
  setTimeout(() => requestIdleCallback(markPage, { timeout: 1000 }), wait);
}

// Inline style changes are left out: players rewrite them every frame, and
// this script's own variables live there too.
function onMutations(records) {
  for (const record of records) {
    if (record.attributeName === "data-darkreader-mode") fullScan = true;
    else if (record.type === "attributes") dirty.add(record.target);
    else for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) dirty.add(node);
  }
  schedulePage();
}

function applyPage(settings) {
  const on = settings.enabled && settings.pageOn;
  let style = document.getElementById(PAGE_STYLE_ID);
  if (!on) {
    pageObserver?.disconnect();
    pageObserver = null;
    style?.remove();
    for (const el of document.querySelectorAll(`[${FORCED_ATTR}]`)) el.style.removeProperty("background-color");
    for (const attr of [...MARKS, PLAYER_ATTR]) {
      for (const el of document.querySelectorAll(`[${attr}]`)) el.removeAttribute(attr);
    }
    for (const el of document.querySelectorAll("[style]")) {
      el.style.removeProperty(RING_VAR);
      for (const name of [TINT_VAR, TEXT_VAR, BORDER_VAR, CARD_VAR, BEFORE_VAR, AFTER_VAR]) el.style.removeProperty(name);
    }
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
    pageObserver = new MutationObserver(onMutations);
    pageObserver.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "data-darkreader-mode"],
    });
  }
  fullScan = true;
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
