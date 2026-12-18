// Essay pages: reading progress bar, word count, and links between in-text citations and the bibliography.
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

  // Word count: the essay text only, without title, date line, captions, note markers, maths, notes or bibliography.
  var wc = document.querySelector('.meta .wc');
  var box = document.querySelector('.container');
  if (wc && box) {
    var c = box.cloneNode(true);
    var drop = c.querySelectorAll('h2, .meta, .notes, .footnotes, .biblio, .plate-label, .footnote-ref, mjx-container, script, style');
    for (var i = 0; i < drop.length; i++) {
      var prev = drop[i].previousElementSibling;
      if (drop[i].classList.contains('biblio') && prev && prev.tagName === 'H3') prev.remove();
      drop[i].remove();
    }
    var text = c.textContent.replace(/\$\$[\s\S]*?\$\$|\$[^$]*\$|\\\[[\s\S]*?\\\]|\\\([\s\S]*?\\\)/g, ' ');
    var n = (text.match(/[\p{L}\p{N}]+/gu) || []).length;
    wc.innerHTML = '<span class="sep">·</span>' + n + ' ' + (wc.getAttribute('data-label') || '');
  }

  document.addEventListener('click', function(e) {
    var a = e.target.closest('.biblio a.au, a.cited[href^="#"], .notes a.footnote-number, a.figref');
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
