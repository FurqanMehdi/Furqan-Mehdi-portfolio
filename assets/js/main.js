(() => {
  'use strict';

  const menuButton = document.querySelector('.menu-toggle');
  const primaryNav = document.querySelector('.primary-nav');

  if (menuButton && primaryNav) {
    menuButton.addEventListener('click', () => {
      const isOpen = primaryNav.classList.toggle('is-open');
      menuButton.setAttribute('aria-expanded', String(isOpen));
      menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
    });

    primaryNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        primaryNav.classList.remove('is-open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
      });
    });

    document.addEventListener('click', (event) => {
      if (!primaryNav.contains(event.target) && !menuButton.contains(event.target)) {
        primaryNav.classList.remove('is-open');
        menuButton.setAttribute('aria-expanded', 'false');
        menuButton.setAttribute('aria-label', 'Open navigation');
      }
    });
  }

  // Update footer year automatically.
  document.querySelectorAll('[data-current-year]').forEach((element) => {
    element.textContent = new Date().getFullYear();
  });

  // Animated, accessible project filters. Hidden cards are removed from layout
  // after their exit motion so the stacked GSAP layout can recalculate.
  const filterButtons = document.querySelectorAll('[data-filter]');
  const projectCards = Array.from(document.querySelectorAll('.projects-grid [data-category]'));
  let filterRun = 0;
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const run = ++filterRun;
      const selectedFilter = button.dataset.filter;
      filterButtons.forEach((item) => {
        const active = item === button;
        item.classList.toggle('is-active', active);
        item.setAttribute('aria-pressed', String(active));
      });

      const showCards = projectCards.filter((card) => selectedFilter === 'all' || card.dataset.category === selectedFilter);
      const hideCards = projectCards.filter((card) => !showCards.includes(card));
      const finishLayout = () => {
        if (run !== filterRun) return;
        hideCards.forEach((card) => { card.hidden = true; card.setAttribute('aria-hidden', 'true'); card.inert = true; });
        showCards.forEach((card) => {
          card.hidden = false; card.removeAttribute('aria-hidden'); card.inert = false;
          card.classList.remove('is-filter-enter');
          void card.offsetWidth;
          card.classList.add('is-filter-enter');
        });
        if (window.ScrollTrigger) window.ScrollTrigger.refresh();
      };

      hideCards.forEach((card) => {
        card.classList.remove('is-filter-enter');
        card.setAttribute('aria-hidden', 'true'); card.inert = true;
      });
      showCards.forEach((card) => { card.hidden = false; card.removeAttribute('aria-hidden'); card.inert = false; });

      if (window.gsap && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        window.gsap.to(hideCards.filter((card) => !card.hidden), {
          autoAlpha: 0, y: -12, scale: .985, duration: .2, stagger: .025, ease: 'power1.in',
          onComplete: finishLayout
        });
      } else {
        finishLayout();
      }
    });
  });

  // Accessible lightbox for original Upwork feedback screenshots.
  const modal = document.getElementById('image-modal');
  const modalImage = document.getElementById('modal-image');
  const closeModalButton = modal?.querySelector('.modal-close');
  let lastFocusedElement = null;

  const closeModal = () => {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    if (modalImage) {
      modalImage.src = '';
      modalImage.alt = '';
    }
    document.body.style.overflow = '';
    lastFocusedElement?.focus();
  };

  document.querySelectorAll('[data-image]').forEach((button) => {
    button.addEventListener('click', () => {
      if (!modal || !modalImage) return;
      lastFocusedElement = button;
      modalImage.src = button.dataset.image;
      modalImage.alt = button.dataset.alt || 'Original client feedback screenshot';
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
      closeModalButton?.focus();
    });
  });

  closeModalButton?.addEventListener('click', closeModal);
  modal?.addEventListener('click', (event) => {
    if (event.target === modal) closeModal();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') closeModal();
    if (event.key === 'Tab' && modal?.classList.contains('is-open')) {
      const focusable = [closeModalButton].filter(Boolean);
      if (focusable.length === 1) {
        event.preventDefault();
        closeModalButton.focus();
      }
    }
  });

  // WhatsApp enquiry forms: open a prepared message to the supplied number.
  // The visitor must press Send in WhatsApp; this static site does not transmit or store form data.
  const enquiryForms = document.querySelectorAll('[data-enquiry-form]');
  const whatsappNumber = '923213236799';

  enquiryForms.forEach((enquiryForm) => {
    const formNote = enquiryForm.querySelector('[data-form-note]');
    enquiryForm.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!enquiryForm.reportValidity()) return;

      const formData = new FormData(enquiryForm);
      const selectedServices = formData.getAll('service');
      const name = String(formData.get('name') || '').trim();
      const email = String(formData.get('email') || '').trim();
      const url = String(formData.get('url') || '').trim() || 'Not provided';
      const appType = String(formData.get('appType') || 'Not specified');
      const timeline = String(formData.get('timeline') || 'Flexible / to be discussed');
      const details = String(formData.get('details') || '').trim();

      const message = [
        'Hello Furqan,',
        '',
        'I would like to discuss a QA project or opportunity.',
        '',
        `Name: ${name}`,
        `Email: ${email}`,
        `Website / application: ${url}`,
        `Application type: ${appType}`,
        `Services required: ${selectedServices.length ? selectedServices.join(', ') : 'To be discussed'}`,
        `Expected timeline: ${timeline}`,
        '',
        'Details:',
        details,
      ].join('\n');

      const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(message)}`;
      if (formNote) {
        formNote.textContent = 'WhatsApp is opening with your message prepared. Please review it and press Send to deliver your enquiry.';
      }

      const newWindow = window.open(whatsappUrl, '_blank');
      if (newWindow) {
        newWindow.opener = null;
      } else {
        window.location.assign(whatsappUrl);
      }
    });
  });

  // Site-wide GSAP motion system: hero choreography, section reveals and stacked projects.
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (window.gsap && !prefersReducedMotion) {
    const gsap = window.gsap;
    if (window.ScrollTrigger) gsap.registerPlugin(window.ScrollTrigger);

    // Small, consistent entrance for the navigation on both pages.
    gsap.from('.site-header .brand, .site-header .primary-nav > *', {
      y: -12, autoAlpha: 0, duration: .55, stagger: .055, ease: 'power2.out', delay: .08
    });

    const homeHero = document.querySelector('.home-page .hero');
    if (homeHero) {
      // Hero content drops gently from above into its final layout on page load.
      const heroTimeline = gsap.timeline({ defaults: { ease: 'power3.out' } });
      heroTimeline
        .from('.home-page .hero .eyebrow', { y: -34, autoAlpha: 0, duration: .58 })
        .from('.home-page .hero-kicker', { y: -28, autoAlpha: 0, duration: .48 }, '-=.28')
        .from('.home-page .hero h1', { y: -54, autoAlpha: 0, duration: .82, ease: 'power3.out' }, '-=.22')
        .from('.home-page .hero h2, .home-page .hero-description', { y: -30, autoAlpha: 0, duration: .58, stagger: .11 }, '-=.38')
        .from('.home-page .hero-actions .btn', { y: -22, autoAlpha: 0, duration: .46, stagger: .1 }, '-=.28')
        .from('.home-page .hero-meta', { y: -18, autoAlpha: 0, duration: .44 }, '-=.2');

      const portrait = homeHero.querySelector('.hero-visual');
      if (portrait && getComputedStyle(portrait).display !== 'none') {
        gsap.from(portrait, { y: -62, autoAlpha: 0, duration: 1.05, ease: 'power3.out', delay: .18 });
        gsap.from('.home-page .hero-photo-img', { y: -42, scale: .97, duration: 1.12, ease: 'power3.out', delay: .3 });
        gsap.from('.home-page .hero-photo-caption', { y: -20, autoAlpha: 0, duration: .58, delay: .7 });
      }
      gsap.from('.home-page .hero-bottom, .home-page .intro-strip', { y: -20, autoAlpha: 0, duration: .62, delay: .52 });
      if (window.ScrollTrigger && portrait && getComputedStyle(portrait).display !== 'none') {
        gsap.to('.home-page .hero-photo-img', {
          y: -12, ease: 'none', scrollTrigger: { trigger: homeHero, start: 'top top', end: 'bottom top', scrub: .8 }
        });
      }
    }

    const servicesHero = document.querySelector('.services-hero');
    if (servicesHero) {
      gsap.from(servicesHero.querySelectorAll('.eyebrow, h1, .hero-description, .hero-actions, .services-trust-line'), {
        y: 24, autoAlpha: 0, duration: .62, stagger: .11, ease: 'power3.out'
      });
    }

    if (window.ScrollTrigger) {
      // Animate every major section as it enters, with staggered child content.
      gsap.utils.toArray('main > .section, main > section').forEach((section) => {
        const heading = section.querySelector('.section-heading, .enquiry-intro, .custom-service-copy, .about-copy');
        if (heading) {
          gsap.from(heading, {
            y: 34, autoAlpha: 0, duration: .72, ease: 'power2.out',
            scrollTrigger: { trigger: heading, start: 'top 86%', once: true }
          });
        }
      });

      const revealSelector = '.timeline-card, .skill-card, .proof-card, .review-card, .service-card, .education-card, .about-photo, .enquiry-form, .process-grid article, .service-detail-card, .custom-service-visual';
      gsap.utils.toArray(revealSelector).forEach((element) => {
        gsap.from(element, {
          y: 30, autoAlpha: 0, duration: .65, ease: 'power2.out',
          scrollTrigger: { trigger: element, start: 'top 90%', once: true }
        });
      });

      // Project cards form a vertical sticky stack. Each incoming card gently
      // compresses the card beneath it, creating a clear scroll-led sequence.
      const projectCardsForStack = gsap.utils.toArray('.projects-grid .project-card');
      projectCardsForStack.forEach((card, index) => {
        gsap.from(card, {
          y: 58, autoAlpha: 0, duration: .72, ease: 'power2.out',
          scrollTrigger: { trigger: card, start: 'top 88%', once: true }
        });
        const nextCard = projectCardsForStack[index + 1];
        if (nextCard) {
          gsap.to(card, {
            scale: .965, y: -16, transformOrigin: 'center top', ease: 'none',
            scrollTrigger: { trigger: nextCard, start: 'top 82%', end: 'top 28%', scrub: .7 }
          });
        }
      });
    }
  }

  // Refresh ScrollTrigger after fonts and local images settle, preventing late layout shifts.
  if (window.gsap && window.ScrollTrigger && !prefersReducedMotion) {
    const refreshMotionLayout = () => window.ScrollTrigger.refresh();
    window.addEventListener('load', refreshMotionLayout, { once: true });
    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(refreshMotionLayout).catch(() => {});
    }
    document.querySelectorAll('img').forEach((image) => {
      if (!image.complete) image.addEventListener('load', refreshMotionLayout, { once: true });
    });
  }

  // Subtle reveal animation. Content remains visible if JavaScript is unavailable.
  const revealItems = document.querySelectorAll(
    '.section-heading, .timeline-card, .skill-card, .project-card, .proof-card, .review-card, .service-card, .education-card, .about-photo, .enquiry-form, .process-grid article, .service-detail-card, .custom-service-visual'
  );
  if ('IntersectionObserver' in window && !(window.gsap && !prefersReducedMotion)) {
    revealItems.forEach((item) => item.classList.add('reveal-ready'));
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08 });
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add('is-visible'));
  }

})();
