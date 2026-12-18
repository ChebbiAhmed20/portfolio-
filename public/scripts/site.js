const find = (s) => document.querySelector(s);
const menu = find("#menu");
function toggleMenu(open) {
  find("nav").classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
  menu.textContent = open ? "×" : "☰";
}
menu.onclick = () => toggleMenu(!find("nav").classList.contains("open"));
find("nav").onclick = () => toggleMenu(false);
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") toggleMenu(false);
});
function updateClock() {
  find("time").textContent = new Date().toLocaleTimeString("en-GB", {
    timeZone: "Africa/Tunis",
    hour: "2-digit",
    minute: "2-digit",
  });
}
updateClock();
setInterval(updateClock, 15000);
const track = find(".track");
const copy = track.firstElementChild.cloneNode(true);
copy.setAttribute("aria-hidden", "true");
track.append(copy);
const motion = find("#motion");
motion.onclick = () => {
  const paused = document.body.classList.toggle("paused");
  motion.textContent = paused ? "▶" : "Ⅱ";
  motion.setAttribute("aria-label", paused ? "Resume motion" : "Pause motion");
};
const reveal = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      if (!document.body.classList.contains("paused"))
        target.classList.add("arrive");
      reveal.unobserve(target);
    }
  },
  { threshold: 0.08 },
);
document
  .querySelectorAll("section:not(#internship) h2,article,.club,footer")
  .forEach((el) => reveal.observe(el));
