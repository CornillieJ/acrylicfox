# Acrylicfox

Frosted glass Firefox on [Omarchy](https://omarchy.org). The toolbar, tabs,
sidebar and menus become acrylic glass, and with one switch every web page does
too. Pages keep their structure and colours: cards, popups, inputs and coloured
panels each stay visibly different, as layers of glass. Sliders in a toolbar
popup change the look live, and any site can keep its own settings.

Acrylicfox has 2 parts, and you need both:

| Part | What it does |
|---|---|
| Omarchy plugin | Makes Firefox's window see-through. A Hyprland shader turns a few exact "key" colours into glass. |
| Firefox extension | Reads each page and paints its backgrounds in those key colours, adjusts text so it stays readable, and holds the settings. |

Firefox can't make its own window see-through, and Hyprland only sees pixels,
not what's on the page. The extension talks to the plugin through a small
native messaging helper that setup installs.

## Setup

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

Without a release (or to try your own changes): build the `.xpi` (see
[Building the extension](#building-the-extension)), open `about:debugging`,
click **This Firefox** > **Load Temporary Add-on**, and pick
`~/.config/omarchy/plugins/jeffrey.acrylicfox/acrylicfox.xpi`. Firefox forgets
a temporary add-on when it closes, so this has to be repeated after every
restart. **Reload** in `about:debugging` reads that same `.xpi` again, so
rebuild it after changing the extension.

### 3. Restart Firefox

Firefox reads the glass styles only at startup. After the restart the toolbar,
tabs and menus are glass.

### 4. Open a page

Page glass is on by default, so any web page now turns to glass. Reload pages
that were already open. To switch it off for a site, or everywhere, use
**Page glass** in the Acrylicfox popup.

Firefox doesn't let any extension run on its own pages or on
`addons.mozilla.org`, so those keep their normal look.

You don't need any other extension or custom CSS. Turn off other extensions
that recolour pages (dark mode extensions): they would fight over the same
colours.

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
| Page glass | Turn web pages into glass |
| Text colour | Lighten dark text and icons so they read on glass. Bright and colourful text always keeps its colour. Off leaves every text colour as the site made it |
| Page | How see-through the page itself is (0 is clear, 1 is solid) |
| Cards | How solid the top layer of cards gets. Each nested layer steps from Page towards this value |
| Min size | Page areas smaller than this (in pixels) stay solid, so stray pixels in photos and videos don't turn to glass. 0 turns the check off |
| Shades | How far from the page colour a shade may be and still count as glass. Lower keeps dark videos and photos solid; the card shades then stay solid too |
| Brightness | Darkens the wallpaper behind the page glass, for bright wallpapers. 1 leaves it as it is |
| Text shadow | A shadow behind page text: black behind light text, white behind dark text |
| Toolbar | How see-through tabs, toolbar and sidebar are |
| Menus | Same, for menus, popups and the address bar |
| Frost | How much the glass blurs what's behind it, and how milky each layer of cards gets |
| Grain | Noise on the glass. The page gets the least, each layer on top more |
| Domains | A list of domains that get no page glass (**Skip these**), or the only ones that do (**Only these**) |
| Reset | Back to the defaults (on **This site**: back to your current defaults) |

The toolbar icon turns blue on pages where page glass is on.

<details>
<summary><b>Domains</b></summary>

1 pattern per line. `*.example.com` covers `example.com` and every subdomain;
`example.com` alone covers only that exact host. A filtered domain gets no page
glass and looks as the site made it; the toolbar stays glass.

You can seed the list from your Omarchy config, so it's there on a new install.
Add this to `~/.config/acrylicfox/options.json`:

```json
"domainFilter": { "mode": "exclude", "patterns": ["*.example.com"] }
```

The extension takes it over the first time it starts, if you haven't set a
filter in the popup yet. After that the popup's list wins.

</details>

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
| Top switch in the Firefox popup | No glass, quick, no restart |
| **Page glass** off, or the site under **Domains** | That site looks as the site made it |
| **Off** in the Omarchy panel, or `acrylicfox disable` | Normal Firefox. Restart Firefox. **On** brings everything back |

Glass needs both the popup switch and the Omarchy plugin on. When the popup
switch is off, the Omarchy panel says so.

## How it works

Acrylicfox paints Firefox in a few exact "key" colours, and a Hyprland shader
turns pixels of exactly those colours into tinted, grainy glass. Everything
else (text, images, video) is drawn as normal.

The toolbar, tabs and menus get their keys from `chrome/acrylicfox.css`. On web
pages the extension does the painting:

| Key | Used for | How the shader draws it |
|---|---|---|
| Page `18, 14, 22` | The page background | The most see-through glass, least grain |
| Card shades (scaled copies of the page key) | Surfaces on top: cards, panels, boxes drawn by a border or shadow | Each nested layer more solid, grainier and milkier, up to 3 levels |
| Tints (12 hues, 2 strengths, by layer) | Coloured backgrounds | Glass in that hue |
| Field `6, 10, 20` | Visible inputs, text areas, code blocks | A darker, grainier well |
| Frost `16, 12, 26` | Panes the site blurs behind | Grainier glass; over a coloured surface it takes that colour |
| Popup (twice the page key) | Dialogs, popovers, cookie banners, fixed panels | The most solid glass |

<details>
<summary><b>What the extension does on each page</b></summary>

- **Reads the original colours.** It switches its own rules off for a moment,
  reads every element's background, text, border and icon colours, and
  switches them back on. That all happens in 1 step, so the page never shows
  half-changed. After a small change it only does this for the changed part.
- **Paints the backgrounds.** The page itself gets the page key, every other
  background turns transparent, and surfaces that stood out in the original
  get a card shade, tint, field or popup key.
- **Keeps text readable.** Text and icons that are dark get lighter (grey turns
  light grey, dark blue a lighter blue). Bright and colourful text keeps its
  exact colour.
- **Turns soft details into glass-friendly ones.** Shadows become a 2px edge,
  borders become 2px, grey gradients turn flat.
- **Dims behind modals.** While a dialog or a full-screen dimming layer is
  open, text and images behind it dim and the shader darkens the glass, while
  the modal stays bright.
- **Leaves media alone.** Video players and their controls keep their own
  look, black bars included. So do embedded players (YouTube, Vimeo and others
  in a frame), also before you press play. A canvas that fills most of the window (a game, a 3D scene) means the
  page gets no glass at all.
- **Keeps up with the page.** New elements and class changes are picked up
  within a moment: sooner when a scan is quick, at most about half a second. Animated backgrounds are read again while they run.

</details>

<details>
<summary><b>Why the shader can tell keys from other pixels</b></summary>

The shader accepts only exact key colours, with 1.5 steps (out of 255) of
slack. Page pixels also need at least 3 of their 4 neighbours (**Min size**
pixels away) to match, because backgrounds are flat and photos only hit these
colours in scattered pixels.

Videos never turn to glass. Every key has an even red value, and
`acrylicfox-content.css` puts a filter on every video that makes its red value
odd (1 step out of 255, which you can't see). The shader only accepts even
red, so no video frame can match a key, however dark the scene.

The page key is a little warmer than the toolbar keys, so a page can't turn to
glass while page glass is off.

</details>

The extension sends the active tab's settings through the native messaging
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

- Is **Page glass** on for this site? Check the popup's **This site** settings.
- Is the site listed under **Domains**? The popup says so under the site name.
- Is it a local file (`file://`)? Firefox doesn't let the extension into local
  files. Serve the folder instead, for example
  `python3 -m http.server 8799 --bind 127.0.0.1`, and open
  `http://127.0.0.1:8799/`.
- Does the page fill the window with a canvas (a game, a 3D scene)? Those
  get no glass on purpose.

**Text is hard to read.** Check that **Text colour** is on, and raise **Text
shadow** or lower **Brightness** for a bright wallpaper.

**Part of a page turns into a dark red or maroon block.** That's a key colour
the shader didn't recognise, usually because the site blends it (a filter,
lowered opacity or a blend mode the extension missed). Open an issue with the
site's address.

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

- Elements inside Shadow DOM (some web components) keep the site's own look:
  the extension doesn't look inside them.
- Behind a modal, gradient text shows as plain dimmed text.
- Dark images containing exactly a key colour can show tiny glass specks; the
  grain hides most of them.
- Firefox web apps (`FFPWA-*` windows) aren't touched.

## Test page

`test/elements.html` has cards nested 4 deep, every hue, forms, code, tables,
popups, a modal, a dimming layer, animated backgrounds and other edge cases,
each with a line saying what to expect. Serve it as described under
[Troubleshooting](#troubleshooting), since local files don't get page glass.

## Uninstall

```bash
~/.config/omarchy/plugins/jeffrey.acrylicfox/acrylicfox uninstall
```

This removes the plugin, the glass, the Hyprland hook lines, the Firefox
profile changes, the native messaging manifest, the menu entry and the options
file. Remove the extension from `about:addons` yourself, and restart Firefox.

## Files it creates

| Path | What |
|---|---|
| `<profile>/chrome/acrylicfox.css`, `acrylicfox-content.css` | Glass styles |
| `~/.mozilla/native-messaging-hosts/acrylicfox.json` | Lets the extension start the helper |
| `~/.config/acrylicfox/options.json` | Options from the Omarchy panel, and the optional domain filter seed |
| `~/.local/state/acrylicfox/last.json` | Last applied settings, for re-applying after a reload |
| `~/.local/state/acrylicfox/disabled` | Present while Acrylicfox is turned off |
| `$XDG_RUNTIME_DIR/acrylicfox/` | Per-session window state and lock |

## Building the extension

```bash
cd extension
zip -r -FS ../acrylicfox.xpi . -x ".*"
```

Release builds are signed on addons.mozilla.org as a self-distributed add-on.

## Credits

- [Hypr-DarkWindow](https://github.com/micha4w/Hypr-DarkWindow) by micha4w (MIT)

## License

MIT
