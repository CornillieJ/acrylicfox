const $ = (id) => document.getElementById(id);
const sliders = [...document.querySelectorAll("input[type=range]")];

let all;
let host = "";
let scope = "default";

function current() {
  return scope === "site" ? all.sites[host] : all.default;
}

function render() {
  const settings = effectiveSettings(all, scope === "site" ? host : "");
  $("enabled").checked = settings.enabled;
  $("pageOn").checked = settings.pageOn;
  $("pageOn").disabled = settings.filtered;
  $("textColor").checked = settings.textColor;
  for (const slider of sliders) {
    slider.value = settings[slider.dataset.key];
    slider.nextElementSibling.value = Number(slider.step) >= 1 ? `${slider.value} px` : Number(slider.value).toFixed(2);
  }
  for (const row of document.querySelectorAll(".row.page")) row.classList.toggle("dim", !settings.pageOn);

  $("scope-default").setAttribute("aria-checked", scope === "default");
  $("scope-site").setAttribute("aria-checked", scope === "site");
  $("scope-site").disabled = !host;
  $("filter-exclude").setAttribute("aria-checked", all.filter.mode === "exclude");
  $("filter-include").setAttribute("aria-checked", all.filter.mode === "include");
  if (document.activeElement !== $("patterns")) $("patterns").value = all.filter.patterns.join("\n");
  $("host").textContent = !host
    ? "This page always uses the default"
    : settings.filtered
      ? `${host} is filtered out under Domains`
      : scope === "site"
      ? `Remembered for ${host}`
      : `${host} uses the default`;
}

let previewTimer = null;
let previewPending = false;

// Sends at most every 50 ms while dragging, always ending on the last value.
function preview() {
  if (previewTimer) {
    previewPending = true;
    return;
  }
  browser.runtime.sendMessage({ type: "preview", settings: effectiveSettings(all, scope === "site" ? host : "") });
  previewTimer = setTimeout(() => {
    previewTimer = null;
    if (previewPending) {
      previewPending = false;
      preview();
    }
  }, 50);
}

function save() {
  return saveSettings(all);
}

function set(key, value, commit) {
  current()[key] = value;
  render();
  if (commit) save();
  else preview();
}

$("enabled").addEventListener("change", (e) => {
  all.enabled = e.target.checked;
  render();
  save();
});
$("pageOn").addEventListener("change", (e) => set("pageOn", e.target.checked, true));
$("textColor").addEventListener("change", (e) => set("textColor", e.target.checked, true));
for (const slider of sliders) {
  slider.addEventListener("input", () => set(slider.dataset.key, Number(slider.value), false));
  slider.addEventListener("change", () => set(slider.dataset.key, Number(slider.value), true));
}

$("scope-default").addEventListener("click", () => {
  if (scope === "default") return;
  delete all.sites[host];
  scope = "default";
  render();
  save();
});

$("scope-site").addEventListener("click", () => {
  if (scope === "site" || !host) return;
  all.sites[host] = { ...all.default };
  scope = "site";
  render();
  save();
});

for (const mode of ["exclude", "include"]) {
  $(`filter-${mode}`).addEventListener("click", () => {
    all.filter.mode = mode;
    render();
    save();
  });
}

let patternTimer = null;
$("patterns").addEventListener("input", (e) => {
  clearTimeout(patternTimer);
  patternTimer = setTimeout(() => {
    all.filter.patterns = e.target.value.split("\n").map((line) => line.trim()).filter(Boolean);
    render();
    save();
  }, 400);
});

$("reset").addEventListener("click", () => {
  if (scope === "site") all.sites[host] = { ...all.default };
  else all.default = { ...DEFAULTS };
  render();
  save();
});

(async () => {
  const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
  host = tab ? hostOf(tab.url) : "";
  all = await loadSettings();
  if (host && all.sites[host]) {
    all.sites[host] = { ...all.default, ...all.sites[host] };
    scope = "site";
  }
  $("domains").open = all.filter.patterns.length > 0;
  render();
})();
