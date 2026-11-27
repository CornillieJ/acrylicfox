import Quickshell
import Quickshell.Io
import Quickshell.Wayland
import QtQuick
import qs.Commons
import qs.Ui

// The glass look itself is set from the Firefox extension; this panel only
// turns Acrylicfox on or off and holds the desktop-side options.
Item {
  id: root

  property var shell: null
  property var manifest: null
  property string homePath: Quickshell.env("HOME")
  readonly property string pluginId: (manifest && manifest.id) || "jeffrey.acrylicfox"
  readonly property string pluginDir: (manifest && manifest.__sourceDir) || (homePath + "/.config/omarchy/plugins/jeffrey.acrylicfox")
  readonly property string script: pluginDir + "/acrylicfox"
  readonly property string menuExtensionPath: homePath + "/.config/omarchy/extensions/omarchy-menu.jsonc"

  property bool opened: false
  property bool enabled: true
  property bool keepBorder: false
  property bool changedPower: false
  property bool glassOn: true
  property bool appliedEnabled: true

  property color background: Color.menu.background
  property color foreground: Color.menu.text
  property color border: Color.menu.border
  property var borderSpec: Border.surfaceSpec("menu", "border", border, Math.max(1, Style.space(2)))
  readonly property int cornerRadius: Style.cornerRadius
  property string fontFamily: Style.font.menuFamily
  property int contentMargin: Style.spacing.panelPadding
  property int contentSpacing: Style.spacing.md

  Component.onCompleted: setupProc.running = true

  function open(payload) {
    var args = {}
    try { args = JSON.parse(payload || "{}") || {} } catch (e) { args = {} }
    root.enabled = args.enabled !== false
    root.appliedEnabled = root.enabled
    root.glassOn = args.glassOn !== false
    root.keepBorder = args.keepBorder === true
    root.changedPower = false
    root.opened = true
    Qt.callLater(function() { keyCatcher.forceActiveFocus() })
  }

  function close() {
    root.opened = false
  }

  function dismiss() {
    root.opened = false
    if (root.shell && typeof root.shell.hide === "function")
      root.shell.hide(root.pluginId)
  }

  function toggle() {
    if (root.opened) root.dismiss()
  }

  function run(args) {
    var proc = runner.createObject(root, { command: [root.script].concat(args) })
    proc.running = true
  }

  function setEnabled(value) {
    if (root.enabled === value) return
    root.enabled = value
    root.changedPower = true
    root.syncPower()
  }

  // Enable and disable each take a moment; running them one at a time and
  // always ending on the last choice keeps quick presses from landing out of order.
  function syncPower() {
    if (powerProc.running || root.appliedEnabled === root.enabled) return
    root.appliedEnabled = root.enabled
    powerProc.command = [root.script, root.enabled ? "enable" : "disable"]
    powerProc.running = true
  }

  function setKeepBorder(value) {
    if (root.keepBorder === value) return
    root.keepBorder = value
    root.run(["option", "keepBorder", value ? "true" : "false"])
  }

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
      "    \"description\": \"Turn Firefox glass on or off, and its options\",\n" +
      "    \"action\": \"" + scriptPath + " panel\"\n" +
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

  Process {
    id: powerProc
    onExited: root.syncPower()
  }

  Component {
    id: runner
    Process {
      onExited: destroy()
    }
  }

  PanelWindow {
    id: panel
    visible: root.opened
    anchors { top: true; bottom: true; left: true; right: true }
    color: "transparent"
    WlrLayershell.namespace: "omarchy-acrylicfox"
    WlrLayershell.layer: WlrLayer.Overlay
    WlrLayershell.keyboardFocus: WlrKeyboardFocus.Exclusive
    exclusionMode: ExclusionMode.Ignore

    MouseArea {
      anchors.fill: parent
      onClicked: root.dismiss()
    }

    BorderSurface {
      id: card
      width: Math.min(Style.space(420), panel.width - Style.gapsOut * 2)
      height: content.implicitHeight + card.contentTopInset + card.contentBottomInset
      radius: root.cornerRadius
      anchors.horizontalCenter: parent.horizontalCenter
      anchors.bottom: parent.bottom
      anchors.bottomMargin: Style.space(80)
      color: root.background
      borderSpec: root.borderSpec
      padding: root.contentMargin

      MouseArea { anchors.fill: parent; onClicked: {} }

      Item {
        id: keyCatcher
        anchors.fill: parent
        focus: true
        Keys.onPressed: function(event) {
          if (event.key === Qt.Key_Escape || event.key === Qt.Key_Return || event.key === Qt.Key_Enter) {
            root.dismiss()
            event.accepted = true
          } else if (event.key === Qt.Key_Space) {
            root.setEnabled(!root.enabled)
            event.accepted = true
          } else if (event.key === Qt.Key_B) {
            root.setKeepBorder(!root.keepBorder)
            event.accepted = true
          }
        }
      }

      Column {
        id: content
        anchors.top: parent.top
        anchors.left: parent.left
        anchors.right: parent.right
        anchors.topMargin: card.contentTopInset
        anchors.leftMargin: card.contentLeftInset
        anchors.rightMargin: card.contentRightInset
        spacing: root.contentSpacing

        Column {
          width: parent.width

          Text {
            width: parent.width
            text: "Acrylicfox"
            color: root.foreground
            font.family: root.fontFamily
            font.pixelSize: Style.font.title
          }

          Text {
            width: parent.width
            wrapMode: Text.WordWrap
            text: root.changedPower
              ? "Restart Firefox to see the change."
              : (!root.enabled ? "Firefox looks normal."
                : root.glassOn ? "Firefox glass is on."
                : "On, but the glass is switched off in the Acrylicfox button in Firefox.")
            color: root.foreground
            opacity: 0.6
            font.family: root.fontFamily
            font.pixelSize: Style.font.body
          }
        }

        // `active` fills the chosen button; `selected` would also recolor its text to match the fill.
        Row {
          spacing: root.contentSpacing

          Button {
            text: "On"
            bordered: true
            active: root.enabled
            foreground: root.foreground
            tooltipText: "Space"
            onClicked: root.setEnabled(true)
          }

          Button {
            text: "Off"
            bordered: true
            active: !root.enabled
            foreground: root.foreground
            tooltipText: "Space"
            onClicked: root.setEnabled(false)
          }

          Button {
            text: "Window border"
            iconText: "󰢡"
            bordered: true
            active: root.keepBorder
            foreground: root.foreground
            tooltipText: "B: keep Firefox's window border while it is glass"
            onClicked: root.setKeepBorder(!root.keepBorder)
          }
        }

        Text {
          width: parent.width
          wrapMode: Text.WordWrap
          text: "Tint, frost, page glass and per-site settings are in the Acrylicfox button in the Firefox toolbar."
          color: root.foreground
          opacity: 0.6
          font.family: root.fontFamily
          font.pixelSize: Style.font.caption
        }

        Item {
          width: parent.width
          height: doneButton.height

          Text {
            anchors.left: parent.left
            anchors.verticalCenter: parent.verticalCenter
            text: "Enter to close"
            color: root.foreground
            opacity: 0.5
            font.family: root.fontFamily
            font.pixelSize: Style.font.caption
          }

          Button {
            id: doneButton
            anchors.right: parent.right
            text: "Done"
            bordered: true
            onClicked: root.dismiss()
          }
        }
      }
    }
  }
}
