---
layout: default
title: OwlSight
permalink: /owlsight/
description: OwlSight learns to adjust brightness and recognize human actions in low-light video. Published in IEEE T-CSVT, April 2026.
img: assets/img/publication_preview/owlsight.png
importance: 4
category: research
---

<article class="owl-paper">
  <header>
    <p class="owl-venue">IEEE T-CSVT · April 2026 · 2025 JIF 10.8</p>
    <h1>OwlSight <span>A Robust Illumination Adaptation Framework for Dark Video Human Action Recognition</span></h1>
    <p class="owl-byline"><a href="{{ '/' | relative_url }}">Shihao Cheng</a>, Jinlu Zhang, Yue Liu, Aoran Xiao, and Zhigang Tu</p>
    <div class="owl-links">
      <a class="hero-btn hero-btn-primary" href="https://ieeexplore.ieee.org/document/11250624"><i class="fa-solid fa-file-lines" aria-hidden="true"></i> Paper</a>
      <a class="hero-btn" href="#citation"><i class="fa-solid fa-quote-left" aria-hidden="true"></i> BibTeX</a>
      <span class="owl-status">Dark-101 dataset in preparation</span>
    </div>
  </header>
  <section>
    <h2>Recognizing motion in low light</h2>
    <p>A person’s movements can be hard to see in a dimly lit scene. OwlSight learns to adjust brightness and recognize actions together, so the classifier can use lighting cues throughout the video.</p>
    <figure>
      <a href="{{ '/assets/img/publication_preview/owlsight.png' | relative_url }}" target="_blank" rel="noopener" aria-label="Open the full-resolution OwlSight architecture diagram in a new tab">
        <img src="{{ '/assets/img/publication_preview/owlsight.png' | relative_url }}" width="1486" height="808" alt="Dark frames pass through the time-consistency and luminance adaptation modules. The reflect augmentation module uses the enhanced video to classify the action." />
      </a>
      <figcaption>OwlSight architecture · <a href="{{ '/assets/img/publication_preview/owlsight.png' | relative_url }}">View full size</a></figcaption>
    </figure>
    <p>The <strong>time-consistency module</strong> tracks changes across frames. The <strong>luminance adaptation module</strong> adjusts brightness to match the lighting in each clip. The <strong>reflect augmentation module</strong> passes lighting cues to the action classifier at several stages.</p>
  </section>
  <section>
    <h2>Recognition accuracy</h2>
    <p>Top-1 accuracy measures how often the model’s first prediction matches the action in the video. The journal paper reports results on four benchmarks, including Dark-101, our dataset of 101 action categories.</p>
    <dl class="owl-results">
      <div><dt>ARID</dt><dd>99.27%</dd></div>
      <div><dt>ARID1.5</dt><dd>94.85%</dd></div>
      <div><dt>Dark-48</dt><dd>48.24%</dd></div>
      <div><dt>Dark-101</dt><dd>53.85%</dd></div>
    </dl>
  </section>
  <section>
    <h2 id="citation">BibTeX</h2>
    <p><em>IEEE Transactions on Circuits and Systems for Video Technology</em>, 36(4), 4550–4564. <a href="https://doi.org/10.1109/TCSVT.2025.3632359">doi.org/10.1109/TCSVT.2025.3632359</a></p>
    <pre><code>{% raw %}@article{11250624,
  author  = {Cheng, Shihao and Zhang, Jinlu and Liu, Yue and Xiao, Aoran and Tu, Zhigang},
  title   = {{OwlSight}: A Robust Illumination Adaptation Framework for Dark Video Human Action Recognition},
  journal = {IEEE Transactions on Circuits and Systems for Video Technology},
  year    = {2026},
  volume  = {36},
  number  = {4},
  pages   = {4550--4564},
  doi     = {10.1109/TCSVT.2025.3632359}
}{% endraw %}</code></pre>
    <a href="{{ '/publications/' | relative_url }}">← All publications</a>
  </section>
</article>
