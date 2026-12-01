/**
 * ELECTRONIC - Landing Page Scripts
 * Handles navigation, scroll reveals, audio behavior, and UI interactions.
 */
(() => {
  'use strict';

  const header = document.getElementById('site-header');
  const navToggle = document.getElementById('nav-toggle');
  const navMenu = document.getElementById('nav-menu');
  const navLinks = document.querySelectorAll('.nav__link');
  const yearEl = document.getElementById('year');

  // -----------------------------
  // Footer year
  // -----------------------------
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  // -----------------------------
  // Header scroll state
  // -----------------------------
  const onScrollHeader = () => {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 20);
  };
  window.addEventListener('scroll', onScrollHeader, { passive: true });
  onScrollHeader();

  // -----------------------------
  // Mobile navigation
  // -----------------------------
  const closeMenu = () => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'false');
    navToggle.setAttribute('aria-label', 'Abrir menú');
    navMenu.classList.remove('is-open');
  };

  const openMenu = () => {
    if (!navToggle || !navMenu) return;
    navToggle.setAttribute('aria-expanded', 'true');
    navToggle.setAttribute('aria-label', 'Cerrar menú');
    navMenu.classList.add('is-open');
  };

  if (navToggle && navMenu) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      isOpen ? closeMenu() : openMenu();
    });

    navLinks.forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('click', (e) => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      if (!isOpen) return;
      if (!navMenu.contains(e.target) && !navToggle.contains(e.target)) {
        closeMenu();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeMenu();
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 860) closeMenu();
    });
  }

  // -----------------------------
  // Smooth scroll for anchor links
  // -----------------------------
  document.querySelectorAll('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', (e) => {
      const targetId = anchor.getAttribute('href');
      if (!targetId || targetId === '#') return;
      const target = document.querySelector(targetId);
      if (!target) return;
      e.preventDefault();
      const headerOffset = (header ? header.offsetHeight : 0) + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - headerOffset;
      window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
      history.pushState(null, '', targetId);
    });
  });

  // -----------------------------
  // Reveal on scroll
  // -----------------------------
  const revealElements = document.querySelectorAll('.reveal');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (prefersReducedMotion) {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  } else if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealElements.forEach((el) => revealObserver.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-visible'));
  }

  // -----------------------------
  // Active nav link on scroll
  // -----------------------------
  const sections = document.querySelectorAll('section[id]');
  const setActiveLink = () => {
    const scrollPos = window.scrollY + (header ? header.offsetHeight : 0) + 100;
    let currentId = '';
    sections.forEach((section) => {
      const top = section.offsetTop;
      const height = section.offsetHeight;
      if (scrollPos >= top && scrollPos < top + height) {
        currentId = section.getAttribute('id');
      }
    });
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${currentId}`);
    });
  };
  window.addEventListener('scroll', setActiveLink, { passive: true });
  setActiveLink();

  // -----------------------------
  // Audio: ON by default, activate at 20% scroll, play only once
  // -----------------------------
  const audio = document.getElementById('bg-audio');
  const audioToggle = document.getElementById('audio-toggle');

  if (audio && audioToggle) {
    let audioEnabled = true; // default ON
    let hasTriggeredScrollPlay = false;
    let hasPlayedOnce = false;
    let pendingPlay = false;
    audio.volume = 0.5;

    const syncAudioUI = () => {
      audioToggle.setAttribute('aria-pressed', String(audioEnabled));
      if (hasPlayedOnce) {
        audioToggle.setAttribute('aria-label', 'Audio reproducido');
        audioToggle.title = 'Audio reproducido';
      } else {
        audioToggle.setAttribute('aria-label', audioEnabled ? 'Silenciar audio' : 'Activar audio');
        audioToggle.title = audioEnabled ? 'Audio encendido' : 'Audio apagado';
      }
    };

    const attemptPlay = async () => {
      if (!audioEnabled || hasPlayedOnce) return;
      try {
        await audio.play();
        pendingPlay = false;
      } catch (err) {
        // Autoplay blocked: wait for first user interaction
        pendingPlay = true;
      }
    };

    const playOnFirstInteraction = async () => {
      if (!pendingPlay || !audioEnabled || hasPlayedOnce) return;
      await attemptPlay();
      if (!pendingPlay) {
        removeInteractionListeners();
      }
    };

    const interactionEvents = ['click', 'touchstart', 'keydown'];
    const removeInteractionListeners = () => {
      interactionEvents.forEach((evt) =>
        document.removeEventListener(evt, playOnFirstInteraction, true)
      );
    };
    const addInteractionListeners = () => {
      interactionEvents.forEach((evt) =>
        document.addEventListener(evt, playOnFirstInteraction, true)
      );
    };
    addInteractionListeners();

    audio.addEventListener('ended', () => {
      hasPlayedOnce = true;
      audioEnabled = false;
      pendingPlay = false;
      removeInteractionListeners();
      syncAudioUI();
    });

    const getScrollPercent = () => {
      const doc = document.documentElement;
      const scrollable = doc.scrollHeight - window.innerHeight;
      if (scrollable <= 0) return 0;
      return window.scrollY / scrollable;
    };

    const handleAudioScrollTrigger = () => {
      if (hasTriggeredScrollPlay || hasPlayedOnce) return;
      if (getScrollPercent() >= 0.2) {
        hasTriggeredScrollPlay = true;
        attemptPlay();
      }
    };

    window.addEventListener('scroll', handleAudioScrollTrigger, { passive: true });
    // In case page loads already scrolled
    handleAudioScrollTrigger();

    audioToggle.addEventListener('click', async () => {
      if (hasPlayedOnce) return;
      audioEnabled = !audioEnabled;
      syncAudioUI();
      if (audioEnabled) {
        await attemptPlay();
      } else {
        audio.pause();
        pendingPlay = false;
      }
    });

    syncAudioUI();
  }

  // -----------------------------
  // Responsive hero video (lighter file on mobile / data saver)
  // -----------------------------
  const heroVideo = document.getElementById('hero-video');
  const heroSource = heroVideo ? heroVideo.querySelector('source[data-mobile-src]') : null;

  if (heroVideo && heroSource) {
    const isSmallScreen = window.matchMedia('(max-width: 860px), (max-height: 500px) and (pointer: coarse)').matches;
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    const prefersLighterVideo = isSmallScreen || (connection && connection.saveData);

    if (prefersLighterVideo) {
      heroSource.src = heroSource.dataset.mobileSrc;
      heroVideo.load();
      const heroPlay = heroVideo.play();
      if (heroPlay && typeof heroPlay.catch === 'function') heroPlay.catch(() => {});
    }
  }

  // -----------------------------
  // Pause videos when out of view (performance)
  // -----------------------------
  const managedVideos = document.querySelectorAll('video[autoplay]');
  if ('IntersectionObserver' in window && managedVideos.length) {
    const videoObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const video = entry.target;
          if (entry.isIntersecting) {
            const playPromise = video.play();
            if (playPromise && typeof playPromise.catch === 'function') {
              playPromise.catch(() => {});
            }
          } else {
            video.pause();
          }
        });
      },
      { threshold: 0.2 }
    );
    managedVideos.forEach((video) => videoObserver.observe(video));
  }
})();
