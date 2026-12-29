// Small script used on every page of the final OFFSET website.
(function () {
  var d = document, root = d.documentElement;
  var still = /[?&]static=1/.test(location.search); // used only by our own page checks
  if (still) root.classList.add('static');
  root.classList.add('js');

  // 1. Slide sections in when they reach the screen.
  var items = [].slice.call(d.querySelectorAll('.rv'));
  if (still || !('IntersectionObserver' in window)) items.forEach(function (el) { el.classList.add('in'); });
  else {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -6% 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  // 2. Phone menu. The Escape key closes it too.
  var mb = d.querySelector('.menu-btn'), nv = d.querySelector('.nav');
  function menu(open) { nv.classList.toggle('open', open); mb.setAttribute('aria-expanded', open); mb.textContent = open ? 'Close' : 'Menu'; }
  mb.addEventListener('click', function () { menu(!nv.classList.contains('open')); });
  d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && nv.classList.contains('open')) { menu(false); mb.focus(); } });

  // Service pages: on a phone the "What's included" list starts closed. On a wide screen it stays open.
  var fold = [].slice.call(d.querySelectorAll('.fold details'));
  if (window.matchMedia('(max-width:600px)').matches) fold.forEach(function (x) { x.open = false; });
  else fold.forEach(function (x) { x.firstElementChild.tabIndex = -1; x.firstElementChild.addEventListener('click', function (e) { e.preventDefault(); }); });

  // 3. Home page switch between "Ordinary" and "A little off". The style file does the rest.
  var sw = d.querySelector('.sw'), back = d.querySelector('.flipback');
  if (sw) {
    var flip = function (plain) {
      sw.setAttribute('aria-checked', !plain); d.body.classList.toggle('plain', plain);
      d.querySelector('.h-plain').setAttribute('aria-hidden', !plain);
    };
    sw.addEventListener('click', function () { flip(sw.getAttribute('aria-checked') === 'true'); });
    back.addEventListener('click', function () { flip(false); sw.focus(); });
  }

  // 4. Contact form. With a key it sends through the form service and opens the thank-you page.
  //    Without one it opens the visitor's email app with the message already written.
  var form = d.querySelector('form[data-enquiry]');
  if (!form) return;
  var wanted = new URLSearchParams(location.search).get('service');
  if (wanted) { var box = form.querySelector('[data-slug="' + wanted.replace(/[^a-z-]/g, '') + '"]'); if (box) box.checked = true; }
  var note = form.querySelector('.form-note'), btn = form.querySelector('button'), label = btn.textContent;
  var say = function (text, bad) { note.textContent = text; note.classList.toggle('bad', !!bad); };
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = new FormData(form), mail = form.getAttribute('data-mail'), data = {};
    f.forEach(function (v, k) { if (v && k !== 'services') data[k] = v; });
    data.services = f.getAll('services').join(', ') || 'Not sure yet';
    if (!data.access_key) {
      var lines = ['Name: ' + data.name, 'Business: ' + (data.business || ''), 'Phone or WhatsApp: ' + (data.phone || ''), 'Best time: ' + (data.best_time || 'Any'), 'Services: ' + data.services, '', data.message || ''];
      location.href = 'mailto:' + mail + '?subject=' + encodeURIComponent(data.subject) + '&body=' + encodeURIComponent(lines.join('\n'));
      say('Your email app should now be open with the message ready to send. If nothing opened, write to ' + mail + '.');
      return;
    }
    btn.disabled = true; btn.textContent = 'Sending'; say('');
    fetch(form.action, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })
      .then(function (r) { return r.json().then(function (j) { if (!r.ok || !j.success) throw new Error('not sent'); }); })
      .then(function () { location.href = form.getAttribute('data-next'); })
      .catch(function () { btn.disabled = false; btn.textContent = label; say('That didn\u2019t send, and your message is still here. Try again, or write to ' + mail + '.', true); });
  });
})();
