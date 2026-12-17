// Essay pages: reading progress bar, and bibliography authors that jump to their citation.
(function() {
  var bar = document.createElement('div');
  bar.id = 'progress';
  document.body.appendChild(bar);

  function update() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.width = (h > 0 ? Math.min(100, window.scrollY / h * 100) : 0) + '%';
  }
  window.addEventListener('scroll', update, { passive: true });
  window.addEventListener('resize', update);
  update();

  document.addEventListener('click', function(e) {
    var a = e.target.closest('.biblio a.au');
    if (!a) return;
    var t = document.getElementById(a.getAttribute('href').slice(1));
    if (!t) return;
    e.preventDefault();
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    t.scrollIntoView({ block: 'center', behavior: still ? 'auto' : 'smooth' });
    t.classList.add('flash');
    setTimeout(function() { t.classList.remove('flash'); }, 1200);
  });
})();
