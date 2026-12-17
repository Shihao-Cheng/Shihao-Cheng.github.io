(() => {
  const root = document.getElementById("taotao");
  if (!root) return;
  const get = (selector) => root.querySelector(selector);
  const launcher = get("#taotao-open");
  const bubble = get("#taotao-text");
  const canvas = get("canvas");
  const ctx = canvas.getContext("2d");
  const home = get("img");
  const zh = navigator.language.toLowerCase().startsWith("zh");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  root.lang = zh ? "zh-CN" : "en";
  launcher.setAttribute("aria-label", zh ? "摸摸淘淘，拖动或用方向键挪窝" : "Pet Taotao. Drag or use arrow keys to move.");
  const assetVersion = new URL(document.currentScript.src || home.src).search;
  const sprites = {};
  const loads = new Map();
  function loadSprite(index) {
    if (!loads.has(index)) {
      const image = new Image();
      image.src = new URL(index + ".webp" + assetVersion, home.src).href;
      loads.set(
        index,
        image
          .decode()
          .then(() => {
            sprites[index] = image;
          })
          .catch((e) => {
            loads.delete(index);
            throw e;
          })
      );
    }
    return loads.get(index);
  }
  // Each drawing is a separate, whole pose. Coordinates include transparent margins.
  const leap = [
    [32, 81, 366, 291],
    [440, 145, 386, 225],
    [866, 48, 378, 332],
    [23, 441, 376, 351],
    [424, 474, 401, 250],
    [860, 485, 380, 250],
    [29, 921, 369, 259],
    [425, 947, 395, 234],
    [852, 886, 372, 297],
  ];

  function sprite(g, sheet, cell, center, floor, w) {
    const [sx, sy, sw, sh] = cell,
      h = (w * sh) / sw;
    g.drawImage(sprites[sheet], sx, sy, sw, sh, center - w / 2, floor - h, w, h);
  }
  function shadow(x, y, radius) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, 11);
    const soft = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    soft.addColorStop(0, "rgba(56,43,36,.18)");
    soft.addColorStop(1, "rgba(56,43,36,0)");
    ctx.fillStyle = soft;
    ctx.fillRect(-1, -1, 2, 2);
    ctx.restore();
  }
  const clamp = (n) => Math.min(1, Math.max(0, n));
  const smooth = (n) => clamp(n) ** 2 * (3 - 2 * clamp(n));
  const jumpHeight = 382;
  function drawFridge(center, top, floor) {
    // Make only the blank lower door taller. Preserve the magnets, handles and feet.
    const fridge = sprites.fridge;
    const [left, y, width, height] = [25, 9, 195, 307];
    const x = Math.round(center) - 50;
    const upper = Math.round(height * 0.52),
      lower = Math.round(height * 0.88);
    ctx.drawImage(fridge, left, y, width, upper, x, top, 100, 82);
    ctx.drawImage(fridge, left, y + upper, width, lower - upper, x, top + 82, 100, floor - top - 101);
    ctx.drawImage(fridge, left, y + lower, width, height - lower, x, floor - 19, 100, 19);
  }
  function jump(t) {
    // Track the landing only after all four feet settle on the refrigerator.
    const pan = 147 * smooth((t - 1670) / 530),
      floor = jumpHeight - 17,
      top = 130;
    shadow(163 + pan, floor, 68);
    drawFridge(163 + pan, top, floor);
    let n, x, y, w;
    if (t < 300) [n, x, y, w] = [0, 474, floor, 145];
    else if (t < 560) [n, x, y, w] = [1, 476, floor, 152];
    else if (t < 670) [n, x, y, w] = [2, 466, floor, 151];
    else if (t < 1210) {
      // Ballistic centre of mass. Foot position changes with each drawing.
      const u = (t - 670) / 540;
      n = u < 0.32 ? 3 : u < 0.7 ? 4 : 5;
      w = [0, 0, 0, 155, 175, 161][n];
      x = 447 - 255 * u;
      const centerY = (floor - 78) * (1 - u) + (top - 48) * u - 320 * u * (1 - u);
      y = centerY + (n === 3 ? 70 : n === 4 ? 51 : 52);
    } else if (t < 1310) [n, x, y, w] = [6, 184, top + 2, 141];
    else if (t < 1470) [n, x, y, w] = [7, 179, top + 2, 131];
    else [n, x, y, w] = [8, 164, top + 4, 124];
    if (n < 3) shadow(456, floor - 1, 62);
    if (n >= 6) shadow(163 + pan, top + 2, 50);
    sprite(ctx, "jump", leap[n], x + pan, y, w);
  }
  function jumpDown(t) {
    // Turn on the fridge, tuck the back legs and reach for the floor front paws first.
    const floor = jumpHeight - 17,
      top = 130;
    const u = clamp((t - 480) / 555);
    const fridgeX = 310 - 147 * smooth(t / 480);
    shadow(fridgeX, floor, 68);
    drawFridge(fridgeX, top, floor);
    const x = fridgeX + 305 * u;
    const index = t < 200 ? 8 : t < 480 ? 7 : u < 0.28 ? 4 : u < 1 ? 5 : t < 1140 ? 6 : t < 1310 ? 7 : 8;
    const y = top + (floor - top) * u - 216 * u * (1 - u);
    if (!u || u === 1) shadow(x, y, 60);
    ctx.save();
    ctx.translate(x, y + 3);
    ctx.scale(-1, 1);
    sprite(ctx, "jump", leap[index], 0, 0, index < 6 ? 164 : 128);
    ctx.restore();
  }
  // Each pair is a frame and its exposure time in ms. Long holds and short
  // anticipation frames give each action its own rhythm.
  const clips = {
    eyes: [
      "bed",
      [
        [2, 150],
        [9, 230],
        [3, 620],
        [10, 380],
        [9, 250],
        [2, 240],
      ],
    ],
    yawn: [
      "bed",
      [
        [1, 200],
        [4, 260],
        [5, 145],
        [6, 500],
        [5, 120],
        [7, 490],
        [1, 180],
        [2, 170],
      ],
    ],
    sleep: [
      "bed",
      [
        [12, 280],
        [13, 390],
        [14, 220],
        [15, 2600],
        [14, 200],
        [0, 1700],
        [1, 420],
        [2, 180],
      ],
    ],
    peek: [
      "bed",
      [
        [1, 300],
        [8, 360],
        [9, 240],
        [10, 300],
        [11, 560],
        [10, 300],
        [9, 280],
        [2, 200],
      ],
    ],
    wash: [
      "groom",
      [
        [0, 200],
        [1, 155],
        [2, 95],
        [3, 150],
        [2, 120],
        [3, 170],
        [4, 150],
        [5, 110],
        [6, 165],
        [7, 175],
        [5, 120],
        [4, 145],
        [5, 140],
        [6, 120],
        [7, 165],
        [2, 130],
        [1, 160],
        [0, 280],
      ],
    ],
    lick: [
      "groom",
      [
        [15, 220],
        [1, 160],
        [2, 130],
        [3, 130],
        [4, 155],
        [2, 170],
        [3, 120],
        [4, 155],
        [2, 140],
        [3, 120],
        [2, 110],
        [1, 140],
        [0, 230],
      ],
    ],
    watch: [
      "groom",
      [
        [0, 180],
        [8, 240],
        [9, 300],
        [12, 420],
        [13, 650],
        [12, 330],
        [9, 250],
        [8, 260],
        [15, 250],
      ],
    ],
    stretch: [
      "rest",
      [
        [0, 300],
        [1, 220],
        [2, 170],
        [3, 125],
        [4, 125],
        [5, 145],
        [6, 150],
        [7, 820],
        [6, 160],
        [5, 100],
        [4, 115],
        [3, 145],
        [2, 200],
        [1, 280],
      ],
    ],
    roll: [
      "rest",
      [
        [8, 300],
        [9, 180],
        [10, 140],
        [11, 120],
        [12, 145],
        [13, 120],
        [14, 155],
        [15, 560],
        [14, 170],
        [13, 170],
        [14, 150],
        [15, 300],
        [14, 140],
        [13, 110],
        [12, 130],
        [11, 145],
        [10, 150],
        [9, 190],
        [8, 250],
      ],
    ],
    sniff: [
      "walk",
      [
        [8, 150],
        [9, 170],
        [10, 210],
        [11, 190],
        [10, 185],
        [9, 190],
        [10, 250],
        [11, 280],
        [10, 155],
        [9, 160],
        [8, 260],
      ],
    ],
    pounce: [
      "walk",
      [
        [8, 210],
        [9, 170],
        [10, 200],
        [11, 180],
        [12, 150],
        [11, 130],
        [12, 220],
        [13, 220],
        [14, 210],
        [15, 680],
      ],
    ],
  };
  function exposure(frames, time) {
    for (const [index, ms] of frames) {
      if (time < ms) return index;
      time -= ms;
    }
    return frames[frames.length - 1][0];
  }
  // All sprites share a baseline. Mirroring happens at draw time so a rightward
  // swat keeps the same timing and scale as a leftward one.
  function paint(sheet, index, flipped = false, dx = 0, dy = 0) {
    const image = sprites[sheet];
    const sw = image.width / 4;
    const sh = image.height / (sheet === "swat" || sheet === "strike" ? 3 : 4);
    const w = sheet === "groom" ? 185 : sheet === "swat" ? 393 : sheet === "strike" ? 449 : 346;
    const y = 282 + dy + (sheet === "swat" ? 28 : sheet === "strike" ? 6 : 0);
    ctx.save();
    if (flipped) {
      ctx.translate(620, 0);
      ctx.scale(-1, 1);
    }
    sprite(ctx, sheet, [(index % 4) * sw, Math.floor(index / 4) * sh, sw, sh], 310 + dx, y, w);
    ctx.restore();
  }

  // Local time changes the odds, and the last two choices get a cooldown.
  const periods = {
    morning: { yawn: 6, stretch: 7, wash: 4, walk: 5, peek: 3, eyes: 2, sniff: 2 },
    noon: { sleep: 7, yawn: 4, roll: 4, lick: 4, walk: 3, eyes: 2, stretch: 2 },
    afternoon: { walk: 6, wash: 3, pounce: 4, watch: 2, roll: 4, sniff: 4, stretch: 2, jump: 3 },
    evening: { walk: 5, jump: 6, pounce: 6, watch: 3, sniff: 2, peek: 3, roll: 2 },
    night: { sleep: 9, yawn: 4, peek: 3, lick: 2, walk: 2, eyes: 2 },
  };
  function period() {
    const h = new Date().getHours();
    return h < 5 ? "night" : h < 11 ? "morning" : h < 14 ? "noon" : h < 18 ? "afternoon" : h < 23 ? "evening" : "night";
  }
  const recent = [];
  let outings = 0,
    away = null,
    sinceWalk = 0,
    idleCount = 0;
  function choose() {
    if (sinceWalk >= (away ? 1 : 2)) return "walk";
    const choices = Object.entries(periods[period()]).filter(
      ([pose]) =>
        !recent.includes(pose) && !(away && clips[pose]?.[0] === "bed") && !(pose === "jump" && launcher.getBoundingClientRect().bottom < 205)
    );
    let n = Math.random() * choices.reduce((total, [, w]) => total + w, 0);
    return choices.find(([, w]) => (n -= w) < 0)?.[0] || "walk";
  }
  const limit = (v, min, max) => Math.max(min, Math.min(max, v));
  function bounds() {
    const r = launcher.getBoundingClientRect(),
      vw = document.documentElement.clientWidth,
      vh = window.innerHeight;
    // Allow for a fully outstretched paw beyond the edge of the bed.
    const margin = Math.ceil(r.width * 0.15);
    return { r, vw, vh, margin, right: vw - r.width - margin, bottom: vh - r.height - Math.ceil(r.width * 0.1) };
  }
  function fit(x, y) {
    const { r, vw, vh, margin, right, bottom } = bounds();
    x = limit(x, margin, right);
    y = limit(y, 12, bottom);
    const mobile = vw <= 767;
    if (x + r.width > vw - 94 && y + r.height > vh - (mobile ? 138 : 110) && y < vh - (mobile ? 82 : 25)) {
      if (mobile && y > bottom - 28) y = bottom;
      else x = vw - 94 - r.width;
    }
    return { x, y };
  }
  function place(x, y) {
    root.style.left = x + "px";
    root.style.top = y + "px";
    root.style.right = "auto";
    root.style.bottom = "auto";
  }
  // Sample the whole viewport, favour clear margins and avoid parking over links.
  function destination() {
    const { r, right, bottom, vw, vh } = bounds();
    const links = [...document.querySelectorAll("a[href], button, input, [role=button]")]
      .filter((el) => !root.contains(el))
      .map((el) => el.getBoundingClientRect())
      .filter((b) => b.width && b.height && b.top < vh && b.bottom > 0);
    const candidates = [];
    for (let i = 0; i < 40; i++) {
      const x = i < 12 ? (i % 2 ? right : 14) : 14 + Math.random() * (right - 14);
      const y = 65 + Math.random() * Math.max(0, bottom - 115);
      const p = fit(x, y);
      const obstructed = links.some((b) => p.x + r.width > b.left && p.x < b.right && p.y + r.height > b.top && p.y < b.bottom);
      const far = Math.hypot(p.x - r.x, p.y - r.y) > Math.min(220, vw * 0.36);
      const clear = p.x + r.width < (vw - 900) / 2 || p.x > (vw + 900) / 2;
      candidates.push({ ...p, score: Math.random() + (far ? 1 : 0) + (clear ? 0.7 : 0) - (obstructed ? 5 : 0) });
    }
    return candidates.sort((a, b) => b.score - a.score)[0];
  }
  function route() {
    const r = launcher.getBoundingClientRect();
    const returning = away && (outings >= 2 || Math.random() < 0.55);
    if (!away) away = { x: r.left, y: r.top };
    const end = returning ? fit(away.x, away.y) : destination();
    const dx = end.x - r.x,
      dy = end.y - r.y;
    const distance = Math.hypot(dx, dy);
    const duration = limit((distance / (r.width * 1.35)) * 1000, 1100, 7300);
    return { r, dx, dy, distance, duration, returning };
  }
  function step(path, elapsed) {
    const u = clamp(elapsed / path.duration);
    // Gradual acceleration, a steady gait, then braking over the last few steps.
    const t = u < 0.15 ? (u * u) / 0.255 : u > 0.85 ? 1 - (1 - u) ** 2 / 0.255 : (u - 0.075) / 0.85;
    const stride = (t * path.distance) / (path.r.width * 0.84);
    place(path.r.x + path.dx * t, path.r.y + path.dy * t);
    paint("walk", Math.floor(stride * 8) % 8, path.dx > 0, 0, -2 * Math.sin(4 * Math.PI * stride));
  }
  function layout() {
    const r = launcher.getBoundingClientRect();
    const center = r.left + r.width / 2;
    const view = document.documentElement.clientWidth;
    let x = center,
      top = r.top;
    if (root.dataset.pose === "jump") {
      const direction = center >= view / 2 ? 1 : -1;
      const width = Math.min(370, r.width * 3.25, Math.max(center, view - center) * 1.56, (r.bottom - 6) * 1.61);
      const offset = direction * width * (164 / 620);
      root.style.setProperty("--scene-width", width + "px");
      root.style.setProperty("--direction", direction);
      root.style.setProperty("--landing-x", r.width / 2 - offset + "px");
      root.style.setProperty("--landing-y", (width * 231) / 620 - r.height * 0.08 + "px");
      x -= offset;
      top = r.bottom - width * 0.59;
    }
    if (!bubble.textContent) return;
    const b = bubble.getBoundingClientRect();
    const left = Math.max(8, Math.min(view - b.width - 8, x - b.width / 2));
    const below = top < b.height + 22;
    bubble.toggleAttribute("data-below", below);
    bubble.style.left = left + "px";
    bubble.style.top = (below ? r.bottom + 12 : top - b.height - 14) + "px";
    bubble.style.setProperty("--tail", Math.min(b.width - 24, Math.max(14, x - left - 5)) + "px");
  }
  let version = 0,
    raf,
    idleTimer,
    endTimer,
    textTimer,
    hoverTimer;
  let hovered = false,
    drag = null,
    moved = false,
    taps = 0;
  let gaze = { row: 4, flip: false };
  function target(event) {
    const r = launcher.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5,
      y = (event.clientY - r.top) / r.height - 0.5;
    const row = y < -0.2 ? 0 : y > 0.18 ? 12 : Math.abs(x) < 0.2 ? 4 : 8;
    return { row, flip: x > 0.1 };
  }
  function swipe({ row, flip }) {
    const down = row === 12;
    const frames = down
      ? [
          [0, 75],
          [1, 60],
          [2, 75],
          [3, 80],
          [4, 60],
          [5, 55],
          [6, 120],
          [7, 100],
        ]
      : [
          [row, 160],
          [row + 1, 90],
          [row + 2, 135],
          [row + 3, 100],
        ];
    if (Math.random() < 0.36)
      frames.push(
        ...(down
          ? [
              [8, 70],
              [9, 125],
              [10, 80],
            ]
          : [
              [row + 1, 110],
              [row + 2, 130],
              [row + 3, 90],
            ])
      );
    frames.push([down ? 11 : row, 380]);
    return { sheet: down ? "swat" : "strike", frames, flip };
  }
  function stop() {
    ++version;
    cancelAnimationFrame(raf);
    clearTimeout(endTimer);
    clearTimeout(idleTimer);
    clearTimeout(hoverTimer);
  }
  function clear() {
    clearTimeout(textTimer);
    bubble.textContent = "";
  }
  function say(line) {
    clear();
    bubble.textContent = line;
    layout();
    textTimer = setTimeout(clear, 3900);
  }
  function startCanvas(pose) {
    canvas.hidden = false;
    canvas.height = pose === "jump" ? jumpHeight : 302;
    ctx.imageSmoothingQuality = "high";
    root.dataset.pose = pose;
    layout();
  }
  function schedule(first = false) {
    clearTimeout(idleTimer);
    if (reduce.matches || document.hidden || drag || hovered || root.hidden) return;
    const delay = first ? 4500 : (period() === "night" ? 9000 : 5200) + Math.random() * 4800;
    idleTimer = setTimeout(() => {
      if (drag || hovered || document.hidden || reduce.matches) return;
      if (document.querySelector("dialog[open],.modal.show,input:focus,textarea:focus") || window.getSelection()?.isCollapsed === false) {
        schedule();
        return;
      }
      const pose = choose();
      recent.unshift(pose);
      recent.length = Math.min(2, recent.length);
      sinceWalk = pose === "walk" ? 0 : sinceWalk + 1;
      if (pose !== "walk" && idleCount++ === 0 && taps < 2)
        say(zh ? "世豪在找 2027 年秋季入学的博士机会。" : "Shihao is looking for a PhD position for Fall 2027.");
      play(pose);
    }, delay);
  }
  function settle() {
    stop();
    if (away && sprites.walk) {
      startCanvas("loaf");
      paint("walk", 15);
    } else {
      root.dataset.pose = "home";
      canvas.hidden = true;
      layout();
    }
    schedule();
  }
  function look() {
    if (!hovered || drag || root.dataset.pose === "swat" || root.dataset.pose === "jump") return;
    play("look");
  }
  async function play(pose, aim = gaze) {
    stop();
    const id = version;
    const clip = clips[pose];
    const paw = pose === "swat" ? swipe(aim) : null;
    const sheet = paw?.sheet || clip?.[0] || (pose === "look" ? (aim.row === 12 ? "swat" : "strike") : pose);
    try {
      if (pose === "jump") await Promise.all([loadSprite(sheet), loadSprite("fridge")]);
      else await loadSprite(sheet);
    } catch {
      if (id === version) settle();
      return;
    }
    if (id !== version) return;
    if (pose === "look" && !hovered) return settle();
    startCanvas(pose);
    if (pose === "look") {
      paint(sheet, aim.row === 12 ? 2 : aim.row, aim.flip);
      return;
    }
    const path = pose === "walk" ? route() : null;
    if (path) clear();
    const frames = paw?.frames || clip?.[1];
    const duration = path?.duration ?? (pose === "jump" ? 5100 : frames.reduce((t, [, ms]) => t + ms, 0));
    const start = performance.now();
    let last = -1;
    function frame(now) {
      const t = Math.min(duration, now - start);
      if (path) {
        ctx.clearRect(0, 0, 620, 302);
        step(path, t);
      } else if (pose === "jump") {
        // Let all four paws settle before the return leap.
        ctx.clearRect(0, 0, 620, jumpHeight);
        if (t < 3550) jump(t);
        else jumpDown(t - 3550);
      } else {
        const index = exposure(frames, reduce.matches ? (paw?.sheet === "swat" ? 410 : 280) : t);
        if (index !== last) {
          ctx.clearRect(0, 0, 620, 302);
          const hop = pose === "pounce" && index === 13;
          paint(sheet, index, paw?.flip, hop ? -16 : 0, hop ? -28 : 0);
          last = index;
        }
      }
      if (t < duration && !reduce.matches) raf = requestAnimationFrame(frame);
      else if (!reduce.matches) finish();
    }
    function finish() {
      if (id !== version) return;
      if (path) {
        if (path.returning) {
          away = null;
          outings = 0;
        } else outings++;
      }
      settle();
      if (hovered) look();
    }
    frame(start);
    if (reduce.matches) endTimer = setTimeout(finish, 850);
  }

  launcher.addEventListener("pointerenter", (e) => {
    if (e.pointerType !== "mouse" || drag) return;
    hovered = true;
    gaze = target(e);
    clearTimeout(idleTimer);
    if (root.dataset.pose === "walk") settle();
    hoverTimer = setTimeout(look, 75);
  });
  launcher.addEventListener("pointerleave", () => {
    if (!hovered) return;
    hovered = false;
    clearTimeout(hoverTimer);
    if (root.dataset.pose === "look") settle();
    else if (["home", "loaf"].includes(root.dataset.pose)) schedule();
  });
  launcher.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    clearTimeout(idleTimer);
    const r = launcher.getBoundingClientRect();
    gaze = target(e);
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, left: r.left, top: r.top };
    moved = false;
    launcher.setPointerCapture(e.pointerId);
  });
  launcher.addEventListener("pointermove", (e) => {
    if (!drag) {
      if (e.pointerType !== "mouse") return;
      const next = target(e);
      if (next.row === gaze.row && next.flip === gaze.flip) return;
      gaze = next;
      if (root.dataset.pose === "look") look();
      return;
    }
    if (e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x,
      dy = e.clientY - drag.y;
    if (!moved && Math.hypot(dx, dy) < 6) return;
    if (!moved) {
      clear();
      away = null;
      outings = 0;
      settle();
    }
    moved = true;
    const p = fit(drag.left + dx, drag.top + dy);
    place(p.x, p.y);
  });
  function release(e) {
    if (e.pointerId !== drag?.id) return;
    drag = null;
    schedule();
  }
  launcher.addEventListener("pointerup", release);
  launcher.addEventListener("lostpointercapture", release);
  launcher.addEventListener("pointercancel", release);
  launcher.addEventListener("click", (e) => {
    if (moved && e.detail) return;
    const replies = zh
      ? ["我叫淘淘，淘气的淘！", "世豪在找 2027 年秋季入学的博士机会。", "抓到你啦！", "再来，刚才不算！", "嘘，别告诉世豪。"]
      : ["I’m Taotao. Gotcha!", "Shihao is looking for a PhD position for Fall 2027.", "Caught you!", "One more round?", "Shh… don’t tell Shihao."];
    const i = taps < 2 ? taps : 2 + Math.floor(Math.random() * 3);
    taps++;
    say(replies[i]);
    play("swat", e.detail ? gaze : { row: 4, flip: false });
  });
  launcher.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      clear();
      settle();
      return;
    }
    const delta = { ArrowUp: [0, -24], ArrowDown: [0, 24], ArrowLeft: [-24, 0], ArrowRight: [24, 0] }[e.key];
    if (!delta) return;
    e.preventDefault();
    clear();
    away = null;
    outings = 0;
    settle();
    const r = launcher.getBoundingClientRect(),
      p = fit(r.left + delta[0], r.top + delta[1]);
    place(p.x, p.y);
  });
  window.addEventListener("resize", () => {
    if (root.style.left) {
      const r = launcher.getBoundingClientRect(),
        p = fit(r.left, r.top);
      place(p.x, p.y);
    }
    if (root.dataset.pose === "walk") settle();
    layout();
  });
  function reset() {
    hovered = false;
    clear();
    settle();
  }
  document.addEventListener("visibilitychange", reset);
  reduce.addEventListener("change", reset);
  home
    .decode()
    .then(() => {
      root.hidden = false;
      schedule(true);
    })
    .catch(() => {});
})();
