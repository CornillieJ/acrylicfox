uniform vec3 uiKey;
uniform vec3 panelKey;
uniform vec3 pageKey;
uniform float uiTint;
uniform float panelTint;
uniform float pageTint;
uniform float cardTint;
uniform float cardRange;
uniform float pageOn;
uniform float grain;

// A step and a half of slack: Firefox blends faint overlays (hover, separators) into a block.
bool isKey(vec3 c, vec3 k) {
    vec3 d = abs(c - k);
    return max(d.r, max(d.g, d.b)) <= 1.5 / 255.0;
}

void windowShader(inout vec4 color) {
    if (color.a < 0.999)
        return;

    float opacity;
    vec3 base;
    if (isKey(color.rgb, uiKey)) {
        base = uiKey;
        opacity = uiTint;
    } else if (isKey(color.rgb, panelKey)) {
        base = panelKey;
        opacity = panelTint;
    } else if (pageOn > 0.5) {
        // Dark Reader paints the main page background exactly pageKey, darker
        // surfaces as pageKey scaled down, and cards a few steps lighter with
        // the same hue, so their channel spread grows with the lift.
        vec3 d = (color.rgb - pageKey) * 255.0;
        float lo = min(d.r, min(d.g, d.b));
        float hi = max(d.r, max(d.g, d.b));
        if (hi <= 1.5) {
            float s = color.b / pageKey.b;
            if (lo < -1.5 && (s < 0.3 || !isKey(color.rgb, pageKey * s)))
                return;
            opacity = pageTint;
        } else {
            if (lo < -1.5 || hi > cardRange + 1.5 || hi - lo > 2.0 + 0.6 * hi)
                return;
            opacity = mix(pageTint, cardTint, clamp(hi / max(cardRange, 1.0), 0.0, 1.0));
        }
        base = color.rgb;
    } else {
        return;
    }

    float noise = fract(sin(dot(floor(gl_FragCoord.xy), vec2(12.9898, 78.233))) * 43758.5453) - 0.5;
    color = vec4(clamp(base + noise * grain * 0.12, 0.0, 1.0), 1.0) * opacity;
}
