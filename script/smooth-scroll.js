// Portfolio Vm Draft 05 — fixed scenes before WORKS, native document scrolling afterwards.
(() => {
  "use strict";
  const desktop = matchMedia("(min-width: 1025px) and (pointer: fine)");
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const header = document.querySelector(".siteHeader");
  const footer = document.querySelector(".siteFooter");
  const measureFooter = () => {
    if (footer) document.documentElement.style.setProperty("--vm-footer-height", `${footer.getBoundingClientRect().height}px`);
  };
  measureFooter();
  if (footer && window.ResizeObserver) new ResizeObserver(measureFooter).observe(footer);
  const ids = ["hero", "about", "works-interactive", "works-commerce", "works-team", "works-design", "skills", "experience", "contact"];
  const sections = ids.map(id => document.getElementById(id)).filter(Boolean);
  const DURATION = .85, COOLDOWN = 350, QUIET = 180;
  let tween = null, lockUntil = 0, lastWheel = -Infinity, destination = null;
  let accumulated = 0, gestureConsumed = false, entrancePending = false;
  const entrance = () => window.__portfolioWorksEntrance;
  const entranceLocked = () => entrancePending || Boolean(entrance()?.isRunning());
  const enabled = () => desktop.matches && !reduced.matches && Boolean(window.gsap);
  const ready = () => document.body.classList.contains("introReady");
  const maxY = () => Math.max(0, document.documentElement.scrollHeight - innerHeight);
  const clamp = y => Math.max(0, Math.min(y, maxY()));
  const top = el => el.getBoundingClientRect().top + scrollY;
  const headerH = () => header?.offsetHeight || 0;
  const starts = () => sections.map(el => clamp(top(el)));
  const worksIndex = ids.indexOf("works-interactive");
  const worksStart = () => top(sections[worksIndex]);
  const skillsIndex = ids.indexOf("skills");
  const skillsStart = () => top(sections[skillsIndex]);
  const inReadingZone = () => scrollY >= worksStart() - 3 && scrollY < skillsStart() - 3;
  const wheelPixels = event => event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1);
  // Do not allow a single native wheel event to overshoot into the fixed scenes.
  const clampReadingTop = delta => {
    if (delta < 0 && scrollY > worksStart() + 3 && scrollY + delta < worksStart()) {
      window.scrollTo({top:worksStart(),left:0,behavior:"instant"});
      return true;
    }
    if(delta > 0 && scrollY < skillsStart()-3 && scrollY+delta >= skillsStart()){window.scrollTo({top:skillsStart(),left:0,behavior:"instant"}); return true;}
    return false;
  };
  const indexAt = (points, y = scrollY) => {
    let index = 0;
    points.forEach((p, i) => { if (p <= y + 3) index = i; });
    return index;
  };
  const getActive = () => {
    if (!enabled()) return null;
    const y = destination ?? scrollY;
    const points = starts();
    let i = indexAt(points, y);
    // During native reading, highlight a chapter when its heading approaches the header.
    if (i >= worksIndex && i < skillsIndex && destination === null) {
      i = Math.min(skillsIndex - 1, indexAt(points, y + headerH() + Math.min(innerHeight * .2,160)));
      if (scrollY >= maxY() - 3) i = sections.length - 1;
    }
    return sections[i]?.id || "hero";
  };
  const cancel = (force = false) => {
    if (entranceLocked() && force !== true) return;
    if (force === true) { const pending=entrancePending; entrancePending = false; if (pending || entrance()?.isRunning()) entrance()?.complete(); }
    tween?.kill();
    tween = null;
    destination = null;
    lockUntil = 0;
  };
  const moveTo = (y, force = false) => {
    if (!enabled() || !ready()) return false;
    if (entranceLocked()) return true;
    if (!force && (tween || performance.now() < lockUntil)) return true;
    if (force) cancel();
    y = clamp(y);
    const points = starts();
    const firstIndex = ids.indexOf("works-interactive");
    const nextIndex = indexAt(points, y + (y > points[worksIndex] + 3 ? headerH() + 25 : 0));
    const previousIndex = indexAt(points);
    const shouldPlay = nextIndex === firstIndex && previousIndex < firstIndex && Boolean(entrance());
    if (nextIndex > firstIndex && !entrance()?.isDone()) entrance()?.complete();
    if (Math.abs(y - scrollY) < 2) return true;
    if (shouldPlay) { entrancePending = true; entrance().prepare(); }
    const position = { y: scrollY };
    destination = y;
    tween = gsap.to(position, {
      y, duration: DURATION, ease: "power3.inOut",
      onUpdate: () => window.scrollTo({ top: position.y, left: 0, behavior: "instant" }),
      onComplete: () => {
        tween = null;
        window.scrollTo({ top: clamp(y), left: 0, behavior: "instant" });
        destination = null;
        if (shouldPlay) {
          entrance().play(() => { entrancePending = false; lockUntil = performance.now() + COOLDOWN; }, true);
        } else lockUntil = performance.now() + COOLDOWN;
      },
    });
    return true;
  };
  const goTo = id => {
    if (entranceLocked()) cancel(true);
    const key = id === "works" || id === "works-overview" ? "works-interactive" : id;
    const i = sections.findIndex(el => el.id === key);
    if (i < 0) return false;
    const offset = i > worksIndex && i < skillsIndex ? headerH() + 24 : 0;
    return moveTo(starts()[i] - offset, true);
  };
  window.__portfolioSmoothScroll = { cancel };
  window.__portfolioFullPage = { enabled, goTo, getActive, cancel, isEntering: entranceLocked };

  const canScrollInside = (element, delta) => {
    for (let node = element; node && node !== document.body; node = node.parentElement) {
      if (!(node instanceof HTMLElement)) continue;
      if (!/(auto|scroll)/.test(getComputedStyle(node).overflowY)) continue;
      if (node.scrollHeight <= node.clientHeight + 2) continue;
      if (delta > 0 ? node.scrollTop < node.scrollHeight - node.clientHeight - 1 : node.scrollTop > 1)
        return true;
    }
    return false;
  };
  const step = direction => {
    const points = starts();
    const i = indexAt(points);
    if (direction > 0 && (i < worksIndex || i >= skillsIndex) && i < points.length-1) return moveTo(points[i+1]);
    if (direction < 0 && i === skillsIndex) return moveTo(Math.max(worksStart(),skillsStart()-innerHeight));
    if (direction < 0 && i > 0 && (i <= worksIndex || i > skillsIndex)) return moveTo(points[i-1]);
    return false;
  };
  window.addEventListener("wheel", event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || !enabled()) return;
    if (Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
    if (!event.deltaY) return;
    const now = performance.now();
    const fresh = now - lastWheel >= QUIET;
    lastWheel = now;
    if (fresh) { accumulated = 0; gestureConsumed = false; }
    if (!ready()) { gestureConsumed = true; return; } // intro owns its first gesture
    if (event.defaultPrevented) return;
    if (entranceLocked() || tween || now < lockUntil) { event.preventDefault(); gestureConsumed = true; return; }
    if (inReadingZone()) {
      const delta = wheelPixels(event);
      if (delta > 0 || scrollY > worksStart() + 3) {
        if (clampReadingTop(delta)) event.preventDefault();
        gestureConsumed = true;
        return; // Native document scroll across WORKS and CONTACT.
      }
      // At the first WORKS frame, a new upward gesture returns to EXPERIENCE.
      event.preventDefault();
      if (!gestureConsumed) { gestureConsumed = true; step(-1); }
      return;
    }
    const current = sections[indexAt(starts())];
    const inner = current?.querySelector(':scope > .inner');
    if (current?.id === "experience") {
      const career = current.querySelector(".careerScroll");
      const overCareer = event.target.closest?.(".careerColumn");
      if (overCareer && career && canScrollInside(career,event.deltaY)) {
        event.preventDefault(); gestureConsumed = true;
        career.scrollTop += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? career.clientHeight : 1);
        return;
      }
    }
    if (canScrollInside(event.target, event.deltaY)) { gestureConsumed = true; return; }
    // A wheel over scene padding still reads the scene's overflowing content.
    if (current?.id !== "experience" && inner && canScrollInside(inner,event.deltaY)) {
      event.preventDefault(); gestureConsumed = true;
      inner.scrollTop += event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1); return;
    }
    event.preventDefault();
    if (gestureConsumed) return;
    const scale = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? innerHeight : 1;
    accumulated += event.deltaY * scale;
    if (Math.abs(accumulated) < 8) return;
    gestureConsumed = true;
    step(Math.sign(accumulated));
  }, { passive: false });

  window.addEventListener("keydown", event => {
    if (!enabled() || !ready() || event.defaultPrevented ||
        event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
    if (event.key === "Tab") { cancel(); return; }
    if (entranceLocked() && ["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," "].includes(event.key)) { event.preventDefault(); return; }
    if (event.target.closest?.("input, textarea, select, button, a, summary, [contenteditable]")) return;
    const direction = { ArrowDown: 1, PageDown: 1, " ": 1, ArrowUp: -1, PageUp: -1 }[event.key];
    if (!direction && event.key !== "Home" && event.key !== "End") return;
    if (inReadingZone() && direction && (direction > 0 || scrollY > worksStart() + 3)) {
      const distance = direction * (event.key.startsWith("Arrow") ? 48 : innerHeight * .9);
      if (clampReadingTop(distance)) event.preventDefault();
      return;
    }
    event.preventDefault();
    if (event.repeat || entranceLocked() || tween || performance.now() < lockUntil) return;
    if (event.key === "Home") moveTo(0);
    else if (event.key === "End") moveTo(maxY());
    else {
      const current = sections[indexAt(starts())];
      const inner = current?.querySelector(':scope > .inner');
      const career = current?.id === 'experience' && current.querySelector('.careerScroll');
      if (career && canScrollInside(career,direction)) career.scrollBy({top:direction * (event.key.startsWith('Arrow') ? 48 : career.clientHeight * .85),behavior:'smooth'});
      else if (inner && canScrollInside(inner,direction)) inner.scrollBy({top:direction * (event.key.startsWith('Arrow') ? 48 : inner.clientHeight * .85),behavior:'smooth'});
      else step(direction);
    }
  });
  document.addEventListener("focusin", () => { if (tween) cancel(); });
  document.addEventListener("click", event => {
    if (event.target.closest('a[href^="#"]')) cancel();
  }, { capture: true });
  window.addEventListener("portfolio:scroll-restored", cancel);
  let resizeTimer, previousActive = null;
  window.addEventListener("scroll", () => {
    if (!enabled()) return;
    if (entrancePending && !tween && entrance()?.isRunning()) {
      const y = starts()[ids.indexOf("works-interactive")];
      if (Math.abs(scrollY-y)>2) window.scrollTo({top:y,left:0,behavior:"instant"});
    }
    previousActive = getActive();
  }, {passive:true});
  window.addEventListener("resize", () => {
    const id = previousActive;
    const reading = id?.startsWith("works-") || id === "contact";
    measureFooter();
    if (entranceLocked() && enabled()) return;
    cancel(true); clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (enabled() && ready() && id && !reading) {
        const i = sections.findIndex(el=>el.id===id);
        if(i>=0) window.scrollTo({top:starts()[i],left:0,behavior:'instant'});
      }
      window.ScrollTrigger?.refresh();
    },150);
  }, {passive:true});
  desktop.addEventListener("change", () => cancel(true));
  reduced.addEventListener("change", () => cancel(true));
})();
