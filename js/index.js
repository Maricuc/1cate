(() => {
  "use strict";

  document.addEventListener('DOMContentLoaded', () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ==========================================
    // 1. МОБИЛЬНОЕ МЕНЮ (БУРГЕР)
    // ==========================================
    const menuToggle = document.getElementById('menu-toggle');
    const mobileNav = document.getElementById('mobile-nav');

    if (menuToggle && mobileNav) {
      menuToggle.addEventListener('click', () => {
        const isOpen = mobileNav.classList.contains('is-open');
        mobileNav.classList.toggle('is-open');
        menuToggle.setAttribute('aria-expanded', String(!isOpen));
        
        const icon = menuToggle.querySelector('i');
        if (icon) icon.className = !isOpen ? 'fas fa-times' : 'fas fa-bars';
      });

      mobileNav.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
          mobileNav.classList.remove('is-open');
          menuToggle.setAttribute('aria-expanded', 'false');
          const icon = menuToggle.querySelector('i');
          if (icon) icon.className = 'fas fa-bars';
        });
      });
    }

    // ==========================================
    // 2. ОТЗЫВЫ И КОТИК (localStorage + try/catch)
    // ==========================================
    const reviewButton = document.getElementById('sendReviewBtn');
    const reviewInput = document.getElementById('reviewMessage');
    const catResult = document.getElementById('catResult');
    const catImage = document.getElementById('catImage');
    const reviewFill = document.getElementById('reviewFill');

    const showCat = (text = 'Спасибо! Барсик уже проверяет ваш отзыв') => {
      if (!catResult || !catImage) return;
      catResult.replaceChildren();
      const thankYouText = document.createElement('p');
      thankYouText.textContent = text;
      thankYouText.className = 'feedback__thanks';
      
      // ПУТЬ К КОТИКУ ОБНОВЛЕН НА WEBP
      catImage.src = 'images/hero/rr.webp'; 
      
      catResult.appendChild(thankYouText);
      catResult.appendChild(catImage);
      catResult.classList.add('is-visible');
    };

    if (reviewButton && reviewInput && catResult && catImage) {
      try {
        const savedReview = localStorage.getItem('lastReview');
        if (savedReview) {
          showCat('С возвращением! Барсик помнит ваш прошлый отзыв.');
        }
      } catch (e) {
        console.warn('LocalStorage недоступен', e);
      }

      reviewButton.addEventListener('click', () => {
        try {
          const message = reviewInput.value.trim();

          if (!message) {
            catResult.textContent = 'Барсику интересно знать ваше мнение';
            catResult.classList.add('is-visible');
            return;
          }

          localStorage.setItem('lastReview', message);
          showCat();

          if (reviewFill) reviewFill.style.width = '100%';

          setTimeout(() => {
            reviewInput.value = ''; 
            if (reviewFill) reviewFill.style.width = '0%'; 
          }, 1500);

        } catch (error) {
          console.error("Ошибка при отправке отзыва:", error);
          catResult.textContent = 'Произошла ошибка. Попробуйте еще раз.';
        }
      });
    }

    // ==========================================
    // 3. ЛАПКИ
    // ==========================================
    if (!prefersReducedMotion && window.matchMedia('(pointer: fine)').matches) {
      let lastPawTime = 0;
      const pawDelay = 100;

      document.addEventListener('mousemove', (event) => {
        const now = Date.now();
        if (now - lastPawTime < pawDelay) return;
        lastPawTime = now;

        const paw = document.createElement('span');
        paw.className = 'paw';
        paw.textContent = '🐾';

        const offsetX = (Math.random() - 0.5) * 50;
        const offsetY = (Math.random() - 0.5) * 50;
        paw.style.left = `${event.pageX + offsetX}px`;
        paw.style.top = `${event.pageY + offsetY}px`;
        paw.style.setProperty('--random-rotate', `${Math.random() * 120 - 60}deg`);
        paw.style.setProperty('--start-scale', 0.8 + Math.random() * 0.5);

        document.body.appendChild(paw);
        window.setTimeout(() => paw.remove(), 1000);
      });
    }

    // ==========================================
    // 4. КНОПКА «НАВЕРХ»
    // ==========================================
    const scrollTopButton = document.querySelector('#scrollToTop, .scroll-top');

    if (scrollTopButton) {
      const updateScrollButton = () => {
        scrollTopButton.classList.toggle('is-visible', window.scrollY > 400);
      };
      window.addEventListener('scroll', updateScrollButton, { passive: true });
      updateScrollButton();

      scrollTopButton.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
      });
    }

    // ==========================================
    // 5. АККОРДЕОН
    // ==========================================
    const categories = document.querySelectorAll('.portfolio-category');

    categories.forEach((category) => {
      const button = category.querySelector('.portfolio-category__button');
      const panel = category.querySelector('.portfolio-category__panel');
      if (!button || !panel) return;

      const initiallyOpen = category.classList.contains('is-open');
      button.setAttribute('aria-expanded', String(initiallyOpen));
      panel.setAttribute('aria-hidden', String(!initiallyOpen));

      button.addEventListener('click', () => {
        const shouldOpen = !category.classList.contains('is-open');

        categories.forEach((item) => {
          item.classList.remove('is-open');
          item.querySelector('.portfolio-category__button')?.setAttribute('aria-expanded', 'false');
          item.querySelector('.portfolio-category__panel')?.setAttribute('aria-hidden', 'true');
        });

        if (shouldOpen) {
          category.classList.add('is-open');
          button.setAttribute('aria-expanded', 'true');
          panel.setAttribute('aria-hidden', 'false');
        }
      });
    });

    // ==========================================
    // 6. ПЛАВНАЯ ПРОКРУТКА
    // ==========================================
    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (event) => {
        const selector = link.getAttribute('href');
        if (!selector || selector === '#') return;

        let target;
        try {
          target = document.querySelector(selector);
        } catch {
          return;
        }

        if (!target) return;
        event.preventDefault();
        target.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'start'
        });
      });
    });

    // ==========================================
    // 7. БИБЛИОТЕКА GSAP
    // ==========================================
    if (typeof gsap !== "undefined" && !prefersReducedMotion) {
      gsap.registerPlugin(ScrollTrigger);

      gsap.from(".about__box", {
        scrollTrigger: { trigger: ".about__grid", start: "top 80%" },
        y: 50, opacity: 0, duration: 0.8, stagger: 0.2, ease: "power2.out"
      });

      gsap.from(".portfolio-category", {
        scrollTrigger: { trigger: ".portfolio__categories", start: "top 85%" },
        y: 40, opacity: 0, duration: 0.6, stagger: 0.15, ease: "power2.out"
      });
    }
  });
})();