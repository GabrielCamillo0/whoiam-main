/**
 * Lightweight scroll reveal and reduced-motion support
 */
(function () {
  "use strict";

  var prefersReduced =
    window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function initReveal() {
    var sections = document.querySelectorAll(".section-reveal");
    if (!sections.length) return;

    if (prefersReduced) {
      sections.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    if (!("IntersectionObserver" in window)) {
      sections.forEach(function (el) {
        el.classList.add("is-visible");
      });
      return;
    }

    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 }
    );

    sections.forEach(function (el, index) {
      el.style.transitionDelay = index * 0.08 + "s";
      observer.observe(el);
    });
  }

  document.addEventListener("DOMContentLoaded", initReveal);
})();
