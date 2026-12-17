// Match English and Chinese prompts locally. Taotao always speaks English.
(() => {
  const email = "shihaocheng@whu.edu.cn";
  const links = {
    cv: ["/assets/pdf/Shihao_Cheng_CV.pdf", "View CV"],
    email: ["mailto:" + email, "Email Shihao"],
    papers: ["/publications/", "All publications"],
    projects: ["/projects/", "View projects"],
    jd: ["/projects/#jd-live", "JD Live and JoyAI"],
    robot: ["/projects/#underwater-rov", "Underwater robot"],
    unison: ["/unison/", "Explore Unison"],
    avatar: ["/projects/#interactive-avatar", "Explore InteractiveAvatar"],
    geo: ["https://geo-mm-agi.github.io", "Explore GeoMMBench"],
    owl: ["/owlsight/", "Explore OwlSight"],
    github: ["https://github.com/Shihao-Cheng", "GitHub"],
    scholar: ["https://scholar.google.com/citations?user=1DqpYF0AAAAJ", "Google Scholar"],
    education: ["/#education", "Education"],
    experience: ["/#experience", "Experience"],
  };
  const locations = {
    bed: "I’m in my blue bed.",
    shelf: "I’m perched on a little book in the margin, keeping an eye on you.",
    floor: "I’m on the floor. Can you see my paws?",
  };
  const activities = {
    knead: "I’m making biscuits on my blanket.",
    meow: "I’m trying out my tiny roar.",
    scratch: "I’ve got an itchy ear.",
    tilt: "I’m listening very carefully.",
    nose: "Nearly got that last crumb.",
    ears: "Did you hear that too?",
    walk: "I’m on patrol.",
    patrol: "I’m checking the space around my bed.",
    run: "I’m racing across the page!",
    flee: "Catch me if you can!",
    midnight: "One last yawn before bed.",
    doze: "I’m trying to keep my eyes open…",
    snuggle: "Just getting cozy.",
    yawn: "Yaaawn… I’m still awake.",
    pounce: "I’m practising my pounce.",
    peanut: "I’m batting my toy peanut around. It keeps getting away!",
    bottle: "I’m tipping the bottle over. You didn’t see anything.",
    chase: "I’m chasing your cursor!",
    look: "I’m looking at you.",
    swat: "I nearly caught your hand!",
    ledge: "I’m peeking over the edge of my book.",
    listen: "I heard something. Did you?",
    tuck: "I’m tucking my paws in.",
    jump: "I’m practising my jump.",
    down: "I’m jumping down.",
    sleep: "I’m dozing, but I can still hear you.",
    roll: "I’m rolling over. No belly rubs yet.",
    wash: "I’m washing my face. One paw to go.",
    stretch: "I’m stretching. Join me?",
  };
  // The animation clock supplies the period, so the answer follows the same local schedule.
  const routines = {
    night: "Late at night I usually curl my tail around me and doze.",
    wake: "Before sunrise I have a long stretch to wake up my paws.",
    dawn: "At dawn I pounce on my toy peanut and knock over the bottle before anyone wakes up.",
    morning: "In the morning I wash my face, take a few steps by my bed and bat my toy peanut around.",
    noon: "Around lunchtime I groom my fur and take a break.",
    nap: "After lunch I nap, with the occasional roll onto my back.",
    afternoon: "After my nap I stretch and patrol the edge of my bed. Sometimes I give my toy peanut a little tap.",
    dusk: "At dusk I play with my toy peanut and tip the bottle over. Tap me and I might jump!",
    play: "Evenings are for playing with you. I bat my peanut around and knock over the bottle. Tap me and I might dash away!",
    bedtime: "Near bedtime I groom my fur and start yawning.",
  };
  // The server can suggest a topic, never a link, a command or HTML.
  window.taotaoLink = (topic) => {
    const key = topic === "phd" ? "email" : topic === "research" ? "projects" : topic;
    if (!Object.hasOwn(links, key)) return;
    const [path, label] = links[key];
    return { href: path.startsWith("/") ? "https://shihaocheng.com" + path : path, label };
  };
  window.taotaoReply = (query, context = {}) => {
    const q = String(query ?? "")
      .slice(0, 512)
      .normalize("NFKC")
      .toLowerCase()
      .trim()
      .replace(/[’‘]/g, "'")
      .replace(/\s+/g, " ");
    const last = context.topic;
    const perched = context.scene === "shelf";
    function reply(text, topic, action) {
      const out = { text };
      if (action) out.action = action;
      if (topic) out.topic = topic;
      const link = window.taotaoLink(topic);
      if (link) out.link = link;
      return out;
    }

    if (
      /共一|共同第?一|一作|第几作者|第几位作者|第一作者|署名|作者顺序|co[- ]?first|first author|equal (?:contribut|credit)|author order|authorship/i.test(
        q
      )
    ) {
      return {
        ...reply(
          "Shihao is the fourth author of InteractiveAvatar. He shares first authorship on Unison and GeoMMBench and is the first author of OwlSight.",
          "papers"
        ),
        verified: true,
      };
    }
    if (/改名|换个名字|以后.*叫你|你以后叫|给你起名|\b(rename you|your new name|call you .* instead)\b/.test(q))
      return reply("I’m Taotao. Even a fish treat won’t change my name!");
    if (
      /你叫|你是[谁誰]|你的?(名字|姓名)|你有名字|怎么(叫你|称呼你)|自我介绍|小猫叫|猫(咪|猫)?的?名字|叫啥|叫什么|^名字|\b(your name|ur name|who (are|r) (you|u)|what (should|can|do) i call you|you called|introduce yourself|cat'?s name|are you taotao)\b|^name\b|^what are you[?!. ]*$/.test(
        q
      ) &&
      !/主人|铲屎官|谁家的|世豪|导师|owner|human|advisor/.test(q)
    )
      return reply("I’m Taotao, Shihao’s cat!");
    if (
      /你在(哪|什么地方|那儿)|你去哪|你现在在哪|你(现在|还)?在(猫爬架|跳台|架子|书上|书本上)|\b(where are you|where did you go|where's taotao|are you (on|in) )/.test(
        q
      )
    )
      return reply(locations[context.scene] || locations.floor);
    const routine = /作息|习惯|日程|平时|通常|一般都|这个(点|时间|时候)|\b(habits?|routine|schedule|usually|normally|at this time of day)\b/.test(q);
    if (
      !routine &&
      /你(现在)?(正?在)?(干嘛|干啥|做什么|干什么|做啥)|在干嘛|在玩(什么|啥)|\b(what are you (doing|up to|playing with)|what's taotao doing)\b/.test(q)
    )
      return reply(activities[context.pose ?? context.action] || locations[context.scene] || locations.floor);

    // A follow-up may refer to an earlier topic, but never supplies a URL.
    if (
      /^(那|有|给[我个]*|发我|再发|来个)?(链接|网址|地址)(呢|吗|在哪|给我)?[?!. ]*$|^(the |a )?(link|url)( please)?[?!. ]*$|\b(send|share|have|find|give me) (me )?(the |a )?link\b/.test(
        q
      ) &&
      (Object.hasOwn(links, last) || last === "phd" || last === "research")
    )
      return reply("Here you go.", last);
    if (/简历|履历|\bcv\b|\br[eé]sum[eé](?!\w)/.test(q)) return reply("Here’s Shihao’s CV. No paw prints, I promise.", "cv");
    if (/联系|邮箱|邮件|电邮|\b(e-?mail|contact|reach (him|shihao)|get in touch)\b/.test(q))
      return reply("You can email Shihao at " + email + ".", "email");
    if (/本科|哈工大|哈尔滨工业大学|\b(bachelor|harbin|undergrad(uate)?)\b/.test(q))
      return reply("Shihao earned his B.S. in Information Engineering from Harbin Institute of Technology in 2024.", "education");
    if (
      /毕业|导师|学校|学历|武大|武汉大学|\b(graduate|graduation|advisor|adviser|university|school|wuhan)\b/.test(q) ||
      (last === "education" && /when|几月|什么时候/.test(q))
    )
      return reply("Shihao studies with Prof. Zhigang Tu at Wuhan University and expects to finish his master’s in June 2027.", "education");
    if (
      /申博|读博|博士|找工作|求职|申请.*博|\b(ph\.?\s?d|doctorate|doctoral|jobs?|hiring|positions?|opportunities|looking for)\b/.test(q) ||
      (last === "phd" && /什么时候|何时|哪年|几月|多久|入学|\b(when|start|year|date)\b/.test(q))
    )
      return reply("Shihao is looking for a PhD position starting in Fall 2027. Feel free to email him!", "phd");
    if (/github|代码仓库/.test(q)) return reply("Here’s Shihao’s GitHub.", "github");
    if (/scholar|谷歌学术/.test(q)) return reply("Here’s Shihao’s Google Scholar profile.", "scholar");
    const first = /^(第一个|第一篇|前者|(the )?first( one)?)[?!. ]*$/.test(q);
    const second = /^(第二个|第二篇|后者|(the )?second( one)?)[?!. ]*$/.test(q);
    if (/unison/.test(q) || (last === "papers" && first))
      return reply("Unison synchronizes movement, speech and sound effects in generated videos.", "unison");
    if (/interactive[- ]?avatar\b|电信|teleai/.test(q) || (last === "papers" && second))
      return reply("InteractiveAvatar uses visual memory to keep a speaker’s appearance consistent while responding in real time.", "avatar");
    if (/geomm|cvpr|遥感/.test(q))
      return reply("GeoMMBench and GeoMMAgent tackle geoscience and remote sensing. The paper was a CVPR 2026 Highlight.", "geo");
    if (/owlsight|t-?csvt/.test(q)) return reply("OwlSight recognizes human actions in low-light videos.", "owl");
    if (/论文|发表|文章|\b(papers?|publications?|eccv)\b/.test(q) || (last === "papers" && /哪|几篇|which|titles/.test(q)))
      return reply("Shihao’s ECCV 2026 papers are Unison and InteractiveAvatar. Which one would you like to explore?", "papers");
    if (/水下|潜水|underwater|\brov\b/.test(q) || (last === "projects" && second))
      return reply("Shihao built an underwater robot that detects objects in real time. I’ll stay on shore.", "robot");
    if (/京东|直播|\b(jd|joyai|tgt)\b/.test(q) || (last === "projects" && first))
      return reply("At JD.com, Shihao builds avatars that respond to viewers and switch products in real time.", "jd");
    if (/腾讯|混元|实习|\b(tencent|hunyuan|intern|internships?)\b/.test(q))
      return reply("Shihao worked on streaming audio-video generation at Tencent Hunyuan. He now builds real-time avatars at JD.com.", "experience");
    if (/项目|作品|\b(projects?|demos?|portfolio)\b/.test(q))
      return reply("There are interactive avatars and an underwater robot. Which one first?", "projects");
    if (/未来|具身|物理|sim[- ]?(to|2)[- ]?real|embodied|future/.test(q))
      return reply("Shihao wants to study how physically realistic generation could narrow the sim-to-real gap in embodied AI.");
    if (/研究(方向|兴趣|什么|啥)|多模态|数字人|他.*做什么|\b(research|interests?|study|studies|work on|multimodal|avatars?)\b|^研究/.test(q))
      return reply("Shihao studies multimodal generation and understanding, with a focus on real-time interactive avatars.", "research");
    if (/主人|铲屎官|谁养|谁家的|世豪|\b(shihao|owner|human)\b/.test(q))
      return reply("My human is Shihao Cheng, a master’s student at Wuhan University.", "education");

    if (routine && /作息|习惯|日程|干嘛|干啥|做什么|干什么|做啥|玩什么|玩啥|\b(habits?|routine|schedule|what)\b/.test(q)) {
      if (Object.hasOwn(routines, context.period)) return reply(routines[context.period]);
      return reply("I patrol in the morning, nap after lunch and chase the cursor at dusk.");
    }
    // Only a direct request dismisses the cat. Leaving a perch or the bed is just movement.
    const command = q.replace(/^(淘淘|taotao|小猫咪?)[, ]*/, "").replace(/[?!。., ]+$/, "");
    if (
      /^(请|麻烦)?你?(可以|能不能|能)?(先|暂时)?(离开|走开|隐藏起来|隐藏|退下|撕开空间)(一下|一会儿?|这里)?[吧啦吗呀哦]?$/.test(command) ||
      /^((can|could|would) you )?(please )?(hide|go away|disappear|leave)( taotao| yourself| for now| for a while)?(,? please)?$/.test(command)
    )
      return reply("I’ll sneak off! You can call me back from the page footer.", null, "leave");

    if (/你会(什么|干嘛|干啥|做什么)|能做什么|怎么玩|帮助|功能|\b(help|what can you do)\b/.test(q))
      return reply("Ask for papers, a CV or an email address. Or try “roll over”, “chase the peanut” or “knock over the bottle”.");
    if (/不要|别跳|别动|别走|不许|别抓|别.*(花生|瓶)|\b(stop|don't|do not)\b/.test(q)) return reply("Okay, paws to myself.");
    const peanut = /花生|🥜|\bpeanuts?\b/.test(q);
    const bottle = /瓶子|水瓶|饮料瓶|玻璃瓶|塑料瓶|\bbottles?\b/.test(q);
    if (peanut || bottle) {
      if (/喂|吃|喝|过敏|有毒|安全|\b(feed|eat|drink|safe|food|toxic|allergies|allergic)\b/.test(q))
        return reply("Mine are just toys on this page. I play with them!");
      if (peanut && bottle) return reply("Which toy first, the peanut or the bottle?");
      if (peanut) return reply("One tap and off goes my toy peanut!", null, "peanut");
      return reply("That bottle looks a little too upright…", null, "bottle");
    }
    if (/玩具|\btoys?\b/.test(q)) return reply("I have a toy peanut and a bottle. Which one should I play with?");
    if (/下来|跳下|下(猫爬架|跳台|架子)|\b(down|off (the |your )?(cat tree|shelf|perch|book))\b/.test(q) && !/lie down/.test(q))
      return perched ? reply("Watch me land on all fours!", null, "down") : reply("I’m already down here.");
    if (/趴窝|回窝|回家|回去|\b(go home|back to bed|back to your bed)\b/.test(q)) return reply("Nothing beats my blue bed.", null, "home");
    if (/猫爬架|爬架|猫树|跳台|跳|蹦|\b(jump|leap|climb onto|cat tree|shelf|perch)\b/.test(q)) {
      if (perched) return reply("I’m already up here!");
      if (context.canJump === false) return reply("There’s no room in the margin. How about a stretch instead?");
      return reply("Watch me jump!", null, "jump");
    }
    if (/伸.*腰|拉伸|\bstretch\b/.test(q)) return reply("Paws out… a little farther…", null, "stretch");
    if (/打.*滚|翻身|翻肚|\broll\b/.test(q)) return reply("Just one peek at my belly.", null, "roll");
    if (/踩奶|揉垫|\b(knead|make biscuits)\b/.test(q)) return reply("One paw, then the other. Fresh biscuits coming up!", null, "knead");
    if (/歪头|\btilt (your )?head\b/.test(q)) return reply("Hmm, you look different from this angle.", null, "tilt");
    if (/挠耳|抓耳|\bscratch (your )?ear/.test(q)) return reply("Right behind my ear. That’s the spot!", null, "scratch");
    if (/甩耳|动耳|抖耳|\b(flick|wiggle|twitch) (your )?ears/.test(q)) return reply("Did somebody open a can?", null, "ears");
    if (/舔鼻|\blick (your )?nose\b/.test(q)) return reply("Just one little lick.", null, "nose");
    if (/喵一声|叫一声|\bmeow for me\b/.test(q)) return reply("Mrrrp!", null, "meow");
    if (/眨眼|\bblink\b/.test(q)) return reply("A slow blink means I trust you.", null, "blink");
    if (/大眼睛|\bbig eyes\b/.test(q)) return reply("You have my full attention!", null, "eyes");
    if (/洗脸|舔爪|\b(groom|wash|clean your face)\b/.test(q)) return reply("Paws first, then whiskers.", null, "wash");
    if (/哈欠|\byawn\b/.test(q)) return reply("Yaaawn… did you catch it?", null, ["night", "bedtime"].includes(context.period) ? "midnight" : "yawn");
    if (/抓|扑|追|\b(catch|pounce|chase)\b/.test(q)) return reply("I see you. Here I come!", null, "pounce");
    if (/跑|冲刺|\b(run|sprint|dash|zoomies)\b/.test(q)) return reply("Catch me if you can!", null, "run");
    if (/走|散步|逛|\b(walk|wander|stroll)\b/.test(q)) return reply("Time for my patrol.", null, "walk");
    if (/晚安|睡觉|打盹|休息|\b(sleep|nap|good ?night|lie down|rest)\b/.test(q)) return reply("Wake me when you open a can.", null, "sleep");
    if (/醒醒|醒来|睡醒|\b(wake up|awake)\b/.test(q)) return reply("I’m awake. I was thinking with my eyes closed.");
    if (/你(最)?(爱|想|喜欢)吃|小鱼干|罐头|\b(treats?|favorite food|favourite food|fish)\b/.test(q))
      return reply("Did someone say fish treats? Are they for me?");
    if (/你(是|什么|啥).*猫|品种|\b(breed|kind of cat)\b/.test(q))
      return reply("I’m Taotao, a blue British Shorthair. My specialty is hunting cursors.");
    if (/谢谢|感谢|\b(thanks?|thank you)\b/.test(q)) return reply("You’re welcome. A head scratch will do!");
    if (/陪.*玩|摸摸|撸猫|击掌|\b(play|pet you|high five)\b/.test(q))
      return reply("Tap me, then wiggle your cursor near my paws. Let’s see if I can catch it!");
    if (/可爱|喜欢你|好乖|\b(cute|sweet|love you)\b/.test(q)) return reply("Say that again. I’m all ears.");
    if (/你好|嗨|哈[啰罗喽]|早安|喵|^淘淘[?!。 ]*$|\b(hi|hey|hello|meow)\b|^taotao[?!\. ]*$/.test(q))
      return reply("Meow! I’m Taotao. Here for Shihao or here to play?");
    return { text: "I don’t know that one yet. Ask where I am, ask about Shihao’s papers, or say “stretch”.", unknown: true };
  };
})();
