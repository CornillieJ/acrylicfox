uniform vec3 uiKey;
uniform vec3 panelKey;
uniform vec3 pageKey;
uniform vec3 frostKey;
uniform vec3 fieldKey;
uniform float uiTint;
uniform float panelTint;
uniform float pageTint;
uniform float cardTint;
uniform float cardRange;
uniform float pageOn;
uniform float grain;
uniform float frost;
uniform float minSize;
uniform float shades;
uniform float dim;
uniform float brightness;

// A step and a half of slack: Firefox blends faint overlays (hover, separators) into a block.
// Keys have an even red value and acrylicfox-content.css makes video red odd,
// so video can never match.
bool isKey(vec3 c, vec3 k) {
    vec3 d = abs(c - k);
    return max(d.r, max(d.g, d.b)) <= 1.5 / 255.0 && mod(floor(c.r * 255.0 + 0.5), 2.0) < 0.5;
}

// The window's blur is the same everywhere, so higher layers look more frosted
// through a milky haze instead. It grows with the Frost slider and with each
// layer; the page itself gets only a trace.
vec3 layerHaze(vec3 base, float level) {
    return mix(base, vec3(0.78), frost * (0.08 + 0.42 * level));
}

// Grain rises with each layer: the page itself is the calmest, so surfaces on
// top read as separate panes. The slider sets the top of the range.
float layerGrain(float level) {
    return grain * (0.45 + 0.55 * level) + 0.25 * level;
}

// How far up the card shades a page pixel sits, from 0 (the page itself) to 1.
// content.js uses 3 even steps for nested cards; the 3rd reaches 1.
float cardLevel(vec3 c) {
    float lift = cardRange / (pageKey.b * 255.0);
    return clamp((c.b / pageKey.b - 1.0) / (lift * 0.75), 0.0, 1.0);
}

// Opacity for a pixel content.js painted as page background, or -1.
// The main background is exactly pageKey and cards are scaled copies of it,
// so only scaled copies count.
// `shades` narrows the accepted range towards the key itself, for videos and
// photos whose dark tones fall on the same line.
float pageOpacity(vec3 c) {
    float s = c.b / pageKey.b;
    float step = 1.0 / (pageKey.b * 255.0);
    float lift = cardRange * step;
    float below = max(0.5 * shades, step);
    float above = max(lift * shades, step);
    if (s < 1.0 - below || s > 1.0 + above || !isKey(c, pageKey * s))
        return -1.0;
    return mix(pageTint, cardTint, cardLevel(c));
}

// content.js paints elements that had a coloured background in a tint key:
// red 40 + 4 steps per 30 degrees of hue, green 6 + 4 per layer (0 for a
// coloured page background, 1 to 3 for surfaces on top), blue 30 for a solid
// original colour or 34 for a faint one.
// Each channel allows the same 1.5 steps of slack as isKey(). Returns the hue
// in turns, or -1.
float tintHue(vec3 c, out float strength, out float layer) {
    vec3 v = c * 255.0;
    float g = floor((v.g - 6.0) / 4.0 + 0.5);
    if (g < 0.0 || g > 3.0 || abs(v.g - 6.0 - 4.0 * g) > 1.5)
        return -1.0;
    if (abs(v.b - 30.0) <= 1.5)
        strength = 1.0;
    else if (abs(v.b - 34.0) <= 1.5)
        strength = 0.5;
    else
        return -1.0;
    float i = floor((v.r - 40.0) / 4.0 + 0.5);
    if (i < 0.0 || i > 11.0 || abs(v.r - 40.0 - 4.0 * i) > 1.5)
        return -1.0;
    layer = g;
    return i / 12.0;
}

vec3 hueColor(float h) {
    vec3 k = clamp(abs(fract(h + vec3(0.0, 2.0, 1.0) / 3.0) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
    return mix(vec3(1.0), k, 0.6) * 0.3;
}

bool pageAt(vec2 offset) {
    vec4 c = x_TextureOffset(offset);
    float strength;
    float layer;
    return c.a >= 0.999 && (pageOpacity(c.rgb) >= 0.0 || isKey(c.rgb, frostKey) || isKey(c.rgb, fieldKey) || tintHue(c.rgb, strength, layer) >= 0.0);
}

void windowShader(inout vec4 color) {
    if (color.a < 0.999)
        return;

    float opacity;
    vec3 base;
    float grainAmount = grain;
    float hue;
    float strength;
    float layer;
    // While a modal dims the page, everything but the modal itself darkens.
    bool dimmed = true;
    bool onPage = true;
    if (isKey(color.rgb, uiKey)) {
        base = uiKey;
        opacity = uiTint;
        dimmed = false;
        onPage = false;
    } else if (isKey(color.rgb, panelKey)) {
        base = panelKey;
        opacity = panelTint;
        dimmed = false;
        onPage = false;
    } else if (pageOn > 0.5 && (hue = tintHue(color.rgb, strength, layer)) >= 0.0) {
        float level = clamp(0.3 * layer + 0.15 * strength, 0.0, 1.0);
        base = mix(pageKey, hueColor(hue), 0.6 * strength);
        opacity = mix(pageTint, cardTint, level);
        grainAmount = layerGrain(level);
        base = layerHaze(base, level);
    } else if (pageOn > 0.5 && isKey(color.rgb, fieldKey)) {
        // content.js paints inputs and code in fieldKey: a darker, grainier
        // well, set apart from cards and popups, which go lighter.
        base = pageKey * 0.5;
        opacity = mix(pageTint, cardTint, 0.5);
        grainAmount = grain + 0.3;
    } else if (pageOn > 0.5 && isKey(color.rgb, frostKey)) {
        // content.js paints elements the site blurs behind in frostKey, so
        // they still read as a separate frosted pane once the page is glass.
        base = pageKey;
        opacity = pageTint;
        grainAmount = grain + 0.5;
    } else if (pageOn > 0.5) {
        opacity = pageOpacity(color.rgb);
        if (opacity < 0.0)
            return;
        // Backgrounds are flat; a photo or video only hits these colours in
        // scattered pixels, so a pixel needs most of its neighbours to match.
        // Matching both sides along any one line is enough: next to a letter the
        // line running along the stroke stays on background. Counting matches
        // instead left a solid copy of the text r away.
        if (minSize > 0.0) {
            float r = minSize * x_MonitorScale;
            float d = r * 0.7071;
            bool even = (pageAt(vec2(r, 0.0)) && pageAt(vec2(-r, 0.0)))
                     || (pageAt(vec2(0.0, r)) && pageAt(vec2(0.0, -r)))
                     || (pageAt(vec2(d, d)) && pageAt(vec2(-d, -d)))
                     || (pageAt(vec2(d, -d)) && pageAt(vec2(-d, d)));
            if (!even)
                return;
        }
        float level = cardLevel(color.rgb);
        base = layerHaze(color.rgb, level);
        grainAmount = layerGrain(level);
        // The popup key is exactly twice the page key.
        dimmed = color.b / pageKey.b < 1.95;
    } else {
        return;
    }

    if (dimmed && dim > 0.0) {
        base *= 1.0 - 0.55 * dim;
        opacity = mix(opacity, 1.0, 0.35 * dim);
    }

    float noise = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    color = vec4(clamp(base + noise * grainAmount * 0.12, 0.0, 1.0), 1.0) * opacity;
    // Brightness darkens the wallpaper behind the page: alpha covers more of
    // the backdrop while the glass adds no extra colour. Toolbar and menus
    // keep the full backdrop.
    if (onPage)
        color.a = opacity + (1.0 - opacity) * (1.0 - brightness);
}
