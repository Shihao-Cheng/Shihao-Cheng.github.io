---
layout: page
title: projects
heading: Projects
permalink: /projects/
nav: true
nav_order: 3
---

<section class="project-entry" id="jd-live">
  <div>
    <div class="project-org">JD.com <time datetime="2026">2026</time></div>
    <h2>Real-time avatars for JD Live and JoyAI</h2>
    <p>Our team deployed an R2AV system for interactive virtual hosts on <a href="https://zhibo.jd.com/">JD Live</a> and <a href="https://joyai.com/">JoyAI</a>. Hosts can respond to viewers and switch products in real time while maintaining a consistent appearance and moving naturally.</p>
    <p><strong>Entity state memory.</strong> After switching from a bottle to a box, a host can lower the box out of view and bring it back in the same hand.</p>
  </div>
  <figure>
    <img src="{{ '/assets/img/projects/jd-live.jpg' | relative_url | bust_file_cache }}" width="1400" height="682" alt="JoyAI on the blue-lit stage at JDDiscovery 2026" />
    <figcaption><a href="https://jdcorporateblog.com/from-ai-models-to-the-physical-world-highlights-from-jddiscovery-2026/">JoyAI at JDDiscovery 2026</a></figcaption>
  </figure>
</section>

<section class="project-entry" id="tencent-hunyuan">
  <div>
    <div class="project-org"><a href="https://hunyuan.tencent.com/">Tencent Hunyuan</a> <time datetime="2026">2026</time></div>
    <h2>Multi-reference generation and real-time streaming</h2>
    <p>I adapted LTX-2.3 to generate synchronized audio and video from multiple reference images. I then extended R2AV to stream an avatar’s speech and movements in real time.</p>
    <p>In a separate project, I developed a model for multi-shot video generation.</p>
  </div>
  <figure class="hunyuan-mark">
    <img src="{{ '/assets/img/publication_preview/hunyuan.png' | relative_url }}" width="200" height="198" loading="lazy" alt="Tencent Hunyuan logo" />
  </figure>
</section>

<section class="project-entry" id="interactive-avatar">
  <div>
    <div class="project-org">China Telecom · TeleAI <time datetime="2026">2026</time></div>
    <h2>Speech-driven avatars for live conversations</h2>
    <p><a href="https://sqymu.github.io/InteractiveAvatar/">InteractiveAvatar</a> animates a virtual speaker in real time, matching gestures to the conversation. The model was previously available in China Telecom’s <a href="https://console.teleai.com.cn/model-service-web/model-gallery">TeleAI model gallery</a>.</p>
    <p><strong>Visual consistency.</strong> We encode earlier frames as visual tokens to preserve the avatar’s appearance as it responds to new instructions.</p>
  </div>
  <figure>
    <img src="{{ '/assets/img/projects/teleai-showcase.jpg' | relative_url }}" width="580" height="448" loading="lazy" alt="Realistic and animated avatars from TeleAI’s public website" />
    <figcaption><a href="https://www.teleai.com.cn/">TeleAI’s public avatar showcase</a></figcaption>
  </figure>
</section>

<section class="project-entry" id="underwater-rov">
  <div>
    <div class="project-org">Robotics <time datetime="2022">2022</time></div>
    <h2>Remotely operated underwater vehicle</h2>
    <p>I led the hardware and software design of this underwater robot. We simulated how water flows around the hull, then 3D-printed the hull and frame.</p>
    <p><strong>Onboard perception.</strong> I deployed YOLO on an NVIDIA Jetson Nano to detect objects in real time from the robot’s camera feed.</p>
  </div>
  <figure>
    <video controls muted playsinline preload="none" poster="{{ '/assets/img/xzb.png' | relative_url }}" aria-label="Underwater robot demonstration">
      <source src="{{ '/assets/video/xzb.mp4' | relative_url }}" type="video/mp4" />
      <a href="{{ '/assets/video/xzb.mp4' | relative_url }}">Watch the underwater robot demo</a>
    </video>
    <figcaption><a href="{{ '/assets/video/xzb.mp4' | relative_url }}">Open the full video</a></figcaption>
  </figure>
</section>
