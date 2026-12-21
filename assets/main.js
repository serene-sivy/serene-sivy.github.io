(() => {
  const hasObserver = 'IntersectionObserver' in window;

  /* Hairline under the top bar once the page has scrolled. */
  const topbar = document.querySelector('.topbar');
  const onScroll = () => topbar.classList.toggle('is-stuck', window.scrollY > 8);
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* Sections fade in as they arrive. */
  const blocks = [...document.querySelectorAll('.block')];
  if (hasObserver) {
    const reveal = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('is-in');
          reveal.unobserve(entry.target);
        });
      },
      { rootMargin: '0px 0px -6% 0px' }
    );
    blocks.forEach((block) => reveal.observe(block));
  } else {
    blocks.forEach((block) => block.classList.add('is-in'));
  }

  /* Current section in the nav. */
  const navLinks = [...document.querySelectorAll('.topnav a')];
  if (hasObserver) {
    const spy = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          navLinks.forEach((link) => {
            link.classList.toggle('is-current', link.getAttribute('href') === `#${entry.target.id}`);
          });
        });
      },
      { rootMargin: '-30% 0px -65% 0px' }
    );
    blocks.forEach((block) => spy.observe(block));
  }

  /* Glow: one blob eases toward the pointer while the top of the page is in view. */
  const glow = document.querySelector('.glow');
  const follower = glow && glow.querySelector('.glow-c');
  const drift = glow && glow.querySelector('span');
  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (follower && drift && canHover && !calm) {
    let x = 0;
    let y = 0;
    let tx = 0;
    let ty = 0;
    let frame = 0;
    let placed = false;
    let limit = glow.offsetHeight - 320;
    window.addEventListener('resize', () => {
      limit = glow.offsetHeight - 320;
    });
    const step = () => {
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      follower.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      const px = (x - window.innerWidth / 2) * -0.035;
      const py = (y - 320) * -0.035;
      drift.style.transform = `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`;
      frame = Math.abs(tx - x) + Math.abs(ty - y) > 0.4 ? requestAnimationFrame(step) : 0;
    };
    window.addEventListener(
      'pointermove',
      (event) => {
        const pageY = event.clientY + window.scrollY + 64;
        if (pageY > limit + 200) {
          glow.classList.remove('is-live');
          return;
        }
        tx = event.clientX;
        ty = Math.min(pageY, limit);
        if (!placed) {
          x = tx;
          y = ty;
          placed = true;
        }
        glow.classList.add('is-live');
        if (!frame) frame = requestAnimationFrame(step);
      },
      { passive: true }
    );
    document.documentElement.addEventListener('pointerleave', () => glow.classList.remove('is-live'));
  }

  /* Rest the glow animation while it is scrolled out of view. */
  if (glow && hasObserver) {
    new IntersectionObserver((entries) => {
      glow.classList.toggle('is-paused', !entries[0].isIntersecting);
    }).observe(glow);
  }

  /* Light and dark mode. The initial theme is set inline in the page head. */
  const root = document.documentElement;
  const toggle = document.querySelector('.theme-toggle');
  if (toggle) {
    let fade = 0;
    toggle.addEventListener('click', () => {
      const next = root.dataset.theme === 'dark' ? 'light' : 'dark';
      root.classList.add('theme-fade');
      root.dataset.theme = next;
      try {
        localStorage.setItem('theme', next);
      } catch (error) {
        /* Storage can be unavailable in private windows; the choice then lasts for this page only. */
      }
      clearTimeout(fade);
      fade = setTimeout(() => root.classList.remove('theme-fade'), 400);
    });
  }
})();
