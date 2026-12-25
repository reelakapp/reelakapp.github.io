/* /beta: counts how many people open the page and how many tap download (D238), for the control
   room. Each browser gets a random number; no name, phone number or address is kept. Someone who
   leaves Instagram for the phone's own browser takes the number along (?v=…, beta-out.js), so
   they count once. If anything here fails, the page works the same. */
(function () {
  "use strict";
  // Always there, so the page can call it whatever happens below.
  var count = window.betaCount = { id: "", get: function () {} };
  try {
    var url = document.currentScript.getAttribute("data-count");
    var ua = navigator.userAgent;
    var brought = (/[?&]v=([0-9a-f]{32})(&|$)/.exec(location.search) || [])[1];
    var id = "";
    try { id = localStorage.getItem("beta-id") || ""; } catch (e) { /* private window */ }
    if (!/^[0-9a-f]{32}$/.test(id)) {
      id = brought || Array.prototype.map.call(crypto.getRandomValues(new Uint8Array(16)), function (n) { return (n + 256).toString(16).slice(1); }).join("");
      try { localStorage.setItem("beta-id", id); } catch (e) { /* counts as someone new next time */ }
    }
    // Out of the address, so a copied link doesn't carry it to someone else.
    if (brought) {
      var rest = location.search.slice(1).split("&").filter(function (p) { return !/^v=/.test(p); }).join("&");
      history.replaceState(null, "", location.pathname + (rest ? "?" + rest : "") + location.hash);
    }
    var send = function (did) {
      try {
        var body = JSON.stringify({
          id: id,
          did: did,
          place: /Barcelona/i.test(ua) ? "threads" : /Instagram/i.test(ua) ? "instagram" : /FBAN|FBAV|FB_IAB/i.test(ua) ? "facebook" : "browser",
          phone: /Android/i.test(ua) ? "android" : /iPhone|iPad|iPod/i.test(ua) ? "iphone" : "other",
        });
        // Both go through even while the page is being left.
        if (!(navigator.sendBeacon && navigator.sendBeacon(url, body))) {
          fetch(url, { method: "POST", body: body, keepalive: true, mode: "no-cors", credentials: "omit" }).catch(function () {});
        }
      } catch (e) { /* not counted */ }
    };
    count.id = id;
    count.get = function () { send("get"); };
    send("open");
  } catch (e) { /* not counted */ }
})();
