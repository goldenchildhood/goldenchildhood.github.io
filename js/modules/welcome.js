/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   CHAPTER 00 — WELCOME
   ------------------------------------------
   1. Time rewinds: the year counts backwards
      to the visitor's childhood (once per visit)
   2. Camera flash → the picture "develops"
   3. Living picture: slow zoom, parallax,
      sun rays, dust in the light, birds
   4. Polaroids keep flipping to new memories
   5. Memory marquee at the bottom
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const root = document.getElementById("welcome");
    if (!root) return;

    const { toBangla, wait, reducedMotion, pick } = GCP.helpers;
    const $ = (id) => document.getElementById(id);

    const profile = GCP.storage.getProfile();
    const journey = GCP.storage.getJourney();
    const nickname = profile && (profile.nickname || profile.name);
    const answered = Object.values(journey.answers || {}).filter((a) => a && a.v).length;

    // ======================================
    // 1. RETURNING VISITOR
    // ======================================

    if (nickname) {
        $("ctaText").textContent = answered > 0 ? `আবার চলো, ${nickname}` : `শুরু করো, ${nickname}`;
    }
    if (journey.finished || answered >= 36) {
        $("passportLink").hidden = false;
    }

    // ======================================
    // 2. TIME REWIND INTRO
    // ======================================

    const rewind = $("rewind");
    const thisYear = new Date().getFullYear();
    const targetYear = profile && profile.birthYear ? Number(profile.birthYear) + 8 : 1998;

    let seen = false;
    try { seen = sessionStorage.getItem("gcp_rewind_seen") === "1"; } catch (e) { /* private mode */ }

    function reveal() {
        if (root.classList.contains("is-live")) return;
        try { sessionStorage.setItem("gcp_rewind_seen", "1"); } catch (e) { /* ignore */ }
        root.classList.add("is-flash");
        setTimeout(() => root.classList.add("is-live"), 120);
        setTimeout(() => { rewind.hidden = true; }, 1300);
    }

    async function runRewind() {
        root.classList.add("is-rewinding");
        const yearNode = $("rewindYear");
        const textNode = $("rewindText");
        const from = thisYear;
        const to = Math.min(targetYear, thisYear - 1);
        const steps = from - to;
        const total = 1900;

        await wait(450);
        const start = performance.now();
        await new Promise((resolve) => {
            function frame(now) {
                const t = Math.min(1, (now - start) / total);
                const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
                yearNode.textContent = toBangla(Math.round(from - steps * eased));
                if (t < 1 && !root.classList.contains("is-live")) requestAnimationFrame(frame);
                else resolve();
            }
            requestAnimationFrame(frame);
        });
        if (root.classList.contains("is-live")) return;

        yearNode.classList.add("landed");
        textNode.textContent = nickname ? `${nickname}, তোমার শৈশবে স্বাগতম।` : "তোমার শৈশবে স্বাগতম।";
        await wait(900);
        reveal();
    }

    $("rewindSkip").addEventListener("click", reveal);

    if (seen || reducedMotion()) {
        rewind.hidden = true;
        root.classList.add("is-live", "no-intro");
    } else {
        runRewind();
    }

    // ======================================
    // 3. LIVING PICTURE
    // ======================================

    (function dust() {
        let html = "";
        for (let i = 0; i < 26; i++) {
            html += `<i style="left:${(Math.random() * 100).toFixed(1)}%;top:${(20 + Math.random() * 70).toFixed(1)}%;--s:${(2 + Math.random() * 3).toFixed(1)}px;animation-duration:${(7 + Math.random() * 8).toFixed(1)}s;animation-delay:-${(Math.random() * 10).toFixed(1)}s"></i>`;
        }
        $("wDust").innerHTML = html;
    })();

    // parallax: mouse on desktop, tilt on phones
    const scene = $("wScene");
    let targetX = 0, targetY = 0, curX = 0, curY = 0, rafId = null;

    function loop() {
        curX += (targetX - curX) * 0.06;
        curY += (targetY - curY) * 0.06;
        scene.style.setProperty("--px", curX.toFixed(3));
        scene.style.setProperty("--py", curY.toFixed(3));
        if (Math.abs(targetX - curX) > 0.001 || Math.abs(targetY - curY) > 0.001) rafId = requestAnimationFrame(loop);
        else rafId = null;
    }
    function aim(x, y) {
        targetX = Math.max(-1, Math.min(1, x));
        targetY = Math.max(-1, Math.min(1, y));
        if (!rafId) rafId = requestAnimationFrame(loop);
    }
    if (!reducedMotion()) {
        window.addEventListener("pointermove", (e) => {
            if (e.pointerType === "mouse") aim(e.clientX / innerWidth * 2 - 1, e.clientY / innerHeight * 2 - 1);
        }, { passive: true });
        window.addEventListener("deviceorientation", (e) => {
            if (e.gamma == null) return;
            aim(e.gamma / 30, (e.beta - 45) / 30);
        }, { passive: true });
    }

    // ======================================
    // 3b. PAINTED PICTURES — a slow crossfade every few
    //     seconds, each one drifting in a little
    // ======================================

    const heroes = (GCP.HERO_ART || []).slice();
    const layers = [$("wPhoto"), $("wPhotoB")];
    if (heroes.length && layers[0] && layers[1]) {
        const HOLD = 1500, FADE = 1500;   // a new picture every 3 s
        let at = 0, top = 0;
        const loaded = new Set();
        const preload = (src) => new Promise((ok) => {
            if (loaded.has(src)) return ok(true);
            const img = new Image();
            img.onload = () => { loaded.add(src); ok(true); };
            img.onerror = () => ok(false);
            img.src = src;
        });
        const focus = GCP.HERO_FOCUS || [];
        const paint = (layer, src) => {
            const f = focus[heroes.indexOf(src)] || [74, 45];
            layer.style.setProperty("--fx", f[0] + "%");
            layer.style.setProperty("--fy", f[1] + "%");
            layer.style.backgroundImage = `url("${src}")`;
            layer.classList.add("has-hero");
            layer.classList.remove("kb");
            void layer.offsetWidth;          // restart the slow zoom
            layer.classList.add("kb");
        };

        preload(heroes[0]).then((ok) => { if (ok) paint(layers[0], heroes[0]); preload(heroes[1]); });

        const next = async () => {
            if (document.hidden || root.hidden || !root.classList.contains("is-live")) return;
            const src = heroes[(at + 1) % heroes.length];
            if (!(await preload(src))) { at++; return; }
            at = (at + 1) % heroes.length;
            const incoming = layers[1 - top], outgoing = layers[top];
            paint(incoming, src);
            incoming.style.zIndex = "1"; outgoing.style.zIndex = "0";
            incoming.classList.add("on");
            setTimeout(() => outgoing.classList.remove("on"), FADE + 50);
            top = 1 - top;
            preload(heroes[(at + 1) % heroes.length]);
        };
        if (!reducedMotion()) setInterval(next, HOLD + FADE);

        /* the painting is the picture now: the polaroids would only cover the faces */
        const pols = $("polaroids");
        if (pols) pols.hidden = true;
    }

    // ======================================
    // 3c. THE PASSPORT YOU GET — just its cover, glowing
    // ======================================

    const pass = $("wPass");
    if (pass) {
        const mine = journey.finished || answered >= 36;
        if (nickname) $("wPassName").textContent = nickname;
        pass.addEventListener("click", () => {
            if (mine) location.href = "passport.html";
            else $("startJourney").click();
        });
    }

    // ======================================
    // 4. POLAROIDS — a new memory every few seconds
    // ======================================

    const polaroids = [...document.querySelectorAll(".w-pol")];
    /* painted stickers, each with a short caption */
    const PAINTED = [
        ["M02", "রাত জেগে ভূতের রেডিও"], ["E01", "হারিকেনের আলোয় পড়া"], ["G04", "ঘুড়ি কাটাকাটি"],
        ["T01", "আব্বুর বাটন ফোন"], ["L11", "বেব্লেড লড়াই"], ["I13", "মোস্তফা খেলতে ১০ টাকা!"],
        ["V08", "বৃষ্টিতে কাগজের নৌকা"], ["F10", "হাওয়াই মিঠাই"], ["C10", "বায়োস্কোপ"],
        ["E09", "রাজা-মন্ত্রী-চোর-পুলিশ"], ["S08", "কলম খেলা"], ["L06", "গুপ্তধনের বাক্স"],
        ["M01", "আলিফ লায়লা"], ["G03", "মার্বেল আর লাটিম"], ["T03", "স্ক্র্যাচ কার্ড"], ["E05", "দেয়ালে হাতের ছায়া"]
    ].filter(([id]) => GCP.STICKER_ART && GCP.STICKER_ART[id]);
    const painted = PAINTED.length >= polaroids.length;
    const pool = painted ? PAINTED.map((x) => x[0]) : Object.keys(GCP.SCENES || {});
    const favourites = painted ? pool : ["M02", "E01", "G04", "T01", "FA03", "C05", "M01", "G07", "V02", "SP01", "I01", "E05"];
    const caption = Object.fromEntries(PAINTED);
    const shown = new Set();

    function nextId() {
        const source = shown.size < favourites.length ? favourites : pool;
        let id = pick(source);
        let guard = 0;
        while ((shown.has(id) || polaroids.some((p) => p.dataset.id === id)) && guard++ < 30) id = pick(source);
        shown.add(id);
        if (shown.size >= pool.length) shown.clear();
        return id;
    }

    function fill(pol, id) {
        pol.dataset.id = id;
        const box = pol.querySelector(".sc");
        if (painted) {
            box.className = "sc w-pol-paper";
            box.innerHTML = `<img src="${GCP.STICKER_ART[id]}" alt="" decoding="async" draggable="false">`;
            pol.querySelector("figcaption").textContent = caption[id];
            return;
        }
        GCP.scene.render(box, id);
        box.querySelectorAll(".sc-caption, .sc-replay").forEach((n) => n.remove());
        pol.querySelector("figcaption").textContent = GCP.SCENES[id][3].replace(/"/g, "");
    }

    polaroids.forEach((pol) => fill(pol, nextId()));

    let turn = 0;
    function flipOne() {
        if (document.hidden || root.hidden) return;
        const pol = polaroids[turn++ % polaroids.length];
        pol.classList.add("flip-out");
        setTimeout(() => {
            fill(pol, nextId());
            pol.classList.remove("flip-out");
            pol.classList.add("flip-in");
            setTimeout(() => pol.classList.remove("flip-in"), 700);
        }, 450);
    }
    if (!reducedMotion()) setInterval(flipOne, 3200);

    polaroids.forEach((pol) => {
        pol.addEventListener("click", () => {
            const settings = GCP.storage.getSettings();
            if (settings.sound && !GCP.sound.isEnabled()) GCP.sound.setEnabled(true);
            if (painted) { pol.classList.remove("wiggle"); void pol.offsetWidth; pol.classList.add("wiggle"); return; }
            GCP.scene.poke(pol.querySelector(".sc"));
        });
    });

    // ======================================
    // 5. MEMORY MARQUEE
    // ======================================

    const words = ["হারিকেন", "Bhoot FM", "টিফিন চুরি", "লাটিম", "আলিফ লায়লা", "Flexiload", "মার্বেল", "Nokia 1100",
        "কলম খেলা", "কানামাছি", "সাতচাড়া", "বেব্লেড", "Snake", "মোস্তফা গেম", "বায়োস্কোপ", "দাদির গল্প",
        "মেমোরি কার্ডে গান", "ঘুড়ি", "রাজা-মন্ত্রী-চোর-পুলিশ", "আম্মুর ঝাড়ু", "কাগজের নৌকা"];
    const line = words.map((w) => `<span>${w}</span><b>✦</b>`).join("");
    $("ticker").innerHTML = line + line;

    // ======================================
    // 6. MIDNIGHT RADIO
    // A ghost-show style radio (our own sound) plays once, on the
    // visitor's first touch: browsers allow no sound before that.
    // ======================================

    const radioBtn = $("wRadio");
    let radioPlayed = false, radioTimer = 0;
    function radio() {
        if (!GCP.sound || !GCP.sound.isSupported()) return;
        if (!GCP.sound.isEnabled()) GCP.sound.setEnabled(true);
        GCP.sound.play("ghostRadio");
        radioBtn.classList.add("on");
        clearTimeout(radioTimer);
        radioTimer = setTimeout(() => radioBtn.classList.remove("on"), 6200);
    }
    const firstTouch = (e) => {
        document.removeEventListener("pointerup", firstTouch, true);
        document.removeEventListener("keydown", firstTouch, true);
        if (radioPlayed || (GCP.storage.getSettings() || {}).radioOff) return;
        if (e.target && e.target.closest && e.target.closest("#startJourney, .w-pass, #passportLink, #wRadio, a")) return;
        radioPlayed = true;
        radio();
    };
    document.addEventListener("pointerup", firstTouch, true);
    document.addEventListener("keydown", firstTouch, true);
    if (radioBtn) radioBtn.addEventListener("click", () => { radioPlayed = true; radio(); });
});
