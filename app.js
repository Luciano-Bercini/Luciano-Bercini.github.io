/* Portfolio page: gameplay loops, the climb sequence, trailers, copy email. */
(() => {
  "use strict";

  /* Muted loops play only while they are on screen. */
  const videos = [...document.querySelectorAll("video[data-loop]")];
  const toggle = document.getElementById("motion-toggle");
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const onScreen = new Set();
  let paused = false;

  const stage = document.querySelector(".climb-stage");
  const scenes = [...stage.querySelectorAll("video")];

  const update = () => {
    videos.forEach((video) => {
      const hidden = scenes.includes(video) && !video.classList.contains("is-active");
      if (onScreen.has(video) && !hidden && !paused && !reduced.matches) {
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

    /* PENITENT: each line brings up its own clip once it is past mid-screen. */
    const lines = [...document.querySelectorAll(".climb-lines li")];
    const lineObserver = new IntersectionObserver(
      (entries) => {
        const current = entries.find((entry) => entry.isIntersecting);
        if (!current) return;
        const index = lines.indexOf(current.target);
        scenes.forEach((video, i) => video.classList.toggle("is-active", i === index));
        if (scenes[index + 1] && !reduced.matches) scenes[index + 1].preload = "auto";
        update();
      },
      { rootMargin: "-50% 0px -50% 0px" }
    );
    lines.forEach((line) => lineObserver.observe(line));

    /* PENITENT: look away from the creature and it moves closer. */
    const wishlist = document.getElementById("wishlist");
    let seen = false;
    let closer = 0;
    new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          seen = true;
        } else if (seen && closer < 4) {
          seen = false;
          closer += 1;
          wishlist.style.setProperty("--closer", closer);
        }
      });
    }).observe(wishlist);

    reduced.addEventListener("change", update);

    toggle.hidden = false;
    toggle.addEventListener("click", () => {
      paused = !paused;
      toggle.textContent = paused ? "Play background videos" : "Pause background videos";
      update();
    });
  }

  /* Trailers are plain YouTube links until clicked, then play in place. */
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
      iframe.focus();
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
