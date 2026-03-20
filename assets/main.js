
document.addEventListener("DOMContentLoaded", () => {
  const reveals = document.querySelectorAll(".reveal");
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("visible");
        io.unobserve(entry.target);
      }
    });
  }, {threshold: 0.12});
  reveals.forEach((item) => io.observe(item));

  const yearSlots = document.querySelectorAll("[data-year]");
  const year = new Date().getFullYear();
  yearSlots.forEach((slot) => slot.textContent = year);

  document.querySelectorAll("[data-smooth]").forEach((link) => {
    link.addEventListener("click", (event) => {
      const href = link.getAttribute("href");
      if (href && href.startsWith("#")) {
        event.preventDefault();
        document.querySelector(href)?.scrollIntoView({behavior:"smooth", block:"start"});
      }
    });
  });
});
