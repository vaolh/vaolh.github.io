// Full-screen pictures (viewer.js), on every page that loads this file.
(function() {
  var v = document.createElement('script');
  v.src = '/assets/js/viewer.js';
  v.defer = true;
  document.head.appendChild(v);
})();

(function() {
  var toggle = document.getElementById('theme-toggle');
  if (!toggle) return;

  function getEffective() {
    var attr = document.documentElement.getAttribute('data-theme');
    if (attr) return attr;
    return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
  }

  toggle.addEventListener('click', function() {
    var next = getEffective() === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', next);
    localStorage.setItem('theme', next);
  });
})();
