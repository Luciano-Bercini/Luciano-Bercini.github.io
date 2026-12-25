/* Portfolio page: gameplay loops, trailers, copy email. */
(() => {
  "use strict";

  /* Muted loops play only while they are on screen. */
  const videos = [...document.querySelectorAll("video[data-loop]")];
  const toggle = document.getElementById("motion-toggle");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onScreen = new Set();
  let paused = false;

  const update = () => {
    videos.forEach((video) => {
      if (onScreen.has(video) && !paused && !reduced.matches) {
        video.play().catch(() => {}); // autoplay refused: the poster stays up
      } else {
        video.pause();
      }
    });
  };

  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) =>
          entry.isIntersecting ? onScreen.add(entry.target) : onScreen.delete(entry.target)
        );
        update();
      },
      { threshold: 0.2 }
    );
    videos.forEach((video) => observer.observe(video));

    /* PENITENT: look away from the creature and it moves closer. */
    const banner = document.getElementById("banner");
    let seen = false;
    let closer = 0;
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          seen = true;
        } else if (seen && closer < 4) {
          seen = false;
          closer += 1;
          banner.style.setProperty("--closer", closer);
        }
      });
    }).observe(banner);

    reduced.addEventListener("change", update);

    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      paused = !paused;
      toggle.textContent = paused ? "Play videos" : "Pause videos";
      update();
    });
  }

  /* Trailers are plain YouTube links until clicked, then play in the page:
     in place of the link, or of the element named in data-replace. */
  document.querySelectorAll("a[data-youtube]").forEach((link) => {
    link.addEventListener("click", (event) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      const iframe = document.createElement("iframe");
      iframe.src =
        "https://www.youtube-nocookie.com/embed/" + link.dataset.youtube + "?autoplay=1&rel=0";
      iframe.title = link.dataset.title;
      iframe.allow = "autoplay; encrypted-media; fullscreen; picture-in-picture";
      const player = document.createElement("div");
      player.className = "trailer";
      player.append(iframe);
      const { replace } = link.dataset;
      const target = replace ? document.getElementById(replace) : link;
      if (replace) player.id = replace;
      target.replaceWith(player);
      player.scrollIntoView({ block: "nearest" });
      iframe.focus({ preventScroll: true });
    });
  });

  const copy = document.getElementById("copy-email");
  copy.addEventListener("click", async () => {
    try {
      await navigator.clipboard.writeText(copy.dataset.email);
      copy.textContent = "Copied";
    } catch {
      copy.textContent = "Couldn't copy, please select it";
    }
    setTimeout(() => (copy.textContent = "Copy address"), 2500);
  });

  document.getElementById("year").textContent = new Date().getFullYear();
})();
