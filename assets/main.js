(() => {
  'use strict';

  const root = document.documentElement;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => [...scope.querySelectorAll(selector)];

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(hover: hover) and (pointer: fine)').matches;

  window.portfolioReady = true;

  const menuButton = $('.menu-toggle');
  const nav = $('.main-nav');

  function setMenu(open) {
    menuButton.setAttribute('aria-expanded', String(open));
    menuButton.setAttribute('aria-label', open ? 'بستن منو' : 'باز کردن منو');
    nav.classList.toggle('is-open', open);
  }

  if (menuButton && nav) {
    menuButton.addEventListener('click', () => {
      setMenu(menuButton.getAttribute('aria-expanded') !== 'true');
    });
    nav.addEventListener('click', event => {
      if (event.target.closest('a')) setMenu(false);
    });
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape') setMenu(false);
    });
    document.addEventListener('click', event => {
      if (!event.target.closest('.site-header')) setMenu(false);
    });
  }

  // Keep Persian words intact and animate them as whole units.
  function splitWords(heading) {
    let count = 0;
    const walk = parent => {
      [...parent.childNodes].forEach(node => {
        if (node.nodeType === Node.ELEMENT_NODE) {
          if (node.tagName !== 'BR') walk(node);
          return;
        }
        if (node.nodeType !== Node.TEXT_NODE) return;

        const fragment = document.createDocumentFragment();
        node.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (!part.trim()) {
            fragment.append(part);
            return;
          }
          const mask = document.createElement('span');
          const word = document.createElement('span');
          mask.className = 'w';
          word.className = 'wi';
          word.style.setProperty('--wi', count++);
          word.textContent = part;
          mask.append(word);
          fragment.append(mask);
        });
        node.replaceWith(fragment);
      });
    };
    walk(heading);
  }

  if (!reduceMotion) $$('[data-split]').forEach(splitWords);

  function setupReveal() {
    $$('[data-stagger]').forEach(group => {
      $$(':scope > .reveal', group).forEach((item, index) => {
        item.style.setProperty('--d', `${index * 90}ms`);
      });
    });

    const targets = $$('.reveal, [data-split]');
    if (reduceMotion || !('IntersectionObserver' in window)) {
      targets.forEach(el => el.classList.add('is-visible'));
      return;
    }

    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.classList.add('is-visible');
        observer.unobserve(el);

        // Remove the entrance class after its transition so card hover styles can take over.
        if (el.classList.contains('reveal')) {
          const delay = parseInt(el.style.getPropertyValue('--d'), 10) || 0;
          setTimeout(() => el.classList.remove('reveal'), 1500 + delay);
        }
      });
    }, { threshold: 0.15, rootMargin: '0px 0px -40px 0px' });
    targets.forEach(el => observer.observe(el));
  }

  // Wait briefly for the font before revealing the page.
  const fontsLoaded = document.fonts ? document.fonts.ready : Promise.resolve();
  Promise.race([fontsLoaded, new Promise(resolve => setTimeout(resolve, 900))]).then(() => {
    root.classList.add('is-ready');
    setupReveal();
  });

  // Pause decorative animations while their sections are off-screen.
  if ('IntersectionObserver' in window) {
    const looping = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting));
    });
    $$('.hero-visual, .hero-glow, .marquee, .story-visual').forEach(el => looping.observe(el));
  }

  const progress = $('.scroll-progress span');
  const heroVisual = $('.hero-visual');
  let scrollQueued = false;

  function onScroll() {
    if (scrollQueued) return;
    scrollQueued = true;
    requestAnimationFrame(() => {
      const max = root.scrollHeight - innerHeight;
      if (progress) progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
      if (heroVisual && finePointer && !reduceMotion && scrollY < 900) {
        heroVisual.style.setProperty('--sy', scrollY);
      }
      scrollQueued = false;
    });
  }
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  if (finePointer && !reduceMotion) {
    const aura = $('.pointer-aura');
    const layers = $$('[data-parallax]').map(el => ({ el, x: 0, y: 0, visible: true }));
    let targetX = 0;
    let targetY = 0;
    let frame = 0;

    const step = () => {
      let moving = false;
      layers.forEach(layer => {
        if (!layer.visible) return;
        layer.x += (targetX - layer.x) * 0.08;
        layer.y += (targetY - layer.y) * 0.08;
        layer.el.style.setProperty('--px', layer.x.toFixed(3));
        layer.el.style.setProperty('--py', layer.y.toFixed(3));
        if (Math.abs(targetX - layer.x) > 0.002 || Math.abs(targetY - layer.y) > 0.002) moving = true;
      });
      frame = moving ? requestAnimationFrame(step) : 0;
    };

    if ('IntersectionObserver' in window) {
      const watcher = new IntersectionObserver(entries => {
        entries.forEach(entry => {
          const layer = layers.find(item => item.el === entry.target);
          if (layer) layer.visible = entry.isIntersecting;
        });
      });
      layers.forEach(layer => watcher.observe(layer.el));
    }

    addEventListener('pointermove', event => {
      if (aura) {
        aura.style.opacity = '.9';
        aura.style.transform = `translate3d(${event.clientX}px, ${event.clientY}px, 0) translate(-50%, -50%)`;
      }
      targetX = (event.clientX / innerWidth - 0.5) * 2;
      targetY = (event.clientY / innerHeight - 0.5) * 2;
      if (!frame) frame = requestAnimationFrame(step);
    }, { passive: true });
    document.addEventListener('pointerleave', () => {
      if (aura) aura.style.opacity = '0';
    });

    $$('.spot').forEach(card => {
      card.addEventListener('pointermove', event => {
        const box = card.getBoundingClientRect();
        card.style.setProperty('--mx', `${event.clientX - box.left}px`);
        card.style.setProperty('--my', `${event.clientY - box.top}px`);
      }, { passive: true });
    });

    $$('.magnetic').forEach(el => {
      const pull = parseFloat(el.dataset.magnet) || 0.25;
      el.addEventListener('pointermove', event => {
        const box = el.getBoundingClientRect();
        const dx = (event.clientX - box.left - box.width / 2) * pull;
        const dy = (event.clientY - box.top - box.height / 2) * pull;
        el.style.translate = `${dx}px ${dy}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  const rotator = $('.role-rotator');
  if (rotator && !reduceMotion) {
    const words = (rotator.dataset.words || '').split(',').map(w => w.trim()).filter(Boolean);
    let current = 0;
    if (words.length > 1) {
      setInterval(() => {
        rotator.classList.add('is-changing');
        setTimeout(() => {
          current = (current + 1) % words.length;
          rotator.textContent = words[current];
          rotator.classList.remove('is-changing');
        }, 220);
      }, 3200);
    }
  }

  if (!reduceMotion) {
    document.addEventListener('click', event => {
      const link = event.target.closest('a[href]');
      if (!link || event.defaultPrevented || event.button !== 0) return;
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (link.target && link.target !== '_self') return;

      const url = new URL(link.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      event.preventDefault();
      root.classList.add('is-leaving');
      setTimeout(() => { location.href = url.href; }, 260);
    });
    // Clear the exit state when the browser restores this page from cache.
    addEventListener('pageshow', event => {
      if (event.persisted) root.classList.remove('is-leaving');
    });
  }

  $$('[data-year]').forEach(el => { el.textContent = new Date().getFullYear(); });
})();
