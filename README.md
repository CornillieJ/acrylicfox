# Acrylicfox

Frosted glass Firefox on [Omarchy](https://omarchy.org). The toolbar, tabs,
sidebar and menus become acrylic glass, and with one switch the background of
the page you're reading does too. Sliders in a toolbar popup change the look
live, and any site can keep its own settings.

## Setup

There are 5 steps. Steps 1 to 3 give you a glass toolbar, tabs and menus.
Steps 4 and 5 add glass page backgrounds.

### 1. Install the Omarchy plugins

Acrylicfox uses the Hyprland plugin that [Alpha Black](https://github.com/CornillieJ/omarchy-alpha-black)
builds, so install Alpha Black first:

```bash
omarchy plugin add https://github.com/CornillieJ/omarchy-alpha-black.git --enable
omarchy plugin add https://github.com/CornillieJ/acrylicfox.git --enable
```

If the Omarchy shell was already running, restart it once so it picks up the
new plugin (without that, the Acrylicfox panel doesn't open):

```bash
omarchy restart shell
```

Enabling Acrylicfox runs `acrylicfox setup` by itself. It adds the glass styles
to your default Firefox profile, the native messaging helper and the Hyprland
hook (see [What's unusual in here](#whats-unusual-in-here)). You can run it
again by hand at any time; it only changes what's missing.

### 2. Install the Firefox extension

Open the `.xpi` from the
[latest release](https://github.com/CornillieJ/acrylicfox/releases/latest) in
Firefox and accept the prompt.

Without a release (or to try your own changes): open `about:debugging`, click
**This Firefox** > **Load Temporary Add-on**, and pick
`~/.config/omarchy/plugins/jeffrey.acrylicfox/extension/manifest.json`. Firefox
forgets a temporary add-on when it closes, so this has to be repeated after
every restart.

### 3. Restart Firefox

Firefox reads the glass styles only at startup. After the restart the toolbar,
tabs and menus are glass.

### 4. Set up Dark Reader

Page glass works by having [Dark Reader](https://darkreader.org/) paint every
page background in 1 exact colour, `#120e16`. That's an ordinary dark
background, so Dark Reader keeps working normally when Acrylicfox is off.

You need these 3 settings:

| Setting | Value | Why |
|---|---|---|
| Theme generation mode | **Static** (recommended) or Dynamic | See below |
| Background colour (dark mode) | **`#120e16`** | The colour the shader turns into glass |
| Detect dark theme | **Off** | So sites with their own dark theme get recoloured too |

**Static or Dynamic.** Static paints every background exactly `#120e16`, so
nearly every page turns to glass, YouTube included. Dynamic recolours more
carefully and keeps cards as slightly more solid glass, but leaves the
backgrounds of some sites that have their own dark theme (YouTube's main area,
for example) untouched.

Dark Reader has 2 popup layouts, and the older one has no background colour
picker. Use whichever of these fits yours.

<details>
<summary><b>Newer layout</b> (has a "See all options" link)</summary>

1. Dark Reader popup > **See all options**.
2. Check that the dropdown at the top says **Theme for all websites**.
3. Mode: **Dark**.
4. **Colors** > **Background**: `#120e16`.
5. Set the theme generation mode to **Static**.
6. Dark Reader settings > **General**: turn **Detect dark theme** off.

</details>

<details>
<summary><b>Older layout</b> (tabs Filter / Site list / More), or if you can't find a setting</summary>

This sets all 3 settings from Dark Reader's own page:

1. Open `about:debugging` > **This Firefox**, find Dark Reader and copy its
   **Internal UUID**.
2. Open `moz-extension://<that UUID>/ui/popup/index.html` in a new tab.
3. Press **F12**, open **Console**, paste this and press Enter. If Firefox asks,
   type `allow pasting` first.

   ```js
   chrome.runtime.sendMessage({type: "ui-bg-set-theme", data: {darkSchemeBackgroundColor: "#120e16", mode: 1, engine: "staticTheme"}});
   chrome.runtime.sendMessage({type: "ui-bg-change-settings", data: {detectDarkTheme: false}});
   ```

   For Dynamic, use `engine: "dynamicTheme"` instead.
4. Check it with:

   ```js
   chrome.storage.sync.get(null, v => console.log(v.theme.darkSchemeBackgroundColor, v.theme.engine, v.detectDarkTheme))
   ```

   It should print `#120e16 staticTheme false`.
5. Reload the tabs you have open.

</details>

<details>
<summary><b>Static theme CSS</b> (for sites Static mode misses, YouTube included)</summary>

Paste this into Dark Reader's static theme CSS for the site:

```css
*{
  isolation: auto;
  background-color: #120e16;
  color: white !important;
  --yt-spec-base-background: #120e16!important;
  --yt-spec-raised-background: #120e16 !important;
  --yt-spec-menu-background: #120e16 !important;
}
html, body, html[dark]{
  isolation: auto;
  background-color: #120e16 !important;
  background: #120e16 !important;
}
body::before{
  width: 100%;
  height: 100%;
  background-color: #120e16 !important;
  background: #120e16 !important;
}
.nav{
  box-shadow: 0 2px 2px #000 !important;
}
card, .card, article, aside{
  box-shadow: inset 0 0 0 2px black !important;
}
div, article, aside, content, #content, header, nav, button{
  background-color: transparent !important;
  border-color: transparent !important;
}
div::before,
div::after {
  background-color: #120e16 !important;
  backdrop-filter: none !important;
}

#text, p, h1, h2, h3, h4, h5, h6, small, span, strong, b, a, .label, button {
  color: white !important;
  background-color: transparent !important;
}
button{
  border-color: white !important;
}
```

On YouTube, also turn off Ambient mode (player gear icon). It paints a blurred
copy of the video on a canvas around the player, which no CSS rule reaches.

</details>

Sites you've switched off in Dark Reader don't get page glass. That's on
purpose: it's the way to keep a site exactly as it is.

### 5. Turn page glass on

Click the Acrylicfox button in the Firefox toolbar and turn **Page glass** on.
Reload the page if it doesn't change.

### Check

```bash
~/.config/omarchy/plugins/jeffrey.acrylicfox/acrylicfox status
```

Every line should say `yes`.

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
| Min size | Page areas smaller than this (in pixels) stay solid, so stray pixels in photos and videos don't turn to glass. Higher also leaves a thin solid edge around text. 0 turns the check off |
| Shades | How far from the page colour a shade may be and still count as page. Lower keeps dark videos and photos solid, but Dark Reader's lighter cards and darker panels then stay solid too. With Static mode, 0 still keeps the page background glass |
| Text shadow | A shadow behind page text, so it stays readable over the glass: black behind light text, white behind dark text. Only while page glass is on |
| Frost | How much the glass blurs what's behind it |
| Grain | Noise on the glass |
| Reset | Back to the defaults (on **This site**: back to your current defaults) |

The toolbar icon turns blue on pages where page glass is on.

## The Omarchy panel

**Acrylicfox** in the Omarchy menu (or `acrylicfox panel`) opens a small panel:

| Control | What it does |
|---|---|
| **On** / **Off** (Space) | Off gives you normal Firefox: the glass is removed, the styles leave your profile and the extension stops applying anything. Restart Firefox after switching. |
| **Window border** (B) | Keep Firefox's Hyprland border and shadow while it is glass. Off by default, so the glass runs to the window edge. |

Enter or Escape closes it. The same switches work from a terminal:
`acrylicfox enable`, `acrylicfox disable`, `acrylicfox toggle` and
`acrylicfox option keepBorder true|false`. Options are kept in
`~/.config/acrylicfox/options.json`.

## Turning it off

| How | What you get |
|---|---|
| Top switch in the Firefox popup | No glass, but Firefox keeps the dark key colours. Quick, no restart |
| **Off** in the Omarchy panel, or `acrylicfox disable` | Normal Firefox. Restart Firefox. **On** brings everything back |

Glass needs both switches on. When the popup switch is off, the Omarchy
panel says so.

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

Dark Reader paints the main page background exactly the page key. In Dynamic
mode it also derives darker surfaces and lighter cards by scaling that colour
(Wikipedia's cards are exactly 1.5 times the key), so the shader accepts only
exact scaled copies of the key, from half to about twice as bright. A pixel
also needs at least 3 of its 4 neighbours (**Min size** pixels away, 3 by
default) to match, because
backgrounds are flat and photos or video only hit these colours in scattered
pixels.

Videos never turn to glass. Every key has an even red value, and
`acrylicfox-content.css` puts a filter on every video that makes its red value
odd (1 step out of 255, which you can't see). The shader only accepts even
red, so no video frame can match a key, however dark the scene. The same
rule means a Dark Reader shade with an odd red value stays solid; in Static
mode that doesn't come up.

The page key is deliberately a little warmer than the interface keys: Dark
Reader's darker shades of it never land on an interface key, so pages can't
turn to glass while page glass is off.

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

**It removes the window border.** While a Firefox window is glass, its
Hyprland border and shadow are off, so the glass runs to the window edge.
Turning the glass off brings back your theme's border. **Window border** in the
Omarchy panel keeps it.

**The shader is per window, not per tab.** With 2 Firefox windows open, both
get the settings of the site you're looking at in the focused one.

**A Hyprland reload clears the glass.** The hook notices the reload and applies
the last settings again by itself, so this should only show as a short flicker.

## Troubleshooting

**Nothing is glass.** Run `acrylicfox status`. Then check that you restarted
Firefox after setup, that the extension is loaded (`about:addons`), and that
Alpha Black is installed. The first use after a Hyprland update rebuilds the
Hyprland plugin, which takes under a minute.

**The toolbar is glass, but a page isn't.**

- Is Dark Reader on for that site? Check its popup.
- Does the site use its own dark theme? Use Static mode (step 4), or switch the
  site to its light theme and let Dark Reader darken it.
- Is page glass on for this site? Check the popup's **This site** settings.

**Part of a page is glass that shouldn't be.** That part happens to use an
exact scaled copy of `#120e16`. Turn page glass off for that site with
**This site** in the popup, and open an issue with the site's address.

**A sidebar extension stays solid** (Sidebery, Tree Style Tab). Extensions
paint their own panels. Set their background to `rgb(12, 13, 19)` in the
extension's own custom CSS setting, and they become glass like the toolbar.

<details>
<summary><b>Sidebery 5</b></summary>

Sidebery settings > **Styles editor** > **Sidebar**, paste:

```css
#root.root {--ctx-menu-bg: #0c0d13;}
#root.root {--popup-bg: #0c0d13;}
#root.root {--tabs-normal-bg: #0c0d12;}

#root.root {
  --s-frame-bg: #0c0d13 !important;
  --s-toolbar-bg: #0c0d13 !important;
  --s-popup-bg: #08090e !important;
}
html, body {
  background-color: #0c0d13 !important;
  text-shadow: 1px 1px 1px black;
}
```

`#0c0d13` is the interface key, so the sidebar turns to glass. Tabs use
`#0c0d12`, 1 step off the key, so they stay a little solid and their titles
are easier to read. The text shadow helps with that too. The active tab
keeps Sidebery's own highlight.

</details>

**The glass flickers off for a moment.** A Hyprland config reload clears every
window's shader. Acrylicfox applies it again by itself.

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
profile changes, the native messaging manifest, the menu entry and the options
file. Remove the
extension from `about:addons` yourself, and restart Firefox.

## Files it creates

| Path | What |
|---|---|
| `<profile>/chrome/acrylicfox.css`, `acrylicfox-content.css` | Glass styles |
| `~/.mozilla/native-messaging-hosts/acrylicfox.json` | Lets the extension start the helper |
| `~/.config/acrylicfox/options.json` | Options from the Omarchy panel |
| `~/.local/state/acrylicfox/last.json` | Last applied settings, for re-applying after a reload |
| `~/.local/state/acrylicfox/disabled` | Present while Acrylicfox is turned off |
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
