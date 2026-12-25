/* /beta, first thing in <head>: the way out of Instagram's own browser, which can't download
   the app. No official way exists, so this uses the ones other sites report working in 2026:
     iPhone   instagram://extbrowser/?url=…  (Threads: barcelona://…)
     Android  intent://…#Intent;scheme=https;end, then the same naming Chrome
   It's tried once by itself, as a <meta> refresh: Instagram ignores jumps made by script.
   After that the download button does it by a tap (beta.js), and a note at the top of the
   page says how to do it by hand. Everywhere else this file does nothing. */
(function () {
  "use strict";
  var ua = navigator.userAgent;
  var android = /Android/i.test(ua);
  var ios = /iPhone|iPad|iPod/i.test(ua);
  var app = /Barcelona/i.test(ua) ? "barcelona" : /Instagram/i.test(ua) ? "instagram" : /FBAN|FBAV|FB_IAB/i.test(ua) ? "facebook" : "";
  if (!app || !(android || ios)) return;

  var out = window.betaOut = {
    android: android,
    /** The way out to this page; `get`: the download starts there by itself. */
    link: function (get, chrome) {
      var id = window.betaCount && window.betaCount.id;
      var query = [get ? "get=1" : "", id ? "v=" + id : ""].filter(Boolean).join("&");
      var page = location.host + location.pathname + (query ? "?" + query : "");
      if (android) return "intent://" + page + "#Intent;scheme=https;" + (chrome ? "package=com.android.chrome;" : "") + "end";
      if (app === "facebook") return "x-safari-https://" + page;
      return app + "://extbrowser/?url=" + encodeURIComponent("https://" + page);
    },
  };
  document.documentElement.classList.add("in-app");

  // Once per visit, so coming back here doesn't throw the person out again.
  try {
    if (sessionStorage.getItem("beta-out")) return;
    sessionStorage.setItem("beta-out", "1");
  } catch (e) { return; }
  if (app !== "facebook") document.write('<meta http-equiv="refresh" content="0;url=' + out.link(false).replace(/&/g, "&amp;") + '">');
})();
