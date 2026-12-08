








(() => {
  "use strict";
  // MOTION CONFIG
const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger) {
    console.warn(
      "[Portfolio Vm] ScrollTrigger를 불러오지 못해 섹션 모션을 생략했습니다.",
    );
    return;
  }
  gsap.registerPlugin(ScrollTrigger);

  const reducedQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const reduced = () => reducedQuery.matches;
  const MOTION_POINTS = {
    titleStart: "top 88%", 
    aboutStart: "top 78%", 
    revealStart: "top 88%", 
    skillsEntrance: "top 68%", 
    careerHead: "52%", 
    worksPinLength: 3.4, 
    debug: new URLSearchParams(location.search).has("motionDebug"), 
  };
  const titleResizers = [];
  let worksTitleSequence = null; 

  
  const reversible = (element, start, animation, onPlay) => {
    if (!element || !animation) return null;
    return ScrollTrigger.create({
      trigger: element,
      start,
      markers: MOTION_POINTS.debug,
      onEnter: () => { onPlay?.(); animation.play(); },
      onEnterBack: () => animation.play(),
      onLeaveBack: () => animation.reverse(),
    });
  };

  const rise = (
    element,
    {
      y = 25,
      duration = 0.8,
      start = MOTION_POINTS.revealStart,
      delay = 0,
    } = {},
  ) => {
    if (!element || reduced()) return;
    gsap.set(element, { autoAlpha: 0, y });
    const tween = gsap.to(element, {
      paused: true,
      autoAlpha: 1,
      y: 0,
      duration,
      delay,
      ease: "power2.out",
    });
    reversible(element, start, tween);
    if (element.closest("#experience")) ScrollTrigger.create({trigger: element.closest("#experience"), start: "top 25%", onEnter: () => {if (window.__portfolioFullPage?.enabled()) tween.play();}, onEnterBack: () => {if (window.__portfolioFullPage?.enabled()) tween.play();}});
  };

  
  [
    ...document.querySelectorAll("main > section:not(#hero) .sectionTitle"),
  ].forEach((container) => {
    const heading = container.querySelector("h2");
    if (!heading || reduced()) return;
    const fx = document.createElement("div");
    fx.className = "sectionTitleFx";
    fx.setAttribute("aria-hidden", "true");
    fx.innerHTML =
      '<span class="sectionTitleFxLine"></span><span class="sectionTitleFxPanel"></span>';
    container.appendChild(fx);
    const line = fx.querySelector(".sectionTitleFxLine");
    const panel = fx.querySelector(".sectionTitleFxPanel");
    const measure = () => {
      
      container.style.setProperty(
        "--title-fx-width",
        `${heading.offsetWidth}px`,
      );
      container.style.setProperty(
        "--title-fx-height",
        `${heading.offsetHeight}px`,
      );
    };
    measure();
    titleResizers.push(measure);
    gsap.set(heading, { autoAlpha: 0 });
    gsap.set(line, { scaleX: 0, opacity: 0.42 });
    gsap.set(panel, { scaleY: 0, opacity: 0.28 });

    const sequence = gsap
      .timeline({ paused: true, defaults: { ease: "power2.out" } })
      .to(line, { scaleX: 1, duration: 0.55 })
      .to(panel, { scaleY: 1, duration: 0.36, ease: "power2.inOut" }, "-=0.03")
      .set(heading, { autoAlpha: 1 })
      .to(panel, { opacity: 0, duration: 0.13, ease: "none" }, "+=0.06")
      .to(heading, { opacity: 0.17, duration: 0.06, ease: "none" })
      .to(heading, { opacity: 1, duration: 0.09, ease: "none" })
      .to(heading, { opacity: 0.44, duration: 0.05, ease: "none" })
      .to(heading, { opacity: 1, duration: 0.16, ease: "none" })
      .to(line, { opacity: 0, duration: 0.18 }, "<")
      .set(fx, { visibility: "hidden" });
    if (container.closest("#works")) {
      
      worksTitleSequence = sequence;
    } else {
      reversible(container, MOTION_POINTS.titleStart, sequence, measure);
    }
  });

  
  
  // ABOUT
const about = document.getElementById("about");
  if (about && !reduced()) {
    const portrait = about.querySelector(".aboutPortrait");
    const circle = about.querySelector(".aboutPortraitCircle");
    const halo = about.querySelector(".aboutPlanetHalo");
    const orbit = about.querySelector(".aboutOrbit");
    const scene = about.querySelector(".aboutPortraitScene");
    const profile = about.querySelector(".aboutProfile");
    const lead = about.querySelector(".aboutLead");
    const rule = about.querySelector(".aboutRule");
    const paragraphs = [...about.querySelectorAll(".aboutDescription p")];
    const textElements = [lead, rule, ...paragraphs].filter(Boolean);
    const factItems = [...about.querySelectorAll(".vmAboutFact")];
    const years = about.querySelector("[data-years-count]");
    let counted = false, countTween;
    const counter = { value: 0 };
    gsap.set(factItems, { autoAlpha: 0, y: 25 });
    if (years) years.textContent = "0";
    const startCount = () => {
      if (counted || !years) return;
      counted = true;
      countTween = gsap.to(counter, {value: 8, duration: 1.2, ease: "power2.out", snap: {value: 1},
        onUpdate: () => { years.textContent = String(counter.value); },
        onComplete: () => { years.textContent = "8"; }});
    };
    reducedQuery.addEventListener("change", () => {
      if (!reduced()) return;
      countTween?.kill(); counted = true;
      if (years) years.textContent = "8";
      aboutTimeline?.progress(1).pause();
      gsap.set(factItems, {clearProps: "all"});
    });
    gsap.set(textElements, { autoAlpha: 0, y: 23 });
    if (profile) gsap.set(profile, { autoAlpha: 0 });
    if (portrait) gsap.set(portrait, { autoAlpha: 0 });
    if (circle && orbit) gsap.set([circle, orbit], { autoAlpha: 0 });
    if (halo) gsap.set(halo, { autoAlpha: 0 });

    
    let sceneReady = false;
    let inView = false;
    const syncAmbient = () => {
      about.classList.toggle("is-about-ambient", sceneReady && inView && !reduced());
    };
    const ambientObserver = new IntersectionObserver((entries) => {
      inView = entries[0]?.isIntersecting ?? false;
      syncAmbient();
    }, { threshold: 0.035 });
    ambientObserver.observe(about);
    const finishScene = () => {
      sceneReady = true;
      syncAmbient();
    };
    const revealImmediately = () => {
      gsap.set([portrait, circle, orbit, profile, ...textElements].filter(Boolean), { clearProps: "all" });
      if (halo) gsap.set(halo, { autoAlpha: 0.72 });
      finishScene();
    };
    
    let aboutTimeline = null;
    const buildAbout = () => {
      if (aboutTimeline) return aboutTimeline;
      if (!portrait || !circle || !orbit || !profile) return null;
      const rect = portrait.getBoundingClientRect();
      const moveX = window.innerWidth / 2 - (rect.left + rect.width / 2);
      aboutTimeline = gsap.timeline({
        paused: true,
        onComplete: finishScene,
        onReverseComplete: () => { sceneReady = false; syncAmbient(); },
      });
      aboutTimeline
        .fromTo(portrait,
          { x: moveX, y: 78, autoAlpha: 0 },
          { x: moveX, y: 0, autoAlpha: 1, duration: 0.8, ease: "power3.out" }, 0)
        .to(portrait, { x: 0, duration: 1.05, ease: "power3.inOut" }, 0.8)
        .fromTo(circle,
          { autoAlpha: 0, scale: 0.93 },
          { autoAlpha: 1, scale: 1, duration: 0.48, ease: "power2.out" }, 1.85)
        .fromTo(orbit,
          { autoAlpha: 0 },
          { autoAlpha: 1, duration: 0.44, ease: "power2.out" }, 1.96);
      if (halo) aboutTimeline.fromTo(halo,
        { autoAlpha: 0 },
        { autoAlpha: .72, duration: .78, ease: "power2.out" }, 1.92);
      aboutTimeline.set(profile, { autoAlpha: 1 }, 2.08);
      if (textElements.length) aboutTimeline.to(textElements,
        { autoAlpha: 1, y: 0, duration: .78, stagger: .11, ease: "power2.out" }, 2.24);
      aboutTimeline.addLabel("facts", "+=0.15")
        .call(startCount, [], "facts")
        .to(factItems, {autoAlpha: 1, y: 0, duration: .65, stagger: .12, ease: "power2.out"}, "facts");
      return aboutTimeline;
    };
    const aboutMotion = buildAbout();
    if (aboutMotion) {
      ScrollTrigger.create({
        trigger: about,
        start: MOTION_POINTS.aboutStart,
        markers: MOTION_POINTS.debug,
        onEnter: () => aboutMotion.play(),
        onEnterBack: () => aboutMotion.play(),
        onLeaveBack: () => { sceneReady = false; syncAmbient(); aboutMotion.reverse(); },
      });
      
      window.addEventListener("portfolio:scroll-restored", () => {
        const rect = about.getBoundingClientRect();
        if (rect.bottom < 0) aboutMotion.progress(1);
        else if (rect.top < innerHeight && rect.bottom > 0) aboutMotion.play();
      });
    } else {
      revealImmediately();
    }
  }

  
  
  // SKILLS
const skills = document.getElementById("skills");
  if (skills && !reduced()) {
    const capabilities = [
      ...skills.querySelectorAll(".skillsCapabilities .skillsBlockHeading, .skillsCapabilityList li"),
    ];
    const tools = skills.querySelector(".skillsTools");
    const icons = [...skills.querySelectorAll(".toolsIconItem:not(.vmPublishing .toolsIconItem)")];
    const workflowHead = skills.querySelector(
      ".skillsWorkflow .skillsBlockHeading",
    );
    const workflowItems = [...skills.querySelectorAll(".workflowList li")];
    
    if (capabilities.length) gsap.set(capabilities, { autoAlpha: 0, y: 23 });
    if (tools)
      gsap.set(tools, {
        autoAlpha: 0,
        rotationX: -42,
        y: 24,
        transformOrigin: "50% 100%",
        transformPerspective: 1200,
      });
    if (icons.length) gsap.set(icons, { autoAlpha: 0, y: 10 });
    if (workflowHead) gsap.set(workflowHead, { autoAlpha: 0, y: 18 });
    if (workflowItems.length) gsap.set(workflowItems, { autoAlpha: 0, y: 22 });
    const reveal = gsap.timeline({ paused: true });
    if (capabilities.length)
      reveal.to(
        capabilities,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.65,
          stagger: 0.11,
          ease: "power2.out",
        },
        0,
      );
    if (tools)
      reveal.to(
        tools,
        {
          autoAlpha: 1,
          rotationX: 0,
          y: 0,
          duration: 0.95,
          ease: "power3.out",
        },
        0.16,
      );
    if (icons.length)
      reveal.to(
        icons,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.45,
          stagger: 0.045,
          ease: "power2.out",
        },
        0.55,
      );
    reversible(skills.querySelector(".skillsOverview"), MOTION_POINTS.skillsEntrance, reveal);
    const workflowReveal = gsap.timeline({ paused: true });
    if (workflowHead)
      workflowReveal.to(workflowHead, {
        autoAlpha: 1,
        y: 0,
        duration: 0.55,
        ease: "power2.out",
      });
    if (workflowItems.length)
      workflowReveal.to(
        workflowItems,
        {
          autoAlpha: 1,
          y: 0,
          duration: 0.68,
          stagger: 0.14,
          ease: "power2.out",
        },
        "-=0.20",
      );
    reversible(skills.querySelector(".skillsWorkflow"), "top 89%", workflowReveal);
    // Fixed desktop scenes must reveal all content even when an inner panel overflows.
    ScrollTrigger.create({trigger: skills, start: "top 25%", onEnter: () => {reveal.play(); workflowReveal.play();}, onEnterBack: () => {reveal.play(); workflowReveal.play();}});
  }

  
  const exp = document.getElementById("experience");
  if (exp) {
    [...exp.querySelectorAll(".experienceCard")].forEach((card, index) =>
      rise(card, { y: 28, duration: 0.82, delay: index * 0.07 }),
    );
    rise(exp.querySelector(".careerColumn > .experienceBlockTitle"), {
      y: 18,
      duration: 0.65,
    });
  }

  
  const timeline = exp?.querySelector("[data-career-timeline]");
  if (timeline) {
    const items = [...timeline.querySelectorAll(".careerItem")];
    const nodes = items.map(item => item.querySelector(".careerNode"));
    const track = timeline.querySelector(".careerTimelineTrack");
    const base = timeline.querySelector(".careerTimelineBase");
    const fill = timeline.querySelector(".careerTimelineFill");
    const panel = exp.querySelector(".careerScroll");
    const tail = exp.querySelector(".careerScrollTail");
    const fixed = matchMedia("(min-width:1025px) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
    let offsets = [], span = 0, mobileTrigger;
    const measure = () => {
      const y = node => node.getBoundingClientRect().top + node.offsetHeight / 2;
      offsets = nodes.map(node => y(node) - y(nodes[0]));
      span = offsets.at(-1) || 0;
      track.style.top = `${y(nodes[0]) - timeline.getBoundingClientRect().top}px`;
      track.style.height = `${span}px`;
      if (fixed.matches) {
        // Add only enough trailing space for OFION's top to align with the reading viewport.
        const last = items.at(-1);
        const lastTop = last.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
        const contentEnd = tail.getBoundingClientRect().top - panel.getBoundingClientRect().top + panel.scrollTop;
        tail.style.height = `${Math.max(0, Math.ceil(lastTop + panel.clientHeight - contentEnd))}px`;
      } else tail.style.height = "";
    };
    const paint = progress => {
      const p = Math.max(0, Math.min(1, progress));
      gsap.set(fill, {scaleY: p, transformOrigin: "top center"});
      items.forEach((item,i) => item.classList.toggle("is-active", offsets[i] <= p * span + 2));
    };
    const update = () => { if (fixed.matches) paint(span ? panel.scrollTop / span : 1); };
    const configure = () => {
      mobileTrigger?.kill(); mobileTrigger = null; measure();
      if (reduced()) { paint(1); return; }
      if (fixed.matches) update();
      else mobileTrigger = ScrollTrigger.create({trigger:nodes[0], start:"center 52%", endTrigger:nodes.at(-1), end:"center 52%", onUpdate:self=>paint(self.progress), onRefresh:self=>{measure();paint(self.progress);}});
    };
    if (!reduced()) {
      gsap.set(items,{autoAlpha:0,y:24});
      gsap.set(base,{scaleY:0,transformOrigin:"top center"});
      const reveal = gsap.timeline({paused:true}).to(items[0],{autoAlpha:1,y:0,duration:.52,ease:"power2.out"},0).to(base,{scaleY:1,duration:.78,ease:"power2.out"},.3).to(items.slice(1),{autoAlpha:1,y:0,duration:.62,stagger:.21,ease:"power2.out"},.5);
      ScrollTrigger.create({trigger:exp,start:"top 65%",onEnter:()=>reveal.play(),onEnterBack:()=>reveal.play()});
      reveal.eventCallback("onComplete",()=>{measure();update();});
    }
    panel.addEventListener("scroll",update,{passive:true});
    fixed.addEventListener("change",configure);
    new ResizeObserver(()=>{measure();update();}).observe(panel);
    ScrollTrigger.addEventListener("refresh",()=>{measure();update();});
    configure();
  }

  // WORKS
const works = document.getElementById("works");
  const worksStage = works?.querySelector(".worksRevealStage");
  const blackout = worksStage?.querySelector(".worksRevealBlack");
  const eclipse = worksStage?.querySelector(".worksEclipse");
  const worksGallery = worksStage?.querySelector(".worksGallery");
  const worksTitle = worksGallery?.querySelector(".sectionTitle");
  const worksHeading = worksTitle?.querySelector("h2");
  const worksChapters = works?.querySelector(".worksChapters");
  const chapterItems = [...(works?.querySelectorAll(".worksChapter") ?? [])];

  
  const prepareNumber = (chapter) => {
    const strokes = [...chapter.querySelectorAll(".worksNumberStroke")];
    strokes.forEach((path) => {
      const len = path.getTotalLength();
      gsap.set(path, { strokeDasharray: len, strokeDashoffset: len });
    });
    return strokes;
  };
  const chapterTimeline = (chapter) => {
    const count = chapter.querySelector(".worksChapterCount");
    const heading = chapter.querySelector(".worksChapterIdentity h3");
    const description = chapter.querySelector(".worksChapterIdentity p");
    const strokes = prepareNumber(chapter);
    gsap.set([heading, description, count].filter(Boolean), { autoAlpha: 0 });
    gsap.set(heading, { x: -38 });
    gsap.set(description, { y: 20 });
    const tl = gsap.timeline({ paused: true });
    if (strokes.length) tl.to(strokes, { strokeDashoffset: 0, duration: 0.84, stagger: 0.10, ease: "power2.inOut" }, 0);
    if (heading) tl.to(heading, { autoAlpha: 1, x: 0, duration: .66, ease: "power3.out" }, .65);
    if (description) tl.to(description, { autoAlpha: 1, y: 0, duration: .52, ease: "power2.out" }, 1.08);
    if (count) tl.to(count, { autoAlpha: 1, duration: .48 }, 1.09);
    return tl;
  };

  let worksReveal = null;
  const desktopWorks = matchMedia("(min-width:1025px) and (pointer:fine) and (prefers-reduced-motion:no-preference)");
  const chapterSequences = [];
  if (works && !reduced()) {
    chapterItems.forEach((chapter,index) => {
      const sequence = chapterTimeline(chapter);
      chapterSequences.push(sequence);
      const cards = [...chapter.querySelectorAll(".worksProject")];
      if (cards.length) {
        gsap.set(cards,{autoAlpha:0,y:40});
        sequence.to(cards,{autoAlpha:1,y:0,duration:.65,stagger:.12,ease:"power3.out"},.70);
      }
      if(index===0) sequence.timeScale(1.45);
      const play = () => {
        if(desktopWorks.matches && !works.classList.contains("is-overview-dark")) return;
        sequence.play();
      };
      ScrollTrigger.create({id:`works-chapter-${index+1}`,trigger:chapter,start:"top 80%",onEnter:play,onEnterBack:play});
      window.addEventListener("portfolio:scroll-restored",()=>{
        if(chapter.getBoundingClientRect().top < innerHeight*.8 && !(index===0 && desktopWorks.matches && works.classList.contains("is-works-entering"))) sequence.progress(1).pause();
      });
      chapter.addEventListener("focusin",()=>{if(!works.classList.contains("is-works-entering")) sequence.progress(1).pause();});
      reducedQuery.addEventListener("change",()=>{if(reduced()) sequence.progress(1).pause();});
    });
  }
  if (worksStage && blackout && eclipse && worksGallery && worksTitle && worksHeading && worksChapters && !reduced()) {
    works.classList.add("is-works-motion");
    const first = chapterItems[0];
    const firstSequence = chapterSequences[0];
    const centerY = .68;
    const orbRadius = () => Math.min(148,Math.max(112,innerWidth*.10));
    const coverRadius = () => Math.ceil(Math.hypot(innerWidth/2,innerHeight*centerY)+90);
    const circle = radius => `circle(${radius}px at 50% ${centerY*100}%)`;
    const titleCentered = () => {
      const scale = Math.min(.52,orbRadius()*1.75/Math.max(worksHeading.offsetWidth,1));
      const left = worksGallery.offsetLeft + worksTitle.offsetLeft;
      const top = worksGallery.offsetTop + worksTitle.offsetTop;
      return {x:worksStage.clientWidth/2-left-worksHeading.offsetWidth*scale/2,y:worksStage.clientHeight*centerY-top-worksHeading.offsetHeight*scale/2,scale};
    };
    let done = false, running = false, callback = null;
    const finish = () => {
      done = true; running = false;
      works.classList.remove("is-works-entering");
      works.classList.add("is-overview-dark");
      gsap.set(blackout,{clipPath:"none"});
      gsap.set(worksTitle,{x:0,y:0,scale:1});
      gsap.set(eclipse,{autoAlpha:0});
      gsap.set(first,{opacity:1});
      first.inert = false;
      // On tall displays the next chapter can already be inside the viewport.
      if (desktopWorks.matches) chapterItems.slice(1).forEach((chapter, i) => {
        if (chapter.getBoundingClientRect().top < innerHeight * .8 && chapter.getBoundingClientRect().bottom > 0) chapterSequences[i+1]?.play();
      });
      window.dispatchEvent(new Event("portfolio:works-revealed"));
      const fn=callback; callback=null; fn?.();
    };
    const reset = () => {
      worksReveal?.kill();
      done=false; running=false;
      works.classList.remove("is-overview-dark");
      gsap.set(blackout,{clipPath:circle(0)});
      gsap.set(worksTitle,{...titleCentered(),transformOrigin:"top left"});
      gsap.set(eclipse,{autoAlpha:0,scale:.7,transformOrigin:"center center"});
      worksTitleSequence?.pause(0);
      firstSequence?.pause(0);
      gsap.set(first,{opacity:desktopWorks.matches?0:1});
      first.inert=desktopWorks.matches;
      if (desktopWorks.matches) { const panel=first.querySelector(".worksFirstScroll"); if(panel) panel.scrollTop=0; }
    };
    const complete = () => {
      worksReveal?.kill();
      worksTitleSequence?.progress(1).pause();
      firstSequence?.progress(1).pause();
      finish();
    };
    const play = (onComplete, replay=false) => {
      if(running) return;
      if(done && !replay) { onComplete?.(); return; }
      reset(); callback=onComplete; running=true;
      works.classList.add("is-works-entering");
      worksReveal=gsap.timeline({onComplete:finish});
      worksReveal.to(blackout,{clipPath:()=>circle(orbRadius()),duration:.42,ease:"power2.out"},0)
        .to(eclipse,{autoAlpha:1,scale:1,duration:.42,ease:"power2.out"},0);
      if(worksTitleSequence) worksReveal.add(worksTitleSequence.timeScale(1.85).paused(false),.43);
      const expandAt=.43+(worksTitleSequence?.totalDuration()||.9)/1.85+.06;
      worksReveal.to(blackout,{clipPath:()=>circle(coverRadius()),duration:.85,ease:"power3.inOut"},expandAt)
        .to(eclipse,{autoAlpha:0,scale:1.3,duration:.65,ease:"power2.in"},expandAt)
        .to(worksTitle,{x:0,y:0,scale:1,duration:.85,ease:"power3.inOut"},expandAt);
      if(desktopWorks.matches && firstSequence) {
        const showAt=expandAt+.85;
        worksReveal.set(blackout,{clipPath:"none"},showAt);
        worksReveal.set(first,{opacity:1},showAt);
        worksReveal.add(firstSequence.paused(false),showAt);
      }
    };
    reset();
    window.__portfolioWorksEntrance={play,complete,prepare:reset,isRunning:()=>running,isDone:()=>done};
    ScrollTrigger.create({id:"works-overview-auto",trigger:worksStage,start:"top 65%",onEnter:()=>{if(!desktopWorks.matches || !window.__portfolioFullPage?.isEntering())play();},onEnterBack:()=>{if(!desktopWorks.matches)play();}});
    window.addEventListener("portfolio:scroll-restored",()=>{if(worksStage.getBoundingClientRect().top<innerHeight*.65)complete();});
    desktopWorks.addEventListener("change",()=>{if(running||done)complete();else reset();});
    window.addEventListener("resize",()=>{if(!running&&!done)gsap.set(worksTitle,titleCentered());});
  }

  if (works && !reduced()) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => entry.target.classList.toggle("is-glow-active", entry.isIntersecting));
    }, { rootMargin: "80px 0px 80px 0px", threshold: .04 });
    works.querySelectorAll(".worksProject").forEach((project) => observer.observe(project));
  }
  
  
  document.querySelectorAll("#work-quickxelpad, #work-referry").forEach((project) => {
    const visualLink = project.querySelector(".worksProjectMedia a[data-works-view-mirror]");
    const viewLink = project.querySelector(".worksProjectActions a.worksAction");
    if (!visualLink || !viewLink) return;
    ["href", "target", "rel"].forEach((attribute) => {
      const value = viewLink.getAttribute(attribute);
      if (value === null) visualLink.removeAttribute(attribute);
      else visualLink.setAttribute(attribute, value);
    });
  });

  

  
  // CONTACT
const contact = document.getElementById("contact");
  if (contact && !reduced()) {
    const card = contact.querySelector(".contactCard");
    const thanks = contact.querySelector(".contactThanks");
    const ready = [...contact.querySelectorAll(".contactReady > *")];
    rise(card, { y: 27, duration: 0.82, start: "top 84%" });
    if (thanks) rise(thanks, { y: 24, duration: 0.95, start: "top 87%" });
    if (ready.length) {
      gsap.set(ready, { autoAlpha: 0, y: 36 });
      const revealReady = gsap.to(ready, {
        paused: true,
        autoAlpha: 1,
        y: 0,
        duration: 0.85,
        stagger: 0.14,
        ease: "power3.out",
      });
      reversible(contact.querySelector(".contactOutro"), "top 84%", revealReady);
    }
  }

  
  const refresh = () => ScrollTrigger.refresh();
  window.addEventListener("portfolio:scroll-restored", () =>
    ScrollTrigger.refresh(true),
  );
  window.addEventListener("load", refresh, { once: true });
  window.addEventListener("pageshow", refresh);
  if (document.fonts?.ready) document.fonts.ready.then(refresh);
  ScrollTrigger.addEventListener("refreshInit", () =>
    titleResizers.forEach((resize) => resize()),
  );

  reducedQuery.addEventListener("change", () => {
    if (!reduced()) return;
    
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    gsap.globalTimeline.getChildren(true, true, true).forEach((tween) => {
      
      if (tween.vars?.scrollTrigger) tween.kill();
    });
    [
      ...document.querySelectorAll(
        ".sectionTitle h2,.aboutPortrait,.aboutPortraitCircle,.aboutPlanetHalo,.aboutOrbit,.aboutLead,.aboutRule,.aboutDescription p,.aboutProfile,.skillsCapabilities .skillsBlockHeading,.skillsCapabilityList li,.vmAboutFact,.skillsTools,.toolsIconItem,.skillsWorkflow .skillsBlockHeading,.workflowList li,.contactCard,.contactThanks,.contactReady > *,.experienceCard,.careerColumn > .experienceBlockTitle,.careerItem,.careerTimelineBase",
      ),
    ].forEach((element) => gsap.set(element, { clearProps: "all" }));
    document.getElementById("about")?.classList.remove("is-about-ambient");
    ["contact"].forEach((id) => {
      const section = document.getElementById(id);
      section?.classList.remove("is-arc-active");
    });
    window.__portfolioWorksEntrance?.complete();
    if (blackout) gsap.set(blackout, { clipPath: "none", clearProps: "transform" });
    if (worksGallery) gsap.set(worksGallery, { clearProps: "all" });
    if (worksTitle) gsap.set(worksTitle, { clearProps: "all" });
    if (eclipse) gsap.set(eclipse, { clearProps: "all" });
    if (worksChapters) gsap.set(worksChapters, { clearProps: "all" });
    document.querySelectorAll("#works .worksChapterHeading *,#works .worksProject").forEach((el) => gsap.set(el, { clearProps: "all" }));
    works?.classList.remove("is-works-motion");
    document.querySelectorAll(".sectionTitleFx").forEach((fx) => fx.remove());
  });
})();
