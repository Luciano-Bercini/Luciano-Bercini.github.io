/* Portfolio page: gameplay loops, trailers, copy email. */
(() => {
  "use strict";

  /* Muted loops play only while they are on screen. */
  const videos = [...document.querySelectorAll("video[data-loop]")];
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onScreen = new Set();

  const update = () => {
    videos.forEach((video) => {
      if (onScreen.has(video) && !reduced.matches) {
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

    reduced.addEventListener("change", update);
  }

  /* Trailers are plain YouTube links until clicked, then play in the same spot. */
  document.querySelectorAll("a.trailer").forEach((link) => {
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
      player.id = link.id;
      player.append(iframe);
      link.replaceWith(player);
      iframe.focus({ preventScroll: true });
    });
  });

  /* The link in the opening jumps to the PENITENT trailer and starts it. */
  document.querySelector(".play-link").addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey) return;
    document.querySelector("a#penitent-trailer")?.click();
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
