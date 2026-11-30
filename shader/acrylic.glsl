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
uniform float minSize;
uniform float shades;

// A step and a half of slack: Firefox blends faint overlays (hover, separators) into a block.
// Keys have an even red value and acrylicfox-content.css makes video red odd,
// so video can never match.
bool isKey(vec3 c, vec3 k) {
    vec3 d = abs(c - k);
    return max(d.r, max(d.g, d.b)) <= 1.5 / 255.0 && mod(floor(c.r * 255.0 + 0.5), 2.0) < 0.5;
}

// Opacity for a pixel Dark Reader painted as page background, or -1.
// Dark Reader paints the main background exactly pageKey and derives darker
// surfaces and lighter cards by scaling it, so only scaled copies count.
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
    return mix(pageTint, cardTint, clamp((s - 1.0) / lift, 0.0, 1.0));
}

// content.js paints elements that had a coloured background in a tint key:
// green 6, red 40 + 4 steps per 30 degrees of hue, blue 30 for a solid
// original colour or 34 for a faint one. Returns the hue in turns, or -1.
float tintHue(vec3 c, out float strength) {
    vec3 v = floor(c * 255.0 + 0.5);
    if (v.g != 6.0)
        return -1.0;
    if (v.b == 30.0)
        strength = 1.0;
    else if (v.b == 34.0)
        strength = 0.5;
    else
        return -1.0;
    float i = (v.r - 40.0) / 4.0;
    if (i < 0.0 || i > 11.0 || fract(i) != 0.0)
        return -1.0;
    return i / 12.0;
}

vec3 hueColor(float h) {
    vec3 k = clamp(abs(fract(h + vec3(0.0, 2.0, 1.0) / 3.0) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
    return mix(vec3(1.0), k, 0.6) * 0.3;
}

bool pageAt(vec2 offset) {
    vec4 c = x_TextureOffset(offset);
    float strength;
    return c.a >= 0.999 && (pageOpacity(c.rgb) >= 0.0 || isKey(c.rgb, frostKey) || isKey(c.rgb, fieldKey) || tintHue(c.rgb, strength) >= 0.0);
}

void windowShader(inout vec4 color) {
    if (color.a < 0.999)
        return;

    float opacity;
    vec3 base;
    float grainAmount = grain;
    float hue;
    float strength;
    if (isKey(color.rgb, uiKey)) {
        base = uiKey;
        opacity = uiTint;
    } else if (isKey(color.rgb, panelKey)) {
        base = panelKey;
        opacity = panelTint;
    } else if (pageOn > 0.5 && (hue = tintHue(color.rgb, strength)) >= 0.0) {
        base = mix(pageKey, hueColor(hue), 0.6 * strength);
        opacity = mix(pageTint, cardTint, strength);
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
        if (minSize > 0.0) {
            float r = minSize * x_MonitorScale;
            int n = int(pageAt(vec2(r, 0.0))) + int(pageAt(vec2(-r, 0.0))) + int(pageAt(vec2(0.0, r))) + int(pageAt(vec2(0.0, -r)));
            if (n < 3)
                return;
        }
        base = color.rgb;
    } else {
        return;
    }

    float noise = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    color = vec4(clamp(base + noise * grainAmount * 0.12, 0.0, 1.0), 1.0) * opacity;
}
