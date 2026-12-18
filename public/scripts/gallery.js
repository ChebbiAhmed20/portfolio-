document.querySelectorAll(".showcase").forEach(setupGallery);
function setupGallery(project) {
  const gallery = project.querySelector(".burst");
  const hint = gallery.querySelector(".hint");
  const initialHint = hint.textContent;
  const initialLabel = gallery.getAttribute("aria-label");
  const shots = Array.from(gallery.querySelectorAll("img"));

  const summary = project.querySelector(".summary");

  gallery.onclick = async () => {
    if (project.classList.contains("moving")) return;
    const expand = !project.classList.contains("open");
    const items = [...shots, ...summary.children];
    const bounds = () => items.map((item) => item.getBoundingClientRect());
    // Capture both layouts so the same elements can animate between them.
    const start = bounds();
    project.classList.toggle("open", expand);
    gallery.setAttribute("aria-expanded", String(expand));
    gallery.setAttribute(
      "aria-label",
      expand
        ? "Collapse " + project.querySelector("h3").textContent + " gallery"
        : initialLabel,
    );
    hint.textContent = expand ? "Back to collage ↙" : initialHint;
    const reduced =
      document.body.classList.contains("paused") ||
      matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      const end = bounds();
      project.classList.add("moving");
      const animations = items.map((el, i) => {
        const a = start[i],
          b = end[i],
          x = a.left - b.left,
          y = a.top - b.top;
        const text = i >= shots.length;
        const frames = [
          {
            transform:
              "translate(" +
              x +
              "px," +
              y +
              "px) scale(" +
              a.width / b.width +
              "," +
              a.height / b.height +
              ")",
          },
        ];
        if (!text && expand)
          frames.push({
            transform:
              "translate(" +
              -x * 0.035 +
              "px," +
              -y * 0.04 +
              "px) rotate(" +
              (i % 2 ? 2 : -2) +
              "deg) scale(1.02)",
            offset: 0.74,
          });
        frames.push({ transform: "none" });
        return el.animate(
          frames.map((frame) => ({ ...frame, transformOrigin: "top left" })),
          {
            duration: text ? 780 : 700,
            delay: text ? 0 : 40 + i * 23,
            easing: "cubic-bezier(.2,.72,.25,1)",
            fill: "backwards",
          },
        );
      });
      for (const label of gallery.querySelectorAll(".hint,.shot span"))
        label.animate([{ opacity: 0 }, { opacity: 1 }], {
          delay: 450,
          duration: 330,
          fill: "backwards",
        });
      await Promise.allSettled(animations.map((anim) => anim.finished));
      project.classList.remove("moving");
    }
    if (gallery.getBoundingClientRect().top < 0)
      project.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
  };
}
