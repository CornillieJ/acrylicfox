import Quickshell
import Quickshell.Io
import QtQuick

// No UI: the controls live in the Firefox extension. Loading the plugin runs
// `acrylicfox setup`, which is idempotent and picks up plugin updates.
Item {
  id: root

  property var shell: null
  property var manifest: null
  property string homePath: Quickshell.env("HOME")
  readonly property string pluginDir: (manifest && manifest.__sourceDir) || (homePath + "/.config/omarchy/plugins/jeffrey.acrylicfox")
  readonly property string script: pluginDir + "/acrylicfox"
  readonly property string menuExtensionPath: homePath + "/.config/omarchy/extensions/omarchy-menu.jsonc"

  Component.onCompleted: setupProc.running = true

  // Mirrors the shell's own comment/trailing-comma stripping (see
  // MenuModel.js) so the parse check below sees exactly what the menu itself
  // will see.
  function stripJsonc(raw) {
    return String(raw || "")
      .replace(/^\s*\/\/[^\n]*(\n|$)/gm, "")
      .replace(/,(\s*[}\]])/g, "$1")
  }

  // Adds the "trigger.acrylicfox" row from the README to the user's menu
  // extension file the first time this service loads (keepLoaded means that's
  // as soon as the plugin is enabled). No-ops if the key is already there or
  // if the file doesn't round-trip through JSON.parse before and after the
  // edit, so an enable can never corrupt an existing menu customization.
  function installMenuTrigger(raw) {
    var key = "\"trigger.acrylicfox\""
    if (raw.indexOf(key) !== -1) return

    var trimmed = raw.replace(/\s+$/, "")
    if (trimmed.charAt(trimmed.length - 1) !== "}") return

    var existing
    try {
      existing = JSON.parse(root.stripJsonc(raw))
    } catch (e) {
      return
    }
    var hasEntries = existing && typeof existing === "object" && Object.keys(existing).length > 0

    var scriptPath = root.script.indexOf(root.homePath + "/") === 0
      ? "$HOME" + root.script.slice(root.homePath.length)
      : root.script
    var head = trimmed.slice(0, trimmed.length - 1)
    var block =
      "  \"trigger.acrylicfox\": {\n" +
      "    \"icon\": \"󰈹\",\n" +
      "    \"label\": \"Acrylicfox\",\n" +
      "    \"aliases\": [\"acrylicfox\", \"firefox glass\", \"acrylic firefox\"],\n" +
      "    \"description\": \"Check the Firefox glass setup\",\n" +
      "    \"action\": \"" + scriptPath + " status\"\n" +
      "  }\n"
    var newText = head + (hasEntries ? ",\n" : "\n") + block + "}\n"

    var after
    try {
      after = JSON.parse(root.stripJsonc(newText))
    } catch (e) {
      return
    }
    if (!after || !after["trigger.acrylicfox"]) return

    menuExtensionFile.setText(newText)
  }

  FileView {
    id: menuExtensionFile
    path: root.menuExtensionPath
    preload: true
    printErrors: false
    onLoaded: root.installMenuTrigger(text())
  }

  Process {
    id: setupProc
    command: [root.script, "setup"]
    stderr: StdioCollector { onStreamFinished: if (text) console.warn("acrylicfox:", text.trim()) }
  }
}
