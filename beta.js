/* /beta: the download button, the moving pictures. Inside Instagram's own browser (window.betaOut,
   beta-out.js) the button is the way out: a tap opens the phone's own browser on this page with
   ?get, and the download starts by itself. Without scripts it's a plain download link. */
(function () {
  "use strict";
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var buttons = Array.prototype.slice.call(document.querySelectorAll("[data-get]"));
  var notes = document.querySelector("[data-notes]");
  if (!buttons.length) return;
  var apk = buttons[0].href;
  var out = window.betaOut;

  function show(name, look) {
    document.querySelectorAll("[data-note]").forEach(function (n) { n.hidden = n.dataset.note !== name; });
    var r = notes && notes.getBoundingClientRect();
    if (look && r && (r.top < 80 || r.bottom > innerHeight)) notes.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
  }
  function each(fn) { buttons.forEach(fn); }
  // The counter (beta-count.js) only counts: it can't stop the download.
  function counted() { if (window.betaCount) window.betaCount.get(); }
  each(function (b) { b.addEventListener("click", counted); });

  if (out) {
    // An iPhone can't use the Android file, so there the page only opens.
    each(function (b) { b.href = out.link(out.android); });
    show(out.android ? "inside" : "plain");
    var here = function () { return document.visibilityState === "visible"; };
    each(function (b) {
      b.addEventListener("click", function () {
        // Android, still here: the same way, naming Chrome.
        if (out.android) setTimeout(function () { if (here()) location.href = out.link(true, true); }, 900);
        setTimeout(function () {
          if (!here()) return;
          show("stuck");
          var note = document.querySelector("[data-out-note]");
          note.scrollIntoView({ block: "center", behavior: reduced ? "auto" : "smooth" });
          note.classList.remove("is-look"); void note.offsetWidth; note.classList.add("is-look");
        }, 2200);
      });
    });
    var copy = document.querySelector("[data-copy]");
    copy.addEventListener("click", function () {
      var text = location.origin + location.pathname;
      var done = function () { copy.textContent = "کپی شد ✓"; };
      var old = function () {
        var box = document.createElement("textarea");
        box.value = text; box.readOnly = true; box.style.cssText = "position:fixed;top:0;opacity:0;font-size:16px";
        document.body.appendChild(box); box.select(); box.setSelectionRange(0, text.length);
        if (document.execCommand("copy")) done(); else copy.textContent = text;
        box.remove();
      };
      if (navigator.clipboard) navigator.clipboard.writeText(text).then(done, old); else old();
    });
  } else {
    each(function (b) { b.addEventListener("click", function () { show("started"); burst(b); }); });
    if (/[?&]get=1(&|$)/.test(location.search)) {
      // Once: opening the page again must not download again.
      history.replaceState(null, "", location.pathname);
      show("started");
      counted();
      setTimeout(function () { location.href = apk; }, 700);
    }
  }

  // Lime confetti from the button, as on the main page.
  function burst(from) {
    if (reduced || !from.animate) return;
    var r = from.getBoundingClientRect();
    for (var i = 0; i < 26; i++) (function () {
      var p = document.createElement("i");
      var size = 5 + Math.random() * 7;
      p.style.cssText = "position:fixed;z-index:90;pointer-events:none;border-radius:" + (Math.random() > .5 ? "50%" : "2px") +
        ";width:" + size + "px;height:" + size + "px;background:" + (Math.random() > .25 ? "#D4FF3A" : "#F4F4F5") +
        ";left:" + (r.left + r.width / 2) + "px;top:" + (r.top + r.height / 2) + "px";
      document.body.appendChild(p);
      var a = Math.random() * Math.PI * 2, d = 60 + Math.random() * 140;
      p.animate([{ transform: "none", opacity: 1 },
        { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d - 60) + "px) rotate(" + Math.random() * 540 + "deg)", opacity: 0 }],
        { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = function () { p.remove(); };
    })();
  }

  // The little phones play only while they're on screen.
  var scenes = document.querySelectorAll("[data-scene-loop]");
  if ("IntersectionObserver" in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle("is-live", e.isIntersecting); }); });
    scenes.forEach(function (s) { io.observe(s); });
  } else scenes.forEach(function (s) { s.classList.add("is-live"); });

  // The big phone leans: with the mouse on a computer, with the scroll on a phone.
  var tilt = document.querySelector("[data-tilt]");
  if (!tilt || reduced) return;
  var x = 0, y = 0, tx = 0, ty = 0, moving = false;
  function step() {
    x += (tx - x) * .1; y += (ty - y) * .1;
    tilt.style.setProperty("--rx", x.toFixed(2) + "deg");
    tilt.style.setProperty("--ry", y.toFixed(2) + "deg");
    moving = Math.abs(tx - x) + Math.abs(ty - y) > .05;
    if (moving) requestAnimationFrame(step);
  }
  function lean(a, b) { tx = a; ty = b; if (!moving) { moving = true; requestAnimationFrame(step); } }
  if (window.matchMedia("(hover: hover) and (pointer: fine)").matches) {
    addEventListener("pointermove", function (e) { lean((.5 - e.clientY / innerHeight) * 12, (e.clientX / innerWidth - .5) * 18); }, { passive: true });
    lean(3, -7);
  } else {
    var scroll = function () {
      var r = tilt.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight) return;
      // -1 below the middle of the screen, 0 at the middle, 1 above it.
      var k = Math.max(-1, Math.min(1, (innerHeight / 2 - (r.top + r.height / 2)) / innerHeight * 1.6));
      lean(-k * 16, k * 9);
    };
    addEventListener("scroll", scroll, { passive: true });
    scroll();
  }
})();
