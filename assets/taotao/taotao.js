(() => {
  const root = document.getElementById("taotao");
  if (!root) return;
  const get = (selector) => root.querySelector(selector);
  const launcher = get("#taotao-open");
  const bubble = get("#taotao-text");
  const canvas = get("#taotao-open canvas");
  const ctx = canvas.getContext("2d");
  const home = get("#taotao-open img");
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  root.lang = "en";
  launcher.setAttribute("aria-label", "Pet Taotao. Drag or use arrow keys to move.");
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
  // Each H3 sheet holds 107 frames at 24 fps, with the last cell empty.
  // Keep only one of these larger decoded images in memory.
  const fallback = { knead: "blink", tilt: "peek", ears: "blink", nose: "peek", scratch: "wash", meow: "watch" };
  const perchClips = ["ledge", "listen", "tuck"];
  const h3Sheets = [
    ...perchClips,
    ...Object.keys(fallback),
    "yawn",
    "eyes",
    "peek",
    "sleep",
    "blink",
    "lick",
    "wash",
    "watch",
    "scan",
    "stretch",
    "roll",
    "bottletap",
    "peanuttap",
  ];
  const h3Cols = 9,
    h3Rows = 12;
  const h3Frames = Array.from({ length: 107 }, (_, i) => [i, 1000 / 24]);
  let movie, planned;
  function prepareMovie(action) {
    if (!h3Sheets.includes(action) || reduce.matches || navigator.connection?.saveData) return null;
    if (movie?.action !== action) {
      const image = new Image();
      image.src = new URL("h3-" + action + ".webp" + assetVersion, home.src).href;
      const ready = image.decode().then(
        () => (image.naturalWidth % h3Cols || image.naturalHeight % h3Rows ? null : image),
        () => null
      );
      movie = { action, ready };
    }
    return movie.ready;
  }
  // Columns, rows and display width on the same 480 x 352 stage.
  const films = {
    "h3-emerge": [8, 8, 480],
    "h3-unfold": [8, 6, 480],
    "h3-tap": [6, 5, 320],
    "h3-right": [6, 5, 320],
    "h3-leftward": [6, 5, 480],
    "h3-downward": [6, 5, 480],
    "h3-upward": [6, 5, 480],
    "h3-bat": [6, 5, 480],
    "h3-strike": [8, 5, 480],
    "h3-stride": [8, 7, 480],
    "h3-judge": [6, 5, 480],
    "h3-settle": [8, 5, 480],
    "h3-up": [8, 6, 600],
    "h3-down": [8, 6, 600],
    "h3-sprint": [11, 5, 480],
  };
  async function filmReady(name) {
    if (reduce.matches || navigator.connection?.saveData) return false;
    try {
      await loadSprite(name);
      const [cols, rows] = films[name];
      return sprites[name].naturalWidth % cols === 0 && sprites[name].naturalHeight % rows === 0;
    } catch {
      return false;
    }
  }
  async function playFilm(name, reverse, flip, fps) {
    if (!(await filmReady(name))) return false;
    const [cols, rows] = films[name],
      count = cols * rows;
    await animate((1000 * count) / fps, (t) => {
      const i = Math.min(count - 1, Math.floor(t * count));
      paint(name, reverse ? count - 1 - i : i, flip);
    });
    return true;
  }

  // Distances are measured in bed widths from the planted paw, not elapsed time.
  // Each cut preserves the contact phase at the join with the deceleration.
  function gaitPlan(length, running) {
    const plan = [];
    let distance = 0;
    const add = (frame, step) => {
      plan.push([frame, distance]);
      distance += step;
    };
    if (running) {
      const start = [0.003, 0.01, 0.03, 0.068, 0.08, 0.11, 0.115, 0.12, 0.11, 0.13];
      const end = [0.14, 0.14, 0.13, 0.14, 0.13, 0.11, 0.09, 0.085, 0.06, 0.032, 0.01, 0];
      const desired = Math.max(0, (length - 1.8) / 0.13);
      const cycles = Math.floor(desired / 33),
        extra = desired % 33;
      const tail = [0, 9, 16, 25, 33].reduce((a, b) => (Math.abs(b - extra) < Math.abs(a - extra) ? b : a));
      start.forEach((step, i) => add(i, step));
      for (let i = 0; i < cycles * 33 + tail; i++) add(10 + (i % 33), 0.13);
      end.forEach((step, i) => add(43 + i, step));
    } else {
      const cycles = Math.max(0, Math.round((length - 0.7) / 0.606));
      for (let i = 0; i < 16; i++) add(i, i < 3 ? 0.016 : 0.0245);
      for (let i = 0; i < cycles * 25; i++) add(16 + (i % 25), 0.606 / 25);
      for (let i = 0; i < 15; i++) add(41 + i, i >= 14 ? 0 : i > 11 ? 0.016 : 0.0245);
    }
    return plan.map(([i, x]) => [i, x / distance]);
  }

  async function videoWalk(destination, following, canRun) {
    const sheet = canRun ? "h3-sprint" : "h3-stride";
    if (!(await Promise.all([filmReady(sheet), filmReady("h3-unfold")])).every(Boolean)) return false;
    let right = destination.x > pos.x;
    await pivot(true, right);
    // Recalculate a moving target each frame. Finish a turn from a planted pose.
    for (let leg = 0; leg < (following ? 3 : 1) && !pending; leg++) {
      const goal = following ? prey() : destination;
      const length = distance(pos, goal) / width;
      if (length < 0.035) break;
      if (goal.x > pos.x !== right && Math.abs(goal.x - pos.x) > width * 0.1) {
        await pivot(false, right);
        right = !right;
        await pivot(true, right);
      }
      const plan = gaitPlan(length, canRun);
      const rate = canRun ? 24 : 30;
      let progress = 0;
      await animate((1000 * (plan.length - 1)) / rate, (t) => {
        if (pending) return true;
        const k = t * (plan.length - 1),
          i = Math.min(plan.length - 2, Math.floor(k));
        const fraction = plan[i][1] + (plan[i + 1][1] - plan[i][1]) * (k - i);
        const next = following ? prey() : destination;
        const behind = (right ? 1 : -1) * (next.x - pos.x) < -width * 0.16;
        if (!behind || !following) {
          const step = (fraction - progress) / Math.max(0.0001, 1 - progress);
          const cap = following ? (width * length * (fraction - progress) * 1.45) / Math.max(1, distance(pos, next)) : 1;
          place(between(pos, next, limit(step, 0, cap)));
        }
        progress = fraction;
        paint(sheet, plan[Math.round(k)][0], right);
      });
      if (!following || distance(pos, prey()) < width * 0.45) break;
    }
    if (following && cursor && !pending && distance(pos, prey()) < width * 0.54) {
      pose("pounce");
      await strike(right);
    }
    await pivot(false, right);
    return true;
  }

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
    blink: [
      "gaze",
      [
        [3, 95],
        [4, 100],
        [5, 65],
        [6, 115],
        [7, 75],
        [8, 120],
      ],
    ],
    scan: [
      "gaze",
      [
        [0, 175],
        [1, 85],
        [2, 70],
        [3, 140],
        [8, 100],
        [9, 120],
        [10, 100],
        [11, 340],
        [10, 90],
        [9, 95],
        [12, 170],
        [13, 100],
        [14, 80],
        [15, 380],
        [14, 100],
        [13, 90],
        [12, 130],
      ],
    ],
  };

  // Local start hour, routine, mean pause (seconds) and relative weights.
  // Peaks around dawn and dusk are a design choice, not a fixed feeding schedule.
  const routines = [
    [0, "night", 20, { knead: 3, ears: 2, sleep: 14, blink: 4, yawn: 4, lick: 1 }],
    [5, "wake", 9, { knead: 5, nose: 3, yawn: 5, stretch: 7, blink: 3, peek: 3, walk: 2 }],
    [6, "dawn", 6, { tilt: 3, meow: 4, peanut: 5, bottle: 3, walk: 6, pounce: 6, jump: 4, stretch: 4, eyes: 3, scan: 2 }],
    [8, "morning", 9, { scratch: 3, nose: 3, ears: 4, peanut: 2, walk: 5, wash: 6, lick: 3, peek: 3, scan: 3, eyes: 2 }],
    [11, "noon", 13, { scratch: 3, nose: 4, lick: 6, wash: 4, blink: 4, sleep: 5, yawn: 3 }],
    [13, "nap", 16, { knead: 4, ears: 2, sleep: 10, roll: 4, yawn: 3, blink: 5, stretch: 1 }],
    [16, "afternoon", 9, { tilt: 5, scratch: 3, peanut: 2, stretch: 5, walk: 6, roll: 3, scan: 3, peek: 3, wash: 2 }],
    [18, "dusk", 5, { ears: 3, meow: 4, tilt: 3, peanut: 5, bottle: 3, pounce: 7, jump: 6, walk: 6, eyes: 3, scan: 2, stretch: 2 }],
    [20, "play", 7, { tilt: 5, meow: 3, ears: 4, knead: 2, peanut: 5, bottle: 3, roll: 4, pounce: 5, walk: 4, eyes: 4, peek: 3, jump: 2, wash: 2 }],
    [22, "bedtime", 13, { knead: 5, nose: 3, lick: 5, yawn: 5, sleep: 8, blink: 4, roll: 2 }],
  ];
  function routine() {
    const hour = new Date().getHours();
    return routines.findLast((r) => hour >= r[0]);
  }
  const shelf = get("#taotao-perch");
  const perched = (at = scene) => at === "shelf";
  const toggle = get("#taotao-chat-toggle"),
    form = get("#taotao-chat"),
    input = get("#taotao-chat input"),
    panel = get("#taotao-bubble"),
    link = get("#taotao-link");
  const recalls = document.querySelectorAll("#taotao-recall, #taotao-return");
  const limit = (x, a, b) => Math.max(a, Math.min(b, x));
  const ease = (t) => t * t * (3 - 2 * t);
  const distance = (p, q) => Math.hypot(p.x - q.x, p.y - q.y);
  const between = (p, q, t) => ({ x: p.x + (q.x - p.x) * t, y: p.y + (q.y - p.y) * t });
  const load = (...sheets) => Promise.all(sheets.map(loadSprite));
  let scene = "bed",
    pos,
    bed,
    customBed = false,
    ledge,
    width,
    height;
  let clock = 0,
    next = 0,
    timer,
    last = 0,
    busy = false,
    drag = null,
    chat = false,
    pending = null;
  let cursor = null,
    armed = false,
    catchAt = 0,
    quietUntil = 0,
    previous,
    topic;
  function pose(name) {
    if (root.dataset.pose !== name) root.dataset.pose = name;
  }
  function setScene(name) {
    scene = root.dataset.scene = name;
  }
  function fit(x, y) {
    const margin = width * 0.13;
    return { x: limit(x, margin, document.documentElement.clientWidth - width - margin), y: limit(y, 12, innerHeight - height - 12) };
  }
  function place(p) {
    pos = p;
    root.style.left = p.x + "px";
    root.style.top = p.y + "px";
    if (!panel.hidden) positionPanel();
  }
  function schedule() {
    planned = null;
    const delay = perched() ? (previous === "jump" ? 1.4 : 3.6) : routine()[2];
    next = clock + delay * (720 + 560 * Math.random());
  }
  function choose() {
    if (perched()) {
      if (previous === "jump" && !navigator.connection?.saveData) return perchClips[Math.floor(Math.random() * perchClips.length)];
      return "down";
    }
    const weights = routine()[3];
    const choices = Object.entries(weights).filter(([a]) => a !== previous && (a !== "jump" || canJump()));
    if (scene === "floor") {
      if (previous !== "watch") choices.push(["watch", 3]);
      choices.push(["home", 10]);
    }
    let n = Math.random() * choices.reduce((sum, [, w]) => sum + w, 0);
    return choices.find(([, w]) => (n -= w) < 0)?.[0] || "home";
  }
  function destination() {
    const vw = document.documentElement.clientWidth;
    const links = [...document.querySelectorAll("a[href],button,input,[role=button]")]
      .filter((el) => !root.contains(el))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width && r.bottom > 0 && r.top < innerHeight);
    const options = Array.from({ length: 32 }, (_, i) => {
      const p = fit(i < 12 ? (i % 2 ? vw : 0) : Math.random() * vw, 65 + Math.random() * Math.max(0, innerHeight - height - 145));
      const blocked = links.some((r) => p.x + width > r.left && p.x < r.right && p.y + height > r.top && p.y < r.bottom);
      const clear = p.x + width < (vw - 900) / 2 || p.x > (vw + 900) / 2;
      return { ...p, score: Math.random() + (distance(p, pos) > Math.min(260, 0.36 * vw) ? 1 : 0) + (clear ? 0.8 : 0) - (blocked ? 6 : 0) };
    });
    return options.sort((a, b) => b.score - a.score)[0];
  }

  // One ground anchor across sheets. Use the same scale throughout each stride,
  // including foreshortened poses. Never stretch a still image to turn its head.
  const sizes = {
    focus: 320,
    seated: 156,
    unfold: 267,
    land: 239,
    emerge: 316,
    dash: 320,
    lounge: 284,
    crouched: 246,
    high: 355,
    reach: 355,
    tap: 335,
    exit: 310,
    bed: 318,
    gaze: 320,
    bat: 260,
    nudge: 260,
    rise: 343,
    run: 322,
    swat: 360,

    groom: 143,
    rest: 302,
    gait: 305,

    catch: 306,
    lift: 284,
    drop: 252,
  };
  function draw(sheet, i, flip = false, dx = 0, dy = 0) {
    const video = typeof sheet !== "string";
    const img = video ? sheet : sprites[sheet];
    if (!img) return;
    const film = !video && films[sheet];
    const cols = film ? film[0] : video ? h3Cols : sheet === "focus" || sheet === "seated" ? 5 : 4;
    const rows = film ? film[1] : video ? h3Rows : cols === 5 ? 5 : sheet === "exit" ? 8 : sheet === "swat" ? 3 : 4;
    const w = film ? film[2] : video ? (img.naturalWidth / h3Cols === 330 ? 480 : sizes[scene === "bed" ? "focus" : "seated"]) : sizes[sheet],
      sw = img.width / cols,
      sh = img.height / rows,
      h = (w * sh) / sw;
    const feet = (w === 600 ? 440 : w === 480 ? 352 : 338) + dy + (sheet === "swat" ? 26 : 0);
    ctx.save();
    ctx.translate(canvas.width / 2, feet);
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, (i % cols) * sw, Math.floor(i / cols) * sh, sw, sh, dx - w / 2, -h, w, h);
    ctx.restore();
  }
  function clear() {
    home.hidden = true;
    canvas.hidden = false;
    ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  function paint(...args) {
    clear();
    draw(...args);
  }
  // All motion uses a single clock. Opening chat freezes even a mid-air frame.
  let track;
  function animate(duration, frame) {
    return new Promise((resolve) => {
      track = { duration, frame, resolve, start: clock };
    });
  }
  function sequence(sheet, frames, flip = false, stopOnTouch = false) {
    // Preserve deliberate holds and the original cadence of video frames.
    frames = frames.map(([i, ms]) => [i, ms >= 230 ? ms : Math.min(ms, 55)]);
    const length = frames.reduce((total, [, ms]) => total + ms, 0);
    const finished = animate(length, (_, t) => {
      for (const [i, ms] of frames) {
        if (t < ms) {
          paint(sheet, i, flip);
          break;
        }
        t -= ms;
      }
      if (stopOnTouch && (pending || (nearby() && cursor.time > track.start))) return true;
    });
    track.canSwat = stopOnTouch && sheet !== "rest";
    return finished;
  }

  // Eye centres in atlas pixels for the 5 x 5 yaw / pitch poses.
  // Keeping these landmarks aligned lets the eyes lead a slower neck turn.
  const eyes = {
    focus: [
      [56.3, 79.6, 81.1, 80.2],
      [59.4, 81.7, 85.2, 82.3],
      [72.5, 79.7, 100, 78.4],
      [82.9, 79.2, 109, 78.7],
      [88.1, 79.5, 112.3, 78.4],
      [60.1, 82, 85.3, 82.8],
      [63, 83.9, 89.4, 85],
      [71.8, 84.2, 99.2, 83.2],
      [80.5, 83.7, 106.3, 83.4],
      [84.5, 81.5, 109.8, 80.7],
      [58.8, 88.3, 82.8, 90.9],
      [64.6, 88.8, 91.2, 90],
      [71.3, 87.8, 99.2, 88.5],
      [79.2, 89.4, 105.5, 88.3],
      [86.9, 89.5, 112.4, 87.9],
      [56.2, 89.9, 82.6, 93.2],
      [65.1, 92.3, 91.5, 94.2],
      [70.6, 92.9, 98.1, 94.2],
      [77.2, 93.8, 104, 93.9],
      [80.9, 96.1, 107.3, 96.2],
      [58.1, 94.5, 82.3, 97.7],
      [61.8, 94.5, 87.2, 95.9],
      [70.5, 97.9, 97.9, 99],
      [79.4, 98.1, 106.1, 97.8],
      [84.8, 98.6, 109.9, 98.3],
    ],
    seated: [
      [51.8, 45.7, 72.2, 43],
      [55.9, 44, 78.2, 44.3],
      [60.9, 44.4, 82.4, 44.2],
      [67.6, 45.1, 88.8, 43.3],
      [71.9, 45.4, 92.5, 45],
      [53.6, 46.6, 74.8, 46.2],
      [56.5, 48.6, 78.2, 48.6],
      [61.5, 48.9, 83.7, 49.2],
      [68, 49.8, 89, 49.6],
      [69.5, 48.4, 90.2, 47.9],
      [48.2, 53.9, 69.8, 54.3],
      [55.1, 54.1, 76.9, 55.3],
      [61.1, 53.9, 83.6, 54.9],
      [67.6, 53.5, 89.8, 55.3],
      [73.2, 53.6, 94.1, 55.5],
      [48.7, 57.5, 70.2, 57.3],
      [56.5, 59.1, 77.4, 58.8],
      [61.8, 58.1, 83.5, 59.1],
      [67.2, 58.8, 88.5, 60.5],
      [68.9, 59.9, 90.5, 61.7],
      [50, 62.3, 71.1, 59.3],
      [54.4, 60.3, 74.9, 59.4],
      [62.3, 61.9, 84.2, 63],
      [69.3, 61.9, 90.5, 63.6],
      [73.4, 64.1, 92.7, 64.3],
    ],
  };
  const head = document.createElement("canvas");
  head.width = 320;
  head.height = 224;
  const layer = head.getContext("2d");
  let gazeX = 0,
    gazeY = 0,
    eyeX = 0,
    eyeY = 0;
  function face() {
    return { x: pos.x + width * (scene === "bed" ? 0.266 : 0.502), y: pos.y + height * (scene === "bed" ? 0.394 : 0.259) };
  }
  function nearby() {
    return cursor && distance(cursor, face()) < width * 1.55 && clock - cursor.time < 2700;
  }
  function look(sheet, u, v) {
    const img = sprites[sheet],
      sw = img.width / 5,
      sh = img.height / 5;
    const bedPose = sheet === "focus";
    // Interpolate along BOTH axes. Even on a diagonal, neighbouring poses
    // enter and leave the mix at zero weight, without a dominant-axis switch.
    const col = Math.min(3, Math.floor(u)),
      row = Math.min(3, Math.floor(v)),
      a = ease(u - col),
      b = ease(v - row),
      corner = row * 5 + col;
    const neighbours = [
      [corner, (1 - a) * (1 - b)],
      [corner + 1, a * (1 - b)],
      [corner + 5, (1 - a) * b],
      [corner + 6, a * b],
    ];
    // Register the eye midpoints before blending, so a turn has just one gaze.
    const centre = [0, 0, 0, 0];
    for (const [i, weight] of neighbours) {
      for (let k = 0; k < 4; k++) centre[k] += eyes[sheet][i][k] * weight;
    }
    const [lx, ly, rx, ry] = centre;
    clear();
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    layer.clearRect(0, 0, head.width, head.height);
    layer.save();
    layer.globalCompositeOperation = "lighter";
    for (const [i, weight] of neighbours) {
      if (!weight) continue;
      ctx.globalAlpha = weight;
      draw(sheet, i);
      const [x1, y1, x2, y2] = eyes[sheet][i];
      layer.globalAlpha = weight;
      layer.drawImage(img, (i % 5) * sw, Math.floor(i / 5) * sh, sw, sh, (lx + rx - x1 - x2) / 2, (ly + ry - y1 - y2) / 2, sw, sh);
    }
    ctx.restore();
    layer.restore();
    const offsetX = limit(eyeX - 0.36 * gazeX, -1, 1);
    const offsetY = limit(eyeY - 0.36 * gazeY, -1, 1);
    const r = bedPose ? 2.2 : 1.7;
    for (const [x, y] of [
      [lx, ly],
      [rx, ry],
    ]) {
      const px = x + offsetX * r * 0.56,
        py = y + offsetY * r * 0.34;
      layer.beginPath();
      layer.ellipse(px, py, r * 0.93, r * 1.15, 0, 0, 2 * Math.PI);
      layer.fillStyle = "#211d1b";
      layer.fill();
      layer.beginPath();
      layer.arc(px - r * 0.37, py - r * 0.47, r * 0.32, 0, 2 * Math.PI);
      layer.fillStyle = "#fffefaeb";
      layer.fill();
    }
    // Keep registration local to the eyes and muzzle. Ears, paws and the
    // cushion use their original coordinates and never follow the pupils.
    const w = sizes[sheet],
      h = (w * sh) / sw;
    const x = (lx + rx) / 2,
      y = (ly + ry) / 2 + 3;
    const mask = layer.createRadialGradient(x, y, bedPose ? 24 : 19, x, y, bedPose ? 44 : 35);
    mask.addColorStop(0, "black");
    mask.addColorStop(1, "transparent");
    layer.globalCompositeOperation = "destination-in";
    layer.fillStyle = mask;
    layer.fillRect(0, 0, sw, sh);
    layer.globalCompositeOperation = "source-over";
    ctx.drawImage(head, 0, 0, sw, sh, 240 - w / 2, 338 - h, w, h);
  }
  function watch(dt, force = false) {
    const sheet = scene === "bed" ? "focus" : "seated";
    if (!sprites[sheet]) return;
    const focus = nearby() && clock > quietUntil;
    const f = face(),
      x = focus ? cursor.x - f.x : 0,
      y = focus ? cursor.y - f.y : 0;
    // A finite focus distance avoids a 180-degree snap at the nose.
    const d = Math.hypot(x, y, width * 0.28);
    const eyesRate = 1 - Math.exp(-dt / 55),
      headRate = 1 - Math.exp(-dt / (focus ? 150 : 245));
    eyeX += (x / d - eyeX) * eyesRate;
    eyeY += (y / d - eyeY) * eyesRate;
    const px = gazeX,
      py = gazeY;
    gazeX += limit((eyeX * 2 - gazeX) * headRate, -dt * 0.009, dt * 0.009);
    gazeY += limit((eyeY * 2 - gazeY) * headRate, -dt * 0.009, dt * 0.009);
    pose(focus ? "look" : scene === "bed" ? "home" : "sit");
    if (!force && Math.abs(gazeX - px) + Math.abs(gazeY - py) < 0.00015) return;
    look(sheet, gazeX + 2, gazeY + 2);
  }
  function rest() {
    eyeX = eyeY = gazeX = gazeY = 0;
    if (!sprites[scene === "bed" ? "focus" : "seated"]) {
      canvas.hidden = true;
      home.hidden = false;
    }
    watch(0, true);
  }

  // One timing source for forward/reverse transitions and held endpoints.
  function span(sheet, flip, reverse = false, frameMs = 46) {
    return animate(frameMs * 16, (t) => {
      const i = Math.min(15, Math.floor(t * 16));
      paint(sheet, reverse ? 15 - i : i, flip);
    });
  }
  async function pivot(standing, flip) {
    if (await playFilm("h3-unfold", !standing, flip, 32)) return;
    await loadSprite("unfold");
    return span("unfold", flip, !standing);
  }
  async function rise(up) {
    await load("focus", "seated");
    if (await playFilm("h3-emerge", !up, false, 30)) {
      setScene(up ? "floor" : "bed");
      return;
    }
    await load("rise", "emerge");
    for (const sheet of up ? ["rise", "emerge"] : ["emerge", "rise"]) {
      await span(sheet, false, !up, 39);
    }
    setScene(up ? "floor" : "bed");
  }
  async function floor() {
    if (perched()) await jump(false);
    if (scene === "bed") await rise(true);
  }
  async function returnHome() {
    if (scene === "bed") return;
    if (perched()) await jump(false);
    if (distance(pos, bed) > 2) await walk(bed);
    if (!pending) {
      place(bed);
      await rise(false);
    }
  }
  function prey() {
    if (!cursor) return pos;
    const offset = cursor.x < pos.x + width / 2 ? 0.16 : 0.84;
    return fit(cursor.x - width * offset, cursor.y - height * 0.8);
  }
  const stepFrame = (travel) => Math.floor((12 * travel) / (width * 0.79)) % 12;
  async function walk(destination, following = false) {
    await loadSprite("seated");
    const first = following ? prey() : destination;
    let right = first.x > pos.x,
      travel = 0,
      velocity = 0,
      elapsed = 0;
    const active = ["dawn", "dusk", "play"].includes(routine()[1]);
    const canRun = distance(first, pos) > width * 2.6 && Math.random() < (following ? 0.86 : active ? 0.68 : 0.43);
    if (await videoWalk(first, following, canRun)) return;
    await load("unfold", "gait");
    if (canRun) await load("dash", "run").catch(() => {});
    await pivot(true, right);
    const walkSpeed = width * 1.32;
    const maxSpeed = canRun && sprites.run && sprites.dash ? width * 3.1 : walkSpeed;
    const accel = width * 5;
    let runningTime = 0,
      turnTime = 0;
    await animate(Math.max(14000, 1000 * (distance(first, pos) / walkSpeed + 2)), (_, t) => {
      const dt = (t - elapsed) / 1000;
      elapsed = t;
      const goal = following ? prey() : destination;
      const left = distance(pos, goal);
      if (left < 1 || (following && t > 5500) || pending) return true;
      const turnBack = right ? goal.x < pos.x - width * 0.14 : goal.x > pos.x + width * 0.14;
      const target = turnBack ? 0 : Math.min(maxSpeed, Math.sqrt(2 * accel * left));
      velocity += limit(target - velocity, -accel * dt, accel * dt);
      if (turnBack || turnTime > 0) {
        turnTime += dt;
        const f = limit(turnTime / 0.98, 0, 1);
        if (f < 0.5) paint("unfold", Math.round(15 - f * 30), right);
        else paint("unfold", Math.round((f - 0.5) * 30), !right);
        if (f === 1) {
          right = !right;
          turnTime = 0;
          velocity = 0;
        }
        return;
      }
      const ds = Math.min(left, velocity * dt);
      place(between(pos, goal, ds / left));
      if (maxSpeed > walkSpeed && velocity > walkSpeed * 0.84) {
        runningTime += dt;
        // Match the extension of the first bound to the gallop cycle.
        if (runningTime < 0.55) paint("dash", Math.min(15, Math.floor((runningTime * 16) / 0.55)), right);
        else paint("run", Math.floor(3 + (runningTime - 0.55) * 22) % 16, right);
      } else {
        runningTime = 0;
        travel += ds;
        paint("gait", stepFrame(travel), right);
      }
    });
    if (following && cursor && !pending && distance(pos, prey()) < width * 0.54) {
      pose("pounce");
      await strike(right);
    }
    await pivot(false, right);
  }
  async function strike(right) {
    if (await playFilm("h3-strike", false, right, 32)) return;
    await loadSprite("catch");
    const ready = pos;
    await animate(890, (_, ms) => {
      const frame = limit(Math.floor((ms - limit(ms - 300, 0, 52)) / 52), 0, 15);
      const reach = ms < 350 ? 0 : ms < 560 ? ease((ms - 350) / 210) : 1 - ease((ms - 560) / 330);
      place(fit(ready.x + (right ? 1 : -1) * width * 0.12 * reach, ready.y));
      paint("catch", frame, right);
    });
    place(ready);
  }
  async function chase() {
    const start = { ...pos },
      origin = scene;
    await loadSprite("seated");
    await floor();
    if (!pending) await walk(null, true);
    if (!pending) {
      await animate(540, () => paint("seated", 12));
      pose("walk");
      if (origin === "bed") await returnHome();
      else {
        if (perched(origin)) await jump(true);
        else await walk(start);
      }
    }
    quietUntil = clock + 440;
  }

  // Only the empty side margin may host a ledge. Its height stays fixed from
  // take-off through landing, even while the reader scrolls.
  function canJump() {
    const vw = document.documentElement.clientWidth;
    return vw >= 1170 && innerHeight >= 520 && (vw - 930) / 2 >= width + 10 && !matchMedia("(pointer: coarse)").matches;
  }
  function station() {
    const vw = document.documentElement.clientWidth;
    const side = ledge.left ? 1 : -1;
    const inset = Math.min((vw - 930) / 4, width * 1.08);
    const center = ledge.left ? inset : vw - inset;
    const x = center - width / 2;
    const floor = innerHeight - 92;
    const y = Math.min(innerHeight * ledge.level, floor - width * 1.2);
    const baseY = Math.min(floor, y + width * 1.76);
    shelf.dataset.side = ledge.left ? "left" : "right";
    Object.assign(shelf.style, { left: center - width * 0.46 + "px", width: width * 0.92 + "px", top: y + "px" });
    return { top: { x, y: y - height + width * 0.024 }, base: fit(x + side * width * 1.04, baseY - height) };
  }
  function closeShelf() {
    shelf.removeAttribute("data-open");
  }
  // The camera was fixed in the source video. Move the crop along that path,
  // leaving the shelf anchored to the page. The extra height clears the tail.
  const jumps = {
    up: [
      [0, 0],
      [0.02767, 0],
      [0.05731, 0],
      [0.09091, 0],
      [0.1166, 0],
      [0.14427, 0],
      [0.16798, 0],
      [0.18775, 0],
      [0.20356, 0],
      [0.21937, 0],
      [0.23913, 0],
      [0.26285, 0],
      [0.28854, 0.04144],
      [0.31621, 0.10811],
      [0.34387, 0.19279],
      [0.37154, 0.27748],
      [0.39723, 0.35856],
      [0.42095, 0.43964],
      [0.44664, 0.51171],
      [0.47036, 0.56937],
      [0.49605, 0.63063],
      [0.52372, 0.67748],
      [0.55138, 0.72252],
      [0.58498, 0.77117],
      [0.61067, 0.81261],
      [0.63439, 0.84865],
      [0.65415, 0.88108],
      [0.67194, 0.91171],
      [0.68972, 0.93874],
      [0.70553, 0.96577],
      [0.72332, 0.98559],
      [0.74506, 1],
      [0.7668, 1],
      [0.79249, 1],
      [0.81621, 1],
      [0.83992, 1],
      [0.85573, 1],
      [0.86957, 1],
      [0.88142, 1],
      [0.89921, 1],
      [0.91304, 1],
      [0.92292, 1],
      [0.93281, 1],
      [0.94862, 1],
      [0.96443, 1],
      [0.97826, 1],
      [0.99012, 1],
      [1, 1],
    ],
    down: [
      [0, 0],
      [0.00593, 0],
      [0.01383, 0],
      [0.01976, 0],
      [0.02767, 0],
      [0.04348, 0],
      [0.05731, 0],
      [0.07708, 0],
      [0.10277, 0],
      [0.13636, 0],
      [0.17984, 0.02342],
      [0.23518, 0.07568],
      [0.3004, 0.14054],
      [0.36759, 0.20721],
      [0.41304, 0.25766],
      [0.44664, 0.30631],
      [0.48024, 0.36036],
      [0.51581, 0.42162],
      [0.55534, 0.48649],
      [0.59486, 0.55495],
      [0.63439, 0.63063],
      [0.67589, 0.71532],
      [0.71542, 0.80541],
      [0.74901, 0.91351],
      [0.77866, 0.98378],
      [0.8004, 1],
      [0.81225, 1],
      [0.81818, 1],
      [0.82016, 1],
      [0.82411, 1],
      [0.83399, 1],
      [0.84387, 1],
      [0.85771, 1],
      [0.87154, 1],
      [0.8834, 1],
      [0.89526, 1],
      [0.90514, 1],
      [0.91502, 1],
      [0.92688, 1],
      [0.93676, 1],
      [0.94466, 1],
      [0.95455, 1],
      [0.96443, 1],
      [0.97233, 1],
      [0.98024, 1],
      [0.98814, 1],
      [0.99605, 1],
      [1, 1],
    ],
  };
  async function leap(up, start, end, right) {
    if (!chat) panel.hidden = true;
    const frames = up ? jumps.up : jumps.down;
    canvas.width = 600;
    canvas.height = 440;
    canvas.style.width = "187.5%";
    canvas.style.bottom = "-4.375%";
    try {
      await animate((frames.length * 1000) / 32, (t) => {
        const i = Math.min(frames.length - 1, Math.floor(t * frames.length));
        const [x, y] = frames[i];
        place({ x: start.x + (end.x - start.x) * x, y: start.y + (end.y - start.y) * y });
        paint(up ? "h3-up" : "h3-down", i, right);
      });
    } finally {
      canvas.width = 480;
      canvas.height = 352;
      canvas.style.removeProperty("width");
      canvas.style.removeProperty("bottom");
      paint("h3-unfold", 47, right);
    }
  }
  async function jump(up) {
    if (up === perched() || !canJump()) return;
    const film = filmReady(up ? "h3-up" : "h3-down");
    const stance = up ? "h3-judge" : "h3-settle";
    const prepared = filmReady(stance);
    await loadSprite("seated");
    if (up) {
      if (!reduce.matches) await floor();
      if (pending || !canJump()) return;
      ledge = { left: pos.x + width / 2 < innerWidth / 2, level: Math.random() < 0.5 ? 0.46 : 0.55 };
      const target = station().base;
      if (!reduce.matches && distance(pos, target) > 1) await walk(target);
      if (pending || !canJump()) return;
      shelf.setAttribute("data-open", "");
    }
    pose(up ? "jump" : "down");
    const { base, top } = station();
    const start = up ? base : top,
      end = up ? top : base;
    const right = end.x > start.x;
    if (!reduce.matches) {
      await pivot(true, right);
      if (up && !pending && (await prepared)) await playFilm(stance, false, right, 26);
      if (up && (!canJump() || pending)) {
        closeShelf();
        await pivot(false, right);
        return;
      }
      if (await film) await leap(up, start, end, right);
      else {
        await load("lift", "drop", "land");
        const sheet = up ? "lift" : "drop";
        const takeoff = up ? 360 : 230,
          airtime = up ? 475 : 490;
        const arc = Math.abs(end.y - start.y) * 0.46;
        await animate(takeoff + airtime + (up ? 225 : 0), (_, ms) => {
          const t = limit((ms - takeoff) / airtime, 0, 1);
          const p = between(start, end, t);
          p.y -= 4 * arc * t * (1 - t);
          place(p);
          const launch = up ? 4 : 3;
          const frame = ms < takeoff ? (launch * ms) / takeoff : t < 1 ? launch + (12 - launch) * t : 12 + (4 * (ms - takeoff - airtime)) / 225;
          paint(sheet, Math.min(15, Math.floor(frame)), right);
        });
        if (!up) await span("land", right, false, 42);
      }
      if (!up) {
        if (!pending && (await prepared)) await playFilm(stance, false, right, 28);
        closeShelf();
        setScene("floor");
      }
      await pivot(false, right);
    }
    if (up && canJump()) {
      setScene("shelf");
      place(station().top);
    } else {
      setScene("floor");
      closeShelf();
      place(canJump() ? station().base : fit(pos.x, pos.y));
    }
  }

  function target(event) {
    const r = launcher.getBoundingClientRect();
    const x = (event.clientX - r.left) / r.width - 0.5,
      y = (event.clientY - r.top) / r.height - 0.5;
    const row = y < -0.2 ? 0 : y > 0.18 ? 12 : Math.abs(x) < 0.2 ? 4 : 8;
    return { row, flip: x > 0.1 };
  }
  async function swat({ row, flip }) {
    const response = { 0: "upward", 4: "tap", 8: flip ? "right" : "leftward", 12: "downward" }[row];
    if (await playFilm("h3-" + response, false, false, 32)) return;
    const sheet = { 0: "high", 4: "tap", 8: "reach", 12: "swat" }[row];
    await loadSprite(sheet);
    if (sheet === "swat")
      return sequence(
        sheet,
        [
          [0, 56],
          [1, 56],
          [2, 54],
          [3, 50],
          [4, 47],
          [5, 45],
          [6, 58],
          [7, 54],
          [8, 50],
          [9, 52],
          [10, 53],
          [11, 78],
        ],
        flip
      );
    await span(sheet, flip, false, 44);
    if (Math.random() < 0.3 && !pending) await span(sheet, flip, false, 36);
  }
  const preference = "taotao.hidden";
  function isHidden() {
    try {
      return localStorage.getItem(preference) === "yes";
    } catch {
      return false;
    }
  }
  function remember(hidden) {
    try {
      if (hidden) localStorage.setItem(preference, "yes");
      else localStorage.removeItem(preference);
    } catch {
      /* Private storage may be disabled. */
    }
  }
  let animationId;
  function hide() {
    cancelAnimationFrame(animationId);
    closeShelf();
    movie = null;
    for (const name of Object.keys(films)) {
      delete sprites[name];
      loads.delete(name);
    }
    root.hidden = true;
    for (const button of recalls) button.hidden = false;
    clearTimeout(timer);
    cursor = null;
    armed = false;
  }

  // A slit opens at the raised paw. Clip the walk at its edge, tail last.
  async function leave() {
    remember(true);
    if (reduce.matches) {
      hide();
      return;
    }
    pose("leave");
    say("See you! Tap the paw to call me back.", 1200);
    const right = pos.x < innerWidth / 2 - width / 2;
    try {
      await Promise.race([loadSprite("exit").catch(() => {}), new Promise((r) => setTimeout(r, 1100))]);
      const walkOut = !!sprites.exit;
      const original = document.createElement("canvas");
      original.width = canvas.width;
      original.height = canvas.height;
      if (home.hidden) original.getContext("2d").drawImage(canvas, 0, 0);
      else if (home.naturalWidth) original.getContext("2d").drawImage(home, 80, 110, 320, 228);
      await animate(1980, (_, t) => {
        clear();
        if (t < 200) {
          ctx.globalAlpha = 1 - t / 200;
          ctx.drawImage(original, 0, 0);
          ctx.globalAlpha = 1;
        }
        ctx.save();
        if (right) {
          ctx.translate(480, 0);
          ctx.scale(-1, 1);
        }
        const open = ease(limit((t - 260) / 510, 0, 1)) * ease(limit((1980 - t) / 330, 0, 1));
        const x = 104,
          y = 230;
        if (open > 0) {
          ctx.save();
          ctx.translate(x, y);
          ctx.scale(open, open);
          ctx.beginPath();
          ctx.moveTo(0, -112);
          ctx.bezierCurveTo(-38, -58, -6, -10, -28, 24);
          ctx.quadraticCurveTo(-37, 74, 0, 117);
          ctx.bezierCurveTo(27, 55, 3, 0, 17, -40);
          ctx.quadraticCurveTo(19, -88, 0, -112);
          const glow = ctx.createLinearGradient(-24, 0, 16, 0);
          glow.addColorStop(0, "#7fcbec");
          glow.addColorStop(0.43, "#192742");
          glow.addColorStop(1, "#486397");
          ctx.fillStyle = glow;
          ctx.shadowBlur = 10;
          ctx.shadowColor = "#69c6ff";
          ctx.fill();
          ctx.strokeStyle = "#c6f3ff";
          ctx.lineWidth = 3;
          ctx.stroke();
          for (let i = 0; i < 9; i++) {
            const a = i * 2.4 + t * 0.001,
              r = 2 + Math.sin(a * 3);
            ctx.fillStyle = i % 2 ? "#81c9ec" : "#eaf6ff";
            ctx.fillRect(Math.cos(a) * 40, Math.sin(a) * 116, r, r);
          }
          ctx.restore();
        }
        ctx.beginPath();
        ctx.rect(x, 0, 480 - x, 352);
        ctx.clip();
        if (!walkOut) {
          ctx.drawImage(original, -390 * ease(limit((t - 560) / 1070, 0, 1)), 0);
        } else if (t < 480) {
          ctx.globalAlpha = limit(t / 160, 0, 1);
          draw("exit", Math.floor(t / 60), false, -t * 0.12);
        } else if (t < 870) {
          const f = (t - 480) / 390;
          draw("exit", 8 + Math.floor(12 * f), false, 4 * (1 - f));
        } else {
          const d = 310 * limit((t - 870) / 825, 0, 1);
          draw("exit", 20 + stepFrame((d * width) / 320), false, -d);
        }
        ctx.restore();
      });
    } finally {
      hide();
    }
  }
  // Toys share the cat's canvas and ground plane. Their trajectories start
  // at paw contact; only the cat moves once the toy has come to rest.
  function bottle(t) {
    const a = limit((t - 528) / 465, 0, 1);
    const bounce = limit((t - 993) / 340, 0, 1);
    ctx.save();
    ctx.fillStyle = "#ab8062";
    ctx.beginPath();
    ctx.roundRect(22, 336, 383, 12, 5);
    ctx.fill();
    ctx.fillStyle = "#e2bd8e";
    ctx.fillRect(22, 336, 383, 4);
    ctx.translate(145, 336);
    ctx.rotate((-Math.PI / 2) * (0.32 * a + 0.68 * a * a) + 0.15 * Math.abs(Math.sin(2 * Math.PI * bounce)) * (1 - bounce));
    const glass = ctx.createLinearGradient(0, 0, 51, 0);
    glass.addColorStop(0, "#599bbb");
    glass.addColorStop(0.26, "#e6faff");
    glass.addColorStop(0.57, "#8bcde2");
    glass.addColorStop(1, "#4296b9");
    ctx.fillStyle = glass;
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "#3a7893";
    ctx.beginPath();
    ctx.moveTo(6, -1);
    ctx.quadraticCurveTo(0, -1, 0, -8);
    ctx.lineTo(0, -76);
    ctx.bezierCurveTo(0, -88, 14, -88, 14, -102);
    ctx.lineTo(14, -111);
    ctx.lineTo(37, -111);
    ctx.bezierCurveTo(37, -85, 51, -92, 51, -76);
    ctx.lineTo(51, -8);
    ctx.quadraticCurveTo(51, -1, 45, -1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#26609a";
    ctx.beginPath();
    ctx.roundRect(10, -118, 31, 14, 4);
    ctx.fill();
    ctx.fillStyle = "#fffbec";
    ctx.fillRect(1, -70, 49, 40);
    ctx.fillStyle = "#366797";
    for (const [x, y, r] of [
      [25, -44, 8],
      [14, -54, 3],
      [23, -59, 3],
      [32, -58, 3],
      [38, -51, 3],
    ]) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, 2 * Math.PI);
      ctx.fill();
    }
    ctx.restore();
  }
  function peanut(x, t) {
    const b = limit(t / 490, 0, 1);
    ctx.save();
    ctx.translate(x, 323 - 24 * Math.abs(Math.sin(2 * Math.PI * b)) * (1 - b));
    ctx.rotate(-0.2 - 2 * Math.PI * (1 - (1 - b) ** 2));
    const gold = ctx.createLinearGradient(0, -13, 0, 12);
    gold.addColorStop(0, "#ffe1a0");
    gold.addColorStop(0.47, "#eda844");
    gold.addColorStop(1, "#ae5b16");
    ctx.fillStyle = gold;
    ctx.strokeStyle = "#8f561e";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(-32, -27, -36, 26, 0, 9);
    ctx.bezierCurveTo(31, 28, 35, -28, 0, -8);
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = "#aa631a";
    ctx.lineWidth = 1.8;
    for (const u of [-16, -8, 9, 16]) {
      ctx.beginPath();
      ctx.moveTo(u, -8);
      ctx.lineTo(u - 2, 8);
      ctx.stroke();
    }
    ctx.restore();
  }
  async function toys(action) {
    const tap = action === "peanut",
      sheet = tap ? "bat" : "nudge";
    const ready = prepareMovie(tap ? "peanuttap" : "bottletap");
    await floor();
    pose(action);
    const right = pos.x + width / 2 < innerWidth / 2;
    if (ready) {
      const image = await ready;
      if (pending) return;
      if (image) return sequence(image, h3Frames, right);
    }
    await load(sheet, "gait", "unfold", "seated", ...(tap ? ["crouched"] : []));
    if (!tap) {
      await animate(3590, (_, t) => {
        const ms = t - 690;
        if (ms < 0) {
          clear();
          draw("seated", ms < -400 ? 12 : ms < -300 ? 11 : ms < -200 ? 10 : 15, right);
          return;
        }
        if (ms > 2450) {
          paint("seated", ms < 2670 ? 15 : ms < 2760 ? 16 : ms < 2830 ? 17 : 12, right);
          return;
        }
        const i = limit(Math.floor((ms - 270) / 54), 0, 15);
        clear();
        ctx.save();
        if (right) {
          ctx.translate(480, 0);
          ctx.scale(-1, 1);
        }
        ctx.globalAlpha = limit(Math.min(ms, 2450 - ms) / 145, 0, 1);
        bottle(ms);
        const presence = ctx.globalAlpha;
        ctx.globalAlpha = 1 - presence;
        if (presence < 1) draw("seated", 15, false, 40 * presence);
        ctx.globalAlpha = presence;
        draw("nudge", i, false, -6);
        ctx.restore();
      });
      return;
    }
    const advance = (right ? 1 : -1) * width * 0.305;
    const start = { ...pos },
      end = fit(pos.x + advance, pos.y);
    const hop = (Math.abs(end.x - start.x) * 320) / width;
    await pivot(true, right);
    await span("crouched", right, false, 39);
    await animate(3020, (_, ms) => {
      const travel = ease(limit((ms - 1150) / 615, 0, 1));
      place(between(start, end, travel));
      const second = ms > 1640;
      const phase = second ? ms - 1640 : ms;
      const t = Math.max(0, phase - 565);
      // Exponential drag slows the toy between the first tap and the catch.
      const slide = (1 - (1 - limit(t / 615, 0, 1)) ** 3) * (second ? 80 : hop);
      const x = 133 + (second ? -hop : 0) + hop * travel - slide;
      clear();
      ctx.save();
      if (right) {
        ctx.translate(480, 0);
        ctx.scale(-1, 1);
      }
      ctx.globalAlpha = limit(Math.min(ms, 3020 - ms) / 190, 0, 1);
      peanut(x, t);
      ctx.globalAlpha = 1;
      if (travel > 0 && travel < 1) draw("gait", stepFrame(travel * Math.abs(end.x - start.x)));
      else draw("bat", limit(Math.floor((phase - 210) / 51), 0, 15), false, 7);
      ctx.restore();
    });
    await span("crouched", right, true, 39);
    await pivot(false, right);
  }
  async function run(action, aim) {
    if (action === "leave") return leave();
    if (action === "jump" || action === "down") return jump(action === "jump");
    if (perchClips.includes(action)) {
      const image = await prepareMovie(action);
      if (image && perched() && !pending) await sequence(image, h3Frames, false, true);
      return;
    }
    if (action === "home") return returnHome();
    if (action === "swat") {
      if (scene === "bed") {
        await swat(aim);
      } else if (await playFilm("h3-bat", false, aim.flip, 32)) return;
      else if (perched()) {
        await loadSprite("groom");
        await sequence(
          "groom",
          [
            [8, 95],
            [9, 80],
            [12, 85],
            [13, 64],
            [11, 55],
            [10, 70],
            [8, 150],
          ],
          !aim.flip
        );
      } else await strike(aim.flip);
      return;
    }
    if (action === "peanut" || action === "bottle") return toys(action);
    if (action === "chase") return chase();
    if (action === "walk" || action === "pounce") {
      await floor();
      if (action === "walk") return walk(destination());
      const right = pos.x < innerWidth / 2 - width / 2;
      await loadSprite("seated");
      await pivot(true, right);
      await strike(right);
      return pivot(false, right);
    }
    const [sheet, frames] = clips[fallback[action] || action];
    const requestedAt = clock;
    const ready = prepareMovie(action);
    if (!ready) await loadSprite(sheet);
    if (["gaze", "bed"].includes(sheet)) await returnHome();
    else if (sheet !== "groom" || !perched()) await floor();
    pose(action);
    if (ready) {
      // Start only at frame zero. A slow download can serve a future visit
      // to this pose, but must never replace a motion already in progress.
      const image = await Promise.race([ready, new Promise((resolve) => setTimeout(resolve, 1650))]);
      if (pending || (nearby() && cursor.time > requestedAt)) return;
      if (image) return sequence(image, h3Frames, false, sheet !== "rest");
      await loadSprite(sheet);
    }
    if (sheet === "rest") {
      await loadSprite("lounge");
      await span("lounge", false);
    }
    await sequence(sheet, frames, false, true);
    if (sheet === "rest") await span("lounge", false, true);
  }

  async function play(action, aim) {
    if (root.hidden || root.dataset.pose === "leave") return;
    if (busy || chat || drag) {
      if (pending?.action !== "leave") pending = { action, aim };
      // A tap also opens chat. End stationary clips before the clock pauses,
      // but don't cut a jump short or leave a transition half finished.
      if (pending?.action === "swat" && track?.canSwat) {
        track.resolve();
        track = null;
      }
      return;
    }
    busy = true;
    pose(action);
    armed = false;
    try {
      await run(action, aim);
      if (chat && pending?.action === "swat") {
        const tap = pending;
        pending = null;
        pose("swat");
        await run("swat", tap.aim);
      }
    } catch {
      // Still functional if an optional animation fails to load.
      if (action === "jump" && !perched()) closeShelf();
      if (action === "leave") hide();
    } finally {
      busy = false;
      if (!root.hidden) {
        previous = action;
        rest();
        schedule();
      }
    }
  }
  function positionPanel() {
    const v = window.visualViewport;
    const left = v?.offsetLeft || 0,
      top = v?.offsetTop || 0;
    const right = left + (v?.width || document.documentElement.clientWidth),
      bottom = top + (v?.height || innerHeight);
    const cx = pos.x + width / 2,
      w = panel.offsetWidth,
      h = panel.offsetHeight;
    const x = limit(cx - w / 2, left + 7, right - w - 7);
    const below = pos.y - h - 13 < top && pos.y + height + 13 + h < bottom;
    const y = below ? pos.y + height + 12 : pos.y - h - 12;
    panel.style.left = x + "px";
    panel.style.top = limit(y, top + 6, bottom - h - 6) + "px";
    panel.style.setProperty("--tail", limit(cx - x, 16, w - 21) + "px");
    panel.toggleAttribute("data-below", below);
  }
  function say(text, ms = 0, url = null) {
    clearTimeout(timer);
    bubble.textContent = text;
    link.hidden = !url;
    if (url) {
      link.href = url.href;
      link.textContent = url.label;
    }
    panel.hidden = false;
    positionPanel();
    if (ms)
      timer = setTimeout(() => {
        if (!chat) panel.hidden = true;
      }, ms);
  }
  function habits() {
    const r = routine(),
      period = r[1];
    const hour = (x) => String(x).padStart(2, "0") + ":00";
    const until = routines[routines.indexOf(r) + 1]?.[0] ?? 24;
    const title = {
      night: "Night",
      wake: "Waking up",
      dawn: "Morning hunt",
      morning: "Morning patrol",
      noon: "Noon",
      nap: "Nap time",
      afternoon: "Afternoon",
      dusk: "Evening hunt",
      play: "Playtime",
      bedtime: "Bedtime",
    };
    get("#taotao-habits strong").textContent = title[period] + " · " + hour(r[0]) + "–" + hour(until);
    get("#taotao-habits span").textContent = window.taotaoReply("habits", { period }).text;
  }
  const endpoint = root.dataset.chatEndpoint;
  const aiChoice = get("#taotao-ai");
  const cloud = get("#taotao-cloud");
  const hasModel = endpoint === "https://taotao.shihaocheng.com/chat";
  let conversation = [],
    inFlight;
  if (hasModel) {
    try {
      aiChoice.checked = localStorage.getItem("taotao.ai") !== "off";
    } catch {
      /* Storage can be unavailable. */
    }
    aiChoice.addEventListener("change", () => {
      cancelReply();
      conversation = [];
      try {
        localStorage.setItem("taotao.ai", aiChoice.checked ? "on" : "off");
      } catch {
        /* Use the choice for this page. */
      }
      say(aiChoice.checked ? "I can answer more questions now!" : "Local replies only. You can still ask me to play!");
    });
  }
  function cancelReply() {
    inFlight?.abort();
    inFlight = null;
  }
  function setChat(open, focus = true) {
    if (!open) {
      cancelReply();
      conversation = [];
    }
    if (cloud) cloud.hidden = !open || !hasModel;
    chat = open;
    holding = false;
    catchAt = 0;
    armed = false;
    cursor = null;
    toggle.setAttribute("aria-expanded", String(open));
    root.toggleAttribute("data-chat", open);
    form.hidden = !open;
    if (open) {
      habits();
      say(
        focus
          ? canJump()
            ? "I’m Taotao. Ask about Shihao or try “jump up”."
            : "I’m Taotao. Ask about Shihao or try “stretch”."
          : "Gotcha! I’m Taotao, Shihao’s cat."
      );
      if (focus) input.focus({ preventScroll: true });
    } else {
      panel.hidden = true;
      input.blur();
      if (!busy) schedule();
    }
  }
  toggle.addEventListener("click", () => setChat(!chat));
  get("#taotao-close").addEventListener("click", () => {
    setChat(false);
    toggle.focus({ preventScroll: true });
  });
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && chat) {
      setChat(false);
      toggle.focus({ preventScroll: true });
    }
  });
  document.addEventListener("pointerdown", (e) => {
    if (chat && !root.contains(e.target)) setChat(false);
  });
  // Direct commands, greetings, contact and navigation stay instant and local.
  // Longer questions often contain several keywords that would otherwise mask intent.
  function wantsModel(message, local) {
    if (!hasModel || !aiChoice.checked || local.verified || local.action === "leave" || local.action === "jump" || local.action === "down")
      return false;
    if (/https?:|@|\b(?:api[ _-]?key|password|secret|token|sk-)|密码|密钥|\d{8}/i.test(message)) return false;
    if (local.unknown) return true;
    if (/^(?:link(?: please)?|链接|网址|地址|the (?:first|second) one|第[一二][篇个])[?.!。！？ ]*$/i.test(message)) return false;
    if (
      /为什么|怎么做到|如何|能否|介绍一下|讲讲|区别|对比|比较|解释|具体|关系|详细|共同点|除了|哪个|哪些|这篇|这两个|那两个|\b(why|compare|explain|difference|between|relate|connects?|which|elaborate|tell me more|how (?:do|does|would|did|could))\b/i.test(
        message
      )
    )
      return true;
    if (local.action) return false;
    return /[\p{Script=Han}]/u.test(message) ? message.length > 14 : message.length > 44;
  }
  function rememberTurn(message, text) {
    if (!hasModel || !aiChoice.checked || /https?:|@|\b(?:api[ _-]?key|password|secret|token|sk-)|密码|密钥|\d{8}/i.test(message)) return;
    conversation.push({ role: "user", content: message.slice(0, 256) }, { role: "assistant", content: text.slice(0, 320) });
    conversation = conversation.slice(-4);
  }
  async function ask(message, context, local) {
    const controller = new AbortController();
    inFlight = controller;
    const timeout = setTimeout(() => controller.abort(), 15000);
    say("Let me think…");
    let reply = local.action || local.unknown ? { text: "I couldn’t reach my AI just now. I can still show you Shihao’s papers or CV." } : local;
    try {
      const res = await fetch(endpoint, {
        method: "POST",
        mode: "cors",
        credentials: "omit",
        cache: "no-store",
        redirect: "error",
        referrerPolicy: "no-referrer",
        signal: controller.signal,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message, history: conversation, ...context }),
      });
      if (res.ok) {
        const data = await res.json();
        if (
          typeof data.text === "string" &&
          data.text.length <= 350 &&
          /[a-z]/i.test(data.text) &&
          !/[<>]|https?:|www\.|[^\P{L}\p{Script=Latin}]/iu.test(data.text)
        ) {
          const link = typeof data.topic === "string" ? window.taotaoLink(data.topic) : undefined;
          reply = { text: data.text.trim(), topic: link ? data.topic : undefined, link };
        }
      }
    } catch {
      /* The local answer remains available offline, on timeout and at the daily limit. */
    } finally {
      clearTimeout(timeout);
    }
    if (inFlight !== controller || !chat) return;
    inFlight = null;
    if (reply.topic) topic = reply.topic;
    if (reply !== local || !local.unknown) rememberTurn(message, reply.text);
    say(reply.text, 0, reply.link);
  }
  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const message = input.value.trim().slice(0, 512);
    if (!message) return;
    cancelReply();
    const context = { scene, pose: root.dataset.pose, period: routine()[1], topic };
    const reply = window.taotaoReply(message, { ...context, canJump: canJump() });
    input.value = "";
    if (wantsModel(message, reply)) {
      input.focus({ preventScroll: true });
      ask(message, context, reply);
      return;
    }
    if (reply.topic) topic = reply.topic;
    if (reply.action) {
      setChat(false);
      say(reply.text, reply.action === "down" ? 1000 : 2600);
      request(reply.action);
    } else {
      if (!reply.unknown) rememberTurn(message, reply.text);
      say(reply.text, 0, reply.link);
      input.focus({ preventScroll: true });
    }
  });
  function request(action, aim) {
    if (action === "leave") {
      if (chat) setChat(false);
      remember(true);
    }
    play(action, aim);
  }
  get("#taotao-leave").addEventListener("click", () => request("leave"));
  for (const button of recalls)
    button.addEventListener("click", () => {
      remember(false);
      show();
      launcher.focus({ preventScroll: true });
    });
  window.visualViewport?.addEventListener("resize", () => {
    if (chat) positionPanel();
  });
  window.visualViewport?.addEventListener("scroll", () => {
    if (chat) positionPanel();
  });

  let skipClick = false,
    holding = false;
  function moveBed(p) {
    if (scene === "bed") {
      customBed = true;
      bed = p;
    }
    place(p);
  }
  launcher.addEventListener("pointerdown", (e) => {
    if (e.button || !e.isPrimary) return;
    if (chat) setChat(false);
    skipClick = false;
    if (busy || perched()) return;
    drag = { id: e.pointerId, dx: pos.x - e.clientX, dy: pos.y - e.clientY, start: pos };
    launcher.setPointerCapture(e.pointerId);
  });
  function release(e) {
    if (drag?.id === e.pointerId) {
      drag = null;
      armed = false;
      schedule();
    }
  }
  launcher.addEventListener("lostpointercapture", release);
  launcher.addEventListener("pointerup", release);
  launcher.addEventListener("pointercancel", release);
  launcher.addEventListener("click", (e) => {
    if (!skipClick || !e.detail) {
      request("swat", e.detail ? target(e) : { row: 4, flip: false });
      setChat(true, false);
    }
    skipClick = false;
  });
  launcher.addEventListener("keydown", (e) => {
    const delta = { ArrowUp: [0, -22], ArrowDown: [0, 22], ArrowRight: [22, 0], ArrowLeft: [-22, 0] }[e.key];
    if (!delta || busy || perched()) return;
    e.preventDefault();
    moveBed(fit(pos.x + delta[0], pos.y + delta[1]));
    schedule();
  });

  // Let a passing cursor catch the eye first. A chase requires a close approach
  // followed by a retreat. Circling a stationary cat never moves the bed.
  window.addEventListener(
    "pointermove",
    (e) => {
      if (chat || root.hidden || !e.isPrimary) return;
      if (drag?.id === e.pointerId) {
        const p = fit(e.clientX + drag.dx, e.clientY + drag.dy);
        if (distance(p, drag.start) > 5) skipClick = true;
        if (skipClick) moveBed(p);
        return;
      }
      if (e.pointerType === "touch" || reduce.matches) return;
      holding = !!e.target.closest?.("#taotao-chat-toggle,#taotao-leave");
      if (holding) {
        armed = false;
        catchAt = 0;
        return;
      }
      if (e.buttons) return;
      cursor = { x: e.clientX, y: e.clientY, time: clock };
      if (busy || clock < quietUntil) return;
      const d = distance(face(), cursor);
      if (d < width * 0.93) {
        if (!armed) armed = { since: clock };
        catchAt = 0;
      } else if (armed && d > width * 1.65 && clock - armed.since > 120) {
        if (!catchAt) catchAt = clock + 240;
        if (e.target.closest?.('a,button,input,textarea,select,[role="button"]')) armed = false;
      }
    },
    { passive: true }
  );
  function forgetCursor() {
    cursor = null;
    holding = false;
    armed = false;
    catchAt = 0;
  }
  document.documentElement.addEventListener("pointerleave", forgetCursor);
  window.addEventListener("blur", forgetCursor);
  document.addEventListener("visibilitychange", () => {
    last = 0;
    forgetCursor();
  });
  function update(now) {
    if (root.hidden) return;
    animationId = requestAnimationFrame(update);
    // Bound the simulation step to preserve the in-between poses after a slow frame.
    const dt = last ? Math.min(26, now - last) : 0;
    last = now;
    if (
      document.hidden ||
      (chat && root.dataset.pose !== "swat" && pending?.action !== "swat") ||
      drag ||
      (holding && root.dataset.pose !== "leave" && !pending)
    )
      return;
    clock += dt;
    if (track) {
      const t = pending?.action === "leave" ? track.duration : Math.min(clock - track.start, track.duration);
      const done = track.frame(t / track.duration, t);
      if (done || t >= track.duration) {
        const completed = track;
        track = null;
        completed.resolve();
      }
      return;
    }
    if (busy || chat) return;
    if (pending) {
      const job = pending;
      pending = null;
      play(job.action, job.aim);
      return;
    }
    if (reduce.matches) return;
    if (armed && clock - cursor.time > 3000) armed = false;
    if (armed && catchAt && clock >= catchAt && distance(face(), cursor) > width * 1.5) {
      catchAt = 0;
      play("chase");
      return;
    }
    if (cursor || Math.abs(gazeX) + Math.abs(gazeY) > 0.002) {
      watch(dt);
      if (cursor && clock - cursor.time > 3800 && !armed) cursor = null;
    }
    if (clock >= next - 1600 && !nearby()) {
      if (!planned) {
        planned = choose();
        prepareMovie(["peanut", "bottle"].includes(planned) ? planned + "tap" : planned);
      }
      if (clock >= next) play(planned);
    }
  }
  function measure() {
    const r = launcher.getBoundingClientRect();
    width = r.width;
    height = r.height;
    return r;
  }
  function show() {
    if (!root.hidden) return;
    for (const button of recalls) button.hidden = true;
    root.hidden = false;
    home.hidden = false;
    canvas.hidden = true;
    panel.hidden = true;
    setScene("bed");
    pose("home");
    root.style.cssText = "";
    pending = null;
    quietUntil = 0;
    forgetCursor();
    const initial = measure();
    root.style.right = "auto";
    root.style.bottom = "auto";
    customBed = false;
    bed = fit(initial.left, initial.top);
    place(bed);
    schedule();
    last = 0;
    animationId = requestAnimationFrame(update);
    if (!reduce.matches) {
      loadSprite("focus")
        .then(() => {
          if (!busy && scene === "bed") rest();
        })
        .catch(() => {});
      loadSprite("exit").catch(() => {});
      let welcome = true;
      try {
        welcome = !sessionStorage.getItem("taotao.welcome");
        sessionStorage.setItem("taotao.welcome", "yes");
      } catch {
        /* In-memory only. */
      }
      if (welcome) say("I’m Taotao! Shihao is looking for a PhD position for Fall 2027.", 4800);
    }
  }
  function resize() {
    if (root.hidden) return;
    const old = width;
    measure();
    bed = customBed
      ? fit(bed.x + old - width, bed.y)
      : fit(innerWidth - width - (innerWidth < 768 ? 15 : 24), innerHeight - height - (innerWidth < 768 ? 10 : 114));
    if (!canJump()) {
      closeShelf();
      if (perched()) setScene("floor");
    }
    place(perched() ? station().top : scene === "bed" ? bed : fit(pos.x, pos.y));
  }
  window.addEventListener("resize", resize);
  window.addEventListener("pageshow", () => {
    if (isHidden()) hide();
    else show();
  });
  if (isHidden()) hide();
  else show();
})();
