# AMO listing

Text to paste into the addons.mozilla.org listing form. Upload `icon-128.png`
as the listing icon.

## Name

Acrylicfox

## Summary

Frosted glass Firefox for Omarchy on Linux. The toolbar, tabs and menus turn
into acrylic glass, and web pages become layers of glass that keep their
structure and colours. Needs the Acrylicfox Omarchy plugin.

## Description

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
shader. Install the Omarchy plugin first, as described at
https://github.com/CornillieJ/acrylicfox. Without it, the extension can still
darken pages but the window stays solid.

<b>Privacy</b>
No data leaves your browser. The extension doesn't contact any website; it
only sends its slider values to the local helper the Omarchy plugin installs.

## Categories

Appearance

## Tags

dark mode, theme, transparency, linux, appearance

## Support site

https://github.com/CornillieJ/acrylicfox/issues

## Homepage

https://github.com/CornillieJ/acrylicfox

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
