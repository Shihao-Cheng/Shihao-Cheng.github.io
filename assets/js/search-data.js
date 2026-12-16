// get the ninja-keys element
const ninja = document.querySelector('ninja-keys');

// add the home and posts menu items
ninja.data = [{
    id: "nav-home",
    title: "home",
    section: "Navigation",
    handler: () => {
      window.location.href = "/";
    },
  },{id: "nav-publications",
          title: "publications",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/publications/";
          },
        },{id: "nav-projects",
          title: "projects",
          description: "",
          section: "Navigation",
          handler: () => {
            window.location.href = "/projects/";
          },
        },{id: "news-i-began-my-master-s-studies-at-wuhan-university-under-the-supervision-of-prof-zhigang-tu",
          title: '🎓 I began my master’s studies at Wuhan University under the supervision of...',
          description: "",
          section: "News",
          handler: () => {window.location.href = "/news/";},
        },{id: "news-owlsight-was-accepted-for-publication-in-ieee-t-csvt-2025-jif-10-8",
          title: '🎉 OwlSight was accepted for publication in IEEE T-CSVT (2025 JIF 10.8).',
          description: "",
          section: "News",
          handler: () => {window.location.href = "/news/";},
        },{id: "news-our-paper-on-geommbench-and-geommagent-was-selected-as-a-cvpr-2026-highlight",
          title: '🎉 Our paper on GeoMMBench and GeoMMAgent was selected as a CVPR 2026...',
          description: "",
          section: "News",
          handler: () => {window.location.href = "/news/";},
        },{id: "news-i-joined-tencent-hunyuan-as-a-research-intern-to-study-streaming-audio-visual-generation-and-world-models",
          title: '🎬 I joined Tencent Hunyuan as a research intern to study streaming audio-visual...',
          description: "",
          section: "News",
          handler: () => {window.location.href = "/news/";},
        },{id: "news-unison-and-interactiveavatar-were-accepted-to-eccv-2026",
          title: '🎉 Unison and InteractiveAvatar were accepted to ECCV 2026!',
          description: "",
          section: "News",
          handler: () => {window.location.href = "/news/";},
        },{id: "news-i-joined-jd-com-s-project-tech-genius-team-tgt-as-a-research-intern-to-develop-real-time-interactive-avatars",
          title: '🎬 I joined JD.com’s Project Tech Genius Team (TGT) as a research intern...',
          description: "",
          section: "News",
          handler: () => {window.location.href = "/news/";},
        },{id: "projects-unison",
          title: 'Unison',
          description: "Harmonizing Motion, Speech, and Sound for Human-Centric Audio-Video Generation (ECCV 2026)",
          section: "Projects",
          handler: () => {window.location.href = "/projects/1_project/";},
        },{id: "projects-interactiveavatar",
          title: 'InteractiveAvatar',
          description: "Real-Time Streaming Video Generation for Consistent and Intent-Aware Avatars (ECCV 2026)",
          section: "Projects",
          handler: () => {window.location.href = "/projects/2_project/";},
        },{id: "projects-geommbench-geommagent",
          title: 'GeoMMBench / GeoMMAgent',
          description: "Toward Expert-Level Multimodal Intelligence in Geoscience and Remote Sensing (CVPR 2026 Highlight)",
          section: "Projects",
          handler: () => {window.location.href = "/projects/3_project/";},
        },{id: "projects-owlsight",
          title: 'OwlSight',
          description: "OwlSight learns to adjust brightness and recognize human actions in low-light video. Published in IEEE T-CSVT, April 2026.",
          section: "Projects",
          handler: () => {window.location.href = "/owlsight/";},
        },{id: "projects-streaming-audio-visual-generation-at-tencent-hunyuan",
          title: 'Streaming audio-visual generation at Tencent Hunyuan',
          description: "Multi-reference generation with LTX-2.3 and real-time R2AV streaming.",
          section: "Projects",
          handler: () => {window.location.href = "/projects/5_project/";},
        },{id: "projects-remotely-operated-vehicle-rov",
          title: 'Remotely Operated Vehicle (ROV)',
          description: "Underwater robotics, hull design, and onboard object detection",
          section: "Projects",
          handler: () => {window.location.href = "/projects/rov/";},
        },{
        id: 'social-cv',
        title: 'CV',
        section: 'Socials',
        handler: () => {
          window.open("/assets/pdf/Shihao_Cheng_CV.pdf", "_blank");
        },
      },{
        id: 'social-email',
        title: 'email',
        section: 'Socials',
        handler: () => {
          window.open("mailto:%73%68%69%68%61%6F%63%68%65%6E%67@%77%68%75.%65%64%75.%63%6E", "_blank");
        },
      },{
        id: 'social-github',
        title: 'GitHub',
        section: 'Socials',
        handler: () => {
          window.open("https://github.com/Shihao-Cheng", "_blank");
        },
      },{
        id: 'social-scholar',
        title: 'Google Scholar',
        section: 'Socials',
        handler: () => {
          window.open("https://scholar.google.com/citations?user=1DqpYF0AAAAJ", "_blank");
        },
      },{
        id: 'social-rss',
        title: 'RSS Feed',
        section: 'Socials',
        handler: () => {
          window.open("/feed.xml", "_blank");
        },
      },{
      id: 'light-theme',
      title: 'Change theme to light',
      description: 'Change the theme of the site to Light',
      section: 'Theme',
      handler: () => {
        setThemeSetting("light");
      },
    },
    {
      id: 'dark-theme',
      title: 'Change theme to dark',
      description: 'Change the theme of the site to Dark',
      section: 'Theme',
      handler: () => {
        setThemeSetting("dark");
      },
    },
    {
      id: 'system-theme',
      title: 'Use system default theme',
      description: 'Change the theme of the site to System Default',
      section: 'Theme',
      handler: () => {
        setThemeSetting("system");
      },
    },];
