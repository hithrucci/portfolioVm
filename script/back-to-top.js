
// BACK TO TOP
(() => {
  "use strict";
  const button = document.querySelector(".backToTop");
  const works = document.getElementById("works");
  if (!button || !works) return;

  let raf = 0;
  const update = () => {
    raf = 0;
    const visible = window.scrollY > 180;
    button.classList.toggle("is-visible", visible);
    const rect = works.getBoundingClientRect();
    const buttonY = window.innerHeight - Math.max(45, Math.min(71, window.innerWidth * .055));
    const exitTop = works.querySelector(".worksExit")?.getBoundingClientRect().top ?? Infinity;
    
    const overWorks = rect.top <= buttonY && rect.bottom >= buttonY && exitTop > buttonY + 15;
    const darkEnough = !works.classList.contains("is-works-motion") || works.classList.contains("is-overview-dark");
    button.classList.toggle("is-on-works", overWorks && darkEnough);
  };
  const requestUpdate = () => {
    if (!raf) raf = requestAnimationFrame(update);
  };
  window.addEventListener("scroll", requestUpdate, { passive: true });
  window.addEventListener("resize", requestUpdate, { passive: true });
  window.addEventListener("portfolio:scroll-restored", requestUpdate);
  window.addEventListener("portfolio:works-revealed", requestUpdate);
  window.addEventListener("pageshow", requestUpdate);
  window.addEventListener("load", requestUpdate);
  
  window.ScrollTrigger?.addEventListener("refresh", requestUpdate);
  button.addEventListener("click", () => {
    if (window.__portfolioFullPage?.goTo("hero")) return;
    window.__portfolioSmoothScroll?.cancel?.();
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  });
  requestUpdate();
})();
