# AMO listing

Text to paste into the addons.mozilla.org listing form. Upload `icon-128.png`
as the listing icon and the files in `screenshots/` as screenshots.

`OMARCHY_PLUGIN_LINK` below is a placeholder: replace it with the Omarchy
plugin's page once that's published.

## Name

Acrylicfox

## Summary

Companion to the Acrylicfox Omarchy plugin, which it needs. Turns Firefox into
frosted acrylic glass on Omarchy (Linux): toolbar, tabs, menus and web pages,
as layers of glass that keep each site's structure and colours.

## Description

<b>This is a companion add-on for the Acrylicfox Omarchy plugin: the glass
itself only works with that plugin installed.</b> Install it first:
OMARCHY_PLUGIN_LINK

Acrylicfox turns Firefox into frosted acrylic glass on Omarchy (Hyprland). The
toolbar, tabs, sidebar and menus become glass, and with one switch so does
every web page.

<b>Pages keep their look</b>
<ul>
<li>Cards and panels stay visible as layers: each one a little more solid and grainy than the one below</li>
<li>Coloured backgrounds become glass in their own colour</li>
<li>Inputs and code blocks get their own darker glass</li>
<li>Dark text and icons are lightened, bright and colourful text keeps its colour</li>
<li>Dialogs dim the page behind them</li>
<li>Videos and full-screen canvas apps (games, 3D) stay as they are</li>
</ul>

<b>Tune it per site</b>
Sliders for how see-through the page, cards, toolbar and menus are, plus
frost, grain, text shadow and wallpaper brightness. Any site can keep its own
settings, and a domain list skips page glass where you don't want it.

<b>Requirements</b>
Acrylicfox is half of a desktop theme: the glass itself comes from a Hyprland
shader in the Acrylicfox Omarchy plugin (OMARCHY_PLUGIN_LINK). Without it, the
extension can still darken pages, but the window stays solid.

<b>Privacy</b>
No data leaves your browser. The extension doesn't contact any website; it
only sends its slider values to the local helper the Omarchy plugin installs.

## Screenshot captions

| File | Caption |
|---|---|
| `screenshots/1-wikipedia.png` | A light site as glass: the contents, article and infobox each stay a separate layer |
| `screenshots/2-github.png` | GitHub's dark theme as glass, with tags and buttons keeping their colour |
| `screenshots/3-mdn.png` | Documentation with code examples: code blocks get their own darker glass |

## Categories

Appearance

## Tags

dark mode, theme, transparency, linux, appearance

## Support site

https://github.com/CornillieJ/acrylicfox/issues

## Homepage

https://github.com/CornillieJ/acrylicfox

## Version notes (1.0.2)

- Tabs that were open during an add-on update now get the new styles without
  a refresh.

## Version notes (1.0.1)

- Hovering, opening menus and other small changes react much faster on big
  pages like YouTube: only the changed part is restyled, not the whole page.
- New parts of a page get their glass sooner.

## Version notes (1.0.0)

- Embedded video players (YouTube, Vimeo and others in a frame) stay solid,
  with their black bars and start screen.
- Players that keep their video in a shadow root are recognised too.
- Play, pause and hover on a video no longer make the page hang for a moment.

## Version notes (0.3.2)

- Overlays drawn with ::before or ::after that have no background (a ring
  around a card, for example) stay see-through instead of hiding their card.

## Version notes (0.3.1)

- Page glass is now on by default, so a fresh install works right away.
- Colour changes on a page no longer flicker: background and colour fades
  switch at once, so they never pass through colours the glass can't match.

## Version notes (0.3.0)

Page glass no longer needs Dark Reader or custom CSS: Acrylicfox now darkens
and recolours pages itself.
- Cards, panels and popups stay visible as layers of glass, each a little more
  solid and grainy than the one below.
- Coloured backgrounds become tinted glass in their own colour.
- Inputs and code blocks get their own darker glass.
- Dark text and icons are lightened; bright and colourful text keeps its colour
  (new "Text colour" switch).
- Modals dim the page behind them.
- New "Brightness" slider darkens a bright wallpaper behind the page.
- New "Domains" list to skip page glass on chosen sites, or use it only there.
- Video players and full-screen canvas apps are left as they are.
- Works with single-page apps that rebuild the page on navigation.
- New icon.

## Notes to Reviewer

No account or login is needed; the add-on doesn't contact any website.

The add-on is half of a desktop theme for Omarchy (Linux, Hyprland). The other
half is a native messaging host (`acrylicfox`), installed by the Omarchy plugin
at https://github.com/CornillieJ/acrylicfox, which applies a compositor shader
that makes the Firefox window translucent. nativeMessaging only sends the
current slider values to that host.

Without the host, the content script still works and can be tested: turn on
"Page glass" in the toolbar popup, and pages get repainted in dark key colours
with lightened text. The glass effect itself needs Hyprland.

`tabs` is used to read the active tab's address, for per-site settings.
`storage` keeps the settings. No data leaves the browser.
