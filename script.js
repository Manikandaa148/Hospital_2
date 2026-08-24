/**
 * MediCare Plus Hospital – Premium Website Script
 * Features: preloader, sticky nav, mobile menu, carousel, filters, forms, AOS
 */

'use strict';

/* ================================================================
   PRELOADER – runs immediately on script parse (before DOM ready)
   Locks body scroll right away so there's no layout flash.
   ================================================================ */
(function initPreloaderImmediate() {
  document.body.classList.add('preloader-active');
})();

/* ── UTILITY ── */
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];
const on = (el, ev, fn, opts) => el && el.addEventListener(ev, fn, opts);

/* ── CAROUSEL STATE ── */
// carouselFrozen = true  → locked still (dept filter active)
// carouselPaused = true → temporarily paused (hover / touch)

/* ── DOCTOR DATA ── */
const DOCTORS = [
  { id: 1, name: 'Dr. Arjun Kumar', dept: 'Cardiology',     exp: '18 Years', img: 'images/doctor_male_1.jpg',   desc: 'Interventional Cardiologist, specializing in coronary artery disease and heart failure.' },
  { id: 2, name: 'Dr. Priya Sharma', dept: 'Neurology',     exp: '14 Years', img: 'images/doctor_female_1.jpg', desc: 'Neurologist specializing in stroke care, epilepsy, and neurodegenerative disorders.' },
  { id: 3, name: 'Dr. Robert Williams', dept: 'Orthopedics', exp: '22 Years', img: 'images/doctor_male_2.jpg',   desc: 'Senior Orthopedic Surgeon with expertise in joint replacement and sports medicine.' },
  { id: 4, name: 'Dr. Evelyn Reed',  dept: 'Pediatrics',    exp: '16 Years', img: 'images/doctor_female_2.jpg', desc: 'Pediatrician focused on child development, neonatology, and adolescent health.' },
  { id: 5, name: 'Dr. Rohan Kapoor', dept: 'Cardiology',    exp: '10 Years', img: 'images/doctor_male_3.jpg',   desc: 'Cardiac Electrophysiologist specializing in arrhythmia and pacemaker implantation.' },
  { id: 6, name: 'Dr. Aruna Sharma', dept: 'Gynecology',    exp: '20 Years', img: 'images/doctor_female_3.jpg', desc: 'Senior Gynecologist and Obstetrician with expertise in high-risk pregnancies.' },
  { id: 7, name: 'Dr. Wei Chen',     dept: 'Neurology',     exp: '12 Years', img: 'images/doctor_male_4.jpg',   desc: 'Neurovascular specialist focusing on stroke prevention and spinal cord disorders.' },
  { id: 8, name: 'Dr. Emily Thompson', dept: 'Dermatology', exp: '9 Years',  img: 'images/doctor_female_4.jpg', desc: 'Cosmetic Dermatologist with expertise in laser therapy and complex skin conditions.' },
  { id: 9, name: 'Dr. Rajesh Kumar', dept: 'Orthopedics',   exp: '15 Years', img: 'images/doctor_male_5.jpg',   desc: 'Trauma and Orthopedic Surgeon specializing in complex fracture management.' },
  { id: 10, name: 'Dr. Layla Mansoor', dept: 'Pediatrics',  exp: '8 Years',  img: 'images/doctor_female_5.jpg', desc: 'Pediatric Immunologist with a focus on childhood allergies and autoimmune diseases.' },
];

const DEPT_COLORS = {
  'Cardiology':  { bg: '#FFEBEE', color: '#E53935', badge: '#FFF' },
  'Neurology':   { bg: '#EEF3FD', color: '#1A4FD8', badge: '#FFF' },
  'Orthopedics': { bg: '#E0F7FA', color: '#0097A7', badge: '#FFF' },
  'Pediatrics':  { bg: '#E8F5E9', color: '#27AE60', badge: '#FFF' },
  'Gynecology':  { bg: '#FCE4EC', color: '#E91E8C', badge: '#FFF' },
  'Dermatology': { bg: '#F3E5F5', color: '#9C27B0', badge: '#FFF' },
};

/* ── DOM READY ── */
document.addEventListener('DOMContentLoaded', () => {
  initPreloader();   // ← must be first: starts the exit timer
  initHeader();
  initMobileMenu();
  initCarousel();
  initDoctorFilters();
  initTimetableFilters();
  initForms();
  initAOS();
  initBackToTop();
  initSmoothScroll();
  initNavHighlight();
  setMinDate();
});

/* ================================================================
   PRELOADER CONTROLLER
   • Minimum display time: 2 400 ms  (animation feels intentional)
   • Waits for window 'load' (all assets ready) OR the minimum,
     whichever comes LAST — so the bar always completes naturally.
   • Shows on EVERY visit / refresh (no sessionStorage tricks).
   ================================================================ */
function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) { document.body.classList.remove('preloader-active'); return; }

  const MIN_MS = 2400; // keep screen visible at least this long
  const start  = Date.now();
  let   pageLoaded = false;

  /* Called when both conditions are satisfied */
  function dismiss() {
    const elapsed = Date.now() - start;
    const delay   = Math.max(0, MIN_MS - elapsed);

    setTimeout(() => {
      preloader.classList.add('hide');
      document.body.classList.remove('preloader-active');

      /* Remove from DOM after transition to free memory */
      preloader.addEventListener('transitionend', () => {
        preloader.remove();
      }, { once: true });

      /* Safety fallback: remove after 1 s even if transition never fires */
      setTimeout(() => { if (preloader.parentNode) preloader.remove(); }, 900);
    }, delay);
  }

  /* Listen for all assets to finish loading */
  if (document.readyState === 'complete') {
    pageLoaded = true;
    dismiss();
  } else {
    window.addEventListener('load', () => {
      pageLoaded = true;
      dismiss();
    }, { once: true });

    /* Hard timeout safety net: dismiss after 6 s regardless */
    setTimeout(() => { if (!pageLoaded) dismiss(); }, 6000);
  }
}

/* ── STICKY HEADER ── */
function initHeader() {
  const navbar = $('#navbar');
  if (!navbar) return;
  const scrollHandler = () => {
    navbar.classList.toggle('scrolled', window.scrollY > 60);
  };
  on(window, 'scroll', scrollHandler, { passive: true });
  scrollHandler();
}

/* ── MOBILE MENU ── */
function initMobileMenu() {
  const burger  = $('#hamburger');
  const links   = $('#navLinks');
  const overlay = $('#mobileOverlay');
  const dropToggle = $('#deptMenuBtn');
  const dropdown   = dropToggle?.closest('.dropdown');

  if (!burger || !links) return;

  function openMenu() {
    links.classList.add('open');
    overlay.classList.add('open');
    burger.classList.add('active');
    burger.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
  }
  function closeMenu() {
    links.classList.remove('open');
    overlay.classList.remove('open');
    burger.classList.remove('active');
    burger.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    dropdown?.classList.remove('mobile-open');
  }

  on(burger, 'click', () => links.classList.contains('open') ? closeMenu() : openMenu());
  on(overlay, 'click', closeMenu);

  // Mobile dropdown accordion
  if (dropToggle && dropdown) {
    on(dropToggle, 'click', (e) => {
      if (window.innerWidth <= 900) {
        e.preventDefault();
        dropdown.classList.toggle('mobile-open');
      }
    });
  }

  // Close on nav link click (mobile)
  $$('.nav-link:not(.dropdown-toggle)', links).forEach(link => {
    on(link, 'click', () => { if (window.innerWidth <= 900) closeMenu(); });
  });
  $$('.dropdown-item', links).forEach(item => {
    on(item, 'click', () => { if (window.innerWidth <= 900) closeMenu(); });
  });

  // Close on resize
  on(window, 'resize', () => { if (window.innerWidth > 900) closeMenu(); });
}

/* ── DOCTOR CAROUSEL ── */
let carouselPaused = false;
let carouselFrozen = false;   // true when a dept tab is active
let activeFilter   = 'all';
let touchStartX    = 0;
let touchStartTime = 0;

function buildDoctorCard(doc) {
  const c = DEPT_COLORS[doc.dept] || { bg: '#EEF3FD', color: '#1A4FD8' };
  const card = document.createElement('div');
  card.className = 'doctor-card';
  card.dataset.dept = doc.dept;
  card.innerHTML = `
    <div class="doctor-card-img-wrap">
      <img src="${doc.img}" alt="${doc.name}, ${doc.dept}" class="doctor-card-img" loading="lazy" width="240" height="200" />
      <span class="doctor-dept-badge" style="background:${c.bg};color:${c.color}">${doc.dept}</span>
    </div>
    <div class="doctor-card-body">
      <div class="doctor-name">${doc.name}</div>
      <div class="doctor-specialty">${doc.dept}</div>
      <div class="doctor-exp">⏱ ${doc.exp} Experience</div>
      <a href="#appointment" class="doctor-card-btn" aria-label="Book appointment with ${doc.name}">Book Appointment</a>
    </div>`;
  return card;
}

/* ── Pause/Resume helpers ──
   We use animationPlayState directly on the inline style because
   renderCarousel sets track.style.animation as an inline style,
   and a CSS class cannot override an inline style (specificity).
   Setting track.style.animationPlayState always wins. ── */
function pauseCarousel() {
  const track = $('#carouselTrack');
  if (track) track.style.animationPlayState = 'paused';
}
function resumeCarousel() {
  const track = $('#carouselTrack');
  if (track) track.style.animationPlayState = 'running';
}

function initCarousel() {
  const track     = $('#carouselTrack');
  const container = $('#carouselContainer');
  if (!track || !container) return;

  renderCarousel(DOCTORS);

  // ── Hover pause (desktop) ──
  // Only active when All Doctors tab is shown (carouselFrozen = false)
  on(container, 'mouseenter', () => {
    if (carouselFrozen) return;
    carouselPaused = true;
    pauseCarousel();
  });
  on(container, 'mouseleave', () => {
    if (carouselFrozen) return;
    carouselPaused = false;
    resumeCarousel();
  });

  // ── Touch pause (mobile) ──
  on(container, 'touchstart', (e) => {
    touchStartX    = e.touches[0].clientX;
    touchStartTime = Date.now();
    if (!carouselFrozen) pauseCarousel();
  }, { passive: true });
  on(container, 'touchend', () => {
    if (!carouselFrozen) {
      setTimeout(() => resumeCarousel(), 200);
    }
  }, { passive: true });

  // ── Focus pause (keyboard accessibility) ──
  on(track, 'focusin',  () => { if (!carouselFrozen) pauseCarousel(); });
  on(track, 'focusout', () => { if (!carouselFrozen) resumeCarousel(); });
}

function renderCarousel(doctors) {
  const track = $('#carouselTrack');
  if (!track) return;

  // Reset
  track.innerHTML = '';
  track.style.animation         = '';
  track.style.animationPlayState = '';
  track.style.flexWrap          = '';
  track.style.justifyContent    = '';
  track.style.paddingLeft       = '';
  track.style.transform         = '';

  const visible = activeFilter === 'all'
    ? doctors
    : doctors.filter(d => d.dept === activeFilter);

  if (visible.length === 0) {
    track.style.animation = 'none';
    const msg = document.createElement('div');
    msg.style.cssText = 'padding:40px 32px;font-size:1.0625rem;color:#6B7280;';
    msg.textContent = 'No doctors found for this department.';
    track.appendChild(msg);
    return;
  }

  if (carouselFrozen) {
    // ── Dept filter: static grid, no scroll ──
    visible.forEach(doc => track.appendChild(buildDoctorCard(doc)));
    track.style.animation      = 'none';
    track.style.flexWrap       = 'wrap';
    track.style.justifyContent = 'center';
    track.style.paddingLeft    = '24px';
  } else {
    // ── All Doctors: infinite auto-scroll ──
    const minItems   = Math.max(8, visible.length);
    const repeatCount = Math.ceil(minItems / visible.length) * 2;
    for (let i = 0; i < repeatCount; i++) {
      visible.forEach(doc => track.appendChild(buildDoctorCard(doc)));
    }
    requestAnimationFrame(() => {
      const cardW    = 240 + 24; // card width + gap
      const totalW   = visible.length * cardW;
      const duration = totalW / 60;   // 60 px/sec → smooth medium speed
      track.style.animation         = `carousel-slide ${duration}s linear infinite`;
      track.style.animationPlayState = 'running';
    });
  }
}

/* ── DOCTOR FILTERS ── */
function initDoctorFilters() {
  const filters = $$('.doc-filter');
  filters.forEach(btn => {
    on(btn, 'click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.dataset.filter || 'all';
      activeFilter = filter;

      if (filter === 'all') {
        // Resume the infinite scroll
        carouselFrozen = false;
      } else {
        // Freeze: stop the loop and show only this dept
        carouselFrozen = true;
      }

      renderCarousel(DOCTORS);
    });
  });
}

/* ── TIMETABLE FILTERS ── */
function initTimetableFilters() {
  const filters = $$('.tt-filter');
  const rows    = $$('#timetableBody tr[data-dept]');

  filters.forEach(btn => {
    on(btn, 'click', () => {
      filters.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const dept = btn.dataset.dept;

      rows.forEach(row => {
        if (dept === 'all' || row.dataset.dept === dept) {
          row.style.display = '';
          row.style.opacity = '0';
          row.style.transform = 'translateY(8px)';
          requestAnimationFrame(() => {
            row.style.transition = 'opacity 0.3s ease, transform 0.3s ease';
            row.style.opacity = '1';
            row.style.transform = 'translateY(0)';
          });
        } else {
          row.style.display = 'none';
        }
      });
    });
  });
}

/* ── FORM VALIDATION ── */
function validateApptForm() {
  let valid = true;
  const clear = id => { const el = document.getElementById(id); if (el) el.textContent = ''; };
  const err   = (id, msg) => { const el = document.getElementById(id); if (el) el.textContent = msg; valid = false; };
  const f = id => document.getElementById(id);

  clear('nameError'); clear('phoneError'); clear('emailError'); clear('deptError'); clear('dateError');

  if (!f('appt-name')?.value.trim())    err('nameError', 'Full name is required.');
  if (!f('appt-phone')?.value.trim())   err('phoneError', 'Phone number is required.');
  if (f('appt-email')?.value && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f('appt-email').value)) {
    err('emailError', 'Please enter a valid email address.');
  }
  if (!f('appt-dept')?.value)  err('deptError', 'Please select a department.');
  if (!f('appt-date')?.value)  err('dateError', 'Please select a preferred date.');

  return valid;
}

function initForms() {
  // Appointment Form
  const apptForm    = $('#appointmentForm');
  const formSuccess = $('#formSuccess');
  const successClose = $('#formSuccessClose');

  on(apptForm, 'submit', (e) => {
    e.preventDefault();
    if (!validateApptForm()) return;
    apptForm.style.display  = 'none';
    formSuccess.style.display = 'block';
  });
  on(successClose, 'click', () => {
    apptForm.reset();
    apptForm.style.display  = '';
    formSuccess.style.display = 'none';
  });

  // Contact Form
  const contactForm    = $('#contactForm');
  const contactSuccess = $('#contactSuccess');
  const contactClose   = $('#contactSuccessClose');

  on(contactForm, 'submit', (e) => {
    e.preventDefault();
    const name    = $('#contact-name')?.value.trim();
    const phone   = $('#contact-phone')?.value.trim();
    const email   = $('#contact-email')?.value.trim();
    const message = $('#contact-message')?.value.trim();
    if (!name || !phone || !email || !message) {
      alert('Please fill in all required fields.');
      return;
    }
    contactForm.style.display  = 'none';
    contactSuccess.style.display = 'block';
  });
  on(contactClose, 'click', () => {
    contactForm.reset();
    contactForm.style.display    = '';
    contactSuccess.style.display = 'none';
  });
}

/* ── SET MIN DATE (today) ── */
function setMinDate() {
  const dateInput = $('#appt-date');
  if (!dateInput) return;
  const today = new Date().toISOString().split('T')[0];
  dateInput.setAttribute('min', today);
}

/* ── SIMPLE AOS (Animate On Scroll) ── */
function initAOS() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    $$('[data-aos]').forEach(el => el.classList.add('aos-animate'));
    return;
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const delay = parseInt(entry.target.dataset.aosDelay || 0);
        setTimeout(() => entry.target.classList.add('aos-animate'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -48px 0px' });

  $$('[data-aos]').forEach(el => observer.observe(el));
}

/* ── BACK TO TOP ── */
function initBackToTop() {
  const btn = $('#backToTop');
  if (!btn) return;
  on(window, 'scroll', () => {
    btn.classList.toggle('visible', window.scrollY > 400);
  }, { passive: true });
  on(btn, 'click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
}

/* ── SMOOTH SCROLL ── */
function initSmoothScroll() {
  on(document, 'click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const id = link.getAttribute('href');
    if (!id || id === '#') return;
    const target = document.querySelector(id);
    if (!target) return;
    e.preventDefault();
    const headerH = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-h')) || 72;
    const offset  = target.getBoundingClientRect().top + window.scrollY - headerH - 8;
    window.scrollTo({ top: offset, behavior: 'smooth' });
  });
}

/* ── NAV ACTIVE HIGHLIGHT ── */
function initNavHighlight() {
  const sections = $$('section[id]');
  const links    = $$('.nav-link');
  if (!sections.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        links.forEach(l => l.classList.remove('active'));
        const match = links.find(l => l.getAttribute('href') === `#${entry.target.id}`);
        if (match) match.classList.add('active');
      }
    });
  }, { threshold: 0.35 });

  sections.forEach(s => observer.observe(s));
}

/* ── KEYBOARD ACCESSIBILITY FOR DROPDOWN ── */
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    // Close mobile menu
    const links   = $('#navLinks');
    const overlay = $('#mobileOverlay');
    const burger  = $('#hamburger');
    if (links?.classList.contains('open')) {
      links.classList.remove('open');
      overlay?.classList.remove('open');
      burger?.classList.remove('active');
      burger?.setAttribute('aria-expanded', 'false');
      document.body.style.overflow = '';
    }
  }
});

/* ── PERFORMANCE: preload critical images ── */
(function preloadCritical() {
  const preloads = ['images/hero_doctors.jpg', 'images/logo.png'];
  preloads.forEach(src => {
    const link = document.createElement('link');
    link.rel  = 'preload';
    link.as   = 'image';
    link.href = src;
    document.head.appendChild(link);
  });
})();
