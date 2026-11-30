/**
 * Fixzit Interactive Core Logic
 * Fully Accessible, High-Performance, Mobile-First
 * Adheres to AMENDMENTS F, G, H
 */

(function () {
  'use strict';

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* --------------------------------------------------------------------------
     1. MOBILE DRAWER NAVIGATION (Amendment H)
     Accessible toggle, inert handling on <main>, focus restoration, escape key
     -------------------------------------------------------------------------- */
  const navToggle = document.querySelector('.nav-toggle');
  const drawer = document.querySelector('.mobile-drawer');
  const backdrop = document.querySelector('.drawer-backdrop');
  const mainContent = document.getElementById('main');
  const drawerLinks = drawer ? drawer.querySelectorAll('a') : [];

  function openDrawer() {
    if (!drawer || !navToggle) return;
    navToggle.setAttribute('aria-expanded', 'true');
    drawer.classList.add('active');
    if (backdrop) backdrop.classList.add('active');
    if (mainContent) mainContent.setAttribute('inert', '');
    document.body.style.overflow = 'hidden';

    // Focus first focusable element inside drawer
    const firstFocusable = drawer.querySelector('a, button');
    if (firstFocusable) firstFocusable.focus();
  }

  function closeDrawer() {
    if (!drawer || !navToggle) return;
    navToggle.setAttribute('aria-expanded', 'false');
    drawer.classList.remove('active');
    if (backdrop) backdrop.classList.remove('active');
    if (mainContent) mainContent.removeAttribute('inert');
    document.body.style.overflow = '';

    // Return focus to toggle button (Amendment H)
    navToggle.focus();
  }

  if (navToggle) {
    navToggle.addEventListener('click', function () {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (isOpen) {
        closeDrawer();
      } else {
        openDrawer();
      }
    });
  }

  if (backdrop) {
    backdrop.addEventListener('click', closeDrawer);
  }

  // Keyboard navigation & Escape key trap for drawer
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && navToggle && navToggle.getAttribute('aria-expanded') === 'true') {
      closeDrawer();
    }
  });

  drawerLinks.forEach(function (link) {
    link.addEventListener('click', function () {
      closeDrawer();
    });
  });

  /* --------------------------------------------------------------------------
     2. MARQUEE SHOWCASE WALL (Amendment G)
     Pause on: prefers-reduced-motion, IntersectionObserver out-of-view, document.hidden
     Cards are rendered statically in HTML for 0.000 CLS and zero main-thread overhead
     -------------------------------------------------------------------------- */
  const heroWall = document.querySelector('.hero-wall');
  if (heroWall && !isReducedMotion) {
    document.addEventListener('visibilitychange', function () {
      if (document.hidden) {
        heroWall.classList.add('marquee-paused');
      } else {
        heroWall.classList.remove('marquee-paused');
      }
    });

    if ('IntersectionObserver' in window) {
      const wallObserver = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) {
            heroWall.classList.add('marquee-paused');
          } else if (!document.hidden) {
            heroWall.classList.remove('marquee-paused');
          }
        });
      }, { rootMargin: '50px' });
      wallObserver.observe(heroWall);
    }
  }

  /* --------------------------------------------------------------------------
     3. INTERACTIVE HERO WORKFLOW CARD (#hero-wf)
     Uses <button type="button" aria-pressed="true|false"> (Amendment F)
     -------------------------------------------------------------------------- */
  const wfChips = document.querySelectorAll('.chip-group .chip');
  const wfScope = document.getElementById('wf-scope');
  const wfTimeline = document.getElementById('wf-timeline');
  const wfStack = document.getElementById('wf-stack');
  const wfDeliverables = document.getElementById('wf-deliverables');

  const WF_PRESETS = {
    mvp: {
      scope: 'Full-Stack MVP Launch',
      timeline: '2–3 Weeks',
      stack: 'Next.js 15, PostgreSQL, Tailwind, Auth & Billing',
      deliverables: ['Production-ready web application', 'Live database & authentication setup', 'Stripe/Razorpay billing integration', 'CI/CD deployment pipeline']
    },
    redesign: {
      scope: 'Modern Web Redesign',
      timeline: '1–2 Weeks',
      stack: 'Modern CSS Tokens, Fluid Grid, WebP/AVIF, WCAG AA',
      deliverables: ['Responsive design system & tokens', 'Sub-second load times & Core Web Vitals', 'Accessible mobile navigation drawer', 'High-conversion responsive landing page']
    },
    ai: {
      scope: 'AI Copilot & Workflow Agent',
      timeline: '2–4 Weeks',
      stack: 'Python, FastAPI, Gemini API / Claude, Vector DB',
      deliverables: ['Domain-specific AI workflow copilot', 'RAG vector knowledge retrieval', 'Streamed chat & assistant widget', 'Rate-limiting & safety guardrails']
    },
    video: {
      scope: 'Brand Identity & Launch Video',
      timeline: '1 Week',
      stack: '4K Motion Design, Sound Design, 30s Hero Cut',
      deliverables: ['30s High-conversion launch hero reel', 'Product UI motion explainer video', 'Social cutdowns (9:16 & 1:1)', 'Interactive web video player asset']
    }
  };

  if (wfChips.length > 0) {
    wfChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        wfChips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
        chip.setAttribute('aria-pressed', 'true');

        const presetKey = chip.getAttribute('data-preset') || 'mvp';
        const preset = WF_PRESETS[presetKey];
        if (preset) {
          if (wfScope) wfScope.textContent = preset.scope;
          if (wfTimeline) wfTimeline.textContent = preset.timeline;
          if (wfStack) wfStack.textContent = preset.stack;
          if (wfDeliverables) {
            wfDeliverables.innerHTML = preset.deliverables.map(function (d) {
              return `<li>${d}</li>`;
            }).join('');
          }
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     4. INTERACTIVE 4-STEP PROCESS STEPPER (#process)
     Uses <button type="button" aria-pressed="true|false"> (Amendment F)
     -------------------------------------------------------------------------- */
  const stepBtns = document.querySelectorAll('.step-btn');
  const stageStatus = document.getElementById('proc-status');
  const progressBar = document.getElementById('proc-progress-bar');
  const stageTitle = document.getElementById('proc-stage-title');
  const stageDesc = document.getElementById('proc-stage-desc');
  const stageItems = document.getElementById('proc-stage-items');

  const STAGE_DATA = [
    {
      stage: 'Stage 1 of 4: Discovery & Alignment',
      progress: '25%',
      title: 'Share your idea or problem',
      desc: 'Send a raw note, loom, or jump on a 20-minute call. No polished PRD or technical spec required.',
      items: ['Async brief or 20-min strategy call', 'Scope assessment & initial architecture review', 'Fixed timeline and clear guarantee proposal']
    },
    {
      stage: 'Stage 2 of 4: Specification & Architecture',
      progress: '50%',
      title: 'Fixed scope & clear deliverables',
      desc: 'We outline the exact screen inventory, tech stack, edge cases, and weekly milestones before writing code.',
      items: ['Clickable architecture & UI wireframes', 'API & database schema specification', 'Single invoice with zero agency creep']
    },
    {
      stage: 'Stage 3 of 4: Build & Iteration',
      progress: '75%',
      title: 'Sprint delivery with continuous previews',
      desc: 'You receive working staging links every 48 hours. Real code, real database, zero mockups.',
      items: ['Staging URLs updated on every commit', 'Weekly recorded progress walkthroughs', 'Clean Git repository ownership']
    },
    {
      stage: 'Stage 4 of 4: Launch & Handover',
      progress: '100%',
      title: 'Live deployment & venture enablement',
      desc: 'We launch into production, set up analytics and monitoring, and transfer 100% of the IP to you.',
      items: ['Custom domain & SSL certificate live', 'Production telemetry and performance audit', 'Full documentation & video handover']
    }
  ];

  if (stepBtns.length > 0) {
    stepBtns.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        stepBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
        btn.setAttribute('aria-pressed', 'true');

        const data = STAGE_DATA[index];
        if (data) {
          if (stageStatus) stageStatus.textContent = data.stage;
          if (progressBar) progressBar.style.width = data.progress;
          if (stageTitle) stageTitle.textContent = data.title;
          if (stageDesc) stageDesc.textContent = data.desc;
          if (stageItems) {
            stageItems.innerHTML = data.items.map(function (item) {
              return `<div>${item}</div>`;
            }).join('');
          }
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     5. PACKAGE PRE-SELECT ON CONTACT FORM
     -------------------------------------------------------------------------- */
  const pkgButtons = document.querySelectorAll('.pkg-cta');
  const pkgSelect = document.getElementById('f-pkg');

  pkgButtons.forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      const pkgVal = btn.getAttribute('data-package');
      if (pkgSelect && pkgVal) {
        pkgSelect.value = pkgVal;
      }
    });
  });

  /* --------------------------------------------------------------------------
     6. CLIPBOARD HELPER & ROBUST FALLBACK (Amendment H)
     document.execCommand('copy') fallback inside user gesture
     -------------------------------------------------------------------------- */
  function copyToClipboard(text, onSuccess, onError) {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(onSuccess).catch(function () {
        fallbackCopy(text, onSuccess, onError);
      });
    } else {
      fallbackCopy(text, onSuccess, onError);
    }
  }

  function fallbackCopy(text, onSuccess, onError) {
    try {
      const textArea = document.createElement('textarea');
      textArea.value = text;
      textArea.style.position = 'fixed';
      textArea.style.top = '-9999px';
      textArea.style.left = '-9999px';
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      const successful = document.execCommand('copy');
      document.body.removeChild(textArea);
      if (successful && onSuccess) onSuccess();
      else if (onError) onError();
    } catch (err) {
      if (onError) onError();
    }
  }

  const copyPhoneBtn = document.getElementById('copy-phone-btn');
  if (copyPhoneBtn) {
    copyPhoneBtn.addEventListener('click', function () {
      copyToClipboard('7008863071', function () {
        const originalText = copyPhoneBtn.textContent;
        copyPhoneBtn.textContent = 'Copied!';
        setTimeout(function () {
          copyPhoneBtn.textContent = originalText;
        }, 1800);
      });
    });
  }

  /* --------------------------------------------------------------------------
     7. CONTACT FORM, VALIDATION & WHATSAPP BRIEF BUILDER (Amendment H)
     Truncates WhatsApp URL < 1800 characters
     -------------------------------------------------------------------------- */
  const contactForm = document.getElementById('contact-form');
  const formStatus = document.getElementById('form-status');
  const copyBriefBtn = document.getElementById('copy-brief-btn');

  function generateBriefText() {
    const pkg = document.getElementById('f-pkg') ? document.getElementById('f-pkg').value : 'Launch';
    const idea = document.getElementById('f-idea') ? document.getElementById('f-idea').value.trim() : '';
    const timeline = document.getElementById('f-timeline') ? document.getElementById('f-timeline').value : 'ASAP';
    const contact = document.getElementById('f-contact') ? document.getElementById('f-contact').value.trim() : '';

    return `Hello Fixzit Team,

I would like to discuss a project:
- Package: ${pkg}
- Timeline: ${timeline}
- Contact Info: ${contact || 'Provided in conversation'}

Project Overview:
${idea || 'Looking to discuss venture scope and requirements.'}`;
  }

  if (contactForm) {
    contactForm.addEventListener('submit', function (e) {
      e.preventDefault();
      const ideaInput = document.getElementById('f-idea');
      const contactInput = document.getElementById('f-contact');
      const ideaError = document.getElementById('f-idea-error');
      const contactError = document.getElementById('f-contact-error');

      let isValid = true;

      if (!ideaInput || !ideaInput.value.trim()) {
        if (ideaError) ideaError.classList.add('active');
        if (ideaInput) ideaInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else {
        if (ideaError) ideaError.classList.remove('active');
        if (ideaInput) ideaInput.removeAttribute('aria-invalid');
      }

      if (!contactInput || !contactInput.value.trim()) {
        if (contactError) contactError.classList.add('active');
        if (contactInput) contactInput.setAttribute('aria-invalid', 'true');
        isValid = false;
      } else {
        if (contactError) contactError.classList.remove('active');
        if (contactInput) contactInput.removeAttribute('aria-invalid');
      }

      if (!isValid) return;

      const brief = generateBriefText();
      // WhatsApp message URL truncation < 1800 chars (Amendment H)
      const encodedMsg = encodeURIComponent(brief).slice(0, 1750);
      const waUrl = `https://wa.me/917008863071?text=${encodedMsg}`;

      if (formStatus) {
        formStatus.textContent = 'Redirecting to WhatsApp with your project brief...';
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  if (copyBriefBtn) {
    copyBriefBtn.addEventListener('click', function () {
      const brief = generateBriefText();
      copyToClipboard(brief, function () {
        if (formStatus) {
          formStatus.textContent = 'Brief copied to clipboard! You can paste it into email or chat.';
          setTimeout(function () {
            formStatus.textContent = '';
          }, 3000);
        }
      });
    });
  }

  /* --------------------------------------------------------------------------
     8. SCROLL PROGRESS BAR & ACTIVE NAV LINK (RAF Throttled for INP < 100ms)
     -------------------------------------------------------------------------- */
  const progressBarEl = document.getElementById('progress');
  const sections = document.querySelectorAll('section[id]');
  const desktopNavLinks = document.querySelectorAll('.nav-menu a');

  let isScrollTicking = false;

  function updateScrollState() {
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;

    if (progressBarEl && docHeight > 0) {
      const scrollPct = Math.min(100, Math.max(0, (scrollY / docHeight) * 100));
      progressBarEl.style.width = `${scrollPct}%`;
    }

    // Active nav indicator
    let currentId = '';
    const scrollOffset = scrollY + 120;

    sections.forEach(function (sec) {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      if (scrollOffset >= top && scrollOffset < top + height) {
        currentId = sec.getAttribute('id');
      }
    });

    desktopNavLinks.forEach(function (link) {
      const href = link.getAttribute('href');
      link.classList.toggle('active', href === `#${currentId}`);
    });

    isScrollTicking = false;
  }

  window.addEventListener('scroll', function () {
    if (!isScrollTicking) {
      window.requestAnimationFrame(updateScrollState);
      isScrollTicking = true;
    }
  }, { passive: true });

  /* --------------------------------------------------------------------------
     9. INTERSECTION OBSERVER FOR REVEAL ANIMATIONS
     -------------------------------------------------------------------------- */
  if ('IntersectionObserver' in window && !isReducedMotion) {
    const revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.reveal').forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    document.querySelectorAll('.reveal').forEach(function (el) {
      el.classList.add('in');
    });
  }
})();
