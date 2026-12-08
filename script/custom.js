








// SCROLL RESTORATION
const PAGE_SCROLL_KEY = `portfolio-v2:scroll:${location.pathname}${location.search}`;
const navigationEntry = performance.getEntriesByType("navigation")[0];
const isReloadNavigation = navigationEntry?.type === "reload";
let savedReloadY = null;
if (isReloadNavigation) {
  try {
    const stored = Number(sessionStorage.getItem(PAGE_SCROLL_KEY));
    if (Number.isFinite(stored) && stored > 1) savedReloadY = stored;
  } catch (_) {  }
}

window.__portfolioReloadScrollY = savedReloadY;
if (savedReloadY !== null && "scrollRestoration" in history) {
  history.scrollRestoration = "manual";
}
window.addEventListener("pagehide", () => {
  try { sessionStorage.setItem(PAGE_SCROLL_KEY, String(window.scrollY)); }
  catch (_) {  }
});




// INTRO
const INTRO = {
  formAt: 2.45, 
  focusAt: 2.66, 
  focusEnd: 2.84,
  originalRevealEnd: 3.18, 
  layer2At: 3.28, 
  layer2End: 3.65,
  layer3At: 3.75, 
  layer3End: 4.12,
  moveAt: 4.35, 
  readyAt: 5.79, 
  scatterBlur: 12,
  carouselInterval: 3.4, 
};



const IDLE_ORBITS = {
  first: {
    rx: 510, 
    ry: 120, 
    rotation: -28, 
    sway: 15, 
    duration: 7, 
    dotDuration: 12, 
    start: 0.35, 
  },
  second: {
    rx: 655, 
    ry: 150, 
    rotation: 36, 
    sway: 4,
    duration: 9,
  },
  mobileScale: 0.72, 
};


const ORBIT_MORPH = {
  alignDuration: INTRO.formAt,
  resizeDuration: 1.1,
};

const ORBIT = {
  angle: -50,
  startAngle: -65,
  radius: 320,
  outerRadius: 380,
  tilt: 58, 
  roll: -11,
  perspective: 800, 
  duration: 5, 
  swingRange: 12, 
  dotDuration: 12, 
  dotRadius: 14, 
  dotColor: "#C9B795", 
};




const hero = document.querySelector("#hero");
const intro = hero.querySelector(".intro");
const logoWrap = intro.querySelector(".logoWrap");
const logoHalo = intro.querySelector(".logoHalo");
const logoScene = intro.querySelector(".logoScene");
const logoAssembly = intro.querySelector(".logoAssembly");
const piecesWrap = intro.querySelector(".pieces");
const finishedLogo = intro.querySelector(".finishedLogo");
const originalLogo = intro.querySelector(".originalLogo");
const logoLayer2 = intro.querySelector(".logoLayer2");
const logoLayer3 = intro.querySelector(".logoLayer3");
const orbitBack = intro.querySelector(".orbitBack");
const orbitFront = intro.querySelector(".orbitFront");
const idleOuterOrbit = intro.querySelector(".idleOuterOrbit");
const idleOuterOrbitPath = intro.querySelector(".idleOuterOrbitPath");
const startCue = intro.querySelector(".startCue");
const contentWrap = intro.querySelector(".contentWrap");
const introBottom = intro.querySelector(".introBottom");
const header = document.querySelector(".siteHeader");
const brandHome = header.querySelector("#brandHome");
const navToggle = header.querySelector(".navToggle");
const headerNavPanel = header.querySelector("#headerNavPanel");
const worksNav = header.querySelector(".worksNav");
const worksSubmenuToggle = header.querySelector(".worksSubmenuToggle");
const sectionNavLinks = [...header.querySelectorAll("[data-section-link]")];
const pageSections = [...document.querySelectorAll("main > section[id]")];
const compactHeader = window.matchMedia("(max-width: 1199px)");
const revealContents = [header, contentWrap, introBottom];
const introStatus = intro.querySelector("#introStatus");
const introTitle = intro.querySelector("#introTitle");
const phrases = [...intro.querySelectorAll(".phrase")];
const phraseProgress = [...intro.querySelectorAll(".phraseProgress span")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const touchLayout = window.matchMedia("(max-width: 1024px), (pointer: coarse)");

let introState = "loading";
let logoLoaded = false;
let pendingStart = false;
let startedByKeyboard = false;
let introTL = null;
let idleTweens = [];
let idleOrbitTweens = [];
let idleOuterOrbitTween = null;
let idleOuterPieceStates = [];
const idleOuterAngle = { value: 0 };
let cueTweens = [];
let orbitTween = null;
let orbitDotTween = null;
let orbitStarted = false;
let carouselCall = null;
let phraseIndex = 0;

function setIntroState(state) {
  introState = state;
  hero.dataset.state = state;
}





let seed = 32;
function random() {
  seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
  return seed / 4294967296;
}
function makeSvg(tag, attributes = {}) {
  const el = document.createElementNS("http://www.w3.org/2000/svg", tag);
  Object.entries(attributes).forEach(([name, value]) =>
    el.setAttribute(name, value),
  );
  return el;
}

const columns = 5;
const rows = 6;
const grid = Array.from({ length: rows + 1 }, (_, row) =>
  Array.from({ length: columns + 1 }, (_, col) => [
    (col * 500) / columns +
      (col > 0 && col < columns ? (random() - 0.5) * 38 : 0),
    (row * 500) / rows + (row > 0 && row < rows ? (random() - 0.5) * 30 : 0),
  ]),
);
const pieces = [];
const svgDefs = logoScene.querySelector("defs");

for (let row = 0; row < rows; row++) {
  for (let col = 0; col < columns; col++) {
    const vertices = [
      grid[row][col],
      grid[row][col + 1],
      grid[row + 1][col + 1],
      grid[row + 1][col],
    ];
    const cx = vertices.reduce((sum, p) => sum + p[0], 0) / 4;
    const cy = vertices.reduce((sum, p) => sum + p[1], 0) / 4;
    const clipId = `logoPiece${row}_${col}`;
    const clip = makeSvg("clipPath", {
      id: clipId,
      clipPathUnits: "userSpaceOnUse",
    });
    clip.append(
      makeSvg("polygon", {
        points: vertices.map((p) => p.join(",")).join(" "),
      }),
    );
    svgDefs.append(clip);

    const pieceWrap = makeSvg("g", { class: "pieceWrap" });
    const viewport = makeSvg("g", {
      class: "viewport",
      "clip-path": `url(#${clipId})`,
    });
    viewport.append(makeSvg("use", { href: "#logoShape" }));
    pieceWrap.append(viewport);
    piecesWrap.append(pieceWrap);

    pieces.push({
      element: pieceWrap,
      cx,
      cy,
      scatterX: (col + 0.15 + random() * 0.7) / columns - 0.5,
      scatterY: (row + 0.15 + random() * 0.7) / rows - 0.5,
      rotation: (random() - 0.5) * 160,
      scale: 0.55 + random() * 0.32,
      delay: random() * 0.25,
      earlyFocus: (row + col) % 3 === 0,
      blur: INTRO.scatterBlur + random() * 6,
      opacity: 0.35 + random() * 0.3,
      phase: random() * Math.PI * 2,
    });
  }
}







const EDGE_SCATTER = {
  desktop: { edgeWidth: 0.12, edgeHeight: 0.1, topSafe: 0.1, bottomSafe: 0.17 },
  tablet: { edgeWidth: 0.13, edgeHeight: 0.1, topSafe: 0.1, bottomSafe: 0.19 },
  mobile: {
    edgeWidth: 0.14,
    edgeHeight: 0.09,
    topSafe: 0.11,
    bottomSafe: 0.23,
  },
};



const IDLE_EDGE_PIECES = {
  indices: [2, 12, 17, 26], 
  duration: 22, 
  scale: 0.48, 
};



const IDLE_OUTER_ORBIT = {
  indices: [1, 6, 13, 22, 28], 
  rx: 990, 
  ry: 650, 
  rotation: 34, 
  sway: 3, 
  swayDuration: 14, 
  pieceDuration: 30, 
  pieceScale: 0.4, 
  desktopScale: 1,
  tabletScale: 0.76,
  mobileScale: 0.55,
  fadeDuration: 1.1, 
};

function stopIdle() {
  idleTweens.forEach((tween) => tween.kill());
  idleTweens = [];
  idleOuterPieceStates = [];
}

function getIdleOuterOrbitPoint(theta) {
  const width = window.innerWidth;
  const scale =
    width <= 769
      ? IDLE_OUTER_ORBIT.mobileScale
      : width <= 1199
        ? IDLE_OUTER_ORBIT.tabletScale
        : IDLE_OUTER_ORBIT.desktopScale;
  const rx = IDLE_OUTER_ORBIT.rx * scale;
  const ry = IDLE_OUTER_ORBIT.ry * scale;
  const angle = (idleOuterAngle.value * Math.PI) / 180;
  const x = rx * Math.cos(theta);
  const y = ry * Math.sin(theta);
  return {
    x: 250 + x * Math.cos(angle) - y * Math.sin(angle),
    y: 250 + x * Math.sin(angle) + y * Math.cos(angle),
  };
}

function updateIdleOuterPiecePosition(state) {
  const point = getIdleOuterOrbitPoint(state.travel.theta);
  gsap.set(state.piece.element, {
    x: point.x - state.piece.cx,
    y: point.y - state.piece.cy,
  });
}

function drawIdleOuterOrbit() {
  const steps = 160;
  let path = "";
  for (let i = 0; i <= steps; i++) {
    const theta = (i * Math.PI * 2) / steps;
    const point = getIdleOuterOrbitPoint(theta);
    path += `${i === 0 ? "M" : "L"}${point.x.toFixed(1)},${point.y.toFixed(1)}`;
  }
  idleOuterOrbitPath.setAttribute("d", path + "Z");
  idleOuterPieceStates.forEach(updateIdleOuterPiecePosition);
}

function stopIdleOuterOrbit() {
  idleOuterOrbitTween?.kill();
  idleOuterOrbitTween = null;
}

function startIdleOuterOrbit() {
  stopIdleOuterOrbit();
  gsap.killTweensOf(idleOuterOrbit);
  idleOuterAngle.value = IDLE_OUTER_ORBIT.rotation;
  gsap.set(idleOuterOrbit, { opacity: 1 });
  drawIdleOuterOrbit();
  if (reducedMotion.matches) return;
  idleOuterOrbitTween = gsap.to(idleOuterAngle, {
    value: IDLE_OUTER_ORBIT.rotation + IDLE_OUTER_ORBIT.sway,
    duration: IDLE_OUTER_ORBIT.swayDuration,
    repeat: -1,
    yoyo: true,
    ease: "sine.inOut",
    onUpdate: drawIdleOuterOrbit,
  });
}



function setScatteredPieces() {
  stopIdle();
  const heroRect = hero.getBoundingClientRect();
  const svgRect = logoScene.getBoundingClientRect();
  const svgScale = Math.max(svgRect.width / 500, 0.001);
  const width = heroRect.width;
  const height = Math.min(heroRect.height, window.innerHeight);
  const mobile = window.innerWidth <= 769;
  const tablet = !mobile && window.innerWidth <= 1199;
  const config = mobile
    ? EDGE_SCATTER.mobile
    : tablet
      ? EDGE_SCATTER.tablet
      : EDGE_SCATTER.desktop;
  idleOuterAngle.value = IDLE_OUTER_ORBIT.rotation;
  drawIdleOuterOrbit();

  
  const sideCounts = [
    Math.ceil(pieces.length / 4),
    Math.ceil((pieces.length - 1) / 4),
    Math.ceil((pieces.length - 2) / 4),
    Math.ceil((pieces.length - 3) / 4),
  ];

  pieces.forEach((piece, index) => {
    
    const outerIndex = IDLE_OUTER_ORBIT.indices.indexOf(index);
    if (outerIndex !== -1) {
      const startTheta =
        ((outerIndex + 0.15) / IDLE_OUTER_ORBIT.indices.length) * Math.PI * 2;
      const state = { piece, travel: { theta: startTheta } };
      idleOuterPieceStates.push(state);
      gsap.set(piece.element, {
        rotation: piece.rotation,
        scale: IDLE_OUTER_ORBIT.pieceScale,
        svgOrigin: `${piece.cx} ${piece.cy}`,
        opacity: piece.opacity,
        filter: `blur(${piece.blur}px)`,
      });
      updateIdleOuterPiecePosition(state);
      if (!reducedMotion.matches) {
        random(); 
        idleTweens.push(
          gsap.to(state.travel, {
            theta: startTheta + Math.PI * 2,
            duration: IDLE_OUTER_ORBIT.pieceDuration + (outerIndex % 3) * 1.2,
            repeat: -1,
            ease: "none",
            onUpdate: () => updateIdleOuterPiecePosition(state),
          }),
        );
      }
      return;
    }

    
    
    const orbitPieceIndex = IDLE_EDGE_PIECES.indices.indexOf(index);
    if (orbitPieceIndex !== -1) {
      const startTheta =
        ((orbitPieceIndex + 0.18) / IDLE_EDGE_PIECES.indices.length) *
        Math.PI *
        2;
      const travel = { theta: startTheta };
      const updatePosition = () => {
        const point = getOrbitPoint(travel.theta, "edge");
        gsap.set(piece.element, {
          x: point.x - piece.cx,
          y: point.y - piece.cy,
        });
      };

      gsap.set(piece.element, {
        rotation: piece.rotation,
        scale: IDLE_EDGE_PIECES.scale,
        svgOrigin: `${piece.cx} ${piece.cy}`,
        opacity: piece.opacity,
        filter: `blur(${piece.blur}px)`,
      });
      updatePosition();

      if (!reducedMotion.matches) {
        
        random();
        idleTweens.push(
          gsap.to(travel, {
            theta: startTheta + Math.PI * 2,
            duration: IDLE_EDGE_PIECES.duration,
            repeat: -1,
            ease: "none",
            onUpdate: updatePosition,
          }),
        );
      }
      return;
    }

    const side = index % 4;
    const slot = Math.floor(index / 4);
    const count = sideCounts[side];

    
    const visualRadius =
      Math.hypot(105, 95) * piece.scale * svgScale * 0.53 +
      Math.max(6, piece.blur * svgScale);
    const marginX = Math.max(12, width * 0.018, visualRadius);
    const marginTop = Math.max(24, height * config.topSafe, visualRadius);
    const marginBottom = Math.max(
      105,
      height * config.bottomSafe,
      visualRadius,
    );
    const left = marginX;
    const right = Math.max(left + 1, width - marginX);
    const top = marginTop;
    const bottom = Math.max(top + 1, height - marginBottom);

    
    const jitter = Math.sin(piece.phase) * 0.28;
    const along = Math.max(0.03, Math.min(0.97, (slot + 0.5 + jitter) / count));
    const across = 0.35 + 0.55 * ((Math.sin(piece.phase * 2.3) + 1) / 2);

    const sideBandX = Math.min(
      width * config.edgeWidth,
      Math.max(0, (right - left) * 0.23),
    );
    const sideBandY = Math.min(
      height * config.edgeHeight,
      Math.max(0, (bottom - top) * 0.25),
    );
    let localX, localY;
    if (side === 0) {
      
      localX = left + (right - left) * along;
      localY = top + sideBandY * across;
    } else if (side === 1) {
      
      localX = right - sideBandX * across;
      localY = top + (bottom - top) * along;
    } else if (side === 2) {
      
      localX = left + (right - left) * along;
      localY = bottom - sideBandY * across;
    } else {
      
      localX = left + sideBandX * across;
      localY = top + (bottom - top) * along;
    }

    
    const targetX = (heroRect.left + localX - svgRect.left) / svgScale;
    const targetY = (heroRect.top + localY - svgRect.top) / svgScale;
    const x = targetX - piece.cx;
    const y = targetY - piece.cy;

    gsap.set(piece.element, {
      x,
      y,
      rotation: piece.rotation,
      scale: piece.scale,
      svgOrigin: `${piece.cx} ${piece.cy}`,
      opacity: piece.opacity,
      filter: `blur(${piece.blur}px)`,
    });

    if (!reducedMotion.matches) {
      
      const driftX = Math.min(11, width * 0.015) * Math.sin(piece.phase);
      const driftY = Math.min(14, height * 0.012) * Math.cos(piece.phase);
      idleTweens.push(
        gsap.to(piece.element, {
          x: x + driftX,
          y: y + driftY,
          rotation: piece.rotation + Math.sin(piece.phase) * 7,
          duration: 2.2 + random() * 1.6,
          ease: "sine.inOut",
          repeat: -1,
          yoyo: true,
        }),
      );
    }
  });
}





const idleAngles = {
  first: IDLE_ORBITS.first.rotation,
  second: IDLE_ORBITS.second.rotation,
};
const orbitMorph = {
  align: 0, 
  resize: 0, 
};

function stopIdleOrbits() {
  idleOrbitTweens.forEach((tween) => tween.kill());
  idleOrbitTweens = [];
}

function startIdleOrbits() {
  stopIdleOrbits();
  gsap.killTweensOf(orbitMorph);
  orbitMorph.align = 0;
  orbitMorph.resize = 0;
  idleAngles.first = IDLE_ORBITS.first.rotation;
  idleAngles.second = IDLE_ORBITS.second.rotation;
  ORBIT.angle = ORBIT.startAngle;
  gsap.set([orbitBack, orbitFront], { opacity: 1 });
  orbitPoint.theta = IDLE_ORBITS.first.start;
  drawOrbit();

  orbitDotTween?.kill();
  orbitDotTween = null;
  if (reducedMotion.matches) return;

  
  idleOrbitTweens.push(
    gsap.to(idleAngles, {
      first: IDLE_ORBITS.first.rotation + IDLE_ORBITS.first.sway,
      duration: IDLE_ORBITS.first.duration,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      onUpdate: drawOrbit,
    }),
  );
  idleOrbitTweens.push(
    gsap.to(idleAngles, {
      second: IDLE_ORBITS.second.rotation - IDLE_ORBITS.second.sway,
      duration: IDLE_ORBITS.second.duration,
      repeat: -1,
      yoyo: true,
      ease: "sine.inOut",
      onUpdate: drawOrbit,
    }),
  );

  
  orbitDotTween = gsap.to(orbitPoint, {
    theta: orbitPoint.theta + Math.PI * 2,
    duration: IDLE_ORBITS.first.dotDuration,
    repeat: -1,
    ease: "none",
    onUpdate: drawOrbitDot,
  });
}



function stopCueMotion() {
  cueTweens.forEach((tween) => tween.kill());
  cueTweens = [];
}
function startCueMotion() {
  stopCueMotion();
  const wheel = startCue.querySelector(".mouseIcon > span");
  const ripple = startCue.querySelector(".tapRipple");
  gsap.set(wheel, { y: 0, opacity: 0.35 });
  gsap.set(ripple, { scale: 0.5, opacity: 0, svgOrigin: "23 15" });
  if (reducedMotion.matches) return;
  cueTweens.push(
    gsap.to(wheel, {
      keyframes: [
        { opacity: 1, duration: 0.5 },
        { y: 12, opacity: 0, duration: 0.75 },
        { y: 0, opacity: 0.35, duration: 0.55 },
      ],
      repeat: -1,
    }),
  );
  cueTweens.push(
    gsap.fromTo(
      ripple,
      { scale: 0.5, opacity: 0.65 },
      {
        scale: 1.5,
        opacity: 0,
        duration: 2,
        ease: "power2.out",
        repeat: -1,
        repeatDelay: 0.1,
      },
    ),
  );
}





function getLogoTarget() {
  if (window.innerWidth <= 769) {
    const shortScreen = window.innerHeight <= 720;
    return {
      left: "71%",
      top: shortScreen ? "25%" : "27%",
      width: shortScreen
        ? Math.min(window.innerWidth * 0.58, 290)
        : Math.min(window.innerWidth * 0.64, 350),
    };
  }
  return { left: "76%", top: "51%" };
}

function revealIntro() {
  setIntroState("revealing");
  intro.classList.add("isRevealed");
}

function completeIntro() {
  if (introState === "ready") return;
  setIntroState("ready");
  document.body.classList.add("introReady");
  revealContents.forEach((element) => {
    element.inert = false;
    element.removeAttribute("aria-hidden");
    element.style.pointerEvents = "auto";
  });
  startCue.inert = false;
  startCue.removeAttribute("aria-hidden");
  startCue.setAttribute("aria-label", "프로필 보기");
  startCue.querySelector(".cueTouch").textContent = "ABOUT ME";
  gsap.set(startCue, { autoAlpha: 1, y: 0 });
  startCueMotion();
  introStatus.textContent =
    "인트로가 완성되었습니다. 이커머스 MD 조재상의 소개입니다.";
  if (startedByKeyboard) introTitle.focus({ preventScroll: true });
  syncCarousel();
  if (!orbitStarted) startOrbit();
  syncHeaderState();
}

function createIntroTimeline() {
  const tl = gsap.timeline({ paused: true });

  
  tl.to(
    idleOuterOrbit,
    {
      opacity: 0,
      duration: IDLE_OUTER_ORBIT.fadeDuration,
      ease: "power2.out",
    },
    0,
  );

  
  
  tl.call(stopIdleOrbits, [], 0);
  tl.to(
    orbitMorph,
    {
      align: 1,
      duration: ORBIT_MORPH.alignDuration,
      ease: "power2.inOut",
      onUpdate: drawOrbit,
    },
    0,
  );

  
  tl.to(
    startCue,
    { autoAlpha: 0, y: 8, duration: 0.35, ease: "power2.out" },
    0,
  );

  
  pieces.forEach((piece) => {
    tl.to(
      piece.element,
      {
        x: 0,
        y: 0,
        rotation: 0,
        scale: 1,
        opacity: 1,
        duration: INTRO.formAt - piece.delay,
        ease: "power3.in",
      },
      piece.delay,
    );
    
    const blurAt = piece.earlyFocus ? 0.35 + piece.delay : 1.45 + piece.delay;
    const blurEnd = piece.earlyFocus ? 1.7 : INTRO.formAt;
    tl.to(
      piece.element,
      {
        filter: "blur(0px)",
        duration: blurEnd - blurAt,
        ease: "power2.inOut",
      },
      blurAt,
    );
  });

  
  tl.to(
    logoAssembly,
    { filter: "blur(3.2px)", duration: 0.16, ease: "power1.inOut" },
    INTRO.formAt - 0.16,
  );
  tl.to(piecesWrap, { opacity: 0, duration: 0.04, ease: "none" }, INTRO.formAt);
  tl.to(
    finishedLogo,
    { opacity: 1, duration: 0.04, ease: "none" },
    INTRO.formAt,
  );
  tl.to(
    logoAssembly,
    { scale: 1.035, svgOrigin: "250 250", duration: 0.2, ease: "power2.out" },
    INTRO.focusAt,
  );
  tl.to(
    logoAssembly,
    {
      filter: "blur(0px)",
      duration: INTRO.focusEnd - INTRO.focusAt,
      ease: "power2.out",
    },
    INTRO.focusAt,
  );
  tl.to(
    logoAssembly,
    { scale: 1, duration: 0.22, ease: "power2.out" },
    INTRO.focusEnd,
  );

  
  const originalAt = INTRO.focusEnd + 0.04;
  tl.to(
    finishedLogo,
    {
      opacity: 0,
      duration: INTRO.originalRevealEnd - originalAt,
      ease: "power2.inOut",
    },
    originalAt,
  );
  tl.to(
    originalLogo,
    {
      opacity: 1,
      duration: INTRO.originalRevealEnd - originalAt,
      ease: "power2.inOut",
    },
    originalAt,
  );

  
  tl.to(
    logoLayer2,
    {
      opacity: 1,
      duration: INTRO.layer2End - INTRO.layer2At,
      ease: "power2.out",
    },
    INTRO.layer2At,
  );
  tl.to(
    logoLayer3,
    {
      opacity: 1,
      duration: INTRO.layer3End - INTRO.layer3At,
      ease: "power2.out",
    },
    INTRO.layer3At,
  );

  
  tl.call(revealIntro, [], INTRO.moveAt);
  tl.to(
    logoWrap,
    { ...getLogoTarget(), duration: 1.1, ease: "power3.out" },
    INTRO.moveAt,
  );
  
  
  tl.to(
    orbitMorph,
    {
      resize: 1,
      duration: ORBIT_MORPH.resizeDuration,
      ease: "power3.out",
      onUpdate: drawOrbit,
    },
    INTRO.moveAt,
  );
  tl.to(
    logoHalo,
    { opacity: 0.9, scale: 1.12, duration: 1.5, ease: "power2.out" },
    INTRO.moveAt,
  );
  tl.fromTo(
    header,
    { autoAlpha: 0, y: -8 },
    { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out" },
    INTRO.moveAt + 0.35,
  );
  tl.fromTo(
    contentWrap,
    { autoAlpha: 0, y: window.innerWidth <= 769 ? 18 : 22 },
    { autoAlpha: 1, y: 0, duration: 0.9, ease: "power3.out" },
    INTRO.moveAt + 0.25,
  );
  tl.fromTo(
    introBottom,
    { autoAlpha: 0, y: 12 },
    { autoAlpha: 1, y: 0, duration: 0.8, ease: "power2.out" },
    INTRO.moveAt + 0.35,
  );
  tl.call(completeIntro, [], INTRO.readyAt);

  return tl;
}

function showIntroImmediately() {
  
  stopIdleOuterOrbit();
  gsap.set(idleOuterOrbit, { opacity: 0 });
  stopIdle();
  stopIdleOrbits();
  gsap.killTweensOf(orbitMorph);
  orbitMorph.align = 1;
  orbitMorph.resize = 1;
  drawOrbit();
  stopCueMotion();
  introTL?.kill();
  introTL = null;
  gsap.set(startCue, { autoAlpha: 0 });
  gsap.set(piecesWrap, { opacity: 0 });
  gsap.set(finishedLogo, { opacity: 0 });
  gsap.set(originalLogo, { opacity: 1 });
  gsap.set([logoLayer2, logoLayer3], { opacity: 1 });
  gsap.set(logoAssembly, {
    scale: 1,
    filter: "blur(0px)",
    svgOrigin: "250 250",
  });
  gsap.set(logoWrap, getLogoTarget());
  gsap.set(logoHalo, { opacity: 0.9, scale: 1.12 });
  gsap.set(revealContents, { autoAlpha: 1, y: 0 });
  gsap.set(contentWrap, { yPercent: window.innerWidth <= 769 ? 0 : -50 });
  revealIntro();
  completeIntro();
}

function startIntro(fromKeyboard = false) {
  if (introState !== "idle" && introState !== "loading") return;
  startedByKeyboard = fromKeyboard;
  if (!logoLoaded) {
    pendingStart = true;
    return;
  }
  if (reducedMotion.matches) {
    showIntroImmediately();
    return;
  }
  stopIdle();
  stopIdleOuterOrbit();
  
  stopCueMotion();
  setIntroState("gathering");
  startCue.inert = true;
  startCue.setAttribute("aria-hidden", "true");
  if (document.activeElement === startCue) startCue.blur();
  introStatus.textContent = "흩어진 조각들이 하나의 J로 모입니다.";
  introTL = createIntroTimeline();
  introTL.play();
}






const orbitPoint = { theta: 0 };

function makeOrbitDot(layer) {
  const dot = makeSvg("circle", {
    class: "orbitDot",
    cx: 250,
    cy: 250,
    r: ORBIT.dotRadius,
    fill: ORBIT.dotColor,
    opacity: 0,
  });
  layer.append(dot);
  return dot;
}

const orbitDotBack = makeOrbitDot(orbitBack);
const orbitDotFront = makeOrbitDot(orbitFront);
const RAD = Math.PI / 180;


function projectOrbit(theta, radius) {
  const tilt = ORBIT.tilt * RAD;
  const yaw = ORBIT.angle * RAD;
  const x = radius * Math.cos(theta);
  const y = radius * Math.sin(theta);
  const tiltedY = y * Math.cos(tilt);
  const tiltedZ = y * Math.sin(tilt);
  const rotatedX = x * Math.cos(yaw) + tiltedZ * Math.sin(yaw);
  const rotatedZ = tiltedZ * Math.cos(yaw) - x * Math.sin(yaw);
  const scale = ORBIT.perspective / (ORBIT.perspective - rotatedZ);
  const roll = ORBIT.roll * RAD;
  const px = rotatedX * scale;
  const py = tiltedY * scale;
  return {
    x: 250 + px * Math.cos(roll) - py * Math.sin(roll),
    y: 250 + px * Math.sin(roll) + py * Math.cos(roll),
    z: rotatedZ,
  };
}





let orbitBasisCache = null;
function getOrbitBasis() {
  const key = `${ORBIT.angle}/${ORBIT.tilt}/${ORBIT.roll}`;
  if (orbitBasisCache?.key === key) return orbitBasisCache;

  const tilt = ORBIT.tilt * RAD;
  const yaw = ORBIT.angle * RAD;
  const roll = ORBIT.roll * RAD;
  const cosRoll = Math.cos(roll);
  const sinRoll = Math.sin(roll);

  
  const ax = Math.cos(yaw) * cosRoll;
  const ay = Math.cos(yaw) * sinRoll;
  const bx =
    Math.sin(tilt) * Math.sin(yaw) * cosRoll - Math.cos(tilt) * sinRoll;
  const by =
    Math.sin(tilt) * Math.sin(yaw) * sinRoll + Math.cos(tilt) * cosRoll;
  const aa = ax * ax + ay * ay;
  const bb = bx * bx + by * by;
  const ab = ax * bx + ay * by;

  
  const phase = 0.5 * Math.atan2(2 * ab, aa - bb);
  const vx = ax * Math.cos(phase) + bx * Math.sin(phase);
  const vy = ay * Math.cos(phase) + by * Math.sin(phase);
  const major = Math.hypot(vx, vy);
  const determinant = ax * by - ay * bx;
  const minor = Math.abs(determinant) / Math.max(major, 0.0001);

  orbitBasisCache = {
    key,
    ax,
    ay,
    bx,
    by,
    phase,
    major,
    minor,
    angle: Math.atan2(vy, vx),
  };
  return orbitBasisCache;
}

function getOrbitPoint(theta, type) {
  const first = type === "band";
  const initial = first ? IDLE_ORBITS.first : IDLE_ORBITS.second;
  const finalRadius = first ? ORBIT.radius : ORBIT.outerRadius;
  const screenScale = window.innerWidth <= 769 ? IDLE_ORBITS.mobileScale : 1;
  const basis = getOrbitBasis();
  const align = orbitMorph.align;
  const resize = orbitMorph.resize;
  const startAngle = (first ? idleAngles.first : idleAngles.second) * RAD;

  
  
  const halfTurns = Math.round((startAngle - basis.angle) / Math.PI);
  const endAngle = basis.angle + halfTurns * Math.PI;
  const phase = basis.phase + halfTurns * Math.PI;
  const currentAngle = startAngle + (endAngle - startAngle) * align;

  const initialMagnification = (initial.rx * screenScale) / finalRadius;
  const magnification =
    initialMagnification + (1 - initialMagnification) * resize;
  const startMajor = initial.rx * screenScale;
  const startMinor = initial.ry * screenScale;
  const finalMajor = basis.major * finalRadius * magnification;
  const finalMinor = basis.minor * finalRadius * magnification;
  const major = startMajor + (finalMajor - startMajor) * align;
  const minor = startMinor + (finalMinor - startMinor) * align;

  
  const cosT = Math.cos(theta);
  const sinT = Math.sin(theta);
  const cosA = Math.cos(currentAngle);
  const sinA = Math.sin(currentAngle);
  const ellipseX = 250 + major * cosT * cosA - minor * sinT * sinA;
  const ellipseY = 250 + major * cosT * sinA + minor * sinT * cosA;

  
  
  const travelTheta = theta + phase;
  const projected = projectOrbit(travelTheta, finalRadius);
  const planeX =
    250 +
    (basis.ax * Math.cos(travelTheta) + basis.bx * Math.sin(travelTheta)) *
      finalRadius;
  const planeY =
    250 +
    (basis.ay * Math.cos(travelTheta) + basis.by * Math.sin(travelTheta)) *
      finalRadius;

  return {
    x: ellipseX + (projected.x - planeX) * magnification * align,
    y: ellipseY + (projected.y - planeY) * magnification * align,
    z: 90 * Math.sin(theta) * (1 - align) + projected.z * align,
  };
}

function getOrbitPaths(type) {
  const count = 180;
  const paths = { front: "", back: "" };
  let previousSide = null;
  for (let i = 0; i < count; i++) {
    const t1 = (i / count) * Math.PI * 2;
    const t2 = ((i + 1) / count) * Math.PI * 2;
    const a = getOrbitPoint(t1, type);
    const b = getOrbitPoint(t2, type);
    const mid = getOrbitPoint((t1 + t2) / 2, type);
    const side = mid.z >= 0 ? "front" : "back";

    
    if (side === previousSide) {
      paths[side] += `L${b.x.toFixed(1)},${b.y.toFixed(1)}`;
    } else {
      paths[side] +=
        `M${a.x.toFixed(1)},${a.y.toFixed(1)}L${b.x.toFixed(1)},${b.y.toFixed(1)}`;
    }
    previousSide = side;
  }
  return paths;
}

function drawOrbitDot() {
  
  const basis = getOrbitBasis();
  const startAngle = idleAngles.first * RAD;
  const halfTurns = Math.round((startAngle - basis.angle) / Math.PI);
  const phase = basis.phase + halfTurns * Math.PI;
  const point = getOrbitPoint(
    orbitPoint.theta - phase * orbitMorph.align,
    "band",
  );
  [orbitDotBack, orbitDotFront].forEach((dot) => {
    dot.setAttribute("cx", point.x);
    dot.setAttribute("cy", point.y);
  });
  orbitDotBack.setAttribute("opacity", point.z < 0 ? 1 : 0);
  orbitDotFront.setAttribute("opacity", point.z >= 0 ? 1 : 0);
}

function drawOrbit() {
  const band = getOrbitPaths("band");
  const edge = getOrbitPaths("edge");
  orbitBack.querySelector(".orbitBand").setAttribute("d", band.back);
  orbitFront.querySelector(".orbitBand").setAttribute("d", band.front);
  orbitBack.querySelector(".orbitEdge").setAttribute("d", edge.back);
  orbitFront.querySelector(".orbitEdge").setAttribute("d", edge.front);
  drawOrbitDot();
}

function stopOrbit() {
  stopIdleOrbits();
  orbitTween?.kill();
  orbitDotTween?.kill();
  orbitTween = null;
  orbitDotTween = null;
  orbitStarted = false;
  gsap.killTweensOf(orbitMorph);
  gsap.killTweensOf([orbitBack, orbitFront]);
  ORBIT.angle = ORBIT.startAngle;
  orbitMorph.align = 0;
  orbitMorph.resize = 0;
  idleAngles.first = IDLE_ORBITS.first.rotation;
  idleAngles.second = IDLE_ORBITS.second.rotation;
  orbitPoint.theta = IDLE_ORBITS.first.start;
  gsap.set([orbitBack, orbitFront], { opacity: 0 });
  drawOrbit();
}

function startOrbit() {
  
  orbitTween?.kill();
  orbitTween = null;
  orbitStarted = true;
  orbitMorph.align = 1;
  orbitMorph.resize = 1;
  ORBIT.angle = ORBIT.startAngle;
  gsap.set([orbitBack, orbitFront], { opacity: 1 });
  drawOrbit();
  if (reducedMotion.matches) {
    orbitDotTween?.kill();
    orbitDotTween = null;
    return;
  }

  
  orbitTween = gsap.to(ORBIT, {
    angle: ORBIT.startAngle + ORBIT.swingRange,
    duration: ORBIT.duration,
    ease: "sine.inOut",
    repeat: -1,
    yoyo: true,
    onUpdate: drawOrbit,
  });
  if (!orbitDotTween) {
    orbitDotTween = gsap.to(orbitPoint, {
      theta: orbitPoint.theta + Math.PI * 2,
      duration: ORBIT.dotDuration,
      repeat: -1,
      ease: "none",
      onUpdate: drawOrbitDot,
    });
  }
}





function stopCarousel() {
  carouselCall?.kill();
  carouselCall = null;
}
function showPhrase(index, immediate = false) {
  phrases.forEach((phrase) => gsap.killTweensOf(phrase));
  phraseProgress.forEach((bar) => gsap.killTweensOf(bar));
  const old = phraseIndex;
  phraseIndex = index;

  phrases.forEach((phrase, i) => {
    phrase.classList.toggle("is-active", i === index);
    phrase.classList.toggle(
      "is-exiting",
      !immediate && i === old && index !== old,
    );
    if (immediate) {
      gsap.set(phrase, {
        yPercent: i === index ? 0 : 105,
        opacity: i === index ? 1 : 0,
      });
    } else if (i === old && old !== index) {
      gsap.to(phrase, {
        yPercent: -105,
        opacity: 0,
        duration: 0.8,
        ease: "power3.out",
      });
    } else if (i === index) {
      gsap.fromTo(
        phrase,
        { yPercent: 105, opacity: 0 },
        { yPercent: 0, opacity: 1, duration: 0.8, ease: "power3.out" },
      );
    } else {
      gsap.set(phrase, { yPercent: 105, opacity: 0 });
    }
  });

  phraseProgress.forEach((bar, i) => {
    bar.classList.toggle("is-active", i === index);
    const props = {
      width: i === index ? 28 : 13,
      backgroundColor: i === index ? "#f3bed2" : "#b8a9c9",
    };
    if (immediate) gsap.set(bar, props);
    else gsap.to(bar, { ...props, duration: 0.6, ease: "power2.out" });
  });
}
function syncCarousel() {
  stopCarousel();
  
  if (introState === "ready" && !reducedMotion.matches && !document.hidden) {
    carouselCall = gsap.delayedCall(INTRO.carouselInterval, () => {
      showPhrase((phraseIndex + 1) % phrases.length);
      syncCarousel();
    });
  }
}




function initializeIntro({ resetScroll = false } = {}) {
  introTL?.kill();
  introTL = null;
  stopIdleOuterOrbit();
  stopIdle();
  stopIdleOrbits();
  stopCueMotion();
  stopCarousel();
  stopOrbit();

  closeHeaderMenu();
  document.body.classList.remove("introReady");
  intro.classList.remove("isRevealed");
  revealContents.forEach((element) => {
    element.inert = true;
    element.setAttribute("aria-hidden", "true");
  });
  startCue.inert = false;
  startCue.removeAttribute("aria-hidden");
  startCue.setAttribute("aria-label", "인트로 시작");
  startCue.querySelector(".cueTouch").textContent = "TAP TO CONNECT";

  
  gsap.set(logoWrap, { clearProps: "left,top,width" });
  gsap.set(logoHalo, { opacity: 0, scale: 0.8 });
  gsap.set(logoAssembly, {
    scale: 1,
    filter: "blur(0px)",
    svgOrigin: "250 250",
  });
  gsap.set([logoLayer2, logoLayer3, originalLogo, finishedLogo], {
    opacity: 0,
  });
  gsap.set(piecesWrap, { opacity: 1 });
  gsap.set(startCue, { autoAlpha: 1, y: 0 });
  gsap.set(revealContents, { autoAlpha: 0, y: 0, pointerEvents: "none" });
  
  gsap.set(contentWrap, { yPercent: window.innerWidth <= 769 ? 0 : -50 });

  phraseIndex = 0;
  showPhrase(0, true);
  syncCarousel();
  startedByKeyboard = false;
  pendingStart = false;
  setIntroState("idle");
  if (resetScroll) {
    window.__portfolioSmoothScroll?.cancel();
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }
  setActiveNav("hero");
  syncHeaderState();
  setScatteredPieces();
  startIdleOrbits();
  startIdleOuterOrbit();
  startCueMotion();
  introStatus.textContent = "휠을 내리거나 화면을 탭하여 인트로를 시작하세요.";
}





// HEADER / NAVIGATION
function setActiveNav(sectionId) {
  sectionNavLinks.forEach((link) => {
    const active = link.dataset.sectionLink === sectionId;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

function setWorksSubmenu(open) {
  const next = Boolean(open && compactHeader.matches);
  worksNav.classList.toggle("is-submenu-open", next);
  worksSubmenuToggle.setAttribute("aria-expanded", String(next));
  worksSubmenuToggle.setAttribute(
    "aria-label",
    next ? "WORKS 하위 메뉴 닫기" : "WORKS 하위 메뉴 열기",
  );
}

function closeHeaderMenu() {
  header.classList.remove("is-menu-open");
  navToggle.setAttribute("aria-expanded", "false");
  navToggle.setAttribute("aria-label", "전체 메뉴 열기");
  headerNavPanel.inert = compactHeader.matches;
  setWorksSubmenu(false);
}

function toggleHeaderMenu() {
  if (!compactHeader.matches || introState !== "ready") return;
  const next = !header.classList.contains("is-menu-open");
  header.classList.toggle("is-menu-open", next);
  navToggle.setAttribute("aria-expanded", String(next));
  navToggle.setAttribute(
    "aria-label",
    next ? "전체 메뉴 닫기" : "전체 메뉴 열기",
  );
  headerNavPanel.inert = !next;
  if (!next) setWorksSubmenu(false);
}

function syncHeaderState() {
  
  if (introState !== "ready") return;

  
  const guide = header.offsetHeight + Math.min(window.innerHeight * 0.2, 160);
  let selected = "hero";
  pageSections.forEach((section) => {
    if (section.getBoundingClientRect().top <= guide) selected = section.id;
  });
  const fullPageId = window.__portfolioFullPage?.getActive();
  if (fullPageId) selected = fullPageId.startsWith("works-") ? "works" : fullPageId;
  setActiveNav(selected);
  let chapter = fullPageId;
  if (!chapter && selected === "works") {
    chapter = "works-overview";
    document.querySelectorAll(".worksChapter").forEach(el => {
      if (el.getBoundingClientRect().top <= guide) chapter = el.id;
    });
  }
  worksNav.querySelectorAll(".worksSubmenu a").forEach(link => {
    const active = selected === "works" && link.hash === `#${chapter}`;
    link.classList.toggle("is-active", active);
    if (active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

let headerScrollQueued = false;
window.addEventListener(
  "scroll",
  () => {
    if (headerScrollQueued) return;
    headerScrollQueued = true;
    requestAnimationFrame(() => {
      syncHeaderState();
      headerScrollQueued = false;
    });
  },
  { passive: true },
);


brandHome.addEventListener("click", (event) => {
  event.preventDefault();
  if (window.__portfolioFullPage?.isEntering()) return;
  closeHeaderMenu();
  initializeIntro({ resetScroll: true });
});

document.querySelectorAll("[data-vm-jump]").forEach(link => link.addEventListener("click", event => {
  event.preventDefault(); const id=link.dataset.vmJump;
  if(window.__portfolioFullPage?.goTo(id)) return;
  document.getElementById(id)?.scrollIntoView({behavior:reducedMotion.matches?"instant":"smooth",block:"start"});
}));

sectionNavLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const target = document.getElementById(link.dataset.sectionLink);
    if (!target) return;
    event.preventDefault();
    closeHeaderMenu();
    if (window.__portfolioFullPage?.goTo(link.dataset.sectionLink)) return;
    if (link.dataset.sectionLink === "hero") {
      if (introState === "idle") startIntro();
      window.scrollTo({
        top: 0,
        behavior: reducedMotion.matches ? "instant" : "smooth",
      });
    } else {
      target.scrollIntoView({
        behavior: reducedMotion.matches ? "instant" : "smooth",
        block: "start",
      });
    }
  });
});

navToggle.addEventListener("click", toggleHeaderMenu);
worksSubmenuToggle.addEventListener("click", () => {
  if (compactHeader.matches)
    setWorksSubmenu(!worksNav.classList.contains("is-submenu-open"));
});


worksNav.querySelectorAll(".worksSubmenu a").forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href")?.slice(1);
    const target = targetId && document.getElementById(targetId);
    if (!target) return;
    event.preventDefault();
    closeHeaderMenu();
    if (window.__portfolioFullPage?.goTo(targetId)) return;
    window.__portfolioSmoothScroll?.cancel();

    const offset = header.offsetHeight + 24;
    const targetY = window.scrollY + target.getBoundingClientRect().top - offset;

    window.scrollTo({
      top: Math.max(0, targetY),
      behavior: reducedMotion.matches ? "instant" : "smooth",
    });
  });
});
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.classList.contains("is-menu-open")) {
    closeHeaderMenu();
    navToggle.focus();
  }
});
document.addEventListener("click", (event) => {
  if (
    compactHeader.matches &&
    header.classList.contains("is-menu-open") &&
    !header.contains(event.target)
  )
    closeHeaderMenu();
});
compactHeader.addEventListener("change", () => {
  closeHeaderMenu();
  syncHeaderState();
});

closeHeaderMenu();





// INTERACTIONS
startCue.addEventListener("click", (event) => {
  if (introState !== "ready") { startIntro(event.detail === 0); return; }
  if (window.__portfolioFullPage?.goTo("about")) return;
  document.getElementById("about")?.scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth", block: "start" });
});
intro.addEventListener("click", (event) => {
  if (touchLayout.matches && !event.target.closest("button, a")) startIntro();
});
window.addEventListener(
  "wheel",
  (event) => {
    if (event.ctrlKey || introState === "ready") return;
    event.preventDefault();
    if (event.deltaY > 3) startIntro();
  },
  { passive: false },
);
window.addEventListener("keydown", (event) => {
  if (introState === "ready" || event.altKey || event.ctrlKey || event.metaKey)
    return;
  if (["ArrowDown", "PageDown", " ", "Enter"].includes(event.key)) {
    event.preventDefault();
    startIntro(true);
  }
});
window.addEventListener("resize", () => {
  if (introState === "idle") {
    setScatteredPieces();
    startIdleOrbits();
    startIdleOuterOrbit();
  } else if (introState === "ready") {
    gsap.set(logoWrap, getLogoTarget());
    drawOrbit();
  }
  if (introState === "idle" || introState === "ready") {
    gsap.set(contentWrap, { yPercent: window.innerWidth <= 769 ? 0 : -50 });
  }
  syncHeaderState();
});
document.addEventListener("visibilitychange", () => {
  const action = document.hidden ? "pause" : "resume";
  introTL?.[action]();
  orbitTween?.[action]();
  orbitDotTween?.[action]();
  idleTweens.forEach((tween) => tween[action]());
  idleOrbitTweens.forEach((tween) => tween[action]());
  idleOuterOrbitTween?.[action]();
  cueTweens.forEach((tween) => tween[action]());
  syncCarousel();
});
reducedMotion.addEventListener("change", () => {
  if (
    reducedMotion.matches &&
    ["gathering", "revealing"].includes(introState)
  ) {
    showIntroImmediately();
  } else if (introState === "idle") {
    setScatteredPieces();
    startIdleOrbits();
    startIdleOuterOrbit();
    startCueMotion();
  } else if (introState === "ready") {
    startCueMotion();
    startOrbit();
  }
  syncCarousel();
});




// INITIALIZATION
const logoImage = new Image();
logoImage.src = "img/j-logo.webp";
logoImage
  .decode()
  .then(() => {
    logoLoaded = true;
    const shouldStart = pendingStart;
    const keyboardStart = startedByKeyboard;
    initializeIntro();
    if (savedReloadY !== null) {
      
      
      showIntroImmediately();
      const restoreScroll = () => {
        const limit = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        window.__portfolioSmoothScroll?.cancel();
        window.scrollTo({ top: Math.min(savedReloadY, limit), left: 0, behavior: "instant" });
        syncHeaderState();
        window.dispatchEvent(new Event("portfolio:scroll-restored"));
      };
      requestAnimationFrame(() => requestAnimationFrame(restoreScroll));
      window.addEventListener("load", restoreScroll, { once: true });
      document.fonts?.ready?.then(restoreScroll);
    } else startIntro(keyboardStart);
  })
  .catch(() => {
    
    logoLoaded = true;
    showIntroImmediately();
    introStatus.textContent =
      "로고 이미지를 불러오지 못해 소개를 바로 표시합니다.";
  });
