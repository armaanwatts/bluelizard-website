/* =========================================================
   BlueLizard — interactions
   ========================================================= */
(function () {
  'use strict';

  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Current year ---------- */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  /* ---------- Header state ---------- */
  const header = $('#siteHeader');
  const setHeaderState = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 16);
  };
  setHeaderState();
  window.addEventListener('scroll', setHeaderState, { passive: true });

  /* ---------- Mobile drawer ---------- */
  const drawer = $('#mobileDrawer');
  const navToggle = $('.nav-toggle');
  const drawerClose = $('.drawer-close');
  if (drawer && navToggle) {
    const openDrawer = () => {
      drawer.classList.add('is-open');
      drawer.setAttribute('aria-hidden', 'false');
      navToggle.setAttribute('aria-expanded', 'true');
      navToggle.setAttribute('aria-label', 'Close menu');
      document.body.classList.add('drawer-open');
      if (drawerClose) drawerClose.focus();
    };
    const closeDrawer = (returnFocus = true) => {
      drawer.classList.remove('is-open');
      drawer.setAttribute('aria-hidden', 'true');
      navToggle.setAttribute('aria-expanded', 'false');
      navToggle.setAttribute('aria-label', 'Open menu');
      document.body.classList.remove('drawer-open');
      if (returnFocus) navToggle.focus();
    };
    navToggle.addEventListener('click', () => {
      if (drawer.classList.contains('is-open')) closeDrawer();
      else openDrawer();
    });
    if (drawerClose) drawerClose.addEventListener('click', () => closeDrawer());
    $$('.drawer-nav a, .drawer-foot a', drawer).forEach((link) => {
      link.addEventListener('click', () => closeDrawer(false));
    });
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && drawer.classList.contains('is-open')) closeDrawer();
    });
    window.addEventListener('resize', () => {
      if (window.innerWidth > 1120 && drawer.classList.contains('is-open')) closeDrawer(false);
    });
  }

  /* ---------- Scroll reveals ---------- */
  const revealItems = $$('[data-reveal]');
  if (revealItems.length) {
    if (!('IntersectionObserver' in window) || prefersReducedMotion) {
      revealItems.forEach((item) => item.classList.add('is-visible'));
    } else {
      const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      }, { rootMargin: '0px 0px -7% 0px', threshold: 0.08 });
      revealItems.forEach((item) => revealObserver.observe(item));
    }
  }

  /* ---------- Service filters ---------- */
  const filterButtons = $$('.filter');
  const serviceCards = $$('.service-card');
  filterButtons.forEach((button) => {
    button.addEventListener('click', () => {
      const filter = button.dataset.filter;
      filterButtons.forEach((btn) => {
        const active = btn === button;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
      serviceCards.forEach((card) => {
        const show = filter === 'all' || card.dataset.pillar === filter;
        card.hidden = !show;
        if (show) card.classList.add('is-visible');
      });
    });
  });

  /* ---------- Service detail dialog ---------- */
  const serviceData = {
  "web": {
    "pillar": "Build",
    "title": "Blueprint Editor",
    "tagline": "Visually program backend logic with connected execution and data nodes.",
    "list": [
      "Visually program backend logic with connected execution and data nodes.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Blueprint Editor"
  },
  "ads": {
    "pillar": "Grow",
    "title": "Code Generation",
    "tagline": "Compile structured blueprints into real backend projects.",
    "list": [
      "Compile structured blueprints into real backend projects.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Code Generation"
  },
  "uiux": {
    "pillar": "Build",
    "title": "Architecture Designer",
    "tagline": "Model modules and dependencies in a visual workspace.",
    "list": [
      "Model modules and dependencies in a visual workspace.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Architecture Designer"
  },
  "cro": {
    "pillar": "Grow",
    "title": "Graph Validation",
    "tagline": "Check graph structure and types before compilation.",
    "list": [
      "Check graph structure and types before compilation.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Graph Validation"
  },
  "app": {
    "pillar": "Build",
    "title": "API Designer",
    "tagline": "Define endpoints, inputs and responses.",
    "list": [
      "Define endpoints, inputs and responses.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "API Designer"
  },
  "copy": {
    "pillar": "Grow",
    "title": "Reusable Functions",
    "tagline": "Encapsulate logic and reuse it across your backend.",
    "list": [
      "Encapsulate logic and reuse it across your backend.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Reusable Functions"
  },
  "software": {
    "pillar": "Build",
    "title": "Database Designer",
    "tagline": "Model data and connect database operations.",
    "list": [
      "Model data and connect database operations.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Database Designer"
  },
  "content": {
    "pillar": "Grow",
    "title": "Authentication & Security",
    "tagline": "Design identity, permissions and security logic.",
    "list": [
      "Design identity, permissions and security logic.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Authentication & Security"
  },
  "ai": {
    "pillar": "Build",
    "title": "AI & MCP Integration",
    "tagline": "Let compatible AI assistants work with structured backend models.",
    "list": [
      "Let compatible AI assistants work with structured backend models.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "AI & MCP Integration"
  },
  "video": {
    "pillar": "Scale",
    "title": "Deployment & CLI",
    "tagline": "Work toward portable projects and local development workflows.",
    "list": [
      "Work toward portable projects and local development workflows.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Deployment & CLI"
  },
  "social": {
    "pillar": "Scale",
    "title": "Custom Nodes",
    "tagline": "Extend the editor with developer-defined logic.",
    "list": [
      "Extend the editor with developer-defined logic.",
      "Part of the BlueLizard product direction",
      "Availability varies as development progresses"
    ],
    "fit": "You want more visibility and control over backend engineering.",
    "select": "Custom Nodes"
  }
};

  const dialog = $('#serviceDialog');
  if (dialog && typeof dialog.showModal === 'function') {
    const dialogPillar = $('#dialogPillar');
    const dialogTitle = $('#dialogTitle');
    const dialogTagline = $('#dialogTagline');
    const dialogList = $('#dialogList');
    const dialogFit = $('#dialogFit');
    const dialogCta = $('#dialogCta');
    const dialogCloseBtn = $('.dialog-close', dialog);
    const dialogDismissBtn = $('.dialog-dismiss', dialog);
    const serviceSelect = $('#service');
    let lastTrigger = null;
    let skipFocusRestore = false;

    const openServiceDialog = (key, trigger) => {
      const data = serviceData[key];
      if (!data) return;
      lastTrigger = trigger || null;
      dialogPillar.textContent = data.pillar;
      dialogTitle.textContent = data.title;
      dialogTagline.textContent = data.tagline;
      dialogFit.textContent = data.fit;
      dialogList.innerHTML = data.list.map((item) => `<li>${item}</li>`).join('');
      dialogCta.dataset.service = data.select;
      dialog.showModal();
      document.body.style.overflow = 'hidden';
    };

    const closeServiceDialog = () => {
      if (dialog.open) dialog.close();
    };

    serviceCards.forEach((card) => {
      card.addEventListener('click', () => openServiceDialog(card.dataset.service, card));
    });

    if (dialogCloseBtn) dialogCloseBtn.addEventListener('click', closeServiceDialog);
    if (dialogDismissBtn) dialogDismissBtn.addEventListener('click', closeServiceDialog);
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeServiceDialog();
    });
    dialog.addEventListener('close', () => {
      document.body.style.overflow = '';
      if (skipFocusRestore) {
        skipFocusRestore = false;
        lastTrigger = null;
        return;
      }
      if (lastTrigger) lastTrigger.focus();
    });
    if (dialogCta) {
      dialogCta.addEventListener('click', (event) => {
        event.preventDefault();
        if (serviceSelect && dialogCta.dataset.service) {
          serviceSelect.value = dialogCta.dataset.service;
          serviceSelect.dispatchEvent(new Event('change', { bubbles: true }));
        }
        // Close first (which releases the scroll lock), skip the opener-focus
        // jump, then move the visitor down to the brief.
        skipFocusRestore = true;
        closeServiceDialog();
        window.setTimeout(() => {
          const contact = document.getElementById('contact');
          if (contact) contact.scrollIntoView({ behavior: prefersReducedMotion ? 'auto' : 'smooth', block: 'start' });
        }, 60);
      });
    }
  }

  /* ---------- Approach tabs ---------- */
  const approachTabs = $$('.approach-tab');
  const approachPanels = $$('.approach-panel');
  const orbitStage = $('#orbitStage');
  if (approachTabs.length) {
    const activateStage = (stage, focusTab = false) => {
      approachTabs.forEach((tab) => {
        const active = tab.dataset.stage === stage;
        tab.classList.toggle('is-active', active);
        tab.setAttribute('aria-selected', active ? 'true' : 'false');
        tab.setAttribute('tabindex', active ? '0' : '-1');
        if (active && focusTab) tab.focus();
      });
      approachPanels.forEach((panel) => {
        const active = panel.id === `panel-${stage}`;
        panel.hidden = !active;
        panel.classList.remove('is-active');
        if (active) {
          // Restart the entrance animation cleanly.
          void panel.offsetWidth;
          panel.classList.add('is-active');
        }
      });
      if (orbitStage) orbitStage.dataset.active = stage;
    };

    approachTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateStage(tab.dataset.stage));
      tab.addEventListener('keydown', (event) => {
        let next = null;
        if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % approachTabs.length;
        if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + approachTabs.length) % approachTabs.length;
        if (event.key === 'Home') next = 0;
        if (event.key === 'End') next = approachTabs.length - 1;
        if (next !== null) {
          event.preventDefault();
          activateStage(approachTabs[next].dataset.stage, true);
        }
      });
    });
  }

  /* ---------- FAQ (single-open accordion) ---------- */
  const faqItems = $$('.faq-item');
  faqItems.forEach((item) => {
    item.addEventListener('toggle', () => {
      if (!item.open) return;
      faqItems.forEach((other) => {
        if (other !== item && other.open) other.open = false;
      });
    });
  });

  /* ---------- Contact form ---------- */
  const contactForm = $('#contactForm');
  if (contactForm) {
    const fields = {
      name: $('#name'),
      email: $('#email'),
      service: $('#service'),
      message: $('#message')
    };
    const formStatus = $('#formStatus');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    const setError = (field, message) => {
      const wrapper = field.closest('.field');
      if (!wrapper) return;
      wrapper.classList.toggle('has-error', Boolean(message));
      const errorEl = $('.field-error', wrapper);
      if (errorEl) errorEl.textContent = message || '';
      field.setAttribute('aria-invalid', message ? 'true' : 'false');
    };

    const validateField = (key) => {
      const field = fields[key];
      if (!field) return true;
      const value = field.value.trim();
      let message = '';
      if (key === 'name' && value.length < 2) message = 'Please tell us your name.';
      if (key === 'email' && !emailPattern.test(value)) message = 'Enter a valid email address.';
      if (key === 'service' && !value) message = 'Choose the service you’re interested in.';
      if (key === 'message' && value.length < 12) message = 'A line or two about the project helps us reply usefully.';
      setError(field, message);
      return !message;
    };

    Object.keys(fields).forEach((key) => {
      const field = fields[key];
      if (!field) return;
      field.addEventListener('input', () => {
        if (field.closest('.field').classList.contains('has-error')) validateField(key);
      });
      field.addEventListener('change', () => {
        if (field.closest('.field').classList.contains('has-error')) validateField(key);
      });
    });

    contactForm.addEventListener('submit', (event) => {
      event.preventDefault();
      const results = Object.keys(fields).map((key) => validateField(key));
      const firstInvalid = Object.keys(fields).find((key) => fields[key] && fields[key].getAttribute('aria-invalid') === 'true');

      if (firstInvalid) {
        if (formStatus) {
          formStatus.className = 'form-status is-visible is-error';
          formStatus.textContent = 'Almost there — please check the highlighted fields.';
        }
        fields[firstInvalid].focus();
        return;
      }

      const name = fields.name.value.trim();
      const email = fields.email.value.trim();
      const company = $('#company').value.trim();
      const service = fields.service.value;
      const budget = $('#budget').value || 'Not specified';
      const message = fields.message.value.trim();

      const subject = `Early access request — ${service} — ${name}`;
      const body = [
        'Hi BlueLizard team,',
        '',
        message,
        '',
        '—',
        `Name: ${name}`,
        `Email: ${email}`,
        `Company / brand: ${company || 'Not specified'}`,
        `Capability interest: ${service}`,
        `Role: ${budget}`,
        '',
        'Sent from the BlueLizard website'
      ].join('\n');

      const mailto = `mailto:contact@bluelizard.sbs?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (formStatus) {
        formStatus.className = 'form-status is-visible';
        formStatus.textContent = 'Your email app should now open with the brief ready to send. If it doesn’t, write to contact@bluelizard.sbs and we’ll take it from there.';
      }
      window.location.href = mailto;
    });
  }
})();
