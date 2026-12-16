---
layout: default
title: OwlSight
permalink: /owlsight/
description: OwlSight learns to adjust brightness and recognize human actions in low-light video. Published in IEEE T-CSVT, April 2026.
img: assets/img/publication_preview/owlsight.png
importance: 4
category: research
examples:
  - id: drink
    label: Drinking
    scene: A man lifts a can to his mouth
    observation: As the can reaches the man’s mouth, OwlSight highlights the area around his hand and face. The DTCM response is more scattered.
  - id: pick
    label: Picking up
    scene: A man reaches up toward a shelf
    observation: The outstretched arm is hard to see against the shelf. OwlSight highlights the reach, while DTCM also responds to the surrounding room.
  - id: stand
    label: Standing up
    scene: A seated person leans forward and stands up
    observation: As the person rises, OwlSight highlights the head and upper body. DTCM also highlights parts of the stationary background.
---

<article class="owl-paper">
  <header>
    <p class="owl-venue">IEEE T-CSVT · April 2026 · 2025 JIF 10.8</p>
    <h1>OwlSight <span>A Robust Illumination Adaptation Framework for Dark Video Human Action Recognition</span></h1>
    <p class="owl-byline"><a href="{{ '/' | relative_url }}">Shihao Cheng</a>, <span>Jinlu Zhang</span>, <span>Yue Liu</span>, <span>Aoran Xiao</span>, and <span>Zhigang Tu</span></p>
    <div class="owl-links">
      <a class="hero-btn hero-btn-primary" href="https://ieeexplore.ieee.org/document/11250624"><i class="fa-solid fa-file-lines" aria-hidden="true"></i> Paper</a>
      <a class="hero-btn" href="https://arxiv.org/abs/2503.23266"><i class="fa-regular fa-file-pdf" aria-hidden="true"></i> Preprint</a>
      <a class="hero-btn" href="#citation"><i class="fa-solid fa-quote-left" aria-hidden="true"></i> BibTeX</a>
    </div>
  </header>
  <section>
    <h2>How do you recognize an action in the dark?</h2>
    <p>Brightening each frame separately can make a dim room flicker, masking the small movement of a hand lifting a drink. OwlSight learns to adjust brightness and recognize human actions in a single model.</p>
    <fieldset class="owl-examples">
      <legend class="sr-only">Choose an action from ARID1.5</legend>
      {% for example in page.examples %}
      <input class="sr-only" type="radio" name="owl-action" id="owl-{{ example.id }}" aria-controls="example-{{ example.id }}"{% if forloop.first %} checked{% endif %} />
      <label for="owl-{{ example.id }}">{{ example.label }}</label>
      {% endfor %}
      {% for example in page.examples %}
      {% assign image = '/assets/img/projects/owlsight/' | append: example.id | relative_url %}
      <figure id="example-{{ example.id }}" class="owl-example" aria-label="{{ example.scene }}">
        <div class="owl-strip">
          <div class="owl-frames">
            {% for frame in (1..3) %}
            <img src="{{ image }}-{{ frame }}.jpg" width="224" height="224" alt="{{ example.scene }}, frame {{ frame }} of 3" />
            {% endfor %}
            <span>Video frames</span>
          </div>
          <div class="owl-maps">
            <img src="{{ image }}-dtcm.jpg" width="224" height="224" alt="DTCM heatmap for {{ example.label | downcase }}" />
            <img src="{{ image }}-ours.jpg" width="224" height="224" alt="OwlSight heatmap for {{ example.label | downcase }}" />
            <span>DTCM</span><strong>OwlSight</strong>
          </div>
        </div>
        <figcaption>{{ example.observation }}</figcaption>
      </figure>
      {% endfor %}
    </fieldset>
    <p class="owl-source">Warmer colors in each Grad-CAM map show which regions contributed most to the prediction. <a href="https://arxiv.org/pdf/2503.23266#page=13">ARID1.5 · Fig. 8</a></p>
  </section>
  <section>
    <h2>Separating motion from flicker</h2>
    <p>The wall behind the crouching person stays still, yet it lights up in the top row of difference maps. By comparing frame-to-frame color changes before and after enhancement, we reduce this flicker. In the bottom row, the person’s outline is easier to distinguish.</p>
    <figure>
      {% assign temporal = '/assets/img/projects/owlsight/temporal-constraint.jpg' | relative_url %}
      <a href="{{ temporal }}" target="_blank" rel="noopener" aria-label="Open the frame difference comparison at full size">
        <img src="{{ temporal }}" width="2170" height="483" loading="lazy" alt="Three pairs of video frames and frame differences. The wall appears bright in the top difference maps. In the bottom maps the moving person stands out more clearly." />
      </a>
      <figcaption>Each frame appears beside its difference map. The top row shows results <strong>without</strong> the temporal constraint and the bottom row shows results <strong>with</strong> it. <a href="https://arxiv.org/pdf/2503.23266#page=8">Fig. 5</a></figcaption>
    </figure>
    <h3>How OwlSight uses light</h3>
    <p>The <strong>time-consistency module</strong> captures motion across frames. The <strong>luminance adaptation module</strong> then adjusts brightness based on the distribution of light in the clip. The <strong>reflect augmentation module</strong> feeds these lighting cues into the action classifier at multiple stages.</p>
    <figure>
      <a href="{{ '/assets/img/publication_preview/owlsight.png' | relative_url }}" target="_blank" rel="noopener" aria-label="Open the full-resolution OwlSight architecture diagram in a new tab">
        <img src="{{ '/assets/img/publication_preview/owlsight.png' | relative_url }}" width="1486" height="808" loading="lazy" alt="Dark frames pass through the time-consistency and luminance adaptation modules. The reflect augmentation module uses the enhanced video to classify the action." />
      </a>
      <figcaption>OwlSight architecture · <a href="{{ '/assets/img/publication_preview/owlsight.png' | relative_url }}">View full size</a></figcaption>
    </figure>
  </section>
  <section>
    <h2>Action recognition results</h2>
    <p>On ARID1.5, OwlSight achieved <strong>94.85% top-1 accuracy</strong>, a gain of <strong>5.36 percentage points</strong> over Dark-DSAR (89.49%), the strongest baseline in <a href="https://arxiv.org/pdf/2503.23266#page=7">Table 2</a>.</p>
    <dl class="owl-results" aria-label="Top-1 accuracy by dataset">
      <div><dt>ARID</dt><dd>99.27%</dd></div>
      <div><dt>ARID1.5</dt><dd>94.85%</dd></div>
      <div><dt>Dark-48</dt><dd>48.24%</dd></div>
      <div><dt>Dark-101</dt><dd>53.85%</dd></div>
    </dl>
    <p class="owl-source">Top-1 accuracy across four benchmarks, as reported in the <a href="https://doi.org/10.1109/TCSVT.2025.3632359">journal paper</a>.</p>
    <h3>Dark-101</h3>
    <p>We collected 21,030 low-light videos spanning 101 action categories. <span class="owl-status">We are preparing the dataset for release.</span></p>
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
