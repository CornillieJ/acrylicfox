# Acrylicfox

Frosted glass Firefox on [Omarchy](https://omarchy.org). The toolbar, tabs,
sidebar and menus become acrylic glass, and with one switch the background of
the page you're reading does too. Sliders in a toolbar popup change the look
live, and any site can keep its own settings.

## Install

Acrylicfox uses the Hyprland plugin that [Alpha Black](https://github.com/CornillieJ/omarchy-alpha-black)
builds, so install that first:

```bash
omarchy plugin add https://github.com/CornillieJ/omarchy-alpha-black.git --enable
omarchy plugin add https://github.com/CornillieJ/acrylicfox.git --enable
```

Then:

1. Install the Firefox extension: open the `.xpi` from the
   [latest release](https://github.com/CornillieJ/acrylicfox/releases/latest)
   in Firefox.
2. Restart Firefox, so it loads the glass styles.

Page glass also needs [Dark Reader](https://darkreader.org/). In Dark Reader:

- Mode: **Dynamic**
- Background colour (dark scheme): **`#120e16`**
- **Detect dark theme**: off, so sites that are already dark get mapped too

Firefox's own interface works without Dark Reader.

Dynamic keeps cards and panels as slightly more solid glass. If a site with its
own dark theme (YouTube, for example) keeps a solid background, either switch
that site to its light theme or use Dark Reader's **Static** mode with the same
background colour. Static paints every background exactly `#120e16`, so nearly
everything turns to glass, at the cost of the card shading.

## Use

Click the Acrylicfox button in the Firefox toolbar.

| Control | What it does |
|---|---|
| Top switch | Glass on or off for all of Firefox, on every site |
| Default / This site | **This site** remembers the settings below for the current site only. **Default** drops them and goes back to your defaults |
| Page glass | Turn page backgrounds into glass |
| Page | How see-through the page background is (0 is clear, 1 is solid) |
| Cards | Same, for the lighter boxes and panels on a page |
| Toolbar | Same, for tabs, toolbar and sidebar |
| Menus | Same, for menus, popups and the address bar |
| Frost | How much the glass blurs what's behind it |
| Grain | Noise on the glass |
| Reset | Back to the defaults (on **This site**: back to your current defaults) |

The toolbar icon turns blue on pages where page glass is on.

## Turning it off

| How | What you get |
|---|---|
| Top switch in the popup | No glass, but Firefox keeps the dark key colours. Quick, no restart |
| **Acrylicfox** in the Omarchy menu, or `acrylicfox toggle` | Normal Firefox: the glass is removed, the styles leave your profile and the extension stops applying anything. Restart Firefox. Run it again to turn everything back on |

`acrylicfox status` shows what's installed and whether it's on.

## How it works

Acrylicfox paints Firefox in a few exact "key" colours and a Hyprland shader
turns pixels of exactly those colours into tinted, grainy glass. Everything
else (text, images, video) is untouched.

| Key | Colour | Painted by |
|---|---|---|
| Interface | `12, 13, 19` | `chrome/acrylicfox.css` (toolbar, tabs, sidebar) |
| Menus | `8, 9, 14` | `chrome/acrylicfox.css` (menus, popups, address bar) |
| Page | `18, 14, 22` | Dark Reader's background colour |

Dark Reader rewrites every page's colours and lands the main background on
exactly the colour you give it, which is why page glass works on most sites
without tuning. Lighter cards and darker surfaces it derives from that colour
are picked up too. The page key is deliberately a little warmer than the
interface keys: Dark Reader's darker shades of it never land on an interface
key, so pages can't turn to glass while page glass is off.

The extension sends the active tab's settings through a native messaging
helper to `acrylicfox apply`, which applies the shader to every Firefox window.

## What's unusual in here

**It edits your Hyprland config.** Hypr-DarkWindow only registers shaders while
the config is read, so setup appends 2 lines to `~/.config/hypr/hyprland.lua`:

```lua
-- acrylicfox: registers the Firefox glass shader
pcall(dofile, os.getenv("HOME") .. "/.config/omarchy/plugins/jeffrey.acrylicfox/hypr/acrylicfox.lua")
```

The hook does nothing until Hypr-DarkWindow is loaded, and `pcall` keeps a
missing plugin folder from breaking your config. Uninstall removes exactly
these lines.

**It edits your Firefox profile.** Setup copies `acrylicfox.css` and
`acrylicfox-content.css` into the default profile's `chrome/` folder, adds an
`@import` line to the top of `userChrome.css` and `userContent.css`, and turns
on `toolkit.legacyUserProfileCustomizations.stylesheets` in `user.js`. Your own
rules in those files stay. Set `ACRYLICFOX_PROFILE=/path/to/profile` to target
another profile.

**It writes to `~/.mozilla` even if your profiles are in `~/.config/mozilla`.**
Firefox still reads native messaging manifests from
`~/.mozilla/native-messaging-hosts`. A `~/.mozilla` folder without a `firefox`
folder in it doesn't move your profiles.

**The shader is per window, not per tab.** With 2 Firefox windows open, both
get the settings of the site you're looking at in the focused one.

**A Hyprland reload clears the glass.** The hook notices the reload and applies
the last settings again by itself, so this should only show as a short flicker.

## Limits

- Sites Dark Reader handles badly, and canvas-drawn pages (Google Docs, Figma),
  stay solid. That's the intended failure: a page never becomes less readable.
- Dark images containing exactly the page colour can show tiny glass specks;
  the grain hides most of them.
- Firefox web apps (`FFPWA-*` windows) aren't touched.

## Uninstall

```bash
~/.config/omarchy/plugins/jeffrey.acrylicfox/acrylicfox uninstall
```

This removes the plugin, the glass, the Hyprland hook lines, the Firefox
profile changes, the native messaging manifest and the menu entry. Remove the
extension from `about:addons` yourself, and restart Firefox.

## Files it creates

| Path | What |
|---|---|
| `<profile>/chrome/acrylicfox.css`, `acrylicfox-content.css` | Glass styles |
| `~/.mozilla/native-messaging-hosts/acrylicfox.json` | Lets the extension start the helper |
| `~/.local/state/acrylicfox/last.json` | Last applied settings, for re-applying after a reload |
| `$XDG_RUNTIME_DIR/acrylicfox/` | Per-session window state and lock |

## Building the extension

```bash
cd extension
zip -r -FS ../acrylicfox.xpi . -x ".*"
```

Release builds are signed on addons.mozilla.org as a self-distributed add-on.
For development, load `extension/manifest.json` from `about:debugging` >
This Firefox > Load Temporary Add-on.

## Credits

- [Hypr-DarkWindow](https://github.com/micha4w/Hypr-DarkWindow) by micha4w (MIT)
- [Dark Reader](https://github.com/darkreader/darkreader), which does the hard
  part of page glass

## License

MIT
