const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const ease = "cubic-bezier(.22, 1, .36, 1)";

function measure(project, images) {
  const root = project.getBoundingClientRect();
  return {
    height: root.height,
    tiles: images.map((image) => {
      const box = image.getBoundingClientRect();
      const style = getComputedStyle(image);
      return {
        left: box.left - root.left + "px",
        top: box.top - root.top + "px",
        width: box.width + "px",
        height: box.height + "px",
        borderRadius: style.borderRadius,
        objectPosition: style.objectPosition,
        objectFit: style.objectFit,
      };
    }),
  };
}

async function transition(project, images, from, to, opening) {
  const duration = opening ? 500 : 370;
  const animations = [];
  const layer = document.createElement("div");
  layer.className = "gallery-motion";
  layer.setAttribute("aria-hidden", "true");
  project.append(layer);
  project.classList.add("moving");

  // Separate frames let each photo change its crop without stretching pixels.
  images.forEach((image, index) => {
    const tile = image.cloneNode(false);
    tile.loading = "eager";
    layer.append(tile);
    animations.push(tile.animate([from.tiles[index], to.tiles[index]], {
      duration, easing: ease, fill: "both", delay: opening ? index * 22 : 0,
    }));
  });

  // Move the following sections with the gallery, keeping the grid at its final size.
  animations.push(project.animate([
    { marginBottom: from.height - to.height + "px" },
    { marginBottom: "0px" },
  ], { duration, easing: ease }));

  for (const el of project.querySelectorAll(".summary, .hint, .shot span")) {
    animations.push(el.animate([
      { opacity: 0, translate: "0 14px" },
      { opacity: 1, translate: "0 0" },
    ], { duration: 280, delay: opening ? 210 : 110, easing: ease, fill: "backwards" }));
  }
  const finish = () => animations.forEach((animation) => animation.finish());
  window.addEventListener("resize", finish);
  document.querySelector("#motion").addEventListener("click", finish);
  try {
    await Promise.allSettled(animations.map((animation) => animation.finished));
  } finally {
    window.removeEventListener("resize", finish);
    document.querySelector("#motion").removeEventListener("click", finish);
    layer.remove();
    project.classList.remove("moving");
  }
}

document.querySelectorAll(".showcase").forEach((project) => {
  const gallery = project.querySelector(".burst");
  const hint = gallery.querySelector(".hint");
  const initialHint = hint.textContent;
  const label = gallery.getAttribute("aria-label");
  const images = Array.from(gallery.querySelectorAll("img"));

  gallery.onclick = async () => {
    if (project.classList.contains("moving")) return;
    const opening = !project.classList.contains("open");
    const animate = !reducedMotion.matches && !document.body.classList.contains("paused");
    const start = animate && measure(project, images);
    project.classList.toggle("open", opening);
    gallery.setAttribute("aria-expanded", String(opening));
    gallery.setAttribute("aria-label", opening
      ? "Collapse " + project.querySelector("h3").textContent + " gallery"
      : label);
    hint.textContent = opening ? "Close gallery" : initialHint;
    if (animate) await transition(project, images, start, measure(project, images), opening);
    if (gallery.getBoundingClientRect().top < 0)
      project.scrollIntoView({ behavior: animate ? "smooth" : "instant" });
  };
});
