/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   FACEBOOK / MESSENGER BROWSER HELP
   ------------------------------------------
   The browser inside Facebook, Messenger,
   Instagram… cannot save a picture or video
   made in the page. So there we open the same
   passport in Chrome / Safari, where it can.
   • the passport travels in the link's #o=…
     part, which is never sent to any server
   • nothing has to be played again
========================================== */

window.GCP = window.GCP || {};

GCP.inapp = (function () {

    const UA = navigator.userAgent;
    const active = /FBAN|FBAV|FB_IAB|FBIOS|Messenger|Instagram|BytedanceWebview|musical_ly|; wv\)/i.test(UA);
    const ios = /iP(hone|ad|od)/.test(UA);

    const toUrl = (b64) => b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    const fromUrl = (s) => s.replace(/-/g, "+").replace(/_/g, "/");
    const num = (x) => (Number.isFinite(Number(x)) ? Number(x) : 0);
    const str = (x, n) => String(x == null ? "" : x).slice(0, n);

    /* ---------- pack ---------- */

    /* a smaller copy of the photo, so the link stays short enough */
    function smallPhoto() {
        const src = GCP.storage.getPhoto();
        if (!src) return Promise.resolve("");
        return new Promise((resolve) => {
            const img = new Image();
            img.onload = () => {
                const c = document.createElement("canvas");
                c.width = 240; c.height = 300;
                c.getContext("2d").drawImage(img, 0, 0, 240, 300);
                resolve(toUrl(c.toDataURL("image/jpeg", 0.75).split(",")[1] || ""));
            };
            img.onerror = () => resolve("");
            img.src = src;
        });
    }

    function pack() {
        const p = GCP.storage.getProfile() || {}, j = GCP.storage.getJourney(), s = GCP.storage.getSettings() || {};
        const data = {
            v: 1,
            p: [p.nickname, p.birthYear, p.childhoodLocation, p.childhoodSetting, p.createdAt],
            y: Object.keys(j.answers).filter((id) => j.answers[id] && j.answers[id].v === "yes"),
            s: j.visited, t: j.treasure,
            g: Object.keys(j.games).filter((id) => j.games[id] && j.games[id].played)
                .map((id) => [id, j.games[id].value, j.games[id].label, j.games[id].medal]),
            m: (j.extras && j.extras.memcard) || "",
            c: s.theme || "red", a: s.adult ? 1 : 0
        };
        let bin = "";
        new TextEncoder().encode(JSON.stringify(data)).forEach((x) => { bin += String.fromCharCode(x); });
        return toUrl(btoa(bin));
    }

    /* ---------- unpack (runs in Chrome / Safari) ---------- */

    function receive() {
        const hit = location.hash.match(/^#o=([\w-]+)(?:\.([\w-]*))?$/);
        if (!hit) return false;
        history.replaceState(null, "", location.pathname);               // keep the passport out of the address bar
        let d;
        try {
            const bin = atob(fromUrl(hit[1]));
            d = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
        } catch (e) { return false; }
        if (!d || d.v !== 1 || !Array.isArray(d.p) || !Array.isArray(d.y)) return false;

        const mine = GCP.storage.getProfile();
        const same = Boolean(mine && mine.createdAt && mine.createdAt === d.p[4]);
        if (same && active) return false;                                // reloaded inside Facebook: the full copy is already here
        if (mine && !same && Object.keys(GCP.storage.getJourney().answers).length &&
            !confirm("এই ব্রাউজারে আগে থেকেই একটা পাসপোর্ট আছে। সেটা সরিয়ে নতুনটা আনব?")) return false;

        const places = GCP.JOURNEY.map((p) => p.id);
        const visited = (Array.isArray(d.s) ? d.s : []).filter((id) => places.includes(id));
        const yes = new Set(d.y.filter((id) => GCP.MEMORY[id]));
        const answers = {};
        visited.forEach((pid) => GCP.memoriesOf(pid).forEach((m) => { answers[m.id] = { v: "no" }; }));
        yes.forEach((id) => { answers[id] = { v: "yes" }; });

        const known = GCP.VISAS.map((v) => v.id).concat("broom", "fieldEvening");
        const games = {};
        (Array.isArray(d.g) ? d.g : []).forEach((g) => {
            if (!Array.isArray(g) || !known.includes(g[0])) return;
            games[g[0]] = { played: true, value: num(g[1]), label: str(g[2], 80), medal: ["🥇", "🥈", "🥉"].includes(g[3]) ? g[3] : "" };
        });

        const year = Math.round(num(d.p[1]));
        const name = str(d.p[0], 30);
        const ok = GCP.storage.saveProfile({
            nickname: name, name, birthYear: year, dateOfBirth: `${year}-01-01`,
            childhoodLocation: str(d.p[2], 60), childhoodSetting: str(d.p[3], 10), createdAt: str(d.p[4], 40)
        }) && GCP.storage.saveJourney({
            answers, games, visited, deepDive: {}, finished: true, position: places.length, furthest: places.length,
            treasure: (Array.isArray(d.t) ? d.t : []).filter((id) => GCP.MEMORY[id]).slice(0, 9),
            extras: ["1x", "2x", "3x"].includes(d.m) ? { memcard: d.m } : {}
        });
        if (!ok) return false;

        try { localStorage.removeItem(GCP.storage.KEYS.photo); } catch (e) { /* ignore */ }
        if (hit[2]) GCP.storage.savePhoto("data:image/jpeg;base64," + fromUrl(hit[2]));
        const theme = (GCP.PASSPORT_THEMES || []).some((t) => t.id === d.c) ? d.c : "red";
        GCP.storage.saveSettings(Object.assign(GCP.storage.getSettings() || {}, { theme, adult: Boolean(d.a), photoDone: true, revealed: true }));
        return true;
    }
    /* the link pasted into a tab that already shows this page */
    window.addEventListener("hashchange", () => { if (/^#o=/.test(location.hash)) location.reload(); });

    /* ---------- the sheet: "open it in Chrome" ---------- */

    async function ask(what) {
        const page = location.origin + location.pathname;
        const state = pack();
        const photo = await smallPhoto();
        const full = `${page}#o=${state}${photo ? "." + photo : ""}`;
        const bare = full.replace(/^https?:\/\//, "");
        const app = ios ? "Safari" : "Chrome";
        const open = ios
            ? "x-safari-" + full
            : `intent://${bare}#Intent;scheme=${location.protocol.slice(0, -1)};action=android.intent.action.VIEW;package=com.android.chrome;end`;

        const old = document.querySelector(".ia");
        if (old) old.remove();
        const box = document.createElement("div");
        box.className = "ia";
        box.innerHTML = `
            <div class="ia-box" role="dialog" aria-modal="true" aria-labelledby="iaH">
                <h2 id="iaH">${what} নামাতে ${app}-এ খোলো</h2>
                <p>Facebook আর Messenger-এর ভেতর থেকে ${what} নামানো যায় না। ${app}-এ তোমার এই পাসপোর্টটাই খুলবে, <b>আবার খেলতে হবে না</b>।</p>
                <a class="pv-btn gold ia-open">${app}-এ খোলো ↗</a>
                <p class="ia-alt"><b>বোতামে কাজ না হলে:</b> ওপরের কোণের ${ios ? "⋯" : "⋮"} চেপে <b>${ios ? "Open in browser" : "Open in external browser"}</b> বাছো, অথবা লিংকটা কপি করে ${app}-এ পেস্ট করো।</p>
                <div class="ia-row">
                    <button class="pv-btn" type="button" data-copy>লিংক কপি করো</button>
                    <button class="pv-btn ghost" type="button" data-close>বন্ধ করো</button>
                </div>
            </div>`;
        box.querySelector(".ia-open").href = open;
        document.body.appendChild(box);
        const before = location.href;
        history.replaceState(history.state, "", full);                   // so the app's own "open in browser" menu carries it too
        const close = () => { box.remove(); history.replaceState(history.state, "", before); };
        box.addEventListener("click", (e) => { if (e.target === box || e.target.closest("[data-close]")) close(); });
        box.querySelector(".ia-open").addEventListener("click", () => { if (GCP.track) GCP.track("open-in-browser", "Chrome-এ খুলল"); });
        box.querySelector("[data-copy]").onclick = async (e) => {
            const btn = e.currentTarget;
            let done = false;
            try { await navigator.clipboard.writeText(full); done = true; } catch (x) {
                const t = document.createElement("textarea");
                t.value = full; t.style.cssText = "position:fixed;opacity:0";
                box.appendChild(t); t.select();
                try { done = document.execCommand("copy"); } catch (y) { /* not allowed */ }
                t.remove();
            }
            btn.textContent = done ? "কপি হয়েছে ✓" : "কপি হলো না";
        };
    }

    return { active, ios, receive, ask };
})();
