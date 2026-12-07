/* Draft 03 — accessible publishing disclosure and channel marquee. */
(() => {
  const button = document.querySelector('.vmPublishingToggle');
  const panel = document.getElementById('publishingIcons');
  const pause = document.querySelector('.vmChannelPause');
  const channels = document.querySelector('.vmCommerceChannels');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let animation;
  if (button && panel) button.addEventListener('click', () => {
    const open = button.getAttribute('aria-expanded') !== 'true';
    button.setAttribute('aria-expanded', String(open));
    animation?.kill();
    const height = panel.hidden ? 0 : panel.getBoundingClientRect().height;
    panel.hidden = false;
    panel.inert = !open;
    const finish = () => {
      panel.hidden = !open; panel.style.height = ''; panel.style.overflow = '';
      window.ScrollTrigger?.refresh();
    };
    if (reduced.matches || !window.gsap) { finish(); return; }
    panel.style.overflow = 'hidden';
    animation = gsap.fromTo(panel, {height}, {height: open ? panel.scrollHeight : 0, duration: .32, ease:'power2.inOut', onComplete: finish});
    if (open) gsap.fromTo(panel.querySelectorAll('.toolsIconItem'), {opacity:0,y:8}, {opacity:1,y:0,duration:.3,stagger:.035,clearProps:'opacity,transform'});
  });
  if (pause && channels) {
    pause.addEventListener('click', () => {
      const stopped = pause.getAttribute('aria-pressed') !== 'true';
      pause.setAttribute('aria-pressed', String(stopped));
      pause.setAttribute('aria-label', stopped ? '판매채널 흐름 재생' : '판매채널 흐름 일시 정지');
      pause.textContent = stopped ? '▷' : 'Ⅱ';
      channels.classList.toggle('is-paused', stopped);
    });
    const visibility = new IntersectionObserver(([entry]) => channels.classList.toggle('is-visible', entry.isIntersecting), {threshold:.1});
    visibility.observe(channels);
  }
})();
