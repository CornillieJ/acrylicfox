const STYLE_ID = "acrylicfox-text";
const PAGE_STYLE_ID = "acrylicfox-page";
const STILL_STYLE_ID = "acrylicfox-still";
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
const ACTIVE_ATTR = "data-acrylicfox";
const FILL_ATTR = "data-acrylicfox-fill";
const STROKE_ATTR = "data-acrylicfox-stroke";
const FILL_VAR = "--acrylicfox-fill";
const STROKE_VAR = "--acrylicfox-stroke";
const DEFAULT_TEXT = "rgb(232, 230, 238)";
const RECOLOR_ATTR = "data-acrylicfox-recolor";
const CLIP_ATTR = "data-acrylicfox-clip";
const SCRIM_ATTR = "data-acrylicfox-scrim";
const SAMPLE_ATTR = "data-acrylicfox-sample";
const EMBED_ATTR = "data-acrylicfox-embed";
const LIFT_ATTR = "data-acrylicfox-lift";
const DIM_ATTR = "data-acrylicfox-dim";
const LINE_ATTR = "data-acrylicfox-line";
const LINE_VAR = "--acrylicfox-line";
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
// Switched on while the original colours are read and the rules come back,
// so neither switch starts a transition through colours the shader can't match.
const STILL_CSS = "*, *::before, *::after { transition: none !important; }";

// Every marked rule has the same specificity, so the later one wins.
const ON = `:root[${ACTIVE_ATTR}]`;
// Set for a moment on the elements a small scan reads, to see their own colours.
const KEEP = `:not(:where([${LIFT_ATTR}]))`;
const FREE = `:not(:where([${PLAYER_ATTR}], [${PLAYER_ATTR}] *, [${LIFT_ATTR}]))`;
// Everything behind an open modal dims; the modal itself stays as it is.
const OUTSIDE_MODAL = `:not(:where([${POPUP_ATTR}], [${POPUP_ATTR}] *, dialog:modal, dialog:modal *))`;
// Lifted for a moment while an animated background is read.
const LIVE = `:not(:where([${SAMPLE_ATTR}]))`;
// Text and icon colours, behind the popup's Text colour switch.
const RC = `${ON}[${RECOLOR_ATTR}]`;
const PAGE_CSS = `
${ON} { color-scheme: dark !important; }
/* Firefox puts white behind a frame whose colour scheme differs from its page's. */
:root[${EMBED_ATTR}] { color-scheme: dark !important; }
${RC} { color: ${DEFAULT_TEXT}; }
${ON}, ${ON} > body { background-color: ${PAGE_KEY} !important; }
${RC} > body, ${RC} body *${FREE} { color: inherit !important; }
${ON} body *${FREE}${LIVE} { background-color: transparent !important; }
${ON} body *${FREE} { transition-property: opacity, transform, translate, scale, rotate, filter !important; }
${ON} div${FREE}::before, ${ON} div${FREE}::after { background-color: ${PAGE_KEY} !important; backdrop-filter: none !important; }
${ON} [${BEFORE_ATTR}="paint"]${KEEP}::before { background: var(${BEFORE_VAR}) !important; opacity: 1 !important; filter: none !important; backdrop-filter: none !important; }
${ON} [${AFTER_ATTR}="paint"]${KEEP}::after { background: var(${AFTER_VAR}) !important; opacity: 1 !important; filter: none !important; backdrop-filter: none !important; }
${ON} [${BEFORE_ATTR}="clear"]${KEEP}::before, ${ON} [${AFTER_ATTR}="clear"]${KEEP}::after { background: none !important; backdrop-filter: none !important; }
${RC} [${TEXT_ATTR}]${KEEP} { color: var(${TEXT_VAR}) !important; }
${ON} [${CLIP_ATTR}]${KEEP} { text-shadow: none !important; }
${RC} [${FILL_ATTR}]${KEEP} { fill: var(${FILL_VAR}) !important; }
${RC} [${STROKE_ATTR}]${KEEP} { stroke: var(${STROKE_VAR}) !important; }
${ON} [${BORDER_ATTR}]${KEEP} { border-width: 2px !important; border-color: var(${BORDER_VAR}) !important; }
${ON} [${RING_ATTR}]${KEEP} { box-shadow: inset 0 0 0 2px var(${RING_VAR}) !important; }
${ON} [${CARD_ATTR}]${KEEP}${LIVE} { background-color: var(${CARD_VAR}) !important; }
${ON} [${LINE_ATTR}]${KEEP} { background-color: var(${LINE_VAR}) !important; }
${ON} [${FLAT_ATTR}]${KEEP} { background-image: none !important; background-color: ${PAGE_KEY} !important; }
${ON} [${FROST_ATTR}]${KEEP} { background: ${FROST_KEY} !important; }
${ON} [${TINT_ATTR}]${KEEP}${LIVE} { background-image: none !important; background-color: var(${TINT_VAR}) !important; }
${ON} [${FIELD_ATTR}]${KEEP} { background-image: none !important; background-color: ${FIELD_KEY} !important; }
${ON} [${POPUP_ATTR}]${KEEP} { background-image: none !important; background-color: ${POPUP_KEY} !important; }
${ON} [${SCRIM_ATTR}]${KEEP}, ${ON} ::backdrop { background: transparent !important; backdrop-filter: none !important; }
${ON}[${DIM_ATTR}] body *${FREE}${OUTSIDE_MODAL} { -webkit-text-fill-color: rgb(from currentColor r g b / 0.45) !important; }
${ON}[${DIM_ATTR}] :is(img, svg, canvas, picture)${OUTSIDE_MODAL} { filter: brightness(0.45) !important; }
${ON} :is([${CARD_ATTR}], [${FLAT_ATTR}], [${FROST_ATTR}], [${TINT_ATTR}], [${FIELD_ATTR}], [${POPUP_ATTR}])${KEEP} { backdrop-filter: none !important; }
${ON} [${LIFT_ATTR}], ${ON} [${LIFT_ATTR}]::before, ${ON} [${LIFT_ATTR}]::after { transition: none !important; }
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
  if (!settings) return;
  const amount = settings.enabled && settings.pageOn ? settings.textShadow : 0;
  let style = document.getElementById(STYLE_ID);
  if (!amount) {
    style?.remove();
    pageObserver?.takeRecords();
    return;
  }
  if (!style) {
    style = document.createElement("style");
    style.id = STYLE_ID;
    document.documentElement.appendChild(style);
    pageObserver?.takeRecords();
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
let scanTime = 0;
const dirty = new Set();
// Per element: its original text colour. Kept between scans so a partial scan
// still knows the parent's.
const context = new WeakMap();
// Lightness of the site's own page background; cards are graded against it.
let pageLightness = 1;
let appMode = false;
let recolor = true;
// Elements whose background is animated: their tint is re-read while it runs.
const live = new Set();
let liveTimer = null;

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
// A fixed layer over the whole window with a see-through dark or grey
// background is a dimming layer behind a modal.
function isScrim(el, style, background) {
  if (style.position !== "fixed") return false;
  const c = parseColor(background);
  if (!c || c.a < 0.1 || c.a > 0.95 || isColourful(c)) return false;
  const rect = el.getBoundingClientRect();
  return rect.width >= innerWidth * 0.9 && rect.height >= innerHeight * 0.9;
}

function hasAnimatedBackground(el) {
  return el.getAnimations().some((animation) =>
    animation.effect?.getKeyframes?.().some((frame) => "backgroundColor" in frame || "background" in frame),
  );
}

// The shader darkens the glass too, so the background script needs to know.
let dimmed = false;
function updateDim() {
  const on = !!document.querySelector(`[${SCRIM_ATTR}], dialog:modal`);
  setMark(document.documentElement, DIM_ATTR, on);
  if (on === dimmed || window !== window.top) return;
  dimmed = on;
  browser.runtime.sendMessage({ type: "dim", value: on ? 1 : 0 }).catch(() => {});
}

// Lifts the keys off every animated element at once, reads the colours the
// animation shows right now, and puts the keys back with the new hue.
function sampleLive() {
  for (const el of live) if (!el.isConnected || !el.hasAttribute(TINT_ATTR)) live.delete(el);
  if (!live.size) {
    clearInterval(liveTimer);
    liveTimer = null;
    return;
  }
  const els = [...live];
  for (const el of els) el.setAttribute(SAMPLE_ATTR, "");
  const colors = els.map((el) => getComputedStyle(el).backgroundColor);
  for (const el of els) el.removeAttribute(SAMPLE_ATTR);
  els.forEach((el, i) => setVar(el, TINT_VAR, colorTint(colors[i], context.get(el)?.depth ?? 1)));
}

function watchLive(el, on) {
  if (!on) {
    live.delete(el);
    return;
  }
  live.add(el);
  liveTimer ??= setInterval(sampleLive, 250);
}

function isPopup(el, style) {
  if (el.parentElement?.closest(`[${POPUP_ATTR}]`)) return false;
  if (el.matches(DIALOG_SELECTOR)) return true;
  if (style.position !== "fixed") return false;
  const rect = el.getBoundingClientRect();
  if (rect.width < 1 || rect.height < 1) return false;
  if (rect.width >= innerWidth * 0.9 && rect.height >= innerHeight * 0.9) return false;
  return !(rect.top <= 0 && rect.height < innerHeight * 0.2);
}

// Must match tintHue() in shader/acrylic.glsl: red picks 1 of 12 hues, green
// the layer (0 for the page background, 1 to 3 on top), blue strong or faint.
function tintKey(hue, strong, layer) {
  return `rgb(${40 + 4 * (Math.round(hue / 30) % 12)}, ${6 + 4 * Math.min(layer, 3)}, ${strong ? 30 : 34})`;
}

// Computed colours come as rgb()/rgba(), or as color(srgb …) with 0 to 1
// channels where the site used color-mix() or a wide-gamut colour.
const COLOR_PATTERN = /rgba?\([^)]*\)|color\(srgb [^)]*\)/g;

function parseColor(color) {
  const srgb = color.match(/^color\(srgb ([^)]*)\)$/);
  const parts = (srgb?.[1] ?? color.match(/^rgba?\(([^)]*)\)$/)?.[1])?.split(/[\s,/]+/).filter(Boolean).map(parseFloat);
  if (!parts) return null;
  const [r, g, b] = parts.slice(0, 3).map((v) => (srgb ? v : v / 255));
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

function colorTint(color, layer) {
  const c = parseColor(color);
  if (!c || c.a < 0.05 || !isColourful(c)) return null;
  return tintKey(c.h, c.a >= 0.3 && c.d >= 0.2, layer);
}

// Hue of the colour that gave an element its tint, for frosted panes on it.
function hueOf(original, parent) {
  const colours = [original.background, ...(original.image.match(COLOR_PATTERN) ?? [])];
  const c = colours.map(parseColor).find((p) => p && p.a >= 0.05 && isColourful(p));
  return c ? c.h : parent.hue;
}

function backgroundTint(color, image, layer) {
  return colorTint(color, layer) ?? image.match(COLOR_PATTERN)?.map((c) => colorTint(c, layer)).find(Boolean) ?? null;
}

const hsl = (c, l, a = c.a) => `hsl(${c.h.toFixed(0)} ${(c.s * 100).toFixed(0)}% ${(l * 100).toFixed(0)}% / ${a})`;

function hslToRgb(h, s, l) {
  const f = (n) => {
    const k = (n + h / 30) % 12;
    return l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1));
  };
  return [f(0), f(8), f(4)];
}

// Perceived brightness, so yellow counts as bright and dark blue as dark even
// though HSL gives them the same lightness.
const brightness = ([r, g, b]) => 0.299 * r + 0.587 * g + 0.114 * b;

// Glass is dark, so only dark text changes: grey and black flip light,
// coloured text keeps its hue and gets just enough lightness to read. Text
// that is already bright keeps its exact colour.
function textColor(color) {
  const c = parseColor(color);
  if (!c) return null;
  if (brightness(hslToRgb(c.h, c.s, c.l)) >= 0.5) return color;
  // Greys keep their order: black turns near-white, mid-grey a softer light grey.
  if (!isColourful(c)) return hsl(c, 0.55 + 0.4 * (1 - c.l));
  let l = c.l;
  while (l < 0.9 && brightness(hslToRgb(c.h, c.s, l)) < 0.58) l += 0.02;
  return hsl(c, l);
}

// Must stay on the shader's line of page shades: red 2k keeps it even. Each
// layer up is a step less see-through; popups (k = 18) stay above all of them.
const CARD_STEPS = [12, 15, 17];
function cardKey(layer) {
  const k = CARD_STEPS[Math.min(layer, CARD_STEPS.length) - 1];
  return `rgb(${2 * k}, ${Math.round((14 * k) / 9)}, ${Math.round((22 * k) / 9)})`;
}

function isThin(el) {
  const rect = el.getBoundingClientRect();
  return rect.width > 0 && rect.height > 0 && Math.min(rect.width, rect.height) <= 6;
}

// A box drawn only by its outline (a full border or a shadow) is a card too.
function isBox(el, style, ring) {
  if (style.display.startsWith("inline") || style.display === "contents") return false;
  const outlined = ring || ["Top", "Right", "Bottom", "Left"].every(
    (side) => style[`border${side}Style`] !== "none" && parseFloat(style[`border${side}Width`]) > 0,
  );
  if (!outlined) return false;
  const rect = el.getBoundingClientRect();
  return rect.width >= 48 && rect.height >= 32;
}

// Only pseudo-elements that draw something. One behind its element (negative
// z-index) or one that blurs what's behind it is the element's own
// background, drawn on a separate layer. Any other gradient is usually a fade
// over an image and is dropped.
function pseudoStyle(el, which) {
  const p = getComputedStyle(el, which);
  if (p.content === "none" || p.content === "normal") return null;
  const blur = p.backdropFilter.includes("blur(");
  return { background: p.backgroundColor, image: p.backgroundImage, blur, layer: blur || parseInt(p.zIndex, 10) < 0 };
}

// The key colour for a background layer, the same way an element's own
// background gets one: a tint for colour, frost for a blur, a card shade for a
// grey that differs from the page. Null leaves it to "clear".
function layerKey(pseudo, layer, parent) {
  const tint = backgroundTint(pseudo.background, pseudo.image, layer);
  if (tint) return tint;
  if (pseudo.blur) return parent.hue !== null ? tintKey(parent.hue, false, layer) : FROST_KEY;
  const bg = parseColor(pseudo.background);
  if (layer > 0 && bg && bg.a >= 0.1 && Math.abs(bg.l - pageLightness) > 0.012) return cardKey(layer);
  return null;
}

// Returns whether the pseudo-element now paints a surface.
function markPseudo(el, attr, name, pseudo, layer, parent) {
  const key = pseudo?.layer ? layerKey(pseudo, layer, parent) : null;
  if (key) setVar(el, name, key);
  const drawn = pseudo && (pseudo.layer || pseudo.image.includes("gradient("));
  // An overlay with no background (a ring, an icon) must stay see-through, or
  // the page rule for div pseudo-elements covers its element.
  const bare = pseudo && pseudo.image === "none" && !(parseColor(pseudo.background)?.a > 0);
  setValue(el, attr, key ? "paint" : drawn || bare ? "clear" : null);
  return !!key;
}

// Dark grey icon fills and strokes flip light like text; colourful ones and
// gradients (url(#…)) stay as they are.
function iconColor(color) {
  const c = parseColor(color);
  if (!c || c.a === 0 || isColourful(c) || c.l >= 0.4) return null;
  return hsl(c, 1 - c.l);
}

function borderColor(color) {
  const c = parseColor(color);
  if (!c) return null;
  if (isColourful(c)) return hsl(c, Math.min(Math.max(c.l, 0.45), 0.75));
  return `rgb(255 255 255 / ${Math.min(c.a, 0.2)})`;
}

function readColors(el) {
  const style = getComputedStyle(el);
  const icon = el instanceof SVGElement;
  return {
    fill: icon ? style.fill : null,
    stroke: icon ? style.stroke : null,
    background: style.backgroundColor,
    image: style.backgroundImage,
    blur: style.backdropFilter.includes("blur("),
    clip: style.backgroundClip === "text",
    text: style.color,
    border: style.borderTopColor,
    before: pseudoStyle(el, "::before"),
    after: pseudoStyle(el, "::after"),
  };
}

function unforce(elements) {
  const forced = elements.filter((el) => el.hasAttribute(FORCED_ATTR));
  for (const el of forced) el.style.removeProperty("background-color");
  return () => {
    for (const el of forced) el.style.setProperty("background-color", expectedBackground(el), "important");
  };
}

// The page rules wipe out the colours that told elements apart, so the
// original colours are read with them switched off. It all happens inside 1
// task, so the page never paints in between.
let pageScheme = "normal";
function originalColors(elements) {
  const sheet = document.getElementById(PAGE_STYLE_ID);
  const force = unforce([...document.querySelectorAll(`[${FORCED_ATTR}]`)]);
  const still = document.getElementById(STILL_STYLE_ID);
  if (still) still.disabled = false;
  sheet.disabled = true;
  const colors = elements.map(readColors);
  pageScheme = getComputedStyle(document.documentElement).colorScheme;
  sheet.disabled = false;
  // Reading a value makes Firefox restyle now, while transitions are still off.
  getComputedStyle(document.documentElement).color;
  if (still) still.disabled = true;
  force();
  return colors;
}

// Switching the whole sheet restyles the whole page, which takes 100 ms or more
// on YouTube. A small scan only takes the rules off the elements it reads, and
// gives their parents the original values they inherit from.
// Background only inherits where a site asks for it (Wikipedia's captions do).
const INHERITED = [["background-color", "background"], ["color", "text"], ["fill", "fill"], ["stroke", "stroke"]];
function liftedColors(elements) {
  const lifted = new Set(elements);
  const parents = new Set(elements.map((el) => el.parentElement).filter((el) => !lifted.has(el)));
  const saved = [...parents].map((el) => {
    const original = context.get(el);
    const values = [["color-scheme", pageScheme], ...INHERITED.map(([prop, key]) => [prop, original[key]])];
    return values.filter(([, value]) => value).map(([prop, value]) => {
      const old = [el, prop, el.style.getPropertyValue(prop), el.style.getPropertyPriority(prop)];
      el.style.setProperty(prop, value, "important");
      return old;
    });
  });
  const force = unforce(elements);
  for (const el of elements) el.setAttribute(LIFT_ATTR, "");
  const colors = elements.map(readColors);
  for (const el of elements) el.removeAttribute(LIFT_ATTR);
  for (const [el, prop, value, priority] of saved.flat()) {
    if (value) el.style.setProperty(prop, value, priority);
    else el.style.removeProperty(prop);
  }
  force();
  return colors;
}

// Without the parent's original colours there is nothing to inherit from.
function canLift(elements) {
  if (elements.length > 1500) return false;
  const scanned = new Set(elements);
  return elements.every(
    (el) => el !== document.documentElement && el !== document.body && (scanned.has(el.parentElement) || context.has(el.parentElement)),
  );
}

function setVar(el, name, value) {
  if (value && el.style.getPropertyValue(name) !== value) el.style.setProperty(name, value);
}

function hasDirtyAncestor(el) {
  for (let p = el.parentElement; p; p = p.parentElement) if (dirty.has(p)) return true;
  return false;
}

// Switching the rules off to read original colours restyles the whole page,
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

const MARKS = [LINE_ATTR, SCRIM_ATTR, CLIP_ATTR, FILL_ATTR, STROKE_ATTR, BEFORE_ATTR, AFTER_ATTR, FIELD_ATTR, FORCED_ATTR, FROST_ATTR, RING_ATTR, BORDER_ATTR, FLAT_ATTR, POPUP_ATTR, TINT_ATTR, CARD_ATTR, TEXT_ATTR];

function clearMarks(el) {
  if (el.hasAttribute(FORCED_ATTR)) el.style.removeProperty("background-color");
  for (const attr of MARKS) if (el.hasAttribute(attr)) el.removeAttribute(attr);
}

function sameSize(a, b) {
  return a.width <= b.width * 1.15 && a.height <= b.height * 1.15;
}

// querySelectorAll stops at shadow roots, and many players keep their video in
// one. Each root found gets its own observer, because the page's doesn't see
// changes inside it either.
const shadowRoots = new Map();
// Custom elements get their shadow root once their script has run.
const undefinedHosts = new Set();

function findShadow(el) {
  if (!el.localName.includes("-")) return;
  const root = el.openOrClosedShadowRoot;
  if (!root) {
    if (el.matches(":not(:defined)")) undefinedHosts.add(el);
    return;
  }
  undefinedHosts.delete(el);
  if (shadowRoots.has(root)) return;
  const look = () => {
    for (const inner of root.querySelectorAll("*")) findShadow(inner);
    if (root.querySelector("video")) schedulePage();
  };
  const observer = new MutationObserver(look);
  observer.observe(root, { childList: true, subtree: true });
  shadowRoots.set(root, observer);
  look();
}

function forgetShadows(all) {
  for (const [root, observer] of shadowRoots) {
    if (!all && root.host.isConnected) continue;
    observer.disconnect();
    shadowRoots.delete(root);
  }
  for (const el of undefinedHosts) if (all || !el.isConnected) undefinedHosts.delete(el);
}

function findVideos() {
  forgetShadows(false);
  for (const el of undefinedHosts) findShadow(el);
  return [document, ...shadowRoots.keys()].flatMap((root) => [...root.querySelectorAll("video")]);
}

// Player controls sit on top of the video: a key colour there would cut a
// glass hole into it. The player is the highest box around a video that is
// still about the video's size.
function markPlayers(videos) {
  for (const video of videos) {
    const rect = video.getBoundingClientRect();
    let root = video;
    if (rect.width < 1 || rect.height < 1) {
      // Not showing yet (YouTube's hover preview): go by name, so the changes
      // while it starts up don't each cause a scan.
      root = video.closest('body [class*="player" i], body [id*="player" i]');
      if (!root) continue;
      const box = root.getBoundingClientRect();
      if (box.width * box.height > innerWidth * innerHeight * 0.6) continue;
    } else {
      for (;;) {
        const parent = root.parentElement ?? root.getRootNode().host;
        if (!parent || parent === document.body || !sameSize(parent.getBoundingClientRect(), rect)) break;
        root = parent;
      }
    }
    // The page rules don't reach into a shadow root, so a mark there does nothing.
    if (root.getRootNode() === document && !root.hasAttribute(PLAYER_ATTR)) {
      root.setAttribute(PLAYER_ATTR, "");
      dirty.add(root);
    }
  }
}

// An embedded player is a page of its own: glass there would show through its
// black bars and its start screen. Many only add the video after a click, so a
// frame that may go full screen also counts by a box named after a player.
// Stays true once found, so an end screen doesn't turn to glass.
const PLAYER_BOX = ["player", "video"].map((name) => `body [class*="${name}" i], body [id*="${name}" i]`).join(", ");
let embedded = false;
function isEmbed(videos) {
  if (embedded || window === window.top) return embedded;
  const boxes = document.fullscreenEnabled ? [...videos, ...document.querySelectorAll(PLAYER_BOX)] : videos;
  const area = innerWidth * innerHeight;
  embedded = area > 0 && boxes.some((el) => {
    const rect = el.getBoundingClientRect();
    return rect.width * rect.height >= area * 0.6 && rect.height <= innerHeight * 1.15;
  });
  return embedded;
}

// A canvas filling most of the window is a full app (a game, a 3D scene): it
// keeps its own look, without glass around it.
function isApp() {
  const area = innerWidth * innerHeight;
  return [...document.querySelectorAll("canvas")].some((canvas) => {
    const rect = canvas.getBoundingClientRect();
    return rect.width * rect.height >= area * 0.6;
  });
}

function clearPage() {
  live.clear();
  document.documentElement.removeAttribute(DIM_ATTR);
  document.documentElement.removeAttribute(EMBED_ATTR);
  if (dimmed) {
    dimmed = false;
    browser.runtime.sendMessage({ type: "dim", value: 0 }).catch(() => {});
  }
  document.documentElement.removeAttribute(ACTIVE_ATTR);
  document.documentElement.removeAttribute(RECOLOR_ATTR);
  for (const el of document.querySelectorAll(`[${FORCED_ATTR}]`)) el.style.removeProperty("background-color");
  for (const attr of [...MARKS, PLAYER_ATTR]) {
    for (const el of document.querySelectorAll(`[${attr}]`)) el.removeAttribute(attr);
  }
  for (const el of document.querySelectorAll("[style]")) {
    for (const name of [RING_VAR, TINT_VAR, TEXT_VAR, BORDER_VAR, CARD_VAR, BEFORE_VAR, AFTER_VAR, FILL_VAR, STROKE_VAR, LINE_VAR]) {
      el.style.removeProperty(name);
    }
  }
}

function markPage() {
  pagePending = false;
  lastScan = performance.now();
  if (!document.body || !document.getElementById(PAGE_STYLE_ID)) return;
  const videos = findVideos();
  if (isEmbed(videos)) {
    // Nothing left to do here, so stop watching the player.
    stopWatching();
    clearPage();
    document.documentElement.setAttribute(EMBED_ATTR, "");
    return;
  }
  const app = isApp();
  if (app !== appMode) {
    appMode = app;
    if (app) clearPage();
    else fullScan = true;
  }
  if (appMode) {
    dirty.clear();
    return;
  }
  setMark(document.documentElement, ACTIVE_ATTR, true);
  setMark(document.documentElement, RECOLOR_ATTR, recolor);
  markPlayers(videos);
  const elements = scanTargets().filter((el) => {
    if (!el.closest(`[${PLAYER_ATTR}]`)) return true;
    clearMarks(el);
    return false;
  });
  if (!elements.length) {
    pageObserver?.takeRecords();
    return;
  }
  for (const el of elements) findShadow(el);
  const originals = canLift(elements) ? liftedColors(elements) : originalColors(elements);
  const rootIndex = [document.body, document.documentElement].map((el) => elements.indexOf(el)).find((i) => {
    const bg = i >= 0 && parseColor(originals[i].background);
    return bg && bg.a >= 0.5;
  });
  if (rootIndex !== undefined) pageLightness = parseColor(originals[rootIndex].background).l;
  elements.forEach((el, i) => {
    const style = getComputedStyle(el);
    const original = originals[i];
    const parent = context.get(el.parentElement) ?? {
      text: null,
      fill: null,
      stroke: null,
      depth: 0,
      surface: pageLightness,
      hue: null,
    };
    const layer = parent.depth + 1;
    // Opacity or a filter blends a key colour into one the shader can't
    // match, so those surfaces stay transparent. A running fade is left out:
    // it ends at full opacity.
    const faded =
      parent.faded ||
      style.filter !== "none" ||
      (parseFloat(style.opacity) < 0.99 && el.getAnimations().length === 0);
    // Gradient text is drawn through its background; that stays the site's.
    const keyed = !faded && !original.clip;
    setMark(el, CLIP_ATTR, original.clip);

    const scrim = keyed && isScrim(el, style, original.background);
    setMark(el, SCRIM_ATTR, scrim);

    const ring = shadowRing(style.boxShadow);
    setVar(el, RING_VAR, ring);
    setMark(el, RING_ATTR, !!ring);

    const bordered = hasBorder(style);
    if (bordered) setVar(el, BORDER_VAR, borderColor(original.border));
    setMark(el, BORDER_ATTR, bordered);

    const root = el === document.documentElement || el === document.body;
    // A blurred pane over a coloured surface becomes frosted glass in that
    // colour, one layer up; elsewhere it gets the neutral frost key.
    const frost = keyed && !scrim && original.blur;
    const tint =
      keyed && !scrim
        ? (backgroundTint(original.background, original.image, layer) ??
          (frost && parent.hue !== null ? tintKey(parent.hue, false, layer) : null))
        : null;
    setVar(el, TINT_VAR, tint);
    setMark(el, TINT_ATTR, !!tint);
    setMark(el, FROST_ATTR, frost && !tint);
    setMark(el, FLAT_ATTR, keyed && !scrim && !tint && original.image.includes("gradient("));
    watchLive(el, !!tint && hasAnimatedBackground(el));

    // Fields count only when they show as a box: an invisible input laid
    // over other content (to catch typing) must stay invisible.
    const bg = parseColor(original.background);
    const field = keyed && el.matches(FIELD_SELECTOR) && ((bg && bg.a >= 0.05) || bordered);
    // A grey surface that differs from the page, or a box drawn by its
    // outline, is a layer: each one up is a step less see-through than the
    // one it sits on.
    const opaque = bg && bg.a >= 0.5;
    const differs = opaque && (Math.abs(bg.l - pageLightness) > 0.012 || Math.abs(bg.l - parent.surface) > 0.012);
    // Thin solid shapes (dividers, bars, dots) are drawing, not surfaces:
    // they keep their colour, made readable on glass like text.
    const line = keyed && !root && !tint && !field && opaque && isThin(el);
    if (line) setVar(el, LINE_VAR, textColor(original.background));
    setMark(el, LINE_ATTR, !!line);
    const card = keyed && !root && !scrim && !tint && !field && !line && (differs || isBox(el, style, !!ring));
    if (card) setVar(el, CARD_VAR, cardKey(layer));
    setMark(el, CARD_ATTR, !!card);

    // A background layer behind html or body is the page's own background.
    const pseudoLayer = root ? 0 : layer;
    const painted =
      markPseudo(el, BEFORE_ATTR, BEFORE_VAR, keyed ? original.before : null, pseudoLayer, parent) |
      markPseudo(el, AFTER_ATTR, AFTER_VAR, keyed ? original.after : null, pseudoLayer, parent);

    // Colour inherits, so only elements that set their own need one.
    const ownText = recolor && original.text !== parent.text;
    if (ownText) setVar(el, TEXT_VAR, textColor(original.text));
    setMark(el, TEXT_ATTR, ownText);

    for (const [prop, attr, name] of [["fill", FILL_ATTR, FILL_VAR], ["stroke", STROKE_ATTR, STROKE_VAR]]) {
      const flipped = recolor && original[prop] !== parent[prop] ? iconColor(original[prop] ?? "") : null;
      if (flipped) setVar(el, name, flipped);
      setMark(el, attr, !!flipped);
    }

    setMark(el, FIELD_ATTR, field);
    const popup = keyed && isPopup(el, style);
    setMark(el, POPUP_ATTR, popup);
    const surface = card || !!tint || popup || (!root && !!painted);
    context.set(el, {
      background: original.background,
      text: original.text,
      fill: original.fill,
      stroke: original.stroke,
      depth: surface ? layer : parent.depth,
      surface: opaque ? bg.l : parent.surface,
      hue: tint ? hueOf(original, parent) : parent.hue,
      faded,
    });
  });
  forceBackgrounds(elements);
  updateDim();
  scanTime = performance.now() - lastScan;
  // Drop the records of this scan's own changes, so it can't trigger itself.
  pageObserver?.takeRecords();
}

// Same order as PAGE_CSS: the first match is the rule that wins there.
function expectedBackground(el) {
  if (el.hasAttribute(SCRIM_ATTR)) return "rgba(0, 0, 0, 0)";
  if (el.hasAttribute(POPUP_ATTR)) return POPUP_KEY;
  if (el.hasAttribute(FIELD_ATTR)) return FIELD_KEY;
  if (el.hasAttribute(TINT_ATTR)) return el.style.getPropertyValue(TINT_VAR);
  if (el.hasAttribute(FROST_ATTR)) return FROST_KEY;
  if (el.hasAttribute(FLAT_ATTR)) return PAGE_KEY;
  if (el.hasAttribute(CARD_ATTR)) return el.style.getPropertyValue(CARD_VAR);
  if (el.hasAttribute(LINE_ATTR)) return el.style.getPropertyValue(LINE_VAR);
  if (el === document.documentElement || el === document.body) return PAGE_KEY;
  return "rgba(0, 0, 0, 0)";
}

// Some pages outrank even these !important rules (YouTube did, with rules no
// script could find). Only an inline !important
// beats it, so that is the fallback wherever the rules didn't take.
function forceBackgrounds(elements) {
  for (const el of elements) {
    const expected = expectedBackground(el);
    const forced = el.hasAttribute(FORCED_ATTR);
    if (!forced && getComputedStyle(el).backgroundColor === expected) continue;
    if (el.style.getPropertyValue("background-color") !== expected || el.style.getPropertyPriority("background-color") !== "important") {
      el.style.setProperty("background-color", expected, "important");
    }
    if (!forced) el.setAttribute(FORCED_ATTR, "");
  }
}

// The first scan runs straight away, so the page doesn't sit half-styled.
// After that, changes are gathered for a moment: short when scans are quick,
// up to 400 ms when they are slow, so scanning never takes over the page.
function schedulePage() {
  if (pagePending) return;
  pagePending = true;
  if (fullScan) {
    requestAnimationFrame(markPage);
    return;
  }
  const wait = Math.max(0, lastScan + Math.min(400, Math.max(60, scanTime * 10)) - performance.now());
  setTimeout(() => requestIdleCallback(markPage, { timeout: 200 }), wait);
}

// Inline style changes are left out: players rewrite them every frame, and
// this script's own variables live there too.
// Single-page apps that patch the DOM to match new server HTML (Blazor's
// enhanced navigation, for one) strip what isn't in their markup: the
// stylesheets and the marks this script added. Those are put back, and
// stripped elements are scanned again; a stripped <html> means a full scan.
const OWN_STYLES = [PAGE_STYLE_ID, STILL_STYLE_ID, STYLE_ID];
function onMutations(records) {
  let stylesGone = false;
  for (const record of records) {
    // Players swap classes on every play, pause and hover. They are never
    // painted, and a scan would hold up the click that caused the change.
    if (record.target.closest?.(`[${PLAYER_ATTR}]`)) continue;
    if (record.type === "attributes") {
      if (record.target === document.documentElement && record.attributeName.startsWith("data-acrylicfox")) fullScan = true;
      dirty.add(record.target);
    } else {
      for (const node of record.addedNodes) if (node.nodeType === Node.ELEMENT_NODE) dirty.add(node);
      for (const node of record.removedNodes) if (OWN_STYLES.includes(node.id)) stylesGone = true;
    }
  }
  if (stylesGone) {
    applyText(lastSettings);
    insertPageStyle();
    fullScan = true;
  }
  if (fullScan || dirty.size) schedulePage();
}

// A video can get its size without any change to the page's elements.
function onMedia() {
  if (pageObserver) schedulePage();
}
document.addEventListener("loadedmetadata", onMedia, true);
document.addEventListener("play", onMedia, true);
if (window !== window.top) addEventListener("resize", onMedia);

function stopWatching() {
  pageObserver?.disconnect();
  pageObserver = null;
  dirty.clear();
  forgetShadows(true);
}

function insertPageStyle() {
  for (const [id, css, off] of [[PAGE_STYLE_ID, PAGE_CSS, false], [STILL_STYLE_ID, STILL_CSS, true]]) {
    // After an add-on update, an open tab still has the old version's sheet.
    const old = document.getElementById(id);
    if (old?.textContent === css) continue;
    old?.remove();
    const style = document.createElement("style");
    style.id = id;
    style.textContent = css;
    document.documentElement.appendChild(style);
    style.disabled = off;
  }
}

function applyPage(settings) {
  const on = settings.enabled && settings.pageOn;
  recolor = settings.textColor !== false;
  const style = document.getElementById(PAGE_STYLE_ID);
  if (!on) {
    stopWatching();
    style?.remove();
    document.getElementById(STILL_STYLE_ID)?.remove();
    clearPage();
    appMode = false;
    return;
  }
  insertPageStyle();
  if (!pageObserver) {
    // Sites often add a blur or shadow on scroll, or open a popup, by swapping a class.
    pageObserver = new MutationObserver(onMutations);
    pageObserver.observe(document.documentElement, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ["class", "open", ACTIVE_ATTR, RECOLOR_ATTR, ...MARKS],
    });
  }
  fullScan = true;
  schedulePage();
}

let lastSettings = null;

async function refreshText() {
  const settings = effectiveSettings(await loadSettings(), hostOf(pageUrl()));
  lastSettings = settings;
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
