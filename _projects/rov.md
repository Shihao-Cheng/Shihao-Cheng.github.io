---
layout: page
title: Remotely Operated Vehicle (ROV)
description: Underwater robotics, hull design, and onboard object detection
img: assets/img/projects/rov.png
video: assets/video/rov_demo.mp4
importance: 1
category: hardware
---

I led the hardware and software design of a remotely operated underwater vehicle, from the initial CAD model to electronics integration and onboard software.

### Hull design and fabrication

We simulated water flow around the hull and analyzed how the structure responds to pressure using computational fluid dynamics and finite element analysis. We then 3D-printed the pressure hull and structural components.

### Onboard perception

I deployed **YOLO** on an **NVIDIA Jetson Nano** to detect objects in real time from the underwater camera feed.

<div class="row mt-4">
  <div class="col-sm-6">
    {% include figure.liquid path="assets/img/projects/rov.png" class="img-fluid rounded z-depth-1" alt="ROV physical prototype" %}
  </div>
  <div class="col-sm-6">
    {% include figure.liquid path="assets/img/projects/rov_hardware.png" class="img-fluid rounded z-depth-1" alt="ROV electronics" %}
  </div>
</div>

<div class="row mt-2">
  <div class="col-sm-12">
    {% include figure.liquid path="assets/img/projects/rov_cad.png" class="img-fluid rounded z-depth-1" alt="ROV CAD model" %}
  </div>
</div>

{% include video.liquid path="assets/video/rov_demo.mp4" class="img-fluid rounded z-depth-1 w-100" %}
