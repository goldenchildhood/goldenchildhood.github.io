/* ==========================================
   Visitor counts — GoatCounter
   Dashboard: https://goldenchildhood.goatcounter.com

   • counts which page was opened, and a few buttons:
     journey start, journey finish, image download, video download, share,
     and "make my own" from a friend's passport
   • no cookies; no name, photo or answer ever leaves the browser
   • a friend's passport link carries the passport in the #hash, which is
     never sent — it is counted as "/passport.html#friend"
   • does nothing on localhost / file://
========================================== */

window.GCP = window.GCP || {};

(function () {
    const ENDPOINT = "https://goldenchildhood.goatcounter.com/count";
    const local = location.protocol === "file:" ||
        /^(localhost|127\.|0\.0\.0\.0|\[::1\]|192\.168\.|10\.)/.test(location.hostname);

    window.goatcounter = window.goatcounter || {};
    window.goatcounter.path = function () {
        return location.pathname + (/^#s=/.test(location.hash) ? "#friend" : "");
    };

    const queue = [];
    function send(ev) {
        try { window.goatcounter.count(ev); } catch (e) { /* blocked or offline: ignore */ }
    }

    /* GCP.track("image-download", "ছবি নামানো") */
    GCP.track = function (name, title) {
        if (local) return;
        const ev = { path: name, title: title || name, event: true };
        if (window.goatcounter && typeof window.goatcounter.count === "function") send(ev);
        else queue.push(ev);
    };

    if (local) return;
    const s = document.createElement("script");
    s.async = true;
    s.src = "https://gc.zgo.at/count.js";
    s.setAttribute("data-goatcounter", ENDPOINT);
    s.onload = () => { while (queue.length) send(queue.shift()); };
    (document.head || document.documentElement).appendChild(s);
})();
