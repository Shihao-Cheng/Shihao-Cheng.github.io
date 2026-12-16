---
layout: page
published: false
title: Streaming audio-visual generation at Tencent Hunyuan
description: Multi-reference generation with LTX-2.3 and real-time R2AV streaming.
img: assets/img/publication_preview/hunyuan.png
importance: 5
category: system
---

At **Tencent Hunyuan**, I worked on generating synchronized audio and video in real time for interactive avatars.

- **Multiple references.** I adapted LTX-2.3 to condition generation on several reference images.
- **Real-time streaming.** I extended R2AV to generate audio and video incrementally while keeping the two streams synchronized.
- **Scene consistency.** I studied how video world models can use memory of earlier frames to maintain a consistent scene over time.

I also developed a separate model for multi-shot video generation.
