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
    "pillar": "Design",
    "title": "Blueprint Editor",
    "tagline": "Visually program backend logic with connected execution and data nodes.",
    "list": [
      "Connect execution and data pins",
      "Define typed arguments, variables and control flow",
      "Organise reusable functions as visual blueprints"
    ],
    "fit": "You want to understand business logic without tracing dozens of files.",
    "select": "Blueprint Editor"
  },
  "ads": {
    "pillar": "Compile",
    "title": "Code Generation",
    "tagline": "Compile structured blueprints into real backend projects.",
    "list": [
      "Translate validated graphs into TypeScript",
      "Assemble backend modules and configuration",
      "Inspect and export the resulting code"
    ],
    "fit": "You want visual development without a closed runtime.",
    "select": "Code Generation"
  },
  "uiux": {
    "pillar": "Design",
    "title": "Architecture Designer",
    "tagline": "Model modules and dependencies in a visual workspace.",
    "list": [
      "Map services, modules and dependencies",
      "Keep architecture separate from function graphs",
      "Make the relationship between components visible"
    ],
    "fit": "Your backend is becoming difficult to reason about.",
    "select": "Architecture Designer"
  },
  "cro": {
    "pillar": "Compile",
    "title": "Graph Validation",
    "tagline": "Check graph structure and types before compilation.",
    "list": [
      "Validate node connections and required input",
      "Check data types and execution rules",
      "Surface graph errors before generation"
    ],
    "fit": "You want to catch inconsistent logic earlier.",
    "select": "Graph Validation"
  },
  "app": {
    "pillar": "Design",
    "title": "API Designer",
    "tagline": "Define endpoints, inputs and responses.",
    "list": [
      "Model REST endpoints and methods",
      "Define request inputs and validation",
      "Connect endpoint logic to responses"
    ],
    "fit": "You are building APIs that need clear contracts.",
    "select": "API Designer"
  },
  "copy": {
    "pillar": "Compile",
    "title": "Reusable Functions",
    "tagline": "Encapsulate logic and reuse it across your backend.",
    "list": [
      "Define function arguments and return types",
      "Package common backend operations",
      "Reuse logic across modules"
    ],
    "fit": "You find yourself implementing the same behavior repeatedly.",
    "select": "Reusable Functions"
  },
  "software": {
    "pillar": "Design",
    "title": "Database Designer",
    "tagline": "Model data and connect database operations.",
    "list": [
      "Model tables, relationships and constraints",
      "Connect queries to backend logic",
      "Plan database integration and schema changes"
    ],
    "fit": "Your data model needs to stay understandable as it evolves.",
    "select": "Database Designer"
  },
  "content": {
    "pillar": "Compile",
    "title": "Authentication & Security",
    "tagline": "Design identity, permissions and security logic.",
    "list": [
      "Design login and authentication flows",
      "Model roles and access rules",
      "Compose validation and security middleware"
    ],
    "fit": "You need identity and permission logic that is visible and reviewable.",
    "select": "Authentication & Security"
  },
  "ai": {
    "pillar": "Design",
    "title": "AI & MCP Integration",
    "tagline": "Let compatible AI assistants work with structured backend models.",
    "list": [
      "Expose structured architecture through MCP",
      "Let compatible agents propose blueprint changes",
      "Review and validate changes before generating code"
    ],
    "fit": "You want AI assistance without losing architectural control.",
    "select": "AI & MCP Integration"
  },
  "video": {
    "pillar": "Extend",
    "title": "Deployment & CLI",
    "tagline": "Work toward portable projects and local development workflows.",
    "list": [
      "Work on filesystem-based projects",
      "Build and export backend code",
      "Explore containerised deployment and local CLI workflows"
    ],
    "fit": "You want to use existing tools and infrastructure.",
    "select": "Deployment & CLI"
  },
  "social": {
    "pillar": "Extend",
    "title": "Custom Nodes",
    "tagline": "Extend the editor with developer-defined logic.",
    "list": [
      "Define application-specific nodes",
      "Reuse custom functionality",
      "Extend beyond built-in engineering primitives"
    ],
    "fit": "You need freedom beyond standard components.",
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

    // Progress through Design → Compile → Own as the user scrolls through the section.
    // The tabs remain clickable, so the interaction works with both scroll and touch.
    const approachSection = $('#approach');
    let autoStage = '';
    const syncStageToScroll = () => {
      if (!approachSection || !approachTabs.length) return;
      const rect = approachSection.getBoundingClientRect();
      const viewport = window.innerHeight || document.documentElement.clientHeight;
      const sectionTravel = Math.max(1, rect.height - viewport * 0.55);
      const progress = Math.min(1, Math.max(0, (-rect.top + viewport * 0.22) / sectionTravel));
      const stageIndex = progress < 0.34 ? 0 : progress < 0.68 ? 1 : 2;
      const stage = approachTabs[stageIndex]?.dataset.stage;
      if (stage && stage !== autoStage) {
        autoStage = stage;
        activateStage(stage);
      }
    };
    let scrollTick = false;
    const handleApproachScroll = () => {
      if (scrollTick) return;
      scrollTick = true;
      window.requestAnimationFrame(() => {
        scrollTick = false;
        syncStageToScroll();
      });
    };
    window.addEventListener('scroll', handleApproachScroll, { passive: true });
    window.addEventListener('resize', syncStageToScroll);
    syncStageToScroll();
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
      if (key === 'service' && !value) message = 'Choose the capability you’re interested in.';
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

      const mailto = `mailto:Contact@bluelizard.sbs?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
      if (formStatus) {
        formStatus.className = 'form-status is-visible';
        formStatus.textContent = 'Your email app should now open with the brief ready to send. If it doesn’t, write to Contact@bluelizard.sbs and we’ll take it from there.';
      }
      window.location.href = mailto;
    });
  }
})();


/* Alpha launch announcement */
(() => {
  const modal = document.getElementById('alphaModal');
  if (!modal || !modal.showModal) return;
  const effects = modal.querySelector('.alpha-effects');
  const colors = ['#155bff', '#d8ff3e', '#ffb620', '#ff6384', '#22d3ee', '#fff'];

  function celebrate() {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches || !effects.animate) return;
    const w = effects.clientWidth, h = effects.clientHeight;
    const rim = (h - modal.querySelector('.alpha-dialog').offsetHeight) / 2;
    effects.style.setProperty('--rim', rim + 'px');
    const edge = Math.max(12, (w - 620) / 2 - 34);
    function particle(x, y, width, height, color, frames, duration, delay, type) {
      const el = document.createElement('i');
      el.className = type;
      Object.assign(el.style, { left: x+'px', top: y+'px', width: width+'px', height: height+'px', background: color });
      effects.append(el);
      el.animate(frames, {duration, delay: delay + 480}).onfinish = () => el.remove();
    }
    for (const side of [1, -1]) {
      const x = side === 1 ? edge : w - edge;
      // Paper streamers arc inward from both edges.
      for (let i = 0; i < (w < 600 ? 26 : 46); i++) {
        const dx = side * Math.random() * (w <= 720 ? 82 : Math.min(edge + 12, 420));
        const rise = h * (.24 + Math.random() * .39);
        const frames = Array.from({length: 13}, (_, j) => {
          const t = j / 12;
          const y = -4 * rise * t * (1-t) + .42 * h * t * t;
          return {transform: 'translate(' + (dx*t + 12*Math.sin(t*10)) + 'px,' + y + 'px) rotate(' + (i*47+t*600) + 'deg) rotateX('+t*720+'deg)', opacity: Math.min(1, (1-t)*4)};
        });
        particle(x, h*.63, 7, 13, colors[i%6], frames, 2100+Math.random()*1300, 130+Math.random()*480, 'confetti');
      }
      for (let burst = 0; burst < 2; burst++) {
        const cy = w <= 720 ? (burst ? h - rim : rim) : h * (burst ? .68 : .22);
        const cx = x + side * (w <= 720 ? Math.min(75, rim * .65) : 40);
        const delay = 180 + burst*1250 + (side === 1 ? 0 : 380);
        for (let i = 0; i < 16; i++) {
          const turn = 'rotate(' + i*22.5 + 'deg) ';
          particle(cx, cy, 3, 21, i%2 ? '#ffb620' : '#22d3ee', [
            {transform: turn+'translateY(0) scale(.2)', opacity: 1},
            {transform: turn+'translateY(44px)', opacity: 1, offset: .35},
            {transform: turn+'translateY(92px) scale(.1)', opacity: 0}
          ], 820, delay, 'firework');
        }
        for (let i = 0; i < 10; i++) {
          const onEdge = w <= 720 && (i % 2 === 0 || rim < 45);
          const sx = onEdge ? x - 9 : cx + Math.random()*110 - 55;
          const sy = onEdge ? h * (.08 + i * .08) : cy + Math.random()*160 - 80;
          particle(sx, sy, 18, 18, i%2 ? '#ffba10' : '#48cfff', [
            {transform:'scale(0)', opacity:0}, {transform:'scale(1.25)', opacity:1},
            {transform:'scale(0) rotate(90deg)', opacity:0}
          ], 970, delay+i*185, 'sparkle');
        }
      }
    }
  }

  function open() {
    if (document.hidden) return;
    if (!modal.open) modal.showModal();
    else modal.querySelector('.alpha-dialog').getAnimations().forEach(animation => {
      animation.currentTime = 0;
      animation.play();
    });
    document.body.classList.add('alpha-modal-open');
    effects.replaceChildren();
    celebrate();
    document.removeEventListener('visibilitychange', open);
  }
  modal.querySelectorAll('[data-alpha-close], #alphaRequest').forEach(button =>
    button.addEventListener('click', () => modal.close()));
  modal.addEventListener('close', () => {
    document.body.classList.remove('alpha-modal-open');
    effects.replaceChildren();
  });
  function announce() {
    if (document.hidden) document.addEventListener('visibilitychange', open);
    else open();
  }
  window.addEventListener('pageshow', event => { if (event.persisted) announce(); });
  announce();
})();
