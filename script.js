/**
 * HAMONITE — Atelier de Forgeron-Coutelier & Ferronnerie d'Art (Annecy)
 * Script Vanilla ES6+ : Header, Parallaxe discret, Menu mobile, Scroll Reveal,
 * Filtres galerie, Lightbox dynamique & Validation du formulaire
 */

(() => {
  'use strict';

  // Active les transitions d'apparition CSS uniquement lorsque JS est exécuté
  document.documentElement.classList.add('js-enabled');

  const prefersReducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let prefersReducedMotion = prefersReducedMotionQuery.matches;

  if (typeof prefersReducedMotionQuery.addEventListener === 'function') {
    prefersReducedMotionQuery.addEventListener('change', (e) => {
      prefersReducedMotion = e.matches;
      applyHeroParallax();
    });
  }

  /* =========================================================================
     1. HEADER QUI S'ASSOMBRIT AU DÉFILEMENT + LÉGÈRE PROFONDEUR SUR .hero-img
     ========================================================================= */
  const header = document.getElementById('site-header');
  const heroImg = document.querySelector('.hero-img');
  const navLinks = Array.from(document.querySelectorAll('.nav-link'));
  const sections = navLinks
    .map((link) => {
      const id = link.getAttribute('href');
      return id && id.startsWith('#') ? document.querySelector(id) : null;
    })
    .filter(Boolean);

  let parallaxTicking = false;

  function applyHeroParallax() {
    parallaxTicking = false;
    if (!heroImg) return;

    if (prefersReducedMotion || window.innerWidth < 920) {
      heroImg.style.transform = '';
      return;
    }

    // Translation verticale discrète plafonnée à 24 px
    const offset = Math.min(24, Math.max(0, window.scrollY * 0.04));
    heroImg.style.transform = `translate3d(0, ${offset.toFixed(1)}px, 0)`;
  }

  const onScroll = () => {
    if (header) {
      header.classList.toggle('is-scrolled', window.scrollY > 24);
    }

    if (heroImg && !parallaxTicking) {
      parallaxTicking = true;
      window.requestAnimationFrame(applyHeroParallax);
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', applyHeroParallax, { passive: true });
  onScroll();
  applyHeroParallax();

  if ('IntersectionObserver' in window && sections.length > 0) {
    const spyObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const activeId = `#${entry.target.id}`;
            navLinks.forEach((link) => {
              link.classList.toggle('is-active', link.getAttribute('href') === activeId);
            });
          }
        });
      },
      { rootMargin: '-38% 0px -52% 0px', threshold: 0 }
    );

    sections.forEach((section) => spyObserver.observe(section));
  }

  /* =========================================================================
     2. MENU MOBILE ACCESSIBLE + FERMETURE AUTOMATIQUE
     ========================================================================= */
  const burgerBtn = document.getElementById('burger-btn');
  const mainNav = document.getElementById('main-nav');

  const setMenuOpen = (open) => {
    if (!burgerBtn || !mainNav) return;
    burgerBtn.setAttribute('aria-expanded', String(open));
    burgerBtn.setAttribute(
      'aria-label',
      open ? 'Fermer le menu de navigation' : 'Ouvrir le menu de navigation'
    );
    mainNav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  };

  if (burgerBtn && mainNav) {
    burgerBtn.addEventListener('click', () => {
      const isOpen = burgerBtn.getAttribute('aria-expanded') === 'true';
      setMenuOpen(!isOpen);
    });

    mainNav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        setMenuOpen(false);
      });
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth >= 920 && burgerBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
      }
    });
  }

  /* =========================================================================
     3. APPARITION DOUCE DES SECTIONS AU SCROLL (IntersectionObserver)
     ========================================================================= */
  const revealElements = Array.from(document.querySelectorAll('.reveal'));

  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else {
    document.querySelectorAll('.services-grid, .testimonials-grid').forEach((grid) => {
      Array.from(grid.children).forEach((item, index) => {
        item.style.transitionDelay = `${(index % 3) * 75}ms`;
      });
    });

    document.querySelectorAll('.gallery-grid').forEach((grid) => {
      Array.from(grid.children).forEach((item, index) => {
        // Pièce 0 en vedette pleine largeur, puis paires sur 2 colonnes
        const delay = index === 0 ? 0 : ((index - 1) % 2) * 75;
        item.style.transitionDelay = `${delay}ms`;
      });
    });

    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -36px 0px' }
    );

    revealElements.forEach((el) => revealObserver.observe(el));
  }

  /* =========================================================================
     4. PRÉ-SÉLECTION DU PROJET DEPUIS LES RANGÉES SAVOIR-FAIRE
     ========================================================================= */
  const projectSelect = document.getElementById('projet');

  document.querySelectorAll('[data-project]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetProject = trigger.getAttribute('data-project');
      if (projectSelect && targetProject) {
        projectSelect.value = targetProject;
        projectSelect.dispatchEvent(new Event('change', { bubbles: true }));
      }
    });
  });

  /* =========================================================================
     5. FILTRAGE DOUX DE LA GALERIE & LIGHTBOX DYNAMIQUE
     ========================================================================= */
  const galleryGrid = document.getElementById('gallery-grid');
  const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
  const galleryItems = Array.from(document.querySelectorAll('.gallery-item'));
  const galleryTriggers = Array.from(document.querySelectorAll('.gallery-trigger'));

  let activeFilter = 'all';
  let filterTimer = null;

  const applyFilterToDOM = (filterValue) => {
    if (galleryGrid) {
      galleryGrid.setAttribute('data-active-filter', filterValue);
    }

    galleryItems.forEach((item) => {
      const category = item.getAttribute('data-category');
      const matches = filterValue === 'all' || category === filterValue;
      item.hidden = !matches;
      if (matches) {
        item.style.transitionDelay = '0ms';
        item.classList.add('is-visible');
      }
    });
  };

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextFilter = btn.getAttribute('data-filter') || 'all';
      if (nextFilter === activeFilter) return;
      activeFilter = nextFilter;

      filterButtons.forEach((b) => {
        const isCurrent = b === btn;
        b.classList.toggle('is-active', isCurrent);
        b.setAttribute('aria-pressed', String(isCurrent));
      });

      if (filterTimer) {
        window.clearTimeout(filterTimer);
        filterTimer = null;
      }

      if (!galleryGrid || prefersReducedMotion) {
        applyFilterToDOM(nextFilter);
        return;
      }

      galleryGrid.classList.add('is-filtering');
      filterTimer = window.setTimeout(() => {
        applyFilterToDOM(nextFilter);
        window.requestAnimationFrame(() => {
          galleryGrid.classList.remove('is-filtering');
        });
      }, 170);
    });
  });

  // Lightbox : ne parcourt que les pièces visibles dans le filtre actif
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxTitle = document.getElementById('lightbox-title');
  const lightboxCaption = document.getElementById('lightbox-caption');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxClose = document.getElementById('lightbox-close');
  const lightboxPrev = document.getElementById('lightbox-prev');
  const lightboxNext = document.getElementById('lightbox-next');

  let currentSlideIndex = 0;
  let lastFocusedTrigger = null;

  const getVisibleTriggers = () =>
    galleryTriggers.filter((trigger) => {
      const item = trigger.closest('.gallery-item');
      return !item || !item.hidden;
    });

  const renderSlide = (index) => {
    const visibleTriggers = getVisibleTriggers();
    if (!visibleTriggers.length || !lightboxImg) return;

    currentSlideIndex = (index + visibleTriggers.length) % visibleTriggers.length;
    const trigger = visibleTriggers[currentSlideIndex];
    const thumbImg = trigger.querySelector('img');

    const src = trigger.getAttribute('data-src') || '';
    const title = trigger.getAttribute('data-title') || '';
    const caption = trigger.getAttribute('data-caption') || '';
    const alt = thumbImg ? thumbImg.getAttribute('alt') || title : title;

    lightboxImg.src = src;
    lightboxImg.alt = alt;
    if (lightboxTitle) lightboxTitle.textContent = title;
    if (lightboxCaption) lightboxCaption.textContent = caption;
    if (lightboxCounter) {
      lightboxCounter.textContent = `${currentSlideIndex + 1} / ${visibleTriggers.length}`;
    }

    const hideNav = visibleTriggers.length <= 1;
    if (lightboxPrev) lightboxPrev.hidden = hideNav;
    if (lightboxNext) lightboxNext.hidden = hideNav;
  };

  const openLightbox = (triggerEl) => {
    if (!lightbox) return;
    const visibleTriggers = getVisibleTriggers();
    const startIndex = Math.max(0, visibleTriggers.indexOf(triggerEl));

    lastFocusedTrigger = triggerEl || document.activeElement;
    renderSlide(startIndex);

    lightbox.hidden = false;
    lightbox.setAttribute('aria-hidden', 'false');
    document.body.classList.add('lightbox-open');

    window.requestAnimationFrame(() => {
      lightbox.classList.add('is-visible');
      if (lightboxClose) lightboxClose.focus();
    });
  };

  const closeLightbox = () => {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove('is-visible');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('lightbox-open');

    window.setTimeout(() => {
      lightbox.hidden = true;
      if (lightboxImg) lightboxImg.src = '';
      if (lastFocusedTrigger && typeof lastFocusedTrigger.focus === 'function') {
        lastFocusedTrigger.focus();
      }
    }, 220);
  };

  galleryTriggers.forEach((trigger) => {
    trigger.addEventListener('click', () => openLightbox(trigger));
  });

  if (lightboxClose) {
    lightboxClose.addEventListener('click', closeLightbox);
  }

  if (lightboxPrev) {
    lightboxPrev.addEventListener('click', () => renderSlide(currentSlideIndex - 1));
  }

  if (lightboxNext) {
    lightboxNext.addEventListener('click', () => renderSlide(currentSlideIndex + 1));
  }

  if (lightbox) {
    lightbox.addEventListener('click', (event) => {
      const clickedInsideFigure = event.target.closest('.lightbox-figure');
      const clickedNavOrClose = event.target.closest('.lightbox-nav, .lightbox-close');
      if (!clickedInsideFigure && !clickedNavOrClose) {
        closeLightbox();
      }
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      if (lightbox && !lightbox.hidden) {
        event.preventDefault();
        closeLightbox();
        return;
      }
      if (burgerBtn && burgerBtn.getAttribute('aria-expanded') === 'true') {
        setMenuOpen(false);
        burgerBtn.focus();
      }
    }

    if (lightbox && !lightbox.hidden) {
      if (event.key === 'ArrowLeft') {
        event.preventDefault();
        renderSlide(currentSlideIndex - 1);
      } else if (event.key === 'ArrowRight') {
        event.preventDefault();
        renderSlide(currentSlideIndex + 1);
      }
    }
  });

  /* =========================================================================
     6. VALIDATION PROPRE DU FORMULAIRE DE CONTACT & CONFIRMATION
     ========================================================================= */
  const contactForm = document.getElementById('contact-form');
  const confirmationBox = document.getElementById('form-confirmation');
  const confirmationText = document.getElementById('confirmation-text');
  const resetFormBtn = document.getElementById('reset-form-btn');

  if (contactForm) {
    const fields = {
      nom: {
        input: document.getElementById('nom'),
        error: document.getElementById('error-nom'),
        validate: (val) => {
          if (!val.trim()) return 'Veuillez indiquer votre nom.';
          if (val.trim().length < 2) return 'Le nom doit contenir au moins 2 caractères.';
          return '';
        },
      },
      email: {
        input: document.getElementById('email'),
        error: document.getElementById('error-email'),
        validate: (val) => {
          if (!val.trim()) return 'Veuillez renseigner votre adresse e-mail.';
          const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
          if (!emailRegex.test(val.trim())) {
            return 'Veuillez saisir une adresse e-mail valide (ex. nom@domaine.fr).';
          }
          return '';
        },
      },
      projet: {
        input: document.getElementById('projet'),
        error: document.getElementById('error-projet'),
        validate: (val) => {
          if (!val) return 'Veuillez sélectionner la nature de votre projet.';
          return '';
        },
      },
      message: {
        input: document.getElementById('message'),
        error: document.getElementById('error-message'),
        validate: (val) => {
          if (!val.trim()) return 'Veuillez décrire brièvement votre demande.';
          if (val.trim().length < 15) {
            return 'Merci de préciser votre projet en au moins 15 caractères.';
          }
          return '';
        },
      },
    };

    let hasSubmittedOnce = false;

    const validateSingleField = (key) => {
      const field = fields[key];
      if (!field || !field.input || !field.error) return true;
      const message = field.validate(field.input.value);
      const wrapper = field.input.closest('.form-field');

      field.error.textContent = message;
      field.input.setAttribute('aria-invalid', message ? 'true' : 'false');
      if (wrapper) {
        wrapper.classList.toggle('has-error', Boolean(message));
      }
      return !message;
    };

    Object.keys(fields).forEach((key) => {
      const { input } = fields[key];
      if (!input) return;
      const eventType = input.tagName === 'SELECT' ? 'change' : 'input';
      input.addEventListener(eventType, () => {
        if (hasSubmittedOnce || input.getAttribute('aria-invalid') === 'true') {
          validateSingleField(key);
        }
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      hasSubmittedOnce = true;

      let firstInvalidInput = null;
      let isFormValid = true;

      Object.keys(fields).forEach((key) => {
        const valid = validateSingleField(key);
        if (!valid) {
          isFormValid = false;
          if (!firstInvalidInput) {
            firstInvalidInput = fields[key].input;
          }
        }
      });

      if (!isFormValid) {
        if (firstInvalidInput) firstInvalidInput.focus();
        return;
      }

      const fullName = fields.nom.input.value.trim();
      const firstName = fullName.split(/\s+/)[0];
      const chosenProject = fields.projet.input.value;

      if (confirmationText) {
        confirmationText.textContent = `Merci ${firstName}. Votre message concernant « ${chosenProject} » a bien été enregistré. Julien Moreau vous répondra personnellement sous 48 heures ouvrées pour échanger sur votre projet.`;
      }

      contactForm.hidden = true;
      if (confirmationBox) {
        confirmationBox.hidden = false;
      }
    });

    if (resetFormBtn) {
      resetFormBtn.addEventListener('click', () => {
        contactForm.reset();
        hasSubmittedOnce = false;

        Object.keys(fields).forEach((key) => {
          const { input, error } = fields[key];
          if (!input || !error) return;
          error.textContent = '';
          input.removeAttribute('aria-invalid');
          const wrapper = input.closest('.form-field');
          if (wrapper) wrapper.classList.remove('has-error');
        });

        if (confirmationBox) confirmationBox.hidden = true;
        contactForm.hidden = false;
        if (fields.nom.input) fields.nom.input.focus();
      });
    }
  }
})();
