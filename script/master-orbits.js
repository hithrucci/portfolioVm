








// MASTER ORBITS
(() => {
  "use strict";
  const about = document.getElementById("about");
  const skills = document.getElementById("skills");
  const experience = document.getElementById("experience");
  const main = document.querySelector("main");
  const layer = main?.querySelector(".skyOrbitMaster");
  const svg = layer?.querySelector("#skyOrbitMasterSvg");
  if (!about || !skills || !experience || !main || !layer || !svg) return;

  const SVG_NS = "http://www.w3.org/2000/svg";
  const reducedQuery = matchMedia("(prefers-reduced-motion: reduce)");
  const motions = { about: [], skills: [], experience: [] };
  const scenes = {};
  const onScreen = { about: false, skills: false, experience: false };
  const durations = [7.2, 8, 6.8];
  const phases = [.20, .52, .35];
  let pending = 0;

  function el(tag, attrs = {}, parent) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attrs)) node.setAttribute(name, String(value));
    if (parent) parent.appendChild(node);
    return node;
  }
  const p = (x, y) => ({ x, y });
  const fmt = value => Math.round(value * 100) / 100;
  const segment = (from, c1, c2, to) => ({ from, c1, c2, to });
  const sectionRect = node => node.getBoundingClientRect();
  const bezierD = seg => `M ${fmt(seg.from.x)} ${fmt(seg.from.y)} C ${fmt(seg.c1.x)} ${fmt(seg.c1.y)} ${fmt(seg.c2.x)} ${fmt(seg.c2.y)} ${fmt(seg.to.x)} ${fmt(seg.to.y)}`;
  const joinD = (parts) => parts.map((seg, index) => `${index === 0 ? `M ${fmt(seg.from.x)} ${fmt(seg.from.y)}` : ""} C ${fmt(seg.c1.x)} ${fmt(seg.c1.y)} ${fmt(seg.c2.x)} ${fmt(seg.c2.y)} ${fmt(seg.to.x)} ${fmt(seg.to.y)}`).join(" ");

  
  
  
  
  function createRails(W, A, S, E) {
    const arcWidth = Math.min(W * .95, 1500);
    const arcHeight = Math.min(A.height, 780);
    const left = W - arcWidth;
    const top = A.top + A.height - arcHeight;
    const mapAbout = (x, y) => p(left + (x / 1200) * arcWidth, top + (y / 700) * arcHeight);
    const originals = [
      [440, 715, 860, 660, 1050, 495, 1215, 110],
      [600, 715, 930, 670, 1080, 510, 1215, 185],
      [755, 715, 995, 666, 1110, 530, 1215, 260],
    ];
    return originals.map((data, i) => {
      const [bx, by, b1x, b1y, b2x, b2y, tx, ty] = data;
      const start = mapAbout(tx, ty);
      const abEnd = mapAbout(bx, by);
      const ab = segment(start, mapAbout(b2x, b2y), mapAbout(b1x, b1y), abEnd);

      
      
      const skillMid = p(W * (.005 + .052 * i), S.top + S.height * (.23 + .035 * i));
      const skillEnd = p(W * (-.30 + .055 * i), S.top + S.height * .68);
      const s1 = segment(abEnd,
        p(abEnd.x - W * .13, abEnd.y + S.height * .045),
        p(skillMid.x + W * .18, skillMid.y - S.height * .15), skillMid);
      const s2 = segment(skillMid,
        p(skillMid.x - W * .20, skillMid.y + S.height * .15),
        p(skillEnd.x + W * .06, skillEnd.y - S.height * .20), skillEnd);

      
      
      
      
      const expStart = p(W * (.58 + i * .067), E.top + E.height * 1.07);
      const expBridge = segment(skillEnd,
        p(-W * .38, E.top + E.height * .43),
        p(W * (.20 + .035 * i), E.top + E.height * 1.19), expStart);
      const expEnd = p(W * (1.085 + i * .026), E.top + E.height * (.11 + i * .050));
      const expRise = segment(expStart,
        p(W * (.78 + i * .055), E.top + E.height * .99),
        p(W * (1.00 + i * .030), E.top + E.height * .45), expEnd);
      return {
        d: joinD([ab, s1, s2, expBridge, expRise]),
        pieces: [ab, s1, s2, expBridge, expRise],
      };
    });
  }

  function gradient(defs, id, stops, { x1 = "0%", y1 = "0%", x2 = "0%", y2 = "100%" } = {}) {
    const g = el("linearGradient", { id, x1, y1, x2, y2 }, defs);
    stops.forEach(([offset, opacity]) => el("stop", { offset: `${offset}%`, "stop-color": "white", "stop-opacity": opacity }, g));
    return g;
  }
  function makeMask(defs, id, bounds, opacityStops, W, leftCull = false) {
    gradient(defs, `${id}-fade`, opacityStops);
    const mask = el("mask", {
      id, maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse",
      "mask-type": "luminance",
      x: 0, y: fmt(bounds.top), width: fmt(W), height: fmt(bounds.height),
    }, defs);
    el("rect", { x: 0, y: fmt(bounds.top), width: fmt(W), height: fmt(bounds.height), fill: `url(#${id}-fade)` }, mask);
    if (leftCull) {
      
      
      gradient(defs, `${id}-rightOnly`, [[0, 0], [56, 0], [73, 1], [100, 1]],
        { x1: "0%", y1: "0%", x2: "100%", y2: "0%" });
      const rightMask = el("mask", {
        id: `${id}-horizontal`, maskUnits: "userSpaceOnUse", maskContentUnits: "userSpaceOnUse",
        x: 0, y: fmt(bounds.top), width: fmt(W), height: fmt(bounds.height),
      }, defs);
      el("rect", { x: 0, y: fmt(bounds.top), width: fmt(W), height: fmt(bounds.height), fill: `url(#${id}-rightOnly)` }, rightMask);
    }
    return mask;
  }

  function clear() {
    Object.values(motions).flat().forEach(({ tween }) => tween.kill());
    Object.keys(motions).forEach(key => { motions[key] = []; delete scenes[key]; });
    svg.replaceChildren();
  }

  function syncScene(id) {
    const scene = scenes[id];
    if (!scene) return;
    const active = !reducedQuery.matches && onScreen[id] &&
      (id !== "about" || about.classList.contains("is-about-ambient"));
    scene.classList.toggle("is-active", active);
    motions[id].forEach(({ tween, phase }) => {
      if (active) {
        if (tween.paused()) tween.restart().progress(phase).play();
      } else tween.pause();
    });
  }

  function build() {
    pending = 0;
    if (matchMedia("(max-width: 319px)").matches) return;
    const a = sectionRect(about), s = sectionRect(skills), e = sectionRect(experience), m = sectionRect(main);
    const W = Math.max(1, m.width);
    const top = a.top - m.top;
    const A = { top: 0, height: a.height };
    const S = { top: s.top - a.top, height: s.height };
    const E = { top: e.top - a.top, height: e.height };
    const H = E.top + E.height;
    if (H < 10 || W < 10) return;
    layer.style.top = `${fmt(top)}px`;
    layer.style.height = `${fmt(H)}px`;
    svg.setAttribute("viewBox", `0 0 ${fmt(W)} ${fmt(H)}`);
    svg.setAttribute("preserveAspectRatio", "none");
    clear();
    const defs = el("defs", {}, svg);
    makeMask(defs, "skyMasterMaskAbout", A,
      [[0, 1], [60, 1], [74, .82], [88, .30], [100, 0]], W);
    makeMask(defs, "skyMasterMaskSkills", S,
      [[0, 0], [15, 1], [73, 1], [100, 0]], W);
    makeMask(defs, "skyMasterMaskExperience", E,
      [[0, 0], [18, 1], [83, 1], [100, 0]], W, true);
    // WORKS now sits between ABOUT and SKILLS. Preserve the original rail geometry
    // on the two sky scenes rather than stretching the curves across WORKS.
    const virtualS = {top:A.height,height:S.height};
    const virtualE = {top:A.height+S.height,height:E.height};
    const gap=S.top-virtualS.top;
    const rails=createRails(W,A,virtualS,virtualE).map(rail=>{
      const shift=point=>({x:point.x,y:point.y+gap});
      const tail=rail.pieces.slice(1).map(seg=>({from:shift(seg.from),c1:shift(seg.c1),c2:shift(seg.c2),to:shift(seg.to)}));
      return {pieces:[rail.pieces[0],...tail],d:joinD([rail.pieces[0]])+" "+joinD(tail)};
    });
    const segments = {};
    const names = ["about", "skills", "experience"];
    names.forEach(name => {
      const group = el("g", { class: `skyOrbitScene skyOrbitScene--${name}`, mask: `url(#skyMasterMask${name[0].toUpperCase()}${name.slice(1)})` }, svg);
      scenes[name] = group;
      segments[name] = [];
    });

    rails.forEach((rail, i) => {
      const id = `skyMasterRail${i}`;
      const base = el("path", { id, d: rail.d, fill: "none" }, defs);
      const total = base.getTotalLength();
      const pieceLengths = rail.pieces.map(part => {
        const temp = el("path", { d: bezierD(part), fill: "none" }, defs);
        const length = temp.getTotalLength();
        temp.remove();
        return length;
      });
      const ab = pieceLengths[0];
      const sk = pieceLengths[1] + pieceLengths[2];
      const bridge = pieceLengths[3];
      const ranges = {
        about: [0, ab],
        skills: [ab, ab + sk],
        experience: [ab + sk + bridge * .85, total],
      };
      names.forEach(name => {
        const group = name === "experience" ?
          (scenes[name].querySelector(".skyOrbitRightOnly") ||
            el("g", { class: "skyOrbitRightOnly", mask: "url(#skyMasterMaskExperience-horizontal)" }, scenes[name])) : scenes[name];
        el("use", { href: `#${id}`, class: "skyOrbitTrack" }, group);
        const glow = el("use", { href: `#${id}`, class: "skyOrbitGlow" }, group);
        const beam = el("use", { href: `#${id}`, class: "skyOrbitBeam" }, group);
        if (reducedQuery.matches || !window.gsap) return;
        const [start, end] = ranges[name];
        const dash = Math.min(115, Math.max(72, (end - start) * .12));
        [glow, beam].forEach(element => {
          element.style.strokeDasharray = `${fmt(dash)} ${fmt(total + dash + 120)}`;
          element.style.strokeDashoffset = `${fmt(dash - start)}`;
        });
        
        
        
        const backwards = name !== "experience";
        const tween = window.gsap.fromTo([glow, beam],
          { strokeDashoffset: backwards ? -end : dash - start },
          { strokeDashoffset: backwards ? dash - start : -end,
            duration: durations[i], repeat: -1, ease: "none",
            paused: true, immediateRender: false });
        motions[name].push({ tween, phase: phases[i] });
      });
    });
    names.forEach(syncScene);
  }

  function schedule() {
    if (pending) return;
    pending = requestAnimationFrame(build);
  }
  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      onScreen[entry.target.id] = entry.isIntersecting;
      syncScene(entry.target.id);
    });
  }, { threshold: 0.01 });
  [about, skills, experience].forEach(section => observer.observe(section));
  new MutationObserver(() => syncScene("about")).observe(about, { attributes: true, attributeFilter: ["class"] });
  const resizer = new ResizeObserver(schedule);
  [about, skills, experience].forEach(section => resizer.observe(section));
  addEventListener("resize", schedule, { passive: true });
  addEventListener("load", schedule, { once: true });
  addEventListener("pageshow", schedule);
  if (document.fonts?.ready) document.fonts.ready.then(schedule);
  if (window.ScrollTrigger) {
    window.ScrollTrigger.addEventListener("refresh", schedule);
  }
  reducedQuery.addEventListener("change", schedule);
  schedule();
})();
