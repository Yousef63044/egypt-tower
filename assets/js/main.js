(function () {
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* header on scroll */
  var head = document.querySelector('.site-head');
  var onScroll = function () {
    if (!head) return;
    head.classList.toggle('is-scrolled', window.scrollY > 40);
  };
  onScroll();
  window.addEventListener('scroll', onScroll, { passive: true });

  /* hero slideshow */
  var slides = Array.prototype.slice.call(document.querySelectorAll('.slide'));
  var dots = Array.prototype.slice.call(document.querySelectorAll('.hero-dots button'));
  var count = document.querySelector('.hero-count');
  if (slides.length > 1) {
    var i = 0, timer = null, DUR = 6500;
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    var show = function (n) {
      i = (n + slides.length) % slides.length;
      slides.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      dots.forEach(function (d, k) { d.classList.toggle('is-on', k === i); d.setAttribute('aria-selected', k === i); });
      if (count) count.textContent = pad(i + 1) + ' / ' + pad(slides.length);
    };
    var play = function () { if (!reduce) timer = setInterval(function () { show(i + 1); }, DUR); };
    var stop = function () { clearInterval(timer); };
    dots.forEach(function (d, k) {
      d.addEventListener('click', function () { stop(); show(k); play(); });
    });
    document.addEventListener('visibilitychange', function () { document.hidden ? stop() : (stop(), play()); });
    var hero = document.querySelector('.hero');
    if (hero) { hero.addEventListener('mouseenter', stop); hero.addEventListener('mouseleave', play); }
    /* swipe */
    var x0 = null;
    if (hero) {
      hero.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; }, { passive: true });
      hero.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0;
        if (Math.abs(dx) > 45) { stop(); show(i + (dx > 0 ? 1 : -1)); play(); }
        x0 = null;
      }, { passive: true });
    }
    show(0);
    play();
  }

  /* reveal on scroll */
  var items = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  // failsafe: never leave content invisible if the observer never fires
  setTimeout(function(){ items.forEach(function(el){ el.classList.add('is-in'); }); }, 2500);
  if (!('IntersectionObserver' in window) || reduce) {
    items.forEach(function (el) { el.classList.add('is-in'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        var delay = parseFloat(el.getAttribute('data-delay') || '0');
        setTimeout(function () { el.classList.add('is-in'); }, delay);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
    items.forEach(function (el) { io.observe(el); });
  }

  /* current year */
  var y = document.querySelector('[data-year]');
  if (y) y.textContent = new Date().getFullYear();
})();
