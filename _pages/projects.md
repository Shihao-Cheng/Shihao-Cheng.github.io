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
    <p>I develop motion controls for the virtual hosts our team deployed on JD Live and <a href="https://joyai.com/">JoyAI</a>. Hosts can respond to viewers and switch products in real time while maintaining a consistent appearance and smooth motion.</p>
    <p><strong>Entity state memory.</strong> The system tracks which product each hand holds. If a host swaps a bottle for a box and lowers it out of frame, the same hand brings the box back into view.</p>
  </div>
  <figure>
    <img src="{{ '/assets/img/projects/jd-live.jpg' | relative_url | bust_file_cache }}" width="1400" height="682" alt="JoyAI on the blue-lit stage at JDDiscovery 2026" />
    <figcaption><a href="https://jdcorporateblog.com/from-ai-models-to-the-physical-world-highlights-from-jddiscovery-2026/">JoyAI at JDDiscovery 2026</a></figcaption>
  </figure>
</section>

<section class="project-entry" id="interactive-avatar">
  <div>
    <div class="project-org">China Telecom · TeleAI <time datetime="2026">2026</time></div>
    <h2>Speech-driven avatars for live conversations</h2>
    <p><a href="https://sqymu.github.io/InteractiveAvatar/">InteractiveAvatar</a> generates video as someone speaks, adjusting the avatar’s gestures to match the conversation. China Telecom previously offered it through the <a href="https://console.teleai.com.cn/model-service-web/model-gallery">TeleAI model gallery</a>.</p>
    <p><strong>Visual consistency.</strong> We compress earlier frames into visual tokens so the avatar can follow new instructions while retaining its appearance.</p>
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
    <p>I led the hardware and software design of a remotely operated vehicle (ROV). We simulated the hull design and 3D-printed the structural parts.</p>
    <p><strong>Onboard perception.</strong> I deployed YOLO on an NVIDIA Jetson Nano so the robot could detect objects in real time.</p>
  </div>
  <figure>
    <video controls muted playsinline preload="none" poster="{{ '/assets/img/xzb.png' | relative_url }}" aria-label="Underwater robot demonstration">
      <source src="{{ '/assets/video/xzb.mp4' | relative_url }}" type="video/mp4" />
      <a href="{{ '/assets/video/xzb.mp4' | relative_url }}">Watch the underwater robot demo</a>
    </video>
    <figcaption><a href="{{ '/assets/video/xzb.mp4' | relative_url }}">Open the full video</a></figcaption>
  </figure>
</section>
