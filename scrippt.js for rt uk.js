/* Rantau UK — interactions. Plain JS, no libraries. */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Sticky header ---------- */
  var header = document.getElementById('header');
  var hero = document.querySelector('.hero');

  var cue = document.getElementById('scrollCue');

  function onScroll() {
    var threshold = hero ? hero.offsetHeight - 120 : 80;
    header.classList.toggle('is-solid', window.scrollY > 40);
    if (window.scrollY > threshold) header.classList.add('is-solid');

    // Keep the scroll cue over the dark hero, then hide it once the hero is gone.
    if (cue && hero) {
      var heroBox = hero.getBoundingClientRect();
      cue.style.bottom = Math.max(12, window.innerHeight - heroBox.bottom + 12) + 'px';
      cue.classList.toggle('is-hidden', heroBox.bottom < 140);
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- Mobile menu ---------- */
  var menuBtn = document.getElementById('menuBtn');
  var drawer = document.getElementById('drawer');

  function setMenu(open) {
    menuBtn.setAttribute('aria-expanded', String(open));
    menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    drawer.hidden = !open;
    document.body.style.overflow = open ? 'hidden' : '';
  }

  menuBtn.addEventListener('click', function () {
    setMenu(menuBtn.getAttribute('aria-expanded') !== 'true');
  });

  drawer.addEventListener('click', function (e) {
    if (e.target.closest('a')) setMenu(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && !drawer.hidden) {
      setMenu(false);
      menuBtn.focus();
    }
  });

  window.addEventListener('resize', function () {
    if (window.innerWidth > 1080 && !drawer.hidden) setMenu(false);
  });

  /* ---------- Reveal on scroll ---------- */
  var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));

  if (reduceMotion || !('IntersectionObserver' in window)) {
    reveals.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-in');
        revealObs.unobserve(entry.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });

    reveals.forEach(function (el, i) {
      el.style.setProperty('--d', (i % 4) * 70 + 'ms');
      revealObs.observe(el);
    });
  }

  /* ---------- Counters ---------- */
  var counters = Array.prototype.slice.call(document.querySelectorAll('[data-count]'));

  function runCounter(el) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    var suffix = el.getAttribute('data-suffix') || '';
    var plain = el.getAttribute('data-plain') === 'true';

    if (reduceMotion || isNaN(target)) {
      el.textContent = plain ? String(target) : target.toLocaleString('en-GB') + suffix;
      return;
    }

    var start = null;
    var dur = 1200;

    function step(ts) {
      if (start === null) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      var value = Math.round(target * eased);
      el.textContent = plain ? String(value) : value.toLocaleString('en-GB') + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  if ('IntersectionObserver' in window) {
    var countObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        runCounter(entry.target);
        countObs.unobserve(entry.target);
      });
    }, { threshold: 0.6 });

    counters.forEach(function (el) { countObs.observe(el); });
  }

  /* ---------- Timeline rail fill ---------- */
  var timeline = document.getElementById('timeline');
  var railFill = document.getElementById('railFill');

  function updateRail() {
    if (!timeline || !railFill) return;
    var rect = timeline.getBoundingClientRect();
    var vh = window.innerHeight;
    var progress = (vh * 0.75 - rect.top) / rect.height;
    progress = Math.max(0, Math.min(1, progress));
    railFill.style.height = (progress * 100) + '%';
  }

  if (!reduceMotion) {
    window.addEventListener('scroll', updateRail, { passive: true });
    window.addEventListener('resize', updateRail);
    updateRail();
  } else if (railFill) {
    railFill.style.height = '100%';
  }

  /* ---------- Programme tabs ---------- */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));

  function showPanel(id) {
    tabs.forEach(function (t) {
      var active = t.getAttribute('data-tab') === id;
      t.classList.toggle('is-active', active);
      t.setAttribute('aria-selected', String(active));
      t.tabIndex = active ? 0 : -1;
    });

    document.querySelectorAll('.prog-panel').forEach(function (panel) {
      var active = panel.getAttribute('data-panel') === id;
      panel.hidden = !active;
      panel.classList.toggle('is-active', active);
      if (active) {
        // Restart the list animation.
        panel.querySelectorAll('li').forEach(function (li) {
          li.style.animation = 'none';
          void li.offsetWidth;
          li.style.animation = '';
        });
      }
    });
  }

  tabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () {
      showPanel(tab.getAttribute('data-tab'));
    });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowRight') next = tabs[(i + 1) % tabs.length];
      if (e.key === 'ArrowLeft') next = tabs[(i - 1 + tabs.length) % tabs.length];
      if (!next) return;
      e.preventDefault();
      next.focus();
      showPanel(next.getAttribute('data-tab'));
    });
  });

  /* ---------- Nav active state ---------- */
  var sections = Array.prototype.slice.call(document.querySelectorAll('main section[id]'));
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav a'));

  if ('IntersectionObserver' in window && navLinks.length) {
    var navObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = '#' + entry.target.id;
        navLinks.forEach(function (a) {
          a.classList.toggle('is-current', a.getAttribute('href') === id);
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });

    sections.forEach(function (s) { navObs.observe(s); });
  }

  /* ---------- Mock modal ---------- */
  var modal = document.getElementById('modal');
  var modalTitle = document.getElementById('modalTitle');
  var modalSub = document.getElementById('modalSub');
  var modalForm = document.getElementById('modalForm');
  var modalSuccess = document.getElementById('modalSuccess');
  var modalClose = document.getElementById('modalClose');
  var modalDone = document.getElementById('modalDone');

  var copy = {
    tickets: {
      title: 'Get early-bird tickets',
      sub: 'Leave your name and email to get an early-bird link. This is a demo, so nothing is sent or saved.'
    },
    volunteer: {
      title: 'Volunteer at the festival',
      sub: 'Tell us who you are. We need help with stalls, the kids\u2019 zone and the helpline. Demo form only.'
    },
    stall: {
      title: 'Apply for a stall',
      sub: 'Tell us your name and what you cook. This is a demo form, so no application is really sent.'
    },
    affiliate: {
      title: 'Affiliate your association',
      sub: 'Leave your details and we will come back to you. Demo form only.'
    },
    partner: {
      title: 'Partner with Rantau UK',
      sub: 'Sponsor the festival or a community programme. Demo form only.'
    }
  };

  function openModal(kind) {
    var data = copy[kind] || copy.tickets;
    modalTitle.textContent = data.title;
    modalSub.textContent = data.sub;
    modalForm.hidden = false;
    modalSuccess.hidden = true;
    modalForm.reset();
    if (typeof modal.showModal === 'function') {
      modal.showModal();
    } else {
      modal.setAttribute('open', '');
    }
    window.setTimeout(function () {
      var first = modal.querySelector('input');
      if (first) first.focus();
    }, 120);
  }

  function closeModal() {
    if (typeof modal.close === 'function') modal.close();
    else modal.removeAttribute('open');
  }

  document.querySelectorAll('[data-modal]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      openModal(btn.getAttribute('data-modal'));
    });
  });

  modalClose.addEventListener('click', closeModal);
  modalDone.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });

  /* ---------- Forms (demo only, nothing stored) ---------- */
  function validEmail(value) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value);
  }

  function markInvalid(input, bad) {
    input.setAttribute('aria-invalid', bad ? 'true' : 'false');
  }

  // Join form
  var joinForm = document.getElementById('join-form');
  if (joinForm) {
    joinForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('j-name');
      var email = document.getElementById('j-email');
      var msg = joinForm.querySelector('.form-msg');
      var ok = true;

      if (name.value.trim().length < 2) { markInvalid(name, true); ok = false; }
      else markInvalid(name, false);

      if (!validEmail(email.value.trim())) { markInvalid(email, true); ok = false; }
      else markInvalid(email, false);

      msg.hidden = false;
      if (!ok) {
        msg.className = 'form-msg is-error';
        msg.textContent = 'Please add your name and a valid email address.';
        return;
      }

      msg.className = 'form-msg';
      msg.textContent = 'Terima kasih, ' + name.value.trim().split(' ')[0] + '! You are on the list. This is a demo, so no data was sent or saved.';
      joinForm.querySelectorAll('input, select, button[type="submit"]').forEach(function (el) {
        el.disabled = true;
      });
    });
  }

  // Modal form
  if (modalForm) {
    modalForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = document.getElementById('m-name');
      var email = document.getElementById('m-email');
      var ok = true;

      if (name.value.trim().length < 2) { markInvalid(name, true); ok = false; }
      else markInvalid(name, false);

      if (!validEmail(email.value.trim())) { markInvalid(email, true); ok = false; }
      else markInvalid(email, false);

      if (!ok) {
        var first = modal.querySelector('[aria-invalid="true"]');
        if (first) first.focus();
        return;
      }

      modalForm.hidden = true;
      modalSuccess.hidden = false;
      modalDone.focus();
    });
  }
})();
