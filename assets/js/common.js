$(document).ready(function () {
  // add toggle functionality to abstract, award and bibtex buttons
  $("a.abstract").click(function () {
    $(this).parent().parent().find(".abstract.hidden").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    $(this).siblings("button.bibtex").attr("aria-expanded", "false");
    $(this).parent().parent().find(".bibtex.hidden.open").removeClass("open");
  });
  $("a.award").click(function () {
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden").toggleClass("open");
    $(this).siblings("button.bibtex").attr("aria-expanded", "false");
    $(this).parent().parent().find(".bibtex.hidden.open").removeClass("open");
  });
  $("button.bibtex").click(function () {
    $(this).parent().parent().find(".abstract.hidden.open").toggleClass("open");
    $(this).parent().parent().find(".award.hidden.open").toggleClass("open");
    const citation = document.getElementById(this.getAttribute("aria-controls"));
    this.setAttribute("aria-expanded", citation.classList.toggle("open"));
  });
  $("a").removeClass("waves-effect waves-light");

  // bootstrap-toc
  if ($("#toc-sidebar").length) {
    // remove related publications years from the TOC
    $(".publications h2").each(function () {
      $(this).attr("data-toc-skip", "");
    });
    var navSelector = "#toc-sidebar";
    var $myNav = $(navSelector);
    Toc.init($myNav);
    $("body").scrollspy({
      target: navSelector,
      offset: 100,
    });
  }

  // add css to jupyter notebooks
  const cssLink = document.createElement("link");
  cssLink.href = "../css/jupyter.css";
  cssLink.rel = "stylesheet";
  cssLink.type = "text/css";

  let jupyterTheme = determineComputedTheme();

  $(".jupyter-notebook-iframe-container iframe").each(function () {
    $(this).contents().find("head").append(cssLink);

    if (jupyterTheme == "dark") {
      $(this).bind("load", function () {
        $(this).contents().find("body").attr({
          "data-jp-theme-light": "false",
          "data-jp-theme-name": "JupyterLab Dark",
        });
      });
    }
  });

  // trigger popovers
  $('[data-toggle="popover"]').popover({
    trigger: "hover",
  });

  // GitHub's anonymous API quota is shared by visitors on the same network.
  const getStarCount = async (repo) => {
    const sources = [
      ["https://api.github.com/repos/" + repo, (data) => data.stargazers_count],
      ["https://img.shields.io/github/stars/" + repo + ".json", (data) => data.message],
    ];
    for (const [url, getCount] of sources) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 4000);
      try {
        const response = await fetch(url, { cache: "no-cache", signal: controller.signal, referrerPolicy: "no-referrer" });
        if (!response.ok) continue;
        const count = getCount(await response.json());
        if (/^\d+$/.test(String(count))) return Number(count);
      } catch {
        // Try the next source on a timeout, network error or invalid response.
      } finally {
        clearTimeout(timer);
      }
    }
    return null;
  };

  document.querySelectorAll(".repo-stars[data-repo]").forEach((el) => {
    const repo = el.dataset.repo;
    const countEl = el.querySelector(".repo-stars-count");
    if (!repo || !countEl) return;

    const cacheKey = "gh-stars:" + repo;
    const refresh = async () => {
      if (document.hidden) return;
      try {
        const cached = JSON.parse(localStorage.getItem(cacheKey));
        const age = Date.now() - cached?.ts;
        if (age >= 0 && age < 60000 && Number.isSafeInteger(cached.stars) && cached.stars >= 0) {
          countEl.textContent = cached.stars;
          return;
        }
      } catch {
        // Private browsing may disable storage.
      }
      const stars = await getStarCount(repo);
      if (stars === null) {
        countEl.textContent = "GitHub";
        return;
      }
      countEl.textContent = stars;
      try {
        localStorage.setItem(cacheKey, JSON.stringify({ stars, ts: Date.now() }));
      } catch {
        // The fresh value is already visible.
      }
    };

    refresh();
    document.addEventListener("visibilitychange", refresh);
    setInterval(refresh, 5 * 60 * 1000);
  });
});
