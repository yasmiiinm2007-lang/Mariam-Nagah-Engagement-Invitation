/* Nagah & Mariam – Engagement Invitation
   Sections: 1 particles · 2 music · 3 opening · 4 reveal/nav · 5 countdown · 6 lightbox */
(function () {
  'use strict';

  var EVENT = new Date('2026-12-10T19:00:00+02:00');   // 7:00 PM Egypt time (EET, UTC+2 in December)
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* 1. Particles */
  var box = $('#particles');
  for (var i = 0; i < 18; i++) {
    var p = document.createElement('span');
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = 12 + Math.random() * 14 + 's';
    p.style.animationDelay = -Math.random() * 20 + 's';
    p.style.transform = 'scale(' + (0.6 + Math.random() * 1.4) + ')';
    box.appendChild(p);
  }

  /* 2. Background music (local audio file, loops, keeps playing while scrolling) */
  var audio = $('#bgm'), musicBtn = $('#musicBtn'), hint = $('#musicHint');
  audio.addEventListener('play', function () { musicBtn.classList.add('playing'); hint.hidden = true; });
  audio.addEventListener('pause', function () { musicBtn.classList.remove('playing'); });

  function startMusic() {
    audio.currentTime = 0;
    var p = audio.play();
    // If the browser blocks playback, show a gentle prompt
    if (p && p.catch) p.catch(function () { hint.hidden = false; });
  }
  musicBtn.addEventListener('click', function () {
    if (audio.paused) { audio.play().catch(function () {}); } else { audio.pause(); }
  });

  /* 3. Opening screen */
  $('#openBtn').addEventListener('click', function () {
    $('#music').hidden = false;
    startMusic();
    var intro = $('#intro');
    intro.classList.add('is-leaving');
    document.body.classList.add('opened');
    document.body.classList.remove('locked');
    window.scrollTo(0, 0);
    setTimeout(function () { intro.style.display = 'none'; observeReveals(); }, 1300);
  });

  /* 4. Reveal on scroll + active nav link */
  function observeReveals() {
    var els = $$('.reveal');
    if (!('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
    }, { threshold: 0.15 });
    els.forEach(function (e, n) { e.style.transitionDelay = (n % 3) * 0.12 + 's'; io.observe(e); });
  }
  var links = $$('.nav a'), secs = links.map(function (a) { return $(a.getAttribute('href')); });
  window.addEventListener('scroll', function () {
    var y = window.scrollY + 120, cur = 0;
    secs.forEach(function (s, i) { if (s && s.offsetTop <= y) cur = i; });
    links.forEach(function (a, i) { a.classList.toggle('active', i === cur); });
  }, { passive: true });

  /* 5. Countdown */
  var cd = { d: $('#cd-d'), h: $('#cd-h'), m: $('#cd-m'), s: $('#cd-s') };
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function tick() {
    var diff = EVENT.getTime() - Date.now();
    if (diff <= 0) { $('#countdown').hidden = true; $('#cd-done').hidden = false; return false; }
    cd.d.textContent = pad(Math.floor(diff / 864e5));
    cd.h.textContent = pad(Math.floor(diff / 36e5) % 24);
    cd.m.textContent = pad(Math.floor(diff / 6e4) % 60);
    cd.s.textContent = pad(Math.floor(diff / 1e3) % 60);
    return true;
  }
  if (tick()) { var timer = setInterval(function () { if (!tick()) clearInterval(timer); }, 1000); }

  /* 6. Gallery lightbox */
  var lb = $('#lightbox'), lbImg = $('#lbImg'), imgs = $$('.gallery img'), idx = 0;
  function show(n) {
    idx = (n + imgs.length) % imgs.length;
    lbImg.src = imgs[idx].src; lbImg.alt = imgs[idx].alt;
  }
  function openLb(n) { show(n); lb.hidden = false; document.body.classList.add('locked'); }
  function closeLb() { lb.hidden = true; document.body.classList.remove('locked'); }
  $$('.gallery figure').forEach(function (f) {
    f.addEventListener('click', function () { openLb(parseInt(f.getAttribute('data-i'), 10)); });
  });
  $('.lb-x').addEventListener('click', closeLb);
  $('.lb-prev').addEventListener('click', function () { show(idx - 1); });
  $('.lb-next').addEventListener('click', function () { show(idx + 1); });
  lb.addEventListener('click', function (e) { if (e.target === lb) closeLb(); });
  document.addEventListener('keydown', function (e) {
    if (lb.hidden) return;
    if (e.key === 'Escape') closeLb();
    if (e.key === 'ArrowLeft') show(idx + 1);   // RTL: left = next
    if (e.key === 'ArrowRight') show(idx - 1);
  });
})();
