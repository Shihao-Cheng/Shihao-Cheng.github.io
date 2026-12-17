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
  launcher.setAttribute("aria-label", "Play with Taotao. Drag or use arrow keys to move.");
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
  const fallback = {
    midnight: "yawn",
    doze: "sleep",
    snuggle: "blink",
    knead: "blink",
    tilt: "peek",
    ears: "blink",
    nose: "peek",
    scratch: "wash",
    meow: "watch",
  };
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
    "jdwater",
    "jdwater-r",
    "nut",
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
  // Columns, rows and display width on the same 600 x 440 stage.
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
    "h3-up": [9, 8, 600],
    "h3-down": [9, 8, 600],
    "h3-quickbat": [6, 5, 320],
    "orbit-focus": [10, 8, 320],
    "orbit-seated": [10, 8, 156],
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

  // Each displacement is measured between two exposures of the supporting
  // paw. 220 source pixels correspond to one pet width. Join only at matching
  // phases of the gait, with an optional half-cycle before the final stride.
  const tracks = {
    stride: {
      dx: [
        4.9, 5.4, 5.6, 5.5, 5.6, 5.7, 5.5, 5.4, 5.7, 5.8, 5.3, 5.5, 6, 5.5, 5.3, 4.3, 5.2, 5.3, 5.1, 5.2, 5.3, 5.1, 5.8, 4.3, 6.3, 5.6, 5.9, 6.1, 4.3,
        5.6, 5.3, 5.4, 5.3, 4.8, 5.9, 5.1, 5.3, 5.5, 5.7, 5.4, 5.2, 5.3, 5.2, 5, 5.1, 5.2, 5.4, 5.8, 5, 5.9, 5.6, 6, 6.9, 5.5, 2, 0,
      ],
      y: [
        0, 0, 0, 0, 0.1, 0, 0, 0, 0, 0, 0, 0, 0, 0, -0.1, 0, 0, 0, 0.1, 0.1, 0.1, 0.1, 0, 0, 0.1, 0, 0, 0, 0, 0, -0.2, 0.1, 0.1, 0.1, 0, 0, -0.1, 0.1,
        0, 0.1, 0, -0.1, 0, 0, 0.1, 0.1, 0.3, 0.1, 0.1, 0.4, 0.5, 0.5, 0.7, 0.6, -0.1, 0,
      ],
      joins: { "28-41": 4.4, "28-16": 3.6, "15-41": 3.8, "40-16": 5.4 },
    },
    sprint: {
      dx: [
        0.4, 1.6, 6.7, 14.7, 17.4, 24.6, 25.5, 24.1, 29.2, 29.1, 31.8, 35, 32.3, 29.8, 29.4, 23.2, 27.2, 26, 27.9, 34.7, 33.3, 39, 38.2, 22.1, 30.6,
        33, 32.3, 32.4, 32.2, 27.3, 32, 33.1, 30, 27.1, 25.3, 35.4, 31.3, 28.2, 30.5, 31.1, 25.2, 21, 30.3, 34.1, 31.5, 25.8, 30, 29, 28.4, 27.7, 20,
        12.7, 6, 0.8, 0,
      ],
      y: [
        0, -0.1, -0.1, 0, -0.1, -0.2, -0.4, 0.2, 0.6, 0.2, -0.2, 0.7, 0.3, 0.5, -0.3, -0.3, 0.4, -0.3, -0.4, 0.7, 1.2, 1.2, 0.3, 0.8, -0.7, -0.6,
        -0.4, 0.1, -0.1, -0.1, 0, -0.2, -0.2, -0.9, -0.7, -0.1, 0.8, 0.5, 0.1, -0.5, 0.9, -0.4, -0.6, -0.3, 0.4, 0.1, -0.5, -0.9, -0.4, -0.7, -0.2,
        -0.3, -0.2, 0, 0,
      ],
      joins: { "20-37": 31.2, "18-35": 25.3, "34-11": 44, "18-10": 19.9, "9-43": 29.2, "18-43": 20.3, "25-43": 37.3, "34-43": 19, "42-10": 30.4 },
    },
  };
  function gaitPlan(length, running) {
    const { dx, y, joins } = running ? tracks.sprint : tracks.stride;
    const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => i + a);
    const start = running ? range(0, 9) : range(0, 15);
    const cycle = running ? [...range(10, 20), ...range(37, 42)] : range(16, 40);
    const half = running ? range(10, 18) : range(16, 28);
    const end = running ? range(43, 54) : range(41, 55);
    const target = length * 220;
    const estimate = Math.max(0, Math.floor((target - (running ? 419 : 161)) / (running ? 500 : 134)));
    let best,
      error = Infinity;
    for (let n = Math.max(0, estimate - 1); n <= estimate + 1; n++) {
      for (const tail of [[], half]) {
        const frames = [...start, ...Array(n).fill(cycle).flat(), ...tail, ...end];
        let stride = 0;
        const plan = frames.map((frame, index) => {
          const previous = frames[index - 1];
          if (index) stride += joins[previous + "-" + frame] ?? dx[previous];
          return [frame, stride, (y[frame] * 480) / 330];
        });
        const offset = Math.abs(stride - target);
        if (offset < error) {
          best = plan.map(([i, x, dy]) => [i, x / stride, dy]);
          error = offset;
        }
      }
    }
    return best;
  }

  async function videoWalk(destination, following, canRun, startled) {
    const sheet = canRun ? "h3-sprint" : "h3-stride";
    if (!(await Promise.all([filmReady(sheet), filmReady("h3-unfold")])).every(Boolean)) return false;
    let right = destination.x > pos.x;
    await pivot(true, right, startled);
    // Commit to a horizontal stretch of ground. If the cursor moves, turn
    // toward its new position only after the last paw plants.
    for (let leg = 0; leg < (following ? 3 : 1) && !pending; leg++) {
      const goal = following ? prey() : destination;
      const start = { ...pos };
      const delta = goal.x - start.x;
      const length = Math.abs(delta) / width;
      if (length < 0.04) break;
      if (delta > 0 !== right) {
        await pivot(false, right);
        right = !right;
        await pivot(true, right);
      }
      const running = canRun && (length >= 1.55 || (startled && length > 1.2));
      const take = running ? "h3-sprint" : "h3-stride";
      if (take !== sheet && !(await filmReady(take))) break;
      const plan = gaitPlan(length, running);
      const fps = running ? 25 : 30;
      let lastFrame = -1;
      await animate((1000 * plan.length) / fps, (_, ms) => {
        if (pending?.action === "leave") return true;
        const index = Math.min(plan.length - 1, Math.floor((ms * fps) / 1000));
        if (index === lastFrame) return;
        lastFrame = index;
        const [frame, progress, dy] = plan[index];
        place({ x: start.x + delta * progress, y: start.y });
        paint(take, frame, right, 0, dy);
        if (pending && index > 1 && (frame === 42 || frame === 40 || frame === 28)) return true;
      });
      if (!following || !cursor || Math.abs(pos.x - prey().x) < width * 0.45) break;
    }
    if (following && cursor && !pending && Math.abs(pos.x - prey().x) < width * 0.54) {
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

  // Idle routines stay by the bed. Only taps and chat commands start trips.
  // Local start hour, routine, mean pause (seconds) and relative weights.
  const routines = [
    [0, "night", 14, { midnight: 9, doze: 9, snuggle: 6, knead: 3, ears: 1, sleep: 10, blink: 4, yawn: 6 }],
    [5, "wake", 9, { snuggle: 3, knead: 5, nose: 3, yawn: 5, stretch: 7, blink: 3, peek: 3, patrol: 2 }],
    [6, "dawn", 6, { tilt: 3, meow: 4, peanut: 5, bottle: 3, patrol: 4, pounce: 4, stretch: 4, eyes: 3, scan: 2 }],
    [8, "morning", 9, { scratch: 3, nose: 3, ears: 4, peanut: 2, patrol: 3, wash: 6, lick: 3, peek: 3, scan: 3, eyes: 2 }],
    [11, "noon", 13, { doze: 4, scratch: 3, nose: 4, lick: 6, wash: 4, blink: 4, sleep: 5, yawn: 3 }],
    [13, "nap", 16, { snuggle: 4, doze: 4, knead: 4, ears: 2, sleep: 10, roll: 4, yawn: 3, blink: 5, stretch: 1 }],
    [16, "afternoon", 9, { tilt: 5, scratch: 3, peanut: 2, stretch: 5, patrol: 3, roll: 3, scan: 3, peek: 3, wash: 2 }],
    [18, "dusk", 5, { ears: 3, meow: 4, tilt: 3, peanut: 5, bottle: 3, pounce: 4, patrol: 4, eyes: 3, scan: 2, stretch: 2 }],
    [20, "play", 7, { tilt: 5, meow: 3, ears: 4, knead: 2, peanut: 5, bottle: 3, roll: 4, pounce: 4, patrol: 3, eyes: 4, peek: 3, wash: 2 }],
    [22, "bedtime", 10, { midnight: 7, doze: 6, snuggle: 4, knead: 5, nose: 3, lick: 5, yawn: 5, sleep: 6, blink: 4, roll: 2 }],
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
    chaseUntil = 0,
    lastReaction,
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
    const delay = perched() ? (previous === "jump" ? 1.4 : 3.6) : awayFromBed() ? 3 : routine()[2];
    next = clock + delay * (720 + 560 * Math.random());
  }
  function awayFromBed() {
    return scene === "floor" && distance(pos, bed) > width * 0.8;
  }
  function pick(choices) {
    let n = Math.random() * choices.reduce((sum, [, w]) => sum + w, 0);
    return choices.find(([, w]) => (n -= w) < 0)[0];
  }
  function choose() {
    if (perched()) {
      if (previous === "jump" && !navigator.connection?.saveData) return perchClips[Math.floor(Math.random() * perchClips.length)];
      return "down";
    }
    if (awayFromBed()) return "home";
    const choices = Object.entries(routine()[3]).filter(([a]) => a !== previous);
    if (scene === "floor") {
      if (previous !== "watch") choices.push(["watch", 3]);
      choices.push(["home", 10]);
    }
    return pick(choices);
  }
  function visibleLinks() {
    return [...document.querySelectorAll("a[href],button,input,[role=button]")]
      .filter((el) => !root.contains(el))
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width && r.bottom > 0 && r.top < innerHeight);
  }
  function blocksLink(p, links) {
    return links.some((r) => p.x + width > r.left && p.x < r.right && p.y + height > r.top && p.y < r.bottom);
  }
  function destination(direction = 0, running = false) {
    const vw = document.documentElement.clientWidth;
    const links = visibleLinks();
    const options = Array.from({ length: 32 }, (_, i) => {
      const p = fit(i < 2 ? (i ? vw : 0) : Math.random() * vw, pos.y);
      const blocked = blocksLink(p, links);
      const clear = p.x + width < (vw - 900) / 2 || p.x > (vw + 900) / 2;
      const wrongWay = direction && Math.sign(p.x - pos.x) !== direction;
      const far = distance(p, pos) > Math.min(width * (running ? 3.3 : 1.9), vw * 0.38);
      return { ...p, score: Math.random() + (far ? 2 : 0) + (clear ? 0.8 : 0) - (blocked ? 4 : 0) - (wrongWay ? 10 : 0) };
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
    ctx.translate(300, feet + (w === 600 ? 0 : 92));
    if (flip) ctx.scale(-1, 1);
    ctx.drawImage(img, (i % cols) * sw, Math.floor(i / cols) * sh, sw, sh, dx - w / 2, -h, w, h);
    ctx.restore();
  }
  function clear() {
    home.hidden = true;
    canvas.hidden = false;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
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

  // Rows start at the right and go clockwise. Each column is a real
  // exposure from the same take, starting at the neutral pose.
  let angle = 0,
    reach = 0,
    lastLook = "",
    row = 0;
  function face() {
    return { x: pos.x + width * (scene === "bed" ? 0.266 : 0.502), y: pos.y + height * (scene === "bed" ? 0.406 : 0.235) };
  }
  function nearby() {
    return cursor && distance(cursor, face()) < width * 2.25 && clock - cursor.time < 3500;
  }
  function primeGaze(sheet) {
    if (!reduce.matches && !navigator.connection?.saveData) loadSprite("orbit-" + sheet).catch(() => {});
  }
  function watch(dt, force = false) {
    const sheet = scene === "bed" ? "focus" : "seated";
    if (!sprites[sheet]) return;
    const name = "orbit-" + sheet;
    const active = nearby() && clock > quietUntil;
    const f = face(),
      x = active ? cursor.x - f.x : 0,
      y = active ? cursor.y - f.y : 0;
    const radius = Math.hypot(x, y) / width;
    const tau = Math.PI * 2;
    const count = 8;
    const sector = tau / count;
    const wrap = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    const goal = radius > 0.035 ? Math.atan2(y, x) : angle;
    const delta = wrap(goal - angle);
    if (reach < 0.4) angle = goal;
    else angle = wrap(angle + limit(delta * (1 - Math.exp(-dt / 60)), -dt * 0.012, dt * 0.012));
    let desired = 9 * ease(limit((radius - 0.025) / 0.33, 0, 1));
    // Pull back slightly before crossing to an adjacent take. Hysteresis
    // prevents a stationary pointer on a sector boundary from flickering.
    const turn = Math.abs(wrap(goal - row * sector)) / sector;
    const changing = turn > 0.55;
    const pivotReach = turn < 1.5 ? 6 : 4;
    if (changing && reach > 0.25) desired = Math.min(desired, pivotReach);
    reach += limit(desired - reach, -dt * 0.042, dt * 0.046);
    if (reach <= pivotReach + 0.5 && (changing || reach < 0.5)) row = (Math.round(angle / sector) + count) % count;
    const frame = Math.round(reach);
    pose(active ? "look" : scene === "bed" ? "home" : "sit");
    const atlas = !!sprites[name];
    const stamp = [sheet, atlas, row, frame].join(":");
    if (!force && stamp === lastLook) return;
    lastLook = stamp;
    if (!frame) paint(sheet, 12);
    else if (atlas) paint(name, row * 10 + frame);
    else {
      const dx = Math.round((Math.cos(row * sector) * frame * 2) / 9);
      const dy = Math.round((Math.sin(row * sector) * frame * 2) / 9);
      paint(sheet, 12 + dx + 5 * dy);
    }
  }
  function rest() {
    angle = reach = row = 0;
    const sheet = scene === "bed" ? "focus" : "seated";
    if (!sprites[sheet]) {
      canvas.hidden = true;
      home.hidden = false;
    }
    primeGaze(sheet);
    watch(0, true);
  }

  // One timing source for forward/reverse transitions and held endpoints.
  function span(sheet, flip, reverse = false, frameMs = 46) {
    return animate(frameMs * 16, (t) => {
      const i = Math.min(15, Math.floor(t * 16));
      paint(sheet, reverse ? 15 - i : i, flip);
    });
  }
  async function pivot(standing, flip, fast = false) {
    if (await playFilm("h3-unfold", !standing, flip, fast ? 45 : 32)) return;
    await loadSprite("unfold");
    return span("unfold", flip, !standing);
  }
  async function rise(up, fast = false) {
    await load("focus", "seated");
    if (await playFilm("h3-emerge", !up, false, fast ? 45 : 30)) {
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
    const travel = distance(pos, bed);
    if (travel > 2) await walk(bed, false, travel > width * 2.6 ? "run" : "walk");
    if (!pending) {
      place(bed);
      await rise(false);
    }
  }
  function prey() {
    if (!cursor) return pos;
    const offset = cursor.x < pos.x + width / 2 ? 0.16 : 0.84;
    return fit(cursor.x - width * offset, pos.y);
  }
  const stepFrame = (travel) => Math.floor((12 * travel) / (width * 0.79)) % 12;
  async function walk(destination, following = false, speed = "auto") {
    await loadSprite("seated");
    const first = following ? prey() : destination;
    if (!following && Math.abs(first.x - pos.x) < 0.04 * width) return;
    let right = first.x > pos.x,
      travel = 0,
      velocity = 0,
      elapsed = 0;
    const active = ["dawn", "dusk", "play"].includes(routine()[1]);
    const canRun =
      speed === "run" ||
      speed === "flee" ||
      (speed === "auto" && Math.abs(first.x - pos.x) > width * 2.6 && Math.random() < (following ? 0.86 : active ? 0.68 : 0.43));
    if (await videoWalk(first, following, canRun, speed === "flee")) return;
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
      const left = Math.abs(pos.x - goal.x);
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
      place({ x: pos.x + Math.sign(goal.x - pos.x) * ds, y: pos.y });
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
    // The height check is relative to the takeoff point, even in midair.
    const floorY = shelf.hasAttribute("data-open") ? ledge.floor : pos.y + height;
    return (
      floorY >= height + 24 + width * 1.35 &&
      vw >= 1170 &&
      innerHeight >= 520 &&
      (vw - 930) / 2 >= width + 10 &&
      !matchMedia("(pointer: coarse)").matches
    );
  }
  function station() {
    const vw = document.documentElement.clientWidth;
    const side = ledge.left ? 1 : -1;
    const inset = Math.min((vw - 930) / 4, width * 1.08);
    const center = ledge.left ? inset : vw - inset;
    const x = center - width / 2;
    const baseY = limit(ledge.floor, height + 12, innerHeight - 12);
    const y = limit(innerHeight * ledge.level, Math.max(height + 24, baseY - 2.25 * width), baseY - width * 1.35);
    shelf.dataset.side = ledge.left ? "left" : "right";
    Object.assign(shelf.style, { left: center - width * 0.46 + "px", width: width * 0.92 + "px", top: y + "px" });
    return { top: { x, y: y - height + width * 0.024 }, base: fit(x + side * width * 1.04, baseY - height) };
  }
  function closeShelf() {
    shelf.removeAttribute("data-open");
  }
  // Each crop has [x progress, y progress]. Airborne segments also record
  // the silhouette's center, measured from the crop top in launcher widths.
  const jumps = {
    up: [
      [0, 0],
      [0.01581, 0],
      [0.03557, 0],
      [0.05731, 0],
      [0.07905, 0],
      [0.09881, 0],
      [0.1166, 0],
      [0.13439, 0],
      [0.15217, 0],
      [0.16996, 0],
      [0.18379, 0],
      [0.19565, 0],
      [0.20356, 0],
      [0.20949, 0],
      [0.21739, 0],
      [0.22925, 0],
      [0.23913, 0],
      [0.25099, 0],
      [0.26285, 0, 0.757],
      [0.27668, 0.01261, 0.717],
      [0.29051, 0.03784, 0.706],
      [0.30435, 0.06847, 0.693],
      [0.31621, 0.10631, 0.697],
      [0.33202, 0.14955, 0.707],
      [0.34387, 0.19279, 0.718],
      [0.35771, 0.23243, 0.729],
      [0.37154, 0.27748, 0.743],
      [0.3834, 0.31532, 0.754],
      [0.39723, 0.35856, 0.768],
      [0.40909, 0.4, 0.787],
      [0.42095, 0.43964, 0.803],
      [0.43281, 0.47568, 0.816],
      [0.44664, 0.51351, 0.828],
      [0.4585, 0.53874, 0.827],
      [0.47036, 0.56757, 0.835],
      [0.48221, 0.6018, 0.853],
      [0.49605, 0.63063, 0.857],
      [0.50988, 0.65405, 0.863],
      [0.52372, 0.67748, 0.869],
      [0.53557, 0.7009, 0.879],
      [0.55138, 0.72252, 0.885],
      [0.57115, 0.74955, 0.885],
      [0.58696, 0.77297, 0.9],
      [0.59881, 0.79279, 0.911],
      [0.61067, 0.81261, 0.926],
      [0.62451, 0.83243, 0.939],
      [0.63439, 0.85045, 0.953],
      [0.64427, 0.86847, 0.969],
      [0.65415, 0.88108, 0.977],
      [0.66403, 0.8973, 0.991],
      [0.67194, 0.91171, 1.004],
      [0.67984, 0.92432, 1.016],
      [0.68972, 0.93874, 1.031],
      [0.6996, 0.95135, 1.044],
      [0.70751, 0.96577, 1.061],
      [0.71344, 0.97658, 1.073],
      [0.72134, 0.98739, 1.085],
      [0.72925, 1, 1.1],
      [0.73715, 1],
      [0.74704, 1],
      [0.7668, 1],
      [0.79249, 1],
      [0.81621, 1],
      [0.83992, 1],
      [0.86166, 1],
      [0.88142, 1],
      [0.90514, 1],
      [0.92292, 1],
      [0.94071, 1],
      [0.96443, 1],
      [0.98221, 1],
      [1, 1],
    ],
    down: [
      [0, 0],
      [0, 0],
      [0, 0],
      [0, 0],
      [0.00198, 0],
      [0.00593, 0],
      [0.01186, 0],
      [0.01581, 0],
      [0.01779, 0],
      [0.02372, 0],
      [0.03162, 0],
      [0.04348, 0],
      [0.05534, 0],
      [0.06719, 0],
      [0.07708, 0],
      [0.08893, 0],
      [0.10079, 0],
      [0.1166, 0],
      [0.13439, 0, 1.116],
      [0.15613, 0.00541, 1.113],
      [0.17984, 0.01802, 1.099],
      [0.20356, 0.03964, 1.07],
      [0.2332, 0.07387, 1.028],
      [0.2668, 0.10631, 0.991],
      [0.3004, 0.14054, 0.954],
      [0.33597, 0.17477, 0.925],
      [0.37352, 0.21261, 0.901],
      [0.41107, 0.25766, 0.877],
      [0.44664, 0.30631, 0.852],
      [0.47826, 0.36036, 0.821],
      [0.51581, 0.42162, 0.794],
      [0.55336, 0.48649, 0.783],
      [0.59289, 0.55495, 0.78],
      [0.63439, 0.63063, 0.769],
      [0.67391, 0.71532, 0.766],
      [0.71344, 0.80541, 0.763],
      [0.74704, 0.91351, 0.739],
      [0.77668, 0.98378, 0.777],
      [0.79842, 1, 0.858],
      [0.81028, 1],
      [0.81621, 1],
      [0.81818, 1],
      [0.82213, 1],
      [0.82411, 1],
      [0.83004, 1],
      [0.83597, 1],
      [0.8419, 1],
      [0.84783, 1],
      [0.85573, 1],
      [0.86166, 1],
      [0.86759, 1],
      [0.87549, 1],
      [0.88142, 1],
      [0.88933, 1],
      [0.89921, 1],
      [0.90909, 1],
      [0.91897, 1],
      [0.92885, 1],
      [0.93676, 1],
      [0.94862, 1],
      [0.9585, 1],
      [0.9664, 1],
      [0.97233, 1],
      [0.97826, 1],
      [0.98419, 1],
      [0.98814, 1],
      [0.99209, 1],
      [0.99407, 1],
      [0.99605, 1],
      [0.99802, 1],
      [1, 1],
      [1, 1],
    ],
  };
  async function leap(up, start, end, right) {
    if (!chat) panel.hidden = true;
    const frames = up ? jumps.up : jumps.down;
    const sheet = up ? "h3-up" : "h3-down";
    // Keep the 38 fps cadence at rest. Give large gaps between exposures
    // more travel time, approaching a speed limit of 600 CSS pixels/s.
    const cadence = 1000 / 38;
    const speed = 600 / 1000;
    const path = [];
    let time = cadence / 2;
    for (const [x, y, center = 0] of frames) {
      const p = { x: start.x + (end.x - start.x) * x, y: start.y + (end.y - start.y) * y, offset: center * width };
      const last = path.at(-1);
      if (last) {
        const dy = p.y === last.y ? 0 : p.y - last.y + p.offset - last.offset;
        time += Math.hypot(cadence, (p.x - last.x) / speed, dy / speed);
      }
      path.push({ ...p, time });
    }
    let segment = 0,
      previous = -1;
    await animate(time + cadence / 2, (_, ms) => {
      while (segment < path.length - 2 && ms >= path[segment + 1].time) segment++;
      const a = path[segment],
        b = path[segment + 1];
      const t = limit((ms - a.time) / (b.time - a.time), 0, 1);
      const i = t < 0.5 ? segment : segment + 1;
      // Move the body on every display refresh, even when the pose holds.
      // Account for posture inside the crop only while the paws are airborne.
      const p = between(a, b, t);
      if (a.y !== b.y) {
        p.y += a.offset + (b.offset - a.offset) * t - path[i].offset;
        // Compression on landing must not push the paws through the floor
        // or lift them back up on the next exposure.
        p.y = up ? limit(p.y, end.y, pos.y) : limit(p.y, pos.y, end.y);
      }
      place(p);
      if (previous !== i) {
        paint(sheet, i, right);
        previous = i;
      }
    });
  }
  async function jump(up, playful = false) {
    if (up === perched() || !canJump()) return;
    const film = filmReady(up ? "h3-up" : "h3-down");
    const stance = up ? "h3-judge" : "h3-settle";
    const prepared = filmReady(stance);
    await loadSprite("seated");
    if (up) {
      if (!reduce.matches && scene === "bed") await rise(true, playful);
      if (pending || !canJump()) return;
      ledge = { floor: pos.y + height, left: pos.x + width / 2 < innerWidth / 2, level: Math.random() < 0.5 ? 0.46 : 0.55 };
      const target = station().base;
      if (playful) shelf.setAttribute("data-open", "");
      const approach = distance(pos, target);
      if (!reduce.matches && approach > 1) await walk(target, false, playful && approach >= 1.55 * width ? "flee" : "auto");
      if (pending || !canJump()) return closeShelf();
      shelf.setAttribute("data-open", "");
    }
    pose(up ? "jump" : "down");
    const { base, top } = station();
    const start = up ? base : top,
      end = up ? top : base;
    const right = end.x > start.x;
    if (!reduce.matches) {
      await pivot(true, right, playful);
      if (up && !pending && (await prepared)) await playFilm(stance, false, right, playful ? 36 : 26);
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
    return { row, flip: x > 0.1, direction: Math.abs(x) < 0.08 ? 0 : Math.sign(x) };
  }
  function reaction() {
    if (reduce.matches) return "swat";
    const choices = perched()
      ? [
          ["down", 55],
          ["swat", 30],
          ["listen", 15],
        ]
      : [
          [canJump() ? "jump" : "pounce", 32],
          ["walk", 23],
          ["flee", 21],
          ["swat", 24],
        ];
    lastReaction = pick(choices.filter(([action]) => action !== lastReaction));
    return lastReaction;
  }
  async function swat({ row, flip }) {
    const response = { 0: "upward", 4: Math.random() < 0.5 ? "tap" : "quickbat", 8: flip ? "right" : "leftward", 12: "downward" }[row];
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
      else if (home.naturalWidth) original.getContext("2d").drawImage(home, 140, 202, 320, 228);
      await animate(1980, (_, t) => {
        clear();
        if (t < 160) ctx.drawImage(original, 0, 0);
        ctx.save();
        if (right) {
          ctx.translate(600, 0);
          ctx.scale(-1, 1);
        }
        ctx.translate(60, 92);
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
        ctx.translate(-60, -92);
        ctx.beginPath();
        ctx.rect(x + 60, 0, 540 - x, 440);
        ctx.clip();
        if (t < 160) {
          ctx.restore();
          return;
        }
        if (!walkOut) {
          ctx.drawImage(original, -390 * ease(limit((t - 560) / 1070, 0, 1)), 0);
        } else if (t < 480) {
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
  function movieName(action, right = pos.x + width / 2 < innerWidth / 2) {
    // The mirrored take has the label reversed in the sheet so that it
    // reads normally when the cat turns to the right.
    if (action === "bottle") return right ? "jdwater-r" : "jdwater";
    return action === "peanut" ? "nut" : action;
  }
  async function toys(action) {
    const right = pos.x + width / 2 < innerWidth / 2;
    const ready = prepareMovie(movieName(action, right));
    await floor();
    pose(action);
    const image = await ready;
    if (pending) return;
    if (image) return sequence(image, h3Frames, right);
    // Use a single grounded paw motion on data-saving connections.
    await loadSprite("bat");
    return span("bat", right);
  }
  // Walking investigates the tap, sprinting dodges it. Try the other side
  // at an edge, and keep idle steps anchored to the bed to prevent drift.
  function stepGoal(action, direction) {
    const patrol = action === "patrol";
    const sprint = action === "flee";
    const origin = patrol ? bed : pos;
    const links = visibleLinks();
    const side = (direction || (Math.random() < 0.5 ? -1 : 1)) * (sprint ? -1 : 1);
    const lengths = patrol ? [0.68] : sprint ? [2.8 + Math.random() * 1.8, 2, 1.6] : [1.2 + Math.random() * 0.9, 1.15, 0.8];
    let fallback;
    for (const length of lengths) {
      for (const sign of [side, -side]) {
        const goal = fit(origin.x + sign * width * length, pos.y);
        const travel = Math.abs(goal.x - pos.x) / width;
        if (travel < 0.6) continue;
        if (!patrol && (!fallback || (sprint && travel >= 1.55 && !fallback.sprint))) {
          fallback = { goal, sprint: sprint && travel >= 1.55, turnBack: blocksLink(goal, links) };
        }
        if ((!sprint || travel >= 1.55) && !blocksLink(goal, links)) return { goal, sprint };
      }
    }
    return fallback;
  }
  async function excursion(action, aim) {
    const patrol = action === "patrol";
    if (patrol && distance(pos, bed) > width * 0.1) return returnHome();
    const trip = stepGoal(action, aim?.direction);
    if (!trip) return patrol ? run(scene === "bed" ? "peek" : "watch") : run("swat", aim);
    const { goal, sprint, turnBack } = trip;
    const start = pos;
    forgetCursor();
    for (const name of [sprint ? "h3-sprint" : "h3-stride", "h3-unfold"]) filmReady(name);
    if (scene === "bed") await rise(true, !patrol);
    if (!pending) await walk(goal, false, sprint ? "flee" : "walk");
    // If the whole row is busy, don't stop on top of a link.
    if (turnBack && !pending) await walk(start, false, sprint ? "flee" : "walk");
    quietUntil = clock + 600;
  }
  async function run(action, aim) {
    if (action === "leave") return leave();
    if (action === "jump" || action === "down") return jump(action === "jump", aim?.tap);
    if (perchClips.includes(action)) {
      const image = await prepareMovie(action);
      if (image && perched() && !pending) await sequence(image, h3Frames, false, true);
      return;
    }
    if (action === "home") return returnHome();
    if (action === "patrol" || action === "flee" || (action === "walk" && aim?.tap)) return excursion(action, aim);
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
    if (action === "walk" || action === "run" || action === "pounce") {
      await floor();
      if (action !== "pounce") {
        const goal = destination(aim?.direction, action === "run");
        return walk(goal, false, action);
      }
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
      // A tap may interrupt a stationary clip, never a jump or a transition.
      if (pending?.action === "tap" && track?.canSwat) {
        track.resolve();
        track = null;
      }
      return;
    }
    // Resolve queued taps at a safe pose, which may now be on the shelf.
    const tapped = action === "tap";
    if (tapped) action = reaction();
    busy = true;
    armed = false;
    catchAt = 0;
    chaseUntil = 0;
    try {
      if (tapped && ["walk", "flee", "jump"].includes(action) && Math.random() < 0.35) {
        pose("swat");
        await run("swat", aim);
        if (pending) return;
      }
      pose(action);
      await run(action, aim);
      if (tapped && !perched() && !chat && !pending) chaseUntil = clock + 5000;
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
  const hasModel = endpoint === "https://taotao.shihaocheng.com/chat";
  let aiEnabled = hasModel;
  let conversation = [],
    inFlight;
  try {
    if (localStorage.getItem("taotao.ai") === "off") aiEnabled = false;
  } catch {
    /* Storage can be unavailable. */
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
    chat = open;
    holding = false;
    chaseUntil = 0;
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
    if (!aiEnabled || local.verified || local.action === "leave" || local.action === "jump" || local.action === "down") return false;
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
    if (!aiEnabled || /https?:|@|\b(?:api[ _-]?key|password|secret|token|sk-)|密码|密钥|\d{8}/i.test(message)) return;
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
    input.value = "";
    // Keep the former opt-out available without a persistent settings row.
    const mode = message.match(/^\/ai\s+(on|off)$/i);
    if (hasModel && mode) {
      aiEnabled = mode[1].toLowerCase() === "on";
      conversation = [];
      try {
        localStorage.setItem("taotao.ai", aiEnabled ? "on" : "off");
      } catch {
        /* The preference still applies until the page reloads. */
      }
      say(aiEnabled ? "AI chat is on." : "Local replies only.");
      return;
    }
    const context = { scene, pose: root.dataset.pose, period: routine()[1], topic };
    const reply = window.taotaoReply(message, { ...context, canJump: canJump() });
    if (wantsModel(message, reply)) {
      input.focus({ preventScroll: true });
      ask(message, context, reply);
      return;
    }
    if (reply.topic) topic = reply.topic;
    if (reply.action) {
      setChat(false);
      say(reply.text, reply.action === "down" ? 1000 : 2600);
      const direction = /往左|向左|左边|\bleft\b/i.test(message) ? -1 : /往右|向右|右边|\bright\b/i.test(message) ? 1 : 0;
      request(reply.action, { direction });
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
    chaseUntil = 0;
    customBed = true;
    bed = p;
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
      if (!e.detail) {
        setChat(true);
        return;
      }
      request("tap", { ...target(e), tap: true });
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

  // Hover always gets a look. Only a fresh approach and retreat shortly
  // after a tap can start a chase.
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
      if (holding && busy) {
        armed = false;
        catchAt = 0;
        return;
      }
      if (e.buttons) return;
      cursor = { x: e.clientX, y: e.clientY, time: clock };
      if (busy || clock < quietUntil || clock >= chaseUntil) return;
      const d = distance(face(), cursor);
      if (d < width * 0.93) {
        if (!armed) armed = { since: clock };
        catchAt = 0;
      } else if (armed && d > width * 2.5 && clock - armed.since > 120) {
        if (!catchAt) catchAt = clock + 240;
        if (e.target.closest?.('a,button,input,textarea,select,[role="button"]')) armed = false;
      }
    },
    { passive: true }
  );
  function forgetCursor() {
    cursor = null;
    chaseUntil = 0;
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
    if (document.hidden || chat || drag || (holding && busy && root.dataset.pose !== "leave" && !pending)) return;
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
    if (armed && (clock >= chaseUntil || clock - cursor.time > 3000)) armed = false;
    if (armed && catchAt && clock >= catchAt && distance(face(), cursor) > width * 2.4) {
      catchAt = 0;
      play("chase");
      return;
    }
    if (cursor || reach > 0.001) {
      watch(dt);
      if (cursor && clock - cursor.time > 3800 && !armed) cursor = null;
    }
    if (clock >= next - 1600 && !nearby()) {
      if (!planned) {
        planned = choose();
        prepareMovie(movieName(planned));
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
