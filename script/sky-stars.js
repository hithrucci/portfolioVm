




const STAR_SKY = {
  count: 45, 
  maxStarSize: 3, 
  meteorMinDelay: 3, 
  meteorMaxDelay: 7, 
  meteorFirstDelay: 1, 
  meteorDuration: 1.1, 
};

(() => {
  const heroSection = document.querySelector("#hero");
  const introArea = heroSection?.querySelector(".intro");
  if (!heroSection || !introArea || typeof gsap === "undefined") return;

  const motionPreference = window.matchMedia(
    "(prefers-reduced-motion: reduce)",
  );
  const skyLayer = document.createElement("div");
  skyLayer.className = "nightSky";
  skyLayer.setAttribute("aria-hidden", "true");
  introArea.prepend(skyLayer);

  
  let randomSeed = 20261116;
  const nextRandom = () => {
    randomSeed = (Math.imul(randomSeed, 1664525) + 1013904223) >>> 0;
    return randomSeed / 4294967296;
  };
  const between = (a, b) => a + nextRandom() * (b - a);

  const starAnimations = [];
  const stars = [];
  for (let i = 0; i < STAR_SKY.count; i += 1) {
    const star = document.createElement("span");
    star.className = "nightStar";
    
    const x = between(3, 97);
    const y = 2 + Math.pow(nextRandom(), 1.52) * 77;
    const size = between(0.65, STAR_SKY.maxStarSize);
    const minOpacity = between(0.12, 0.3);
    const maxOpacity = between(0.42, 0.75);
    star.style.left = `${x.toFixed(2)}%`;
    star.style.top = `${y.toFixed(2)}%`;
    star.style.width = `${size.toFixed(2)}px`;
    star.style.height = `${size.toFixed(2)}px`;
    star.style.opacity = String(minOpacity);
    skyLayer.append(star);
    stars.push({ element: star, minOpacity, maxOpacity });
  }

  
  const meteor = document.createElement("span");
  meteor.className = "nightMeteor";
  skyLayer.append(meteor);

  let meteorDelay = null;
  let meteorAnimation = null;

  function stopMeteor() {
    meteorDelay?.kill();
    meteorAnimation?.kill();
    meteorDelay = null;
    meteorAnimation = null;
    gsap.set(meteor, { opacity: 0 });
  }

  function canShowMeteor() {
    return (
      !motionPreference.matches &&
      !document.hidden &&
      ["idle", "ready"].includes(heroSection.dataset.state)
    );
  }

  function scheduleMeteor(
    delay = between(STAR_SKY.meteorMinDelay, STAR_SKY.meteorMaxDelay),
  ) {
    if (!canShowMeteor() || meteorDelay || meteorAnimation) return;
    meteorDelay = gsap.delayedCall(delay, () => {
      meteorDelay = null;
      if (!canShowMeteor()) return;

      
      const startX = between(51, 94);
      const startY = between(7, 27);
      const travelX = between(95, 145);
      const travelY = travelX * between(0.43, 0.6);
      gsap.set(meteor, {
        left: `${startX}%`,
        top: `${startY}%`,
        x: 0,
        y: 0,
        rotation: -28,
        opacity: 0,
      });

      meteorAnimation = gsap.timeline({
        onComplete: () => {
          meteorAnimation = null;
          scheduleMeteor();
        },
      });
      meteorAnimation
        .to(meteor, { opacity: 0.68, duration: 0.18, ease: "power1.out" }, 0)
        .to(
          meteor,
          {
            x: -travelX,
            y: travelY,
            duration: STAR_SKY.meteorDuration,
            ease: "none",
          },
          0,
        )
        .to(
          meteor,
          {
            opacity: 0,
            duration: 0.3,
            ease: "power1.in",
          },
          STAR_SKY.meteorDuration - 0.3,
        );
    });
  }

  function setTwinkle(enabled) {
    starAnimations.forEach((tween) => tween.kill());
    starAnimations.length = 0;
    stars.forEach(({ element, minOpacity, maxOpacity }) => {
      gsap.set(element, {
        opacity: enabled ? minOpacity : (minOpacity + maxOpacity) / 2,
      });
      if (!enabled) return;
      starAnimations.push(
        gsap.to(element, {
          opacity: maxOpacity,
          duration: between(2.4, 5.2),
          delay: -between(0, 4.2),
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        }),
      );
    });
  }

  function syncSky() {
    stopMeteor();
    setTwinkle(!motionPreference.matches && !document.hidden);
    if (canShowMeteor()) {
      scheduleMeteor(STAR_SKY.meteorFirstDelay);
    }
  }

  
  const introObserver = new MutationObserver(() => {
    stopMeteor();
    if (canShowMeteor()) scheduleMeteor(STAR_SKY.meteorFirstDelay);
  });
  introObserver.observe(heroSection, {
    attributes: true,
    attributeFilter: ["data-state"],
  });

  document.addEventListener("visibilitychange", syncSky);
  motionPreference.addEventListener("change", syncSky);
  syncSky();
})();
