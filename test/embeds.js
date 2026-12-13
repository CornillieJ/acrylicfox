// A canvas stream stands in for a video file. It is wide, so a 16:9 box shows
// black bars above and below it.
function stream() {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 120;
  const ctx = canvas.getContext("2d");
  setInterval(() => {
    ctx.fillStyle = "#804020";
    ctx.fillRect(0, 0, 480, 120);
  }, 100);
  return canvas.captureStream(10);
}

function play(video) {
  video.muted = true;
  video.srcObject = stream();
  video.play();
}

customElements.define("shadow-player", class extends HTMLElement {
  connectedCallback() {
    const root = this.attachShadow({ mode: "closed" });
    root.innerHTML = "<style>:host { display: block; background: #000; } video { width: 100%; height: 100%; }</style>";
    // Players usually add the video some time after the page has loaded.
    setTimeout(() => {
      const video = document.createElement("video");
      root.append(video);
      play(video);
    }, 1200);
  }
});

const FRAMES = {
  playing: '<div class="stage"><video></video></div>',
  idle: '<div class="html5-video-player stage"><button>Play</button></div>',
  shadow: '<shadow-player style="height:100vh"></shadow-player>',
  article: '<p>Some text</p><video style="width:120px;height:60px"></video>',
  widget: "<p>Some text</p>",
};

const kind = new URLSearchParams(location.search).get("kind");
if (kind) {
  const stage = "html, body { margin: 0; background: #000; color: #fff; } .stage, .stage video { width: 100%; height: 100vh; }";
  const plain = "body { background: #fff; color: #222; }";
  document.head.insertAdjacentHTML("beforeend", `<style>${["article", "widget"].includes(kind) ? plain : stage}</style>`);
  document.body.innerHTML = FRAMES[kind];
} else {
  for (const id of Object.keys(FRAMES)) {
    document.getElementById(id).src = `http://localhost:${location.port}/embed-frame.html?kind=${id}`;
  }
}
for (const video of document.querySelectorAll("video")) play(video);
