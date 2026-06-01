const state = {
  source: "prompt",
  paused: false,
  seed: 7,
  uploadedImage: "",
  lastSvg: ""
};

const palettes = {
  precise: ["#0f766e", "#2563eb", "#111827", "#f59e0b"],
  editorial: ["#7c3aed", "#e11d48", "#1f2937", "#f8fafc"],
  playful: ["#ef4444", "#14b8a6", "#f59e0b", "#2563eb"],
  minimal: ["#111827", "#475569", "#0f766e", "#ffffff"]
};

const recipes = [
  {
    prompt: "新創品牌的發表動畫，抽象圖形由碎片整理成穩定標誌",
    style: "乾淨、信任感、適合產品頁首",
    mood: "precise",
    motion: "orbit",
    complexity: 72,
    duration: 6
  },
  {
    prompt: "咖啡包裝的細緻線稿，蒸氣與標籤以優雅節奏出現",
    style: "精品、溫暖、帶有手工質感",
    mood: "editorial",
    motion: "draw",
    complexity: 58,
    duration: 7.5
  },
  {
    prompt: "教育平台的首頁插畫，知識節點像星圖一樣連接",
    style: "明亮、友善、適合課程導覽",
    mood: "playful",
    motion: "wave",
    complexity: 84,
    duration: 5.5
  }
];

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => Array.from(document.querySelectorAll(selector));

function textHash(value) {
  return Array.from(value).reduce((sum, char) => sum + char.charCodeAt(0), 0);
}

function buildTitle(prompt) {
  const clean = prompt.trim().replace(/\s+/g, "");
  if (!clean) return "專業 SVG 動畫";
  return clean.slice(0, 12);
}

function getFormData() {
  const prompt = $("#mainPrompt").value;
  const link = $("#linkInput").value;
  const style = $("#stylePrompt").value;
  const mood = $("#moodSelect").value;
  const motion = $("#motionSelect").value;
  const complexity = Number($("#complexityRange").value);
  const duration = Number($("#durationRange").value);
  const loop = $("#loopToggle").checked;
  const showText = $("#textToggle").checked;
  const sourceText = state.source === "link" && link ? link : prompt;

  return {
    prompt: sourceText,
    style,
    mood,
    motion,
    complexity,
    duration,
    loop,
    showText,
    title: buildTitle(sourceText || style)
  };
}

function makeNodes(data, colors) {
  const count = Math.round(6 + data.complexity / 9);
  const seed = textHash(data.prompt + data.style) + state.seed;
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + (seed % 23) / 11;
    const radius = 115 + ((seed + index * 31) % 92);
    const x = 720 + Math.cos(angle) * radius;
    const y = 390 + Math.sin(angle) * radius * 0.68;
    const size = 8 + ((seed + index * 17) % 20);
    const color = colors[index % colors.length];
    const delay = ((index % 6) * 0.18).toFixed(2);
    return `<circle class="animated-node" cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${size}" fill="${color}" opacity="0.88" style="animation-delay:${delay}s" />`;
  }).join("");
}

function makePaths(colors, motion) {
  const dash = motion === "draw" ? "stroke-dasharray: 920; stroke-dashoffset: 920;" : "";
  return `
    <path class="animated-path path-a" d="M244 508 C356 214 508 184 694 344 S1042 554 1198 304" fill="none" stroke="${colors[0]}" stroke-width="12" stroke-linecap="round" style="${dash}" />
    <path class="animated-path path-b" d="M268 318 C442 532 616 572 782 426 S1012 206 1168 438" fill="none" stroke="${colors[1]}" stroke-width="8" stroke-linecap="round" style="${dash}" />
    <path class="animated-path path-c" d="M382 620 C520 460 628 312 810 330 S1038 434 1134 596" fill="none" stroke="${colors[3]}" stroke-width="5" stroke-linecap="round" style="${dash}" />
  `;
}

function buildSvg(data) {
  const colors = palettes[data.mood];
  const nodes = makeNodes(data, colors);
  const paths = makePaths(colors, data.motion);
  const repeat = data.loop ? "infinite" : "1";
  const duration = `${data.duration}s`;
  const sourceImage = state.source === "image" && state.uploadedImage
    ? `<image class="animated-copy" href="${state.uploadedImage}" x="548" y="224" width="344" height="244" preserveAspectRatio="xMidYMid slice" clip-path="url(#imageClip)" opacity="0.78" />`
    : "";
  const titleText = data.showText
    ? `<text class="animated-copy" x="720" y="676" text-anchor="middle" fill="#111827" font-size="42" font-weight="800">${escapeHtml(data.title)}</text>
       <text class="animated-copy" x="720" y="718" text-anchor="middle" fill="#667085" font-size="20">${escapeHtml(data.style.slice(0, 34))}</text>`
    : "";

  return `
<svg viewBox="0 0 1440 900" role="img" aria-label="${escapeHtml(data.title)} SVG 動畫">
  <defs>
    <clipPath id="imageClip"><rect x="548" y="224" width="344" height="244" rx="28" /></clipPath>
    <filter id="softShadow" x="-20%" y="-20%" width="140%" height="140%">
      <feDropShadow dx="0" dy="22" stdDeviation="22" flood-color="#243047" flood-opacity="0.18" />
    </filter>
    <style>
      .animated-node { transform-box: fill-box; transform-origin: center; animation: ${data.motion}Node ${duration} ease-in-out ${repeat}; }
      .animated-path { animation: ${data.motion}Path ${duration} ease-in-out ${repeat}; }
      .animated-copy { animation: copyRise ${duration} ease-in-out ${repeat}; }
      @keyframes orbitNode {
        0% { transform: scale(.35) rotate(0deg) translateY(20px); opacity: 0; }
        38% { opacity: .95; }
        70% { transform: scale(1) rotate(160deg) translateY(0); }
        100% { transform: scale(.85) rotate(360deg) translateY(10px); opacity: .82; }
      }
      @keyframes drawNode {
        0% { transform: scale(.2); opacity: 0; }
        45% { transform: scale(1.18); opacity: .95; }
        100% { transform: scale(.92); opacity: .78; }
      }
      @keyframes pulseNode {
        0%, 100% { transform: scale(.72); opacity: .62; }
        50% { transform: scale(1.22); opacity: .98; }
      }
      @keyframes waveNode {
        0%, 100% { transform: translateY(26px) scale(.82); opacity: .7; }
        50% { transform: translateY(-24px) scale(1.08); opacity: .98; }
      }
      @keyframes orbitPath {
        0% { stroke-dasharray: 28 50; opacity: .2; }
        50% { stroke-dasharray: 220 22; opacity: .88; }
        100% { stroke-dasharray: 28 50; opacity: .52; }
      }
      @keyframes drawPath {
        0% { stroke-dashoffset: 920; opacity: .15; }
        60%, 100% { stroke-dashoffset: 0; opacity: .86; }
      }
      @keyframes pulsePath {
        0%, 100% { opacity: .36; stroke-width: 5; }
        50% { opacity: .92; stroke-width: 14; }
      }
      @keyframes wavePath {
        0%, 100% { stroke-dasharray: 42 34; opacity: .42; }
        50% { stroke-dasharray: 180 18; opacity: .9; }
      }
      @keyframes copyRise {
        0% { opacity: 0; transform: translateY(22px); }
        32%, 82% { opacity: 1; transform: translateY(0); }
        100% { opacity: .76; transform: translateY(-6px); }
      }
    </style>
  </defs>
  <rect width="1440" height="900" fill="#f8fafc" />
  <rect x="162" y="104" width="1116" height="664" rx="42" fill="#ffffff" filter="url(#softShadow)" />
  <rect x="198" y="140" width="1044" height="592" rx="30" fill="#f3f6fb" />
  <g opacity="0.55">
    <circle cx="322" cy="212" r="92" fill="${colors[0]}" opacity="0.12" />
    <circle cx="1118" cy="650" r="118" fill="${colors[1]}" opacity="0.12" />
  </g>
  ${paths}
  <g>${nodes}</g>
  <g transform="translate(720 418)">
    <rect class="animated-copy" x="-116" y="-116" width="232" height="232" rx="38" fill="#111827" opacity="0.94" />
    <path class="animated-copy" d="M-52 18 C-20 -54 36 -54 62 0 C32 -12 4 -2 -12 36 C-26 70 -54 60 -72 30" fill="${colors[2] === "#ffffff" ? colors[0] : "#ffffff"}" opacity="0.96" />
    <circle class="animated-copy" cx="58" cy="-44" r="20" fill="${colors[3]}" />
  </g>
  ${sourceImage}
  ${titleText}
</svg>`.trim();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function renderTimeline(data) {
  const scenes = [
    ["分析", "解析來源與提示詞"],
    ["構圖", "建立向量骨架"],
    ["動態", `${data.motion} / ${data.duration.toFixed(1)}s`],
    ["輸出", data.loop ? "循環 SVG" : "單次播放"]
  ];

  $("#timeline").innerHTML = scenes.map(([name, caption]) => `
    <article class="scene">
      <strong>${name}</strong>
      <span></span>
      <small>${caption}</small>
    </article>
  `).join("");
}

function render() {
  const data = getFormData();
  const svg = buildSvg(data);
  state.lastSvg = svg;
  $("#svgMount").innerHTML = svg;
  $("#projectTitle").textContent = data.title;
  $("#complexityValue").textContent = data.complexity;
  $("#durationValue").textContent = `${data.duration.toFixed(1)}s`;
  $("#qualityBadge").textContent = `${data.mood} / ${data.motion}`;
  $("#summaryText").textContent = `以「${data.prompt || "上傳素材"}」為核心，套用「${data.style}」方向，產生 ${data.duration.toFixed(1)} 秒、細節密度 ${data.complexity} 的 SVG 動畫。`;
  renderTimeline(data);
  $("#svgMount").classList.toggle("paused", state.paused);
}

function setSource(source) {
  state.source = source;
  $$(".tab-button").forEach((button) => {
    const active = button.dataset.source === source;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
  });
  $$(".source-pane").forEach((pane) => pane.classList.toggle("active", pane.dataset.pane === source));
  $("#sourceStatus").textContent = source === "prompt" ? "Prompt" : source === "image" ? "Image" : "URL";
  render();
}

function downloadSvg() {
  const blob = new Blob([state.lastSvg], { type: "image/svg+xml;charset=utf-8" });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "professional-svg-animation.svg";
  link.click();
  URL.revokeObjectURL(link.href);
}

function wireEvents() {
  $$(".tab-button").forEach((button) => {
    button.addEventListener("click", () => setSource(button.dataset.source));
  });

  ["mainPrompt", "linkInput", "stylePrompt", "moodSelect", "motionSelect", "complexityRange", "durationRange", "loopToggle", "textToggle"]
    .forEach((id) => $(`#${id}`).addEventListener("input", render));

  $("#generateButton").addEventListener("click", () => {
    state.seed += 13;
    render();
  });

  $("#randomizeButton").addEventListener("click", () => {
    const recipe = recipes[state.seed % recipes.length];
    $("#mainPrompt").value = recipe.prompt;
    $("#stylePrompt").value = recipe.style;
    $("#moodSelect").value = recipe.mood;
    $("#motionSelect").value = recipe.motion;
    $("#complexityRange").value = recipe.complexity;
    $("#durationRange").value = recipe.duration;
    state.seed += 1;
    render();
  });

  $("#playButton").addEventListener("click", () => {
    state.paused = !state.paused;
    $("#playButton").textContent = state.paused ? "▶" : "Ⅱ";
    $("#svgMount").classList.toggle("paused", state.paused);
  });

  $("#restartButton").addEventListener("click", render);
  $("#downloadButton").addEventListener("click", downloadSvg);

  $("#copyButton").addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(state.lastSvg);
      $("#tokenBadge").textContent = "Copied";
    } catch {
      $("#tokenBadge").textContent = "Copy blocked";
    }
    window.setTimeout(() => {
      $("#tokenBadge").textContent = "SVG";
    }, 1400);
  });

  $("#imageInput").addEventListener("change", (event) => {
    const file = event.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      state.uploadedImage = reader.result;
      $("#imageChip").textContent = file.name;
      render();
    };
    reader.readAsDataURL(file);
  });
}

wireEvents();
render();
