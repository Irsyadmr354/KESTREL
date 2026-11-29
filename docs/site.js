(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in window;

  /* ---- scroll progress: one hairline ------------------------------- */
  var bar = document.getElementById('bar');
  var ticking = false;
  function progress() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    var p = h > 0 ? Math.min(1, Math.max(0, window.scrollY / h)) : 0;
    if (bar) bar.style.width = (p * 100).toFixed(2) + '%';
    ticking = false;
  }
  window.addEventListener('scroll', function () {
    if (!ticking) { ticking = true; requestAnimationFrame(progress); }
  }, { passive: true });
  window.addEventListener('resize', progress, { passive: true });
  progress();

  /* ---- reveal: print on approach ----------------------------------- */
  var reveals = document.querySelectorAll('[data-reveal]');
  if (reduce || !hasIO) {
    for (var i = 0; i < reveals.length; i++) reveals[i].classList.add('in');
  } else {
    var ro = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        ro.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    for (var r = 0; r < reveals.length; r++) ro.observe(reveals[r]);
  }

  /* ---- counters ---------------------------------------------------- */
  var counters = document.querySelectorAll('[data-count]');
  if (!reduce && hasIO) {
    var counted = new WeakSet();
    var co = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting || counted.has(e.target)) return;
        counted.add(e.target);
        var target = parseInt(e.target.getAttribute('data-count'), 10);
        if (isFinite(target)) {
          var start = null, dur = 620;
          (function step(ts) {
            if (start === null) start = ts;
            var t = Math.min(1, (ts - start) / dur);
            var eased = 1 - Math.pow(1 - t, 3);
            e.target.textContent = Math.round(target * eased).toLocaleString('en-US');
            if (t < 1) requestAnimationFrame(step);
            else e.target.textContent = target.toLocaleString('en-US');
          })(performance.now());
        }
        co.unobserve(e.target);
      });
    }, { threshold: 0.5 });
    for (var c = 0; c < counters.length; c++) co.observe(counters[c]);
  }

  /* ---- hero boot line: one typed sequence -------------------------- */
  var bootCmd = document.getElementById('boot-cmd');
  if (bootCmd) {
    var text = 'cat KESTREL.md';
    if (reduce) { bootCmd.textContent = text; }
    else {
      var k = 0;
      (function type() {
        if (k <= text.length) {
          bootCmd.textContent = text.slice(0, k);
          k++;
          setTimeout(type, 55 + Math.random() * 45);
        }
      })();
    }
  }

  /* ---- pipeline workbench ------------------------------------------ */
  var stageBtns = document.querySelectorAll('[data-stage]');
  var codeLines = document.querySelectorAll('#code .cl');
  var noteTag = document.getElementById('note-tag');
  var noteText = document.getElementById('note-text');
  var codeBox = document.getElementById('code');

  if (stageBtns.length && codeLines.length) {
    stageBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var stage = btn.getAttribute('data-stage');
        var note = btn.getAttribute('data-note');
        stageBtns.forEach(function (b) { b.setAttribute('aria-selected', b === btn ? 'true' : 'false'); });
        if (noteTag) noteTag.textContent = '<' + stage + '>';
        if (noteText && note) noteText.textContent = note;
        var first = null;
        codeLines.forEach(function (line) {
          var match = line.getAttribute('data-block') === stage;
          line.classList.toggle('on', match);
          if (match && !first) first = line;
        });
        if (first && codeBox) {
          codeBox.scrollTo({ top: Math.max(0, first.offsetTop - codeBox.offsetTop - 14), behavior: reduce ? 'auto' : 'smooth' });
        }
      });
    });
  }

  /* ---- proof: filter pills + rail tracking ------------------------- */
  var filterBtns = document.querySelectorAll('[data-filter]');
  var caseCards = document.querySelectorAll('[data-case]');
  var railLinks = document.querySelectorAll('[data-rail-link]');

  if (filterBtns.length && caseCards.length) {
    filterBtns.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var f = btn.getAttribute('data-filter');
        filterBtns.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
        caseCards.forEach(function (card) {
          card.hidden = !(f === 'all' || card.getAttribute('data-status') === f);
        });
        railLinks.forEach(function (link) {
          link.hidden = !(f === 'all' || link.getAttribute('data-status') === f);
        });
      });
    });
  }

  if (railLinks.length && caseCards.length && hasIO) {
    var active = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        var id = e.target.id;
        railLinks.forEach(function (link) {
          if (link.getAttribute('href') === '#' + id) link.setAttribute('aria-current', 'true');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-18% 0px -62% 0px', threshold: 0 });
    caseCards.forEach(function (card) { active.observe(card); });
  }
})();
