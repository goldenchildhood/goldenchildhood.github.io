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
        /* the years run back from today to 1960: slowly at first (till 2015),
           then faster, then slowing down again as they reach 1960 */
        const KEYS = [[0, thisYear], [1700, 2015], [3100, 1978], [4900, 1960]];
        const ease = [(k) => k, (k) => k, (k) => 1 - Math.pow(1 - k, 3)];

        await wait(450);
        const start = performance.now();
        await new Promise((resolve) => {
            function frame(now) {
                const ms = now - start;
                let i = 0;
                while (i < KEYS.length - 2 && ms > KEYS[i + 1][0]) i++;
                const [t0, y0] = KEYS[i], [t1, y1] = KEYS[i + 1];
                const k = Math.max(0, Math.min(1, (ms - t0) / (t1 - t0)));
                yearNode.textContent = toBangla(Math.round(y0 + (y1 - y0) * ease[i](k)));
                if (ms < KEYS[KEYS.length - 1][0] && !root.classList.contains("is-live")) requestAnimationFrame(frame);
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
    // The radio plays on every touch of the welcome screen, each time
    // from the top (browsers allow no sound before the first touch).
    // ======================================

    /* A recorded intro: drop a file named radio-intro (mp3, m4a, ogg, wav or webm)
       into assets/sounds/ and it plays instead of the built-in sound.
       No file there → the built-in midnight-radio sound plays. */
    const RADIO_INTRO_FILES = ["mp3", "m4a", "ogg", "wav", "webm", "aac"].map((x) => `assets/sounds/radio-intro.${x}`);
    let radioFile = null;                       // the first one that exists, found in the background
    (async () => {
        if (!window.fetch) return;
        for (const url of RADIO_INTRO_FILES) {
            try {
                const r = await fetch(url, { method: "HEAD", cache: "no-cache" });
                const type = r.headers.get("content-type") || "";
                if (r.ok && !type.includes("html")) { radioFile = url; break; }
            } catch (e) { /* try the next one */ }
        }
        if (radioFile) { radioAudio = new Audio(radioFile); radioAudio.preload = "auto"; radioAudio.addEventListener("ended", radioOff); }
    })();

    const radioBtn = $("wRadio");
    let radioPlayed = false, radioTimer = 0, radioAudio = null;
    function radioOff() { radioBtn.classList.remove("on"); if (stopBtn) stopBtn.hidden = true; const hs = document.getElementById("wHintStop"); if (hs) hs.hidden = true; }
    /* the stop button sits beside the radio chip while it plays: one press and it is silent at once.
       Touching the screen again plays it from the top, as before. */
    let stopBtn = null;
    if (radioBtn) {
        stopBtn = document.createElement("button");
        stopBtn.type = "button"; stopBtn.id = "wRadioStop"; stopBtn.className = "w-radio-stop"; stopBtn.hidden = true;
        stopBtn.setAttribute("aria-label", "রেডিও বন্ধ করো");
        stopBtn.innerHTML = `<span aria-hidden="true">⏹</span> রেডিও বন্ধ`;
        radioBtn.insertAdjacentElement("afterend", stopBtn);
        stopBtn.addEventListener("click", (e) => { e.stopPropagation(); stopRadio(); });
    }
    function stopRadio() {
        clearTimeout(radioTimer);
        if (radioAudio) { try { radioAudio.pause(); radioAudio.currentTime = 0; } catch (e) { /* not loaded */ } }
        if (GCP.sound && GCP.sound.stopFresh) GCP.sound.stopFresh();
        radioOff();
    }
    function synthRadio() {
        if (!GCP.sound || !GCP.sound.isSupported()) return;
        if (!GCP.sound.isEnabled()) GCP.sound.setEnabled(true);
        if (GCP.sound.playFresh) GCP.sound.playFresh("ghostRadio");       // cuts the last one, starts from the top
        else GCP.sound.play("ghostRadio");
        clearTimeout(radioTimer);
        radioTimer = setTimeout(radioOff, 6200);
    }
    function radio() {
        markHint();
        radioBtn.classList.add("on");
        if (stopBtn) stopBtn.hidden = false;
        const hs = document.getElementById("wHintStop"); if (hs) hs.hidden = false;
        if (radioAudio) {
            radioAudio.currentTime = 0;                              // every touch starts it again from the top
            radioAudio.play().catch(() => synthRadio());
        } else {
            synthRadio();
        }
    }

    /* a sign that stays on the welcome screen: touch anywhere and the radio plays */
    const hint = document.createElement("button");
    hint.type = "button";
    hint.className = "w-hint";
    hint.innerHTML = `<span class="w-hint-hand" aria-hidden="true">👆</span><span class="w-hint-radio" aria-hidden="true">📻</span><span><b id="wHintB">যেকোনো জায়গায় ছোঁও</b><small id="wHintS">মাঝরাতের ভূতের রেডিও বেজে উঠবে… 🔊</small></span><span class="w-hint-stop" id="wHintStop" role="button" aria-label="রেডিও বন্ধ করো" hidden>⏹ বন্ধ</span>`;
    /* desktop: fit the text block into the space between the header and the strip of names,
       whatever the screen's height, so nothing is cut off and the strip always shows */
    const copyBox = document.querySelector(".w-copy"), heroBox = document.querySelector(".w-hero");
    function fitCopy() {
        if (!copyBox || !heroBox) return;
        copyBox.style.zoom = "";
        if (!window.matchMedia("(min-width: 720px)").matches) return;
        const avail = heroBox.clientHeight - 12, need = copyBox.offsetHeight;
        if (need > avail && avail > 0) copyBox.style.zoom = Math.max(0.55, avail / need).toFixed(3);
    }
    fitCopy();
    window.addEventListener("resize", fitCopy);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitCopy);
    setTimeout(fitCopy, 1500);

    /* on a phone it floats at the bottom of the screen; on a desktop it sits just above the strip of names */
    const ticker = document.querySelector(".w-ticker");
    function placeHint() {
        const desk = window.matchMedia("(min-width: 720px)").matches;
        if (desk && hint.parentNode !== root) root.appendChild(hint);
        if (!desk && hint.parentNode !== document.body) document.body.appendChild(hint);
        if (ticker) root.style.setProperty("--ticker-h", ticker.offsetHeight + "px");
    }
    placeHint();
    window.addEventListener("resize", placeHint);
    /* it comes 1 second after the page opens, even while the years are still running back */
    setTimeout(() => { if (!root.hidden && !(GCP.storage.getSettings() || {}).radioOff) hint.classList.add("in"); }, 1000);
    /* once the journey starts (the welcome screen is hidden), the sign goes */
    new MutationObserver(() => hint.classList.toggle("gone", root.hidden)).observe(root, { attributes: true, attributeFilter: ["hidden"] });
    function markHint() {
        if (hint.classList.contains("played")) return;
        hint.classList.add("played");
        hint.querySelector("#wHintB").textContent = "আবার ছোঁও, আবার বাজবে";
        hint.querySelector("#wHintS").textContent = "যেকোনো জায়গায় ছুঁলেই রেডিও শুরু থেকে বাজবে 📻";
    }
    const hideHint = () => {};
    hint.addEventListener("click", (e) => {
        if (e.target.closest && e.target.closest("#wHintStop")) { stopRadio(); return; }
        radioPlayed = true; radio();
    });

    /* every touch on the welcome screen plays it again from the start */
    const onTouch = (e) => {
        if (root.hidden || (GCP.storage.getSettings() || {}).radioOff) return;
        if (e.target && e.target.closest && e.target.closest("#startJourney, .w-pass, #passportLink, #wRadio, #wRadioStop, .w-hint, a")) return;
        radioPlayed = true;
        radio();
    };
    document.addEventListener("pointerup", onTouch, true);
    document.addEventListener("keydown", (e) => { if (!radioPlayed && !e.repeat) onTouch(e); }, true);
    if (radioBtn) radioBtn.addEventListener("click", () => { radioPlayed = true; radio(); });
});
