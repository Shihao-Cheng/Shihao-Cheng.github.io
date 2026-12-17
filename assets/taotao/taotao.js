(() => {
  const root = document.getElementById("taotao");
  if (!root) return;
  const get = (selector) => root.querySelector(selector);
  const launcher = get("#taotao-open"),
    panel = get("#taotao-panel"),
    closeButton = get("#taotao-close");
  const stage = get("#taotao-stage"),
    ctx = get("canvas").getContext("2d"),
    input = get("input");
  const poses = [...root.querySelectorAll("[data-pose]")],
    topics = [...root.querySelectorAll(".taotao-topics button")];
  const home = get("img"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const sprites = [null, null, home, null];
  const loads = new Map();
  let raf,
    rest,
    revision = 0,
    current = "awake",
    clicks = 0;
  let zh = navigator.language.toLowerCase().startsWith("zh");

  function loadSprite(index) {
    if (!loads.has(index)) {
      const image = new Image();
      image.src = new URL(["poses.webp", "jump.webp", null, "fridge.webp"][index], home.src).href;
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
  // This small local vocabulary stays available even when chat is offline.
  function taotaoReply(text, lang = "zh") {
    const q = String(text ?? "")
      .normalize("NFKC")
      .trim()
      .toLowerCase()
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, " ");
    const zh = /\p{Script=Han}/u.test(q.replace(/淘淘/g, "")) || (!/[a-z]/.test(q) && (/淘淘/.test(q) || lang.startsWith("zh")));
    const home = "https://shihaocheng.com";
    const email = "shihaocheng@whu.edu.cn";
    const reply = (action, cn, en, path, cnLabel, enLabel) => {
      const result = { text: zh ? cn : en, action };
      if (path) {
        result.link = {
          href: path.startsWith("/") ? home + path : path,
          label: zh ? cnLabel : enLabel,
        };
      }
      return result;
    };

    // Identity takes precedence over suggested nicknames and scene keywords.
    if (/改名|换个名字|以后.*叫你|你以后叫|给你起名|\b(rename you|your (new )?name is \w+|call you .+ instead)\b/.test(q)) {
      return reply("eyes", "我就叫淘淘。拿小鱼干来也不改名！", "I’m Taotao. Even a fish treat won’t change my name!");
    }
    const nameZh =
      /你叫|怎么叫你|你是[谁誰]|你是哪[位只]|你的?(名[字称]|姓名)|你有名字|怎[么麼][称稱]呼你|小猫叫|猫[咪猫]?(的?名字|叫什|叫啥)|自我介绍|介绍.*你自己|(^|[,!。? ])(名字|姓名|叫啥|叫什[么麼])/;
    const nameEn =
      /\b(your name|ur name|who (are|r) (you|u)|what are you|what (should|can|do) i call you|you called|introduce yourself|cat'?s name|kitty'?s name|name of (the |this )?cat|are you taotao)\b|^name\b/;
    if (nameZh.test(q) || nameEn.test(q)) {
      return reply("eyes", "我叫淘淘，淘气的淘。冰箱顶上是我的地盘！", "I’m Taotao (淘淘), Shihao’s cat. The top of the fridge is mine!");
    }

    if (/冰箱|跳一跳|跳[上个高下]|蹦|^跳|\b(jump|leap|fridge|refrigerator)\b/.test(q)) {
      return reply("jump", "嘘，别告诉世豪我又上来了。", "Shh. Don’t tell Shihao I’m up here again.");
    }
    if (/伸.*腰|拉伸|\bstretch(ing)?\b/.test(q)) {
      return reply("stretch", "前爪伸远一点……再远一点。", "Paws out… a liiittle farther…");
    }
    if (/大眼|睁眼|卖萌|撒娇|装可爱|眨眼|瞪眼|\b(eyes?|cute|blink)\b/.test(q)) {
      return reply("eyes", "你手里那袋，是不是小鱼干？", "Is that a bag of treats I hear?");
    }
    if (/醒醒|起床|起来|睡醒|\bwake( up)?\b/.test(q)) {
      return reply("awake", "我醒着呢，刚才只是在闭眼想事。", "I’m awake. I was thinking with my eyes closed.");
    }
    if (/睡|困了|晚安|回窝|趴窝|趴下|休息|\b(nap|sleep|bed|good ?night|lie down|rest)\b/.test(q)) {
      return reply("sleep", "我就眯一会儿。开罐头记得叫我。", "Just a little nap. Wake me when you open a can.");
    }
    if (/挥爪|挥手|抬爪|握手|击掌|打个?招呼|\b(wave|paw|high[ -]?five)\b/.test(q)) {
      return reply("wave", "击掌！这一爪算你赢。", "High five! You caught my paw.");
    }

    if (/简历|履历|\b(cv|r[eé]sum[eé])(?!\w)/.test(q)) {
      return reply(
        "awake",
        "世豪的简历在这儿，我没踩过。",
        "Here’s Shihao’s CV. No paw prints, I promise.",
        "/assets/pdf/Shihao_Cheng_CV.pdf",
        "查看简历",
        "View CV"
      );
    }
    if (/联系|邮箱|邮件|电邮|\b(e-?mail|contact|reach him|get in touch)\b/.test(q)) {
      return reply("wave", `可以给世豪发邮件，地址是 ${email}。`, `You can email Shihao at ${email}.`, "mailto:" + email, "写邮件", "Email Shihao");
    }
    if (
      /申博|读博|申请.*博|博士|博[士导]|找工作|求职|机会|\b(ph\.?\s?d|doctorate|doctoral|job|jobs|hiring|positions?|opportunities|availability|looking for)\b/.test(
        q
      )
    ) {
      return reply(
        "awake",
        "世豪在找 2027 年秋季入学的博士机会。欢迎给他写信！",
        "Shihao is looking for a PhD position starting in Fall 2027. Feel free to email him!",
        "mailto:" + email,
        "联系世豪",
        "Email Shihao"
      );
    }
    if (/主人|铲屎官|谁养|谁家的|世豪是谁|\b(owner|human|who('s| is) shihao)\b/.test(q)) {
      return reply(
        "wave",
        "我家铲屎官叫程世豪，是武汉大学的硕士生。",
        "My human is Shihao Cheng, a master’s student at Wuhan University.",
        "/",
        "认识世豪",
        "Meet Shihao"
      );
    }
    if (/未来|具身|物理|sim[- ]?(to|2)[- ]?real|embodied|future/.test(q)) {
      return reply(
        "awake",
        "世豪想研究更符合物理规律的生成模型，帮助具身智能从仿真走向现实。",
        "Shihao wants to explore how physically plausible generation can help embodied AI transfer from simulation to the real world.",
        "/",
        "研究兴趣",
        "Research interests"
      );
    }
    if (/unison/.test(q)) {
      return reply(
        "awake",
        "Unison 让生成视频里的人物动作、语音和音效对上节奏。",
        "Unison synchronizes motion, speech and sound effects in generated videos.",
        "/unison/",
        "查看 Unison",
        "Explore Unison"
      );
    }
    if (/interactive[ -]?avatar\b|电信|teleai/.test(q)) {
      return reply(
        "awake",
        "InteractiveAvatar 用视觉记忆保持数字人的外观一致，还能实时响应新指令。",
        "InteractiveAvatar uses visual memory to keep an avatar’s appearance consistent as it responds to new instructions.",
        "/projects/#interactive-avatar",
        "查看项目",
        "View project"
      );
    }
    if (/论文|文章|发表|出版|\b(papers?|publications?|eccv|cvpr|t-?csvt|geommbench|geommagent|owlsight)\b/.test(q)) {
      return reply(
        "awake",
        "世豪的论文在这儿，点下面就能看。",
        "Here are Shihao’s papers. You can search by title, author or venue.",
        "/publications/",
        "全部论文",
        "All publications"
      );
    }
    if (/京东|直播|实体状态|数字人|\b(jd|joyai|r2av|avatars?)\b/.test(q)) {
      return reply(
        "awake",
        "世豪团队的数字人能实时回应观众，还能记住哪只手拿着商品。",
        "Shihao’s team built avatars that respond to viewers in real time and remember which hand holds a product.",
        "/projects/#jd-live",
        "京东直播与 JoyAI",
        "JD Live and JoyAI"
      );
    }
    if (/项目|作品|\b(projects?|demos?|portfolio)\b/.test(q)) {
      return reply(
        "awake",
        "有会聊天的数字人，还有水下机器人。我就留在岸上啦。",
        "There are interactive avatars and an underwater robot. I’ll stay on dry land.",
        "/projects/",
        "查看项目",
        "Explore projects"
      );
    }
    if (/研究|方向|兴趣|多模态|做什么|\b(research|interests?|study|studies|work on|multimodal)\b/.test(q)) {
      return reply(
        "awake",
        "世豪研究多模态生成与理解，最近专注于实时交互数字人系统。",
        "Shihao studies multimodal generation and understanding, focusing on real-time interactive avatar systems.",
        "/",
        "研究兴趣",
        "Research interests"
      );
    }
    if (/你好|嗨|哈[啰罗喽]|早安|淘淘|喵|\b(hi|hey|hello|taotao|meow)\b/.test(q)) {
      return reply("wave", "喵，我叫淘淘。你找世豪，还是来陪我玩的？", "Meow! I’m Taotao. Here for Shihao or here to play?");
    }
    return reply(
      "awake",
      "这个我还不知道。可以问我世豪的研究，或者叫我跳上冰箱。",
      "I don’t know that one yet. Ask about Shihao’s research or tell me to jump on the fridge."
    );
  }
  // Each drawing is a separate, whole pose. Coordinates include transparent margins.
  const stills = [
    [29, 13, 455, 320],
    [539, 13, 456, 321],
    [1046, 7, 459, 326],
    [76, 419, 397, 195],
    [525, 401, 470, 218],
    [1034, 341, 474, 282],
    [178, 659, 193, 351],
    [649, 655, 233, 355],
    [1177, 651, 212, 359],
  ];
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
    const fridge = sprites[3];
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
    sprite(ctx, 1, leap[n], x + pan, y, w);
    return t < 2200;
  }
  function draw(action, elapsed) {
    const height = action === "jump" ? jumpHeight : 302;
    if (ctx.canvas.height !== height) ctx.canvas.height = height;
    ctx.clearRect(0, 0, 620, height);
    ctx.imageSmoothingQuality = "high";
    const t = reduce.matches ? 6000 : elapsed;
    if (action === "jump") return jump(t);
    let cell,
      x = 310,
      y = 282,
      w = 346,
      end = 0;
    switch (action) {
      case "eyes":
        cell = t < 110 ? 1 : t < 850 ? 2 : t < 935 ? 1 : 2;
        end = 940;
        break;
      case "sleep":
        cell = t < 250 ? 1 : 0;
        end = 255;
        break;
      case "wave": {
        cell = t < 210 ? 6 : t < 345 ? 7 : t < 680 ? 8 : t < 840 ? 7 : t < 1390 ? 8 : t < 1550 ? 7 : 6;
        const k = 0.73;
        w = stills[cell][2] * k;
        x = cell === 6 ? 310 : cell === 7 ? 298 : 301;
        end = 1560;
        break;
      }
      case "stretch":
        cell = t < 230 ? 3 : t < 475 ? 4 : t < 1740 ? 5 : t < 2070 ? 4 : 3;
        w = stills[cell][2] * 0.96;
        x = cell === 3 ? 346 : 310;
        end = 2080;
        break;
      default:
        shadow(x, y - 4, 180);
        sprite(ctx, 2, [0, 0, sprites[2].naturalWidth, sprites[2].naturalHeight], x, y, w);
        return false;
    }
    shadow(x, y - 3, w * 0.53);
    sprite(ctx, 0, stills[cell], x, y, w);
    return t < end;
  }

  function stop() {
    ++revision;
    clearTimeout(rest);
    cancelAnimationFrame(raf);
  }
  async function play(action) {
    stop();
    const version = revision;
    current = action;
    for (const b of poses) b.setAttribute("aria-pressed", String(b.dataset.pose === action));
    try {
      if (action === "jump") await Promise.all([loadSprite(1), loadSprite(3)]);
      else if (action !== "awake") await loadSprite(0);
    } catch {
      if (version === revision) play("awake");
      return;
    }
    if (version !== revision) return;
    const start = performance.now();
    function frame(now) {
      if (draw(action, now - start)) raf = requestAnimationFrame(frame);
    }
    frame(start);
    if (action !== "sleep" && action !== "awake") rest = setTimeout(() => play("awake"), action === "jump" ? 6500 : 4400);
  }
  function answer({ text, action, link }) {
    const a = get("#taotao-link");
    get("#taotao-text").textContent = text;
    a.hidden = !link;
    if (link) {
      a.href = link.href;
      a.textContent = link.label + " ↗";
    } else {
      a.removeAttribute("href");
      a.textContent = "";
    }
    play(action);
  }
  function ask(q) {
    if (q.trim()) answer(taotaoReply(q, root.lang));
  }
  function localize() {
    root.lang = zh ? "zh-CN" : "en";
    get("#taotao-lang").textContent = zh ? "EN" : "中文";
    launcher.title = zh ? "和淘淘聊聊" : "Meet Taotao";
    launcher.setAttribute("aria-label", launcher.title);
    closeButton.setAttribute("aria-label", zh ? "收起" : "Close");
    stage.setAttribute("aria-label", zh ? "摸摸淘淘" : "Pet Taotao");
    input.placeholder = zh ? "问问淘淘，或让它做个动作…" : "Ask Taotao…";
    input.setAttribute("aria-label", input.placeholder);
    get('button[type="submit"]').setAttribute("aria-label", zh ? "发送" : "Send");
    const actions = zh ? ["趴窝", "大眼睛", "伸懒腰", "击掌", "跳冰箱"] : ["Nap", "Big eyes", "Stretch", "High five", "Fridge"];
    const prompts = zh ? ["你叫什么？", "申博", "研究方向", "论文", "简历"] : ["Your name?", "PhD", "Research", "Papers", "CV"];
    poses.forEach((b, i) => {
      b.textContent = actions[i];
    });
    topics.forEach((b, i) => {
      b.textContent = prompts[i];
    });
  }
  function greet() {
    answer({
      action: "eyes",
      text: zh
        ? "我叫淘淘，淘气的淘。世豪在找 2027 年秋季入学的博士机会。想看看他的研究吗？"
        : "I’m Taotao, Shihao’s cat. He’s looking for a PhD position starting in Fall 2027. Want to see his research?",
    });
  }
  function close(focus) {
    if (panel.hidden) return;
    stop();
    panel.hidden = true;
    launcher.hidden = false;
    launcher.setAttribute("aria-expanded", "false");
    input.value = "";
    if (focus) launcher.focus({ preventScroll: true });
  }
  launcher.addEventListener("click", () => {
    launcher.hidden = true;
    launcher.setAttribute("aria-expanded", "true");
    panel.hidden = false;
    draw("awake", 0);
    greet();
    closeButton.focus({ preventScroll: true });
    panel.scrollTop = 0;
  });
  get("#taotao-lang").addEventListener("click", () => {
    zh = !zh;
    localize();
    greet();
  });
  closeButton.addEventListener("click", () => close(true));
  root.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !panel.hidden) {
      e.stopPropagation();
      close(true);
    }
  });
  document.addEventListener("pointerdown", (e) => {
    if (!root.contains(e.target)) close(false);
  });
  document.addEventListener("focusin", (e) => {
    if (!root.contains(e.target)) close(false);
  });
  stage.addEventListener("click", () => {
    const next = zh ? ["大眼睛", "击掌", "伸懒腰", "跳冰箱"] : ["Big eyes", "High five", "Stretch", "Fridge"];
    ask(current === "sleep" ? (zh ? "醒醒" : "Wake up") : next[clicks++ % next.length]);
  });
  for (const b of [...poses, ...topics]) b.addEventListener("click", () => ask(b.textContent));
  get("form").addEventListener("submit", (e) => {
    e.preventDefault();
    ask(input.value);
    input.value = "";
  });
  localize();
  home
    .decode()
    .then(() => {
      root.hidden = false;
    })
    .catch(() => {});
})();
