(function () {
/**
 * Scroll-triggered and load animations (Framer Motion–style).
 * Add .animate-on-scroll + data-animate="fadeInUp" (or fadeIn, slideLeft, slideRight, scaleIn).
 * Optional: data-delay="0.2" for stagger. JS adds .in-view when element enters viewport.
 * For above-the-fold content use .animate-now + data-animate; .played is added after a tick.
 */
function initAnimations() {
  const scrollElements = document.querySelectorAll('.animate-on-scroll');
  const nowElements = document.querySelectorAll('.animate-now');

  // Apply data-delay as CSS var for animation-delay
  function applyDelay(el) {
    const delay = el.getAttribute('data-delay');
    if (delay != null) el.style.setProperty('--delay', delay);
  }

  scrollElements.forEach(applyDelay);
  nowElements.forEach(applyDelay);

  // Run "animate now" (hero, etc.) after a short tick
  requestAnimationFrame(() => {
    nowElements.forEach((el) => el.classList.add('played'));
  });

  // Intersection Observer for scroll-triggered animations (once)
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');
        }
      });
    },
    {
      threshold: 0.1,
      rootMargin: '0px 0px -40px 0px',
    }
  );

  scrollElements.forEach((el) => observer.observe(el));
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAnimations);
} else {
  initAnimations();
}

})();
(function () {
/**
 * Portfolio mobile navigation toggle + smooth scroll helpers.
 */
function initNav() {
  const toggleBtn = document.querySelector('[data-mobile-menu-toggle]');
  const panel = document.querySelector('[data-mobile-menu-panel]');
  if (!toggleBtn || !panel) return;

  const iconOpen = toggleBtn.querySelector('[data-mobile-menu-icon="open"]');
  const iconClose = toggleBtn.querySelector('[data-mobile-menu-icon="close"]');
  const closeLinks = panel.querySelectorAll('[data-mobile-menu-close]');

  function setMenuOpen(isOpen) {
    toggleBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    panel.classList.toggle('hidden', !isOpen);

    if (iconOpen) iconOpen.classList.toggle('hidden', isOpen);
    if (iconClose) iconClose.classList.toggle('hidden', !isOpen);

    document.body.classList.toggle('overflow-hidden', isOpen);
  }

  toggleBtn.addEventListener('click', () => {
    const isOpen = toggleBtn.getAttribute('aria-expanded') === 'true';
    setMenuOpen(!isOpen);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toggleBtn.getAttribute('aria-expanded') === 'true') {
      setMenuOpen(false);
    }
  });

  closeLinks.forEach((link) => {
    link.addEventListener('click', () => setMenuOpen(false));
  });

  function getHashTarget(href) {
    if (!href) return null;

    const hash = href.startsWith('#') ? href : new URL(href, document.baseURI).hash;
    if (!hash) return null;

    return document.querySelector(hash);
  }

  document.querySelectorAll('[data-nav-link]').forEach((link) => {
    link.addEventListener('click', (e) => {
      const href = link.getAttribute('href');
      const target = getHashTarget(href);
      if (!target) return;

      e.preventDefault();
      setMenuOpen(false);
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });

      const hash = href.startsWith('#') ? href : new URL(href, document.baseURI).hash;
      history.replaceState(null, '', hash || href);
    });
  });
}

function init() {
  initNav();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

})();
(function () {
/**
 * Touch-friendly identity flip card (tap to toggle on coarse pointers).
 */
function initFlipCards() {
  const cards = document.querySelectorAll('[data-identity-flip-card]');
  if (!cards.length) return;

  const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;

  cards.forEach((card) => {
    const toggle = () => {
      const isFlipped = card.classList.toggle('is-flipped');
      card.setAttribute('aria-pressed', isFlipped ? 'true' : 'false');
    };

    card.addEventListener('click', () => {
      if (!canHover) toggle();
    });

    card.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        toggle();
      }
    });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initFlipCards);
} else {
  initFlipCards();
}

})();
(function () {
function initHeroSlider() {
    document.querySelectorAll('[data-hero-slider]').forEach((root) => {
        const slides = Array.from(root.querySelectorAll('[data-hero-slide]'));

        if (slides.length <= 1) {
            return;
        }

        let index = 0;
        const intervalMs = 5000;

        const goTo = (nextIndex) => {
            slides[index].classList.remove('opacity-100');
            slides[index].classList.add('opacity-0');

            index = (nextIndex + slides.length) % slides.length;

            slides[index].classList.remove('opacity-0');
            slides[index].classList.add('opacity-100');
        };

        setInterval(() => goTo(index + 1), intervalMs);
    });
}

document.addEventListener('DOMContentLoaded', initHeroSlider);

})();
(function () {
function initProjectSliders() {
    document.querySelectorAll('[data-project-slider]').forEach((root) => {
        const track = root.querySelector('[data-slider-track]');
        const slides = Array.from(root.querySelectorAll('[data-slider-slide]'));
        const prevBtn = root.querySelector('[data-slider-prev]');
        const nextBtn = root.querySelector('[data-slider-next]');
        const dots = Array.from(root.querySelectorAll('[data-slider-dot]'));
        const counter = root.querySelector('[data-slider-counter]');

        if (!track || slides.length === 0) {
            return;
        }

        let index = 0;
        let touchStartX = 0;

        const goTo = (nextIndex) => {
            index = (nextIndex + slides.length) % slides.length;
            track.style.transform = `translateX(-${index * 100}%)`;

            dots.forEach((dot, dotIndex) => {
                dot.classList.toggle('bg-blue-400', dotIndex === index);
                dot.classList.toggle('bg-white/30', dotIndex !== index);
                dot.setAttribute('aria-selected', dotIndex === index ? 'true' : 'false');
            });

            if (counter) {
                counter.textContent = `${index + 1} / ${slides.length}`;
            }
        };

        prevBtn?.addEventListener('click', () => goTo(index - 1));
        nextBtn?.addEventListener('click', () => goTo(index + 1));

        dots.forEach((dot, dotIndex) => {
            dot.addEventListener('click', () => goTo(dotIndex));
        });

        root.addEventListener('keydown', (event) => {
            if (event.key === 'ArrowLeft') {
                goTo(index - 1);
            }

            if (event.key === 'ArrowRight') {
                goTo(index + 1);
            }
        });

        root.addEventListener(
            'touchstart',
            (event) => {
                touchStartX = event.changedTouches[0].screenX;
            },
            { passive: true }
        );

        root.addEventListener(
            'touchend',
            (event) => {
                const delta = event.changedTouches[0].screenX - touchStartX;

                if (Math.abs(delta) < 40) {
                    return;
                }

                goTo(delta > 0 ? index - 1 : index + 1);
            },
            { passive: true }
        );

        goTo(0);
    });
}

document.addEventListener('DOMContentLoaded', initProjectSliders);

})();
