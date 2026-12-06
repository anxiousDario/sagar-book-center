(function () {
  'use strict';

  var reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  var themeToggle = document.getElementById('theme-toggle');
  var html = document.documentElement;

  function setTheme(theme) {
    html.dataset.theme = theme;
    try {
      localStorage.setItem('sbc-theme', theme);
    } catch (error) {}
    if (themeToggle) {
      themeToggle.setAttribute('aria-label', theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode');
    }
  }

  if (themeToggle) {
    themeToggle.addEventListener('click', function () {
      setTheme(html.dataset.theme === 'dark' ? 'light' : 'dark');
    });
  }

  var menuToggle = document.getElementById('menu-toggle');
  var mobileMenu = document.getElementById('mobile-menu');

  function closeMenu() {
    if (!menuToggle || !mobileMenu) return;
    menuToggle.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Open menu');
    mobileMenu.classList.remove('open');
    mobileMenu.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('menu-open');
  }

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', function () {
      var open = menuToggle.getAttribute('aria-expanded') !== 'true';
      menuToggle.classList.toggle('open', open);
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      mobileMenu.classList.toggle('open', open);
      mobileMenu.setAttribute('aria-hidden', String(!open));
      document.body.classList.toggle('menu-open', open);
    });
    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeMenu);
    });
  }

  var revealItems = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    var revealObserver = new IntersectionObserver(function (entries, observer) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -5% 0px' });
    revealItems.forEach(function (item) { revealObserver.observe(item); });
  } else {
    revealItems.forEach(function (item) { item.classList.add('is-visible'); });
  }

  var yearsStat = document.getElementById('years-stat');
  if (yearsStat) {
    yearsStat.textContent = (new Date().getFullYear() - 1982) + '+';
  }
  var year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());

  var slider = document.getElementById('collection-slider');
  var track = document.getElementById('slider-track');
  var slides = track ? Array.from(track.querySelectorAll('.slide')) : [];
  var previous = document.getElementById('slider-prev');
  var next = document.getElementById('slider-next');
  var currentLabel = document.getElementById('slider-current');
  var currentSlide = 0;
  var sliderTimer = null;
  var startX = 0;

  function showSlide(index) {
    if (!slides.length) return;
    currentSlide = (index + slides.length) % slides.length;
    slides.forEach(function (slide, slideIndex) {
      slide.classList.toggle('is-active', slideIndex === currentSlide);
      slide.setAttribute('aria-hidden', slideIndex === currentSlide ? 'false' : 'true');
    });
    track.style.transform = 'translateX(-' + (currentSlide * 100) + '%)';
    if (currentLabel) currentLabel.textContent = String(currentSlide + 1).padStart(2, '0');
  }

  function stopSlider() {
    if (sliderTimer) window.clearInterval(sliderTimer);
  }

  function startSlider() {
    stopSlider();
    if (!reducedMotion.matches && slides.length) {
      sliderTimer = window.setInterval(function () { showSlide(currentSlide + 1); }, 6500);
    }
  }

  if (slider && track && slides.length) {
    showSlide(0);
    if (previous) previous.addEventListener('click', function () { showSlide(currentSlide - 1); startSlider(); });
    if (next) next.addEventListener('click', function () { showSlide(currentSlide + 1); startSlider(); });
    slider.addEventListener('mouseenter', stopSlider);
    slider.addEventListener('mouseleave', startSlider);
    slider.addEventListener('touchstart', function (event) { startX = event.changedTouches[0].clientX; }, { passive: true });
    slider.addEventListener('touchend', function (event) {
      var distance = event.changedTouches[0].clientX - startX;
      if (Math.abs(distance) > 45) showSlide(currentSlide + (distance < 0 ? 1 : -1));
      startSlider();
    }, { passive: true });
    startSlider();
  }

  var isMobilePointer = window.matchMedia('(pointer: coarse)');
  var cursor = document.querySelector('.cursor');
  var cursorDot = document.querySelector('.cursor-dot');

  if (!isMobilePointer.matches && cursor && cursorDot) {
    var cursorX = 0;
    var cursorY = 0;
    var ringX = 0;
    var ringY = 0;

    window.addEventListener('mousemove', function (event) {
      cursorX = event.clientX;
      cursorY = event.clientY;
      cursorDot.style.left = cursorX + 'px';
      cursorDot.style.top = cursorY + 'px';
      cursor.style.opacity = '1';
      cursorDot.style.opacity = '1';
    }, { passive: true });

    function animateCursor() {
      ringX += (cursorX - ringX) * 0.16;
      ringY += (cursorY - ringY) * 0.16;
      cursor.style.left = ringX + 'px';
      cursor.style.top = ringY + 'px';
      window.requestAnimationFrame(animateCursor);
    }
    animateCursor();

    document.querySelectorAll('a, button, .book-card').forEach(function (element) {
      element.addEventListener('mouseenter', function () { cursor.classList.add('is-active'); });
      element.addEventListener('mouseleave', function () { cursor.classList.remove('is-active'); });
    });
  }

  if (!isMobilePointer.matches && !reducedMotion.matches) {
    document.querySelectorAll('.magnetic').forEach(function (element) {
      element.addEventListener('mousemove', function (event) {
        var rect = element.getBoundingClientRect();
        var x = event.clientX - rect.left - rect.width / 2;
        var y = event.clientY - rect.top - rect.height / 2;
        element.style.transform = 'translate(' + (x * 0.12) + 'px,' + (y * 0.12) + 'px)';
      });
      element.addEventListener('mouseleave', function () { element.style.transform = ''; });
    });

    var storyImage = document.querySelector('.story-image');
    var heroPhoto = document.querySelector('.hero-photo');
    window.addEventListener('scroll', function () {
      var amount = Math.min(window.scrollY * 0.06, 30);
      if (heroPhoto) heroPhoto.style.transform = 'scale(1.03) translateY(' + amount + 'px)';
    }, { passive: true });

    window.addEventListener('mousemove', function (event) {
      if (!storyImage) return;
      var rect = storyImage.getBoundingClientRect();
      if (rect.bottom < 0 || rect.top > window.innerHeight) return;
      var x = (event.clientX / window.innerWidth - 0.5) * 8;
      var y = (event.clientY / window.innerHeight - 0.5) * 8;
      storyImage.style.transform = 'translate(' + x + 'px,' + y + 'px)';
    }, { passive: true });
  }

  var whatsappLinks = document.querySelectorAll('a[href*="wa.me"]');
  if (!/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
    whatsappLinks.forEach(function (link) {
      link.href = 'https://web.whatsapp.com/send?phone=918758585259';
    });
  }
}());
