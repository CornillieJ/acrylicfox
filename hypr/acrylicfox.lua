-- Shaders can only be registered while the config is read, so `acrylicfox`
-- loads Hypr-DarkWindow and reloads once to get here.
if hl.plugin.darkwindow == nil then
  return
end

local home = os.getenv("HOME")
local plugin = home .. "/.config/omarchy/plugins/jeffrey.acrylicfox"

hl.plugin.darkwindow.load_shader("foxAcrylic", {
  path = plugin .. "/shader/acrylic.glsl",
  introduces_transparency = true,
  args = {
    uiKey = { 12 / 255, 13 / 255, 19 / 255 },
    panelKey = { 8 / 255, 9 / 255, 14 / 255 },
    pageKey = { 18 / 255, 14 / 255, 22 / 255 },
    frostKey = { 16 / 255, 12 / 255, 26 / 255 },
    fieldKey = { 6 / 255, 10 / 255, 20 / 255 },
    uiTint = 0.5,
    panelTint = 0.8,
    pageTint = 0.6,
    cardTint = 0.85,
    cardRange = 26,
    pageOn = 0,
    grain = 0.5,
    frost = 0.3,
    dim = 0,
    brightness = 1,
    minSize = 3,
    shades = 1,
  },
})

-- A reload drops every window's shader: the stamp makes `acrylicfox` forget
-- what it applied, and the background sync applies it again.
pcall(function()
  local dir = os.getenv("XDG_RUNTIME_DIR") .. "/acrylicfox"
  os.execute("mkdir -p '" .. dir .. "'")
  local f = io.open(dir .. "/config-load", "w")
  f:write(tostring(os.time()) .. "-" .. tostring(math.random(1, 1000000000)) .. "\n")
  f:close()
  os.execute("setsid -f '" .. plugin .. "/acrylicfox' sync >/dev/null 2>&1")
end)
