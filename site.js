/* Reelak landing page: the waitlist form and the small live demos. No libraries. */
(function () {
  "use strict";

  var doc = document.documentElement;
  doc.classList.add("js");
  var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var FA = "۰۱۲۳۴۵۶۷۸۹";
  function fa(text) { return String(text).replace(/\d/g, function (d) { return FA[d]; }); }
  function groups(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, "٬"); }
  function $(sel, root) { return (root || document).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }
  function store(key, value) {
    try {
      if (value === undefined) return window.localStorage.getItem(key);
      window.localStorage.setItem(key, value);
    } catch (e) { /* private mode: fine */ }
    return null;
  }

  /** Runs fn(true/false) as the element enters/leaves the screen. */
  function watch(el, fn, margin) {
    if (!el) return;
    if (!("IntersectionObserver" in window)) { fn(true); return; }
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { fn(e.isIntersecting); });
    }, { rootMargin: margin || "0px" }).observe(el);
  }

  // ------------------------------------------------------------ Enamad's seal
  // Its picture may not open abroad (VPN on): hide the empty box instead of showing a white square.
  var enamad = $("[data-enamad]"), seal = enamad && $("img", enamad);
  if (seal) {
    var sealMissing = function () { enamad.classList.toggle("is-missing", !seal.naturalWidth); };
    seal.addEventListener("load", sealMissing);
    seal.addEventListener("error", sealMissing);
    if (seal.complete) sealMissing();
    // No answer at all can take a minute to become an error.
    else setTimeout(sealMissing, 6000);
  }

  // ------------------------------------------------------------ nav + reveal
  var nav = $(".nav");
  function onScroll() { if (nav) nav.classList.toggle("is-scrolled", window.scrollY > 8); }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if ("IntersectionObserver" in window && !reduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    $$(".reveal").forEach(function (el, i) {
      // Neighbours come in one after another.
      var sibs = el.parentElement ? $$(":scope > .reveal", el.parentElement) : [];
      var idx = sibs.indexOf(el);
      if (idx > 0) el.style.transitionDelay = Math.min(idx, 6) * 70 + "ms";
      io.observe(el);
    });
  } else {
    $$(".reveal").forEach(function (el) { el.classList.add("is-in"); });
  }

  // ------------------------------------------------------------ phone menu
  var menuBtn = $("[data-menu-btn]");
  var menu = $("[data-menu]");
  function setMenu(open) {
    if (!menuBtn || !menu) return;
    menu.hidden = !open;
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "بستن منو" : "منو");
  }
  if (menuBtn && menu) {
    menuBtn.addEventListener("click", function () { setMenu(menu.hidden); });
    $$("a", menu).forEach(function (a) { a.addEventListener("click", function () { setMenu(false); }); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    document.addEventListener("click", function (e) { if (!menu.hidden && !nav.contains(e.target)) setMenu(false); });
  }

  // ------------------------------------------------------------ hero title: like a caption
  var kws = $$(".hero-title .kw");
  if (reduced) {
    kws.forEach(function (k) { k.classList.add("is-in"); });
  } else {
    kws.forEach(function (k, i) { setTimeout(function () { k.classList.add("is-in"); }, 120 + i * 85); });
    var start = 120 + kws.length * 85 + 250;
    kws.forEach(function (k, i) {
      if (k.classList.contains("kw-brand")) return;
      setTimeout(function () { k.classList.add("is-said"); }, start + i * 260);
      setTimeout(function () { k.classList.remove("is-said"); }, start + i * 260 + 330);
    });
  }

  // ------------------------------------------------------------ waitlist
  function source() {
    var q = new URLSearchParams(location.search);
    var s = q.get("ref") || q.get("utm_source") || q.get("src") || "";
    if (!s && document.referrer) {
      if (/instagram\./i.test(document.referrer)) s = "instagram";
      else if (/t\.me|telegram/i.test(document.referrer)) s = "telegram";
    }
    return s.replace(/[^a-zA-Z0-9_.-]/g, "").slice(0, 40);
  }
  function toLatin(text) {
    return String(text)
      .replace(/[۰-۹]/g, function (d) { return FA.indexOf(d); })
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
  }
  function cleanPhone(text) {
    var digits = toLatin(text).replace(/\D/g, "");
    var m = digits.match(/^(?:0098|98|0)?(9\d{9})$/);
    return m ? "0" + m[1] : null;
  }
  function pretty(text) {
    var d = toLatin(text).replace(/[^\d+]/g, "");
    if (/^09\d*$/.test(d)) return [d.slice(0, 4), d.slice(4, 7), d.slice(7, 11)].filter(Boolean).join(" ");
    return d;
  }

  var joins = $$("[data-join]");

  function showDone(result) {
    joins.forEach(function (j) {
      var form = $(".join-form", j);
      var done = $(".join-done", j);
      if (!form || !done) return;
      var title = $("[data-done-title]", j);
      var sub = $(".done-sub", j);
      if (title) title.textContent = result.already ? "این شماره از قبل توی لیسته 👌" : "ثبت شد! 🎉";
      if (sub && result.position) {
        sub.textContent = "جای تو توی صف: " + fa(groups(result.position)) + ". روز عرضه با یک پیامک خبرت می‌کنیم.";
      }
      form.hidden = true;
      done.hidden = false;
    });
  }

  function setHint(form, text, isError) {
    var hint = $(".join-hint", form);
    if (!hint) return;
    if (!hint.dataset.original) hint.dataset.original = hint.textContent;
    hint.textContent = text || hint.dataset.original;
    hint.classList.toggle("is-error", !!isError);
  }

  joins.forEach(function (j) {
    var form = $(".join-form", j);
    if (!form) return;
    var input = $('input[name="phone"]', form);
    var field = $(".phone-field", form);
    var button = $('button[type="submit"]', form);
    var src = $('input[name="source"]', form);
    if (src) src.value = source();

    input.addEventListener("input", function () {
      var caretAtEnd = input.selectionStart === input.value.length;
      var next = pretty(input.value);
      if (next !== input.value && caretAtEnd) input.value = next;
      field.classList.remove("is-bad");
      setHint(form, "", false);
    });

    form.addEventListener("submit", function (ev) {
      ev.preventDefault();
      if (button.classList.contains("is-loading")) return;
      var phone = cleanPhone(input.value);
      if (!phone) {
        field.classList.remove("is-bad");
        void field.offsetWidth;
        field.classList.add("is-bad");
        setHint(form, "شماره موبایل رو کامل بنویس؛ مثل ۰۹۱۲۳۴۵۶۷۸۹", true);
        input.focus();
        return;
      }
      button.classList.add("is-loading");
      button.disabled = true;
      // The form's own address: /api/waitlist on Liara, the Supabase function on the copy
      // outside Iran (D110). There the JSON goes as plain text, so the browser sends it in
      // one trip instead of asking the other server first (slow on a VPN).
      var api = form.getAttribute("action") || "/api/waitlist";
      var cross = /^https?:/i.test(api) && api.indexOf(location.origin + "/") !== 0;
      fetch(api, {
        method: "POST",
        headers: { "Content-Type": cross ? "text/plain;charset=UTF-8" : "application/json", Accept: "application/json" },
        body: JSON.stringify({ phone: phone, source: source(), website: ($('input[name="website"]', form) || {}).value || "" }),
      })
        .then(function (r) { return r.json().catch(function () { return { ok: false }; }); })
        .then(function (data) {
          if (data && data.ok) {
            store("reelak-joined", JSON.stringify({ position: data.position || null }));
            showDone(data);
            burst(button);
          } else {
            setHint(form, (data && data.message) || "یه مشکل موقت پیش اومد. دوباره امتحان کن.", true);
            if (data && data.error === "bad_phone") field.classList.add("is-bad");
          }
        })
        .catch(function () { setHint(form, "اینترنت قطع شد؟ دوباره امتحان کن.", true); })
        .then(function () { button.classList.remove("is-loading"); button.disabled = false; });
    });
  });

  // Came back after joining (or the no-JavaScript form sent us here).
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.has("joined")) { showDone({ position: Number(toLatin(q.get("joined"))) || null }); return; }
    var saved = store("reelak-joined");
    if (saved) { try { showDone(JSON.parse(saved)); } catch (e) { /* ignore */ } }
    if (q.get("error")) {
      var form = $(".join-form");
      if (form) setHint(form, q.get("error") === "too_many" ? "چند بار پشت سر هم امتحان کردی. چند دقیقه دیگه دوباره بزن." : "شماره موبایل رو کامل بنویس؛ مثل ۰۹۱۲۳۴۵۶۷۸۹", true);
    }
  })();

  // Lime confetti from the button.
  function burst(from) {
    if (reduced || !from) return;
    var r = from.getBoundingClientRect();
    for (var i = 0; i < 26; i++) {
      var p = document.createElement("i");
      var size = 5 + Math.random() * 7;
      p.style.cssText = "position:fixed;z-index:90;pointer-events:none;border-radius:" + (Math.random() > .5 ? "50%" : "2px") +
        ";width:" + size + "px;height:" + size + "px;background:" + (Math.random() > .25 ? "#D4FF3A" : "#F4F4F5") +
        ";left:" + (r.left + r.width / 2) + "px;top:" + (r.top + r.height / 2) + "px";
      document.body.appendChild(p);
      var a = Math.random() * Math.PI * 2;
      var d = 60 + Math.random() * 140;
      p.animate([
        { transform: "translate(0,0) rotate(0)", opacity: 1 },
        { transform: "translate(" + Math.cos(a) * d + "px," + (Math.sin(a) * d - 60) + "px) rotate(" + (Math.random() * 540) + "deg)", opacity: 0 },
      ], { duration: 900 + Math.random() * 500, easing: "cubic-bezier(.2,.8,.2,1)" }).onfinish = (function (el) { return function () { el.remove(); }; })(p);
    }
  }

  // Share
  $$("[data-share]").forEach(function (b) {
    b.addEventListener("click", function () {
      var url = location.href.split(/[?#]/)[0].replace(/index\.html$/, "") + "?ref=friend";
      var text = "ریلک: زیرنویس فارسی خودکار + دایرکت خودکار اینستاگرام. من توی لیست انتظارم، تو هم بیا:";
      if (navigator.share) {
        navigator.share({ title: "ریلک", text: text, url: url }).catch(function () {});
        return;
      }
      var label = $("span", b);
      var done = function () { if (label) { label.textContent = "لینک کپی شد ✓"; setTimeout(function () { label.textContent = "فرستادن برای دوستام"; }, 2200); } };
      if (navigator.clipboard) navigator.clipboard.writeText(text + " " + url).then(done, done);
      else done();
    });
  });

  // "Join" buttons elsewhere jump to the form and open the keyboard.
  $$("[data-focus-phone], [data-store]").forEach(function (a) {
    a.addEventListener("click", function (ev) {
      if (a.getAttribute("href") !== "#waitlist") return;
      ev.preventDefault();
      var hero = $("#waitlist");
      var input = $("#phone-hero");
      hero.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
      if (input && !$(".join-form").hidden) setTimeout(function () { input.focus({ preventScroll: true }); }, 450);
    });
  });

  // Sticky button on phones: only when no form is on screen.
  var sticky = $("[data-sticky]");
  if (sticky) {
    var seen = { hero: true, final: false };
    var update = function () { sticky.classList.toggle("is-on", !seen.hero && !seen.final); };
    watch($(".hero"), function (v) { seen.hero = v; update(); });
    watch($(".final"), function (v) { seen.final = v; update(); });
  }

  // ------------------------------------------------------------ the phone demo
  // Six sentences, each in another caption style; the picker under the video follows.
  var demo = $("[data-demo]");
  if (demo) (function () {
    var STYLES = [
      // [class, name, scene]
      ["karaoke", "کارائوکه", 0],
      ["glass", "شیشه", 0],
      ["neon", "نئون", 1],
      ["hype", "هایپ", 1],
      ["sticker", "برچسب", 2],
      ["aurora", "شفق", 2],
    ];
    var W = [
      // [word, start, end, sentence (= style), key word?]
      ["این", 0.3, 0.6, 0], ["ترفند", 0.6, 1.05, 0], ["رو", 1.05, 1.3, 0], ["حتماً", 1.3, 1.75, 0], ["امتحان", 1.75, 2.2, 0], ["کن", 2.2, 2.6, 0],
      ["زیرنویس", 3.1, 3.6, 1], ["فارسی،", 3.6, 4.05, 1], ["کلمه‌به‌کلمه", 4.05, 4.9, 1],
      ["شب‌های", 5.4, 5.95, 2], ["تهران", 5.95, 6.8, 2],
      ["صبر", 7.3, 7.6, 3], ["کن", 7.6, 7.85, 3], ["ببین!", 7.85, 8.8, 3, 1],
      ["اینو", 9.3, 9.65, 4], ["از", 9.65, 9.85, 4], ["دست", 9.85, 10.15, 4], ["نده", 10.15, 10.8, 4],
      ["کامنت", 11.3, 11.75, 5], ["کن", 11.75, 12.0, 5], ["«لینک»", 12.0, 12.8, 5],
    ];
    var TOTAL = 15.5;
    var PPS = 70; // timeline pixels per second

    var cap = $("[data-cap]", demo);
    var notif = $("[data-notif]", demo);
    var prog = $("[data-progress]", demo);
    var track = $("[data-track]", demo);
    var scenes = $$("[data-scene]", demo);
    var laneW = $("[data-lane-words]", demo);
    var picker = $("[data-picker]", demo);

    var tiles = STYLES.map(function (st) {
      var el = document.createElement("span");
      el.className = "pk pk-" + st[0];
      var box = document.createElement("i");
      var b = document.createElement("b");
      b.textContent = "ریل";
      box.appendChild(b);
      el.appendChild(box);
      el.appendChild(document.createTextNode(st[1]));
      picker.appendChild(el);
      return el;
    });
    var chips = W.map(function (w) {
      var el = document.createElement("span");
      el.className = "w";
      el.textContent = w[0];
      el.style.left = (w[1] * PPS) + "px";
      el.style.width = Math.max(18, (w[2] - w[1]) * PPS - 3) + "px";
      laneW.appendChild(el);
      return el;
    });

    var shown = -2;
    var spans = [];
    var pickerAt = -1;
    function movePicker(k) {
      if (k === pickerAt) return;
      pickerAt = k;
      tiles.forEach(function (t, i) { t.classList.toggle("is-on", i === k); });
      // Slide the right-to-left row so the picked tile sits near the middle.
      var box = picker.parentNode.clientWidth;
      var row = picker.scrollWidth;
      var tile = tiles[k];
      var fromRight = picker.clientWidth - tile.offsetLeft - tile.offsetWidth;
      var shift = Math.max(0, Math.min(row - box, fromRight - (box - tile.offsetWidth) / 2));
      picker.style.transform = "translateX(" + shift + "px)";
    }
    function render(t) {
      // Which sentence is on screen (it stays a moment after its last word); the
      // picker moves on to the next style as soon as a sentence is done.
      var sentence = -1;
      var said = -1;
      for (var i = 0; i < W.length; i++) if (W[i][1] <= t) said = W[i][3];
      sentence = said;
      var last = W.filter(function (w) { return w[3] === said; }).pop();
      var done = last && t > last[2] + 0.45 && said !== STYLES.length - 1;
      if (done) sentence = -1;
      var style = said < 0 ? 0 : Math.min(STYLES.length - 1, said + (done ? 1 : 0));
      if (sentence !== shown) {
        shown = sentence;
        cap.className = "cap" + (sentence >= 0 ? " s-" + STYLES[sentence][0] : "");
        cap.textContent = "";
        spans = [];
        W.forEach(function (w, idx) {
          if (w[3] !== sentence) return;
          var s = document.createElement("span");
          s.textContent = w[0];
          s.dataset.idx = idx;
          if (w[4]) s.className = "key";
          cap.appendChild(s);
          spans.push(s);
        });
      }
      spans.forEach(function (s) {
        var w = W[+s.dataset.idx];
        s.classList.toggle("is-in", t >= w[1]);
        s.classList.toggle("is-now", t >= w[1] && t < w[2]);
      });
      movePicker(style);
      var scene = STYLES[style][2];
      scenes.forEach(function (s, i) { s.classList.toggle("is-on", i === scene); });
      chips.forEach(function (c, idx) { c.classList.toggle("is-now", t >= W[idx][1] && t < W[idx][2]); });
      notif.classList.toggle("is-on", t > 13.1 && t < TOTAL - 0.3);
      track.style.transform = "translateX(" + (-t * PPS) + "px)";
      prog.style.width = (t / TOTAL * 100) + "%";
    }

    if (reduced) { render(4.6); return; }
    var running = false;
    var t0 = 0;
    var offset = 0;
    function frame(now) {
      if (!running) return;
      var t = ((now - t0) / 1000 + offset) % TOTAL;
      render(t);
      requestAnimationFrame(frame);
    }
    watch(demo, function (visible) {
      if (visible && !running) {
        running = true;
        t0 = performance.now();
        requestAnimationFrame(frame);
      } else if (!visible && running) {
        running = false;
        offset = ((performance.now() - t0) / 1000 + offset) % TOTAL;
      }
    });
  })();

  // ------------------------------------------------------------ caption style cards
  $$("[data-styles] .st-text").forEach(function (p) {
    $$("span", p).forEach(function (s, i) { s.style.setProperty("--i", i); });
  });

  // ------------------------------------------------------------ زیرخط card: the line glides under the word being said
  var under = $("[data-under]");
  if (under) (function () {
    var words = $$("span", under);
    var bar = $(".ul-bar", under);
    var k = 0;
    var timer = null;
    function step() {
      var w = words[k];
      words.forEach(function (x) { x.classList.toggle("is-now", x === w); });
      bar.style.left = w.offsetLeft + "px";
      bar.style.width = w.offsetWidth + "px";
      bar.style.top = (w.offsetTop + w.offsetHeight + 1) + "px";
      k = (k + 1) % words.length;
    }
    step();
    if (reduced) return;
    watch(under, function (v) {
      if (v && !timer) timer = setInterval(step, 700);
      else if (!v && timer) { clearInterval(timer); timer = null; }
    });
  })();

  // ------------------------------------------------------------ caption styles: slide by itself on phones
  var rail = $("[data-styles]");
  if (rail) (function () {
    var cards = $$(".style-card", rail);
    var dots = document.createElement("div");
    dots.className = "style-dots";
    dots.setAttribute("aria-hidden", "true");
    cards.forEach(function () { dots.appendChild(document.createElement("i")); });
    rail.parentNode.insertBefore(dots, rail.nextSibling);
    var dotEls = $$("i", dots);

    function scrollable() { return rail.scrollWidth > rail.clientWidth + 4; }
    function current() {
      var mid = rail.getBoundingClientRect();
      var c = mid.left + mid.width / 2;
      var best = 0;
      var bestD = Infinity;
      cards.forEach(function (card, i) {
        var r = card.getBoundingClientRect();
        var d = Math.abs(r.left + r.width / 2 - c);
        if (d < bestD) { bestD = d; best = i; }
      });
      return best;
    }
    function goTo(i) {
      var card = cards[i];
      var r = card.getBoundingClientRect();
      var m = rail.getBoundingClientRect();
      rail.scrollBy({ left: r.left + r.width / 2 - (m.left + m.width / 2), behavior: reduced ? "auto" : "smooth" });
    }
    function paint() {
      var k = current();
      dotEls.forEach(function (d, i) { d.classList.toggle("on", i === k); });
    }
    rail.addEventListener("scroll", function () { requestAnimationFrame(paint); }, { passive: true });
    paint();

    // Moves to the next style every few seconds; waits a bit after the person touches it.
    var timer = null;
    var pausedUntil = 0;
    function tick() {
      if (!scrollable() || Date.now() < pausedUntil) return;
      goTo((current() + 1) % cards.length);
    }
    ["touchstart", "pointerdown", "wheel"].forEach(function (ev) {
      rail.addEventListener(ev, function () { pausedUntil = Date.now() + 6000; }, { passive: true });
    });
    if (reduced) return;
    watch(rail, function (v) {
      if (v && !timer) timer = setInterval(tick, 2600);
      else if (!v && timer) { clearInterval(timer); timer = null; }
    }, "-20% 0px");
  })();

  // ------------------------------------------------------------ word timing tile
  var wd = $("[data-wave-demo]");
  if (wd) (function () {
    var words = $$(".wd-words span", wd);
    var barsBox = $(".wd-bars", wd);
    var per = 10;
    var bars = [];
    var s = 3;
    for (var i = 0; i < words.length * per; i++) {
      s = (s * 9301 + 49297) % 233280;
      var b = document.createElement("i");
      var edge = i % per === 0 || i % per === per - 1;
      b.style.height = Math.round((edge ? 8 : 16) + (s / 233280) * (edge ? 10 : 42)) + "px";
      barsBox.appendChild(b);
      bars.push(b);
    }
    // Bars run left→right like the app's timeline; words are read right→left.
    var k = 0;
    var timer = null;
    function step() {
      words.forEach(function (w, i) { w.classList.toggle("is-now", i === k); });
      bars.forEach(function (b, i) { b.classList.toggle("is-now", Math.floor(i / per) === k); });
      k = (k + 1) % (words.length + 1);
    }
    if (reduced) { k = 2; step(); return; }
    watch(wd, function (v) {
      if (v && !timer) timer = setInterval(step, 620);
      else if (!v && timer) { clearInterval(timer); timer = null; }
    });
  })();

  // ------------------------------------------------------------ AI caption typing
  var typing = $("[data-typing]");
  if (typing) (function () {
    var full = typing.textContent.trim();
    var chars = Array.from(full);
    if (reduced) return;
    var n = 0;
    var timer = null;
    function tick() {
      n++;
      if (n <= chars.length) typing.textContent = chars.slice(0, n).join("");
      if (n > chars.length + 45) { n = 0; typing.textContent = ""; }
    }
    typing.textContent = "";
    watch(typing, function (v) {
      if (v && !timer) timer = setInterval(tick, 55);
      else if (!v && timer) { clearInterval(timer); timer = null; }
    });
  })();

  // ------------------------------------------------------------ the DM conversation
  var chat = $("[data-chat]");
  if (chat) (function () {
    var items = $$("[data-c]", chat);
    var steps = $$("[data-auto-steps] li");
    var dots = $("[data-typing-dots]", chat);
    // [what appears, after ms, typing first? ("me"/"them"), step to light]
    var plan = [
      [0, 500, null, 0],
      [1, 1300, null, 1],
      [2, 1500, "me", 0],
      [3, 1700, "them", 2],
      [4, 1600, "me", 2],
      [5, 1400, "me", 3],
      [6, 1500, "them", 3],
      [7, 1000, null, 3],
    ];
    function light(i) { steps.forEach(function (s, j) { s.classList.toggle("is-on", j === i); }); }
    function showUpTo(c) { items.forEach(function (el) { el.classList.toggle("is-in", +el.dataset.c <= c); }); }
    if (reduced) { showUpTo(7); light(3); return; }

    var timers = [];
    var running = false;
    function clear() { timers.forEach(clearTimeout); timers = []; }
    function run() {
      clear();
      showUpTo(-1);
      light(-1);
      var at = 300;
      plan.forEach(function (p) {
        if (p[2]) {
          timers.push(setTimeout(function () { dots.className = "typing-dots is-on is-" + p[2]; }, at + p[1] - 900));
        }
        at += p[1];
        timers.push(setTimeout(function () {
          dots.className = "typing-dots";
          showUpTo(p[0]);
          light(p[3]);
        }, at));
      });
      timers.push(setTimeout(run, at + 4500));
    }
    watch(chat, function (v) {
      if (v && !running) { running = true; run(); }
      else if (!v && running) { running = false; clear(); }
    }, "-10% 0px");
  })();

  // ------------------------------------------------------------ pricing
  var period = $("[data-period]");
  if (period) (function () {
    var price = $("[data-price]");
    var note = $("[data-price-note]");
    var sub = $("[data-price-sub]");
    var P = {
      1: { total: 490000, note: "تومان در ماه", sub: "" },
      3: { total: 790000, note: "تومان برای ۳ ماه", sub: "ماهی " + fa(groups(263000)) + " تومان · ٪" + fa(46) + " ارزون‌تر" },
      12: { total: 2790000, note: "تومان برای ۱۲ ماه", sub: "ماهی " + fa(groups(2790000 / 12)) + " تومان · ٪" + fa(53) + " ارزون‌تر" },
    };
    $$("button", period).forEach(function (b) {
      b.addEventListener("click", function () {
        $$("button", period).forEach(function (x) { x.setAttribute("aria-selected", String(x === b)); });
        var p = P[b.dataset.months];
        price.textContent = fa(groups(p.total));
        note.textContent = p.note;
        sub.textContent = p.sub || " ";
        price.classList.remove("is-tick");
        void price.offsetWidth;
        price.classList.add("is-tick");
      });
    });
  })();
})();
