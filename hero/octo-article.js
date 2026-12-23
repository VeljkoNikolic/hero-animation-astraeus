// Octo (23 Dec 2026): share buttons on the article pages (.ins-share): LinkedIn, X, copy link
(function () {
  var c = document.querySelector('link[rel=canonical]'), url = (c && c.href) || location.origin + location.pathname, h = document.querySelector('h1');
  var title = (h ? h.textContent : document.title).trim(), e = encodeURIComponent;
  document.querySelectorAll('.ins-share a').forEach(function (a) {
    var k = a.getAttribute('data-share');
    if (k === 'in') a.href = 'https://www.linkedin.com/sharing/share-offsite/?url=' + e(url);
    if (k === 'x') a.href = 'https://x.com/intent/post?url=' + e(url) + '&text=' + e(title);
    if (k !== 'copy') { a.target = '_blank'; a.rel = 'noopener'; return; }
    a.setAttribute('role', 'button');
    a.addEventListener('click', function (ev) {
      ev.preventDefault(); ev.stopPropagation();
      var ok = function () { a.classList.add('is-done'); a.setAttribute('aria-label', 'Link copied'); a.title = 'Link copied'; clearTimeout(a._t); a._t = setTimeout(function () { a.classList.remove('is-done'); a.setAttribute('aria-label', 'Copy link'); a.title = ''; }, 1800); };
      var old = function () { var t = document.createElement('textarea'); t.value = url; t.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(t); t.select(); try { if (document.execCommand('copy')) ok(); } catch (x) {} t.remove(); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(ok, old); else old();
    });
  });
})();
