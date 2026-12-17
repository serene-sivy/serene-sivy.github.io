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

  /* Publications: selected or all. */
  const pubs = document.querySelector('.pubs');
  const filter = document.querySelector('.switch');
  if (pubs && filter) {
    filter.hidden = false;
    const buttons = [...filter.querySelectorAll('button')];
    buttons.forEach((button) => {
      button.addEventListener('click', () => {
        pubs.dataset.filter = button.dataset.filter;
        buttons.forEach((other) => other.setAttribute('aria-pressed', String(other === button)));
      });
    });
  }
})();
