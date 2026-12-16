/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   DAY ENGINE v3
   ------------------------------------------
   For every place of the day:
   1. arrive  → 2. touch the memories you had
   3. play the place's game (or skip) → next
   At the end: fill the treasure box (৯টা).
   No questions anywhere.
========================================== */

(function () {

    const $ = (id) => document.getElementById(id);
    const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

    const PHASE = {
        morning: "সকাল", noon: "দুপুর", afternoon: "বিকেল", evening: "সন্ধ্যা", night: "রাত"
    };

    /* painted backgrounds, added when the illustrations arrive */
    const SCENE_IMAGES = window.GCP.SCENE_BACKGROUNDS || {};

    const stage = $("stage");
    const places = GCP.JOURNEY;
    let journey = GCP.storage.getJourney();
    const profile = GCP.storage.getProfile();
    if (!profile) { location.replace("index.html"); return; }
    let index = Math.min(journey.position || 0, places.length);
    /* the furthest place reached: the tracker lets you go back and come forward again up to here */
    const reach = () => Math.max(journey.furthest || 0, journey.finished ? places.length : 0, journey.position || 0);
    journey.furthest = reach();
    let started = false;
    let teardownGame = null;          // the running game's cleanup, so a jump never leaves it playing

    /* ---------- small helpers ---------- */
    function save() { GCP.storage.saveJourney(journey); }
    /* the travel companion, with a speech bubble */
    const guide = (line) => (GCP.GUIDE && GCP.GUIDE.hello
        ? `<div class="d-guide"><img src="${GCP.GUIDE.hello}" alt="" draggable="false"><span class="d-bubble">${esc(line)}</span></div>`
        : "");
    const placeArt = (place) => {
        const g = GCP.GUIDE && GCP.GUIDE.places[place.id];
        return g ? `<img class="d-place-art ${g.cls}" src="${g.src}" alt="" draggable="false">`
                 : `<span class="d-place-icon">${place.icon}</span>`;
    };
    const icon = (m) => (GCP.memoryIcon ? GCP.memoryIcon(m) : `<span class="ic">${m.icon}</span>`);
    function play(name, opts) { if (GCP.sound) GCP.sound.play(name, opts); }

    let toastTimer = null;
    function toast(text, ms = 2400) {
        const el = $("toast");
        el.textContent = text;
        el.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => { el.hidden = true; }, ms);
    }

    function show(html, cls) {
        stage.innerHTML = `<section class="d-screen ${cls || ""}">${html}</section>`;
        return stage.firstElementChild;
    }

    function setWorld(place) {
        const body = document.body;
        body.style.setProperty("--bg1", place.bg[0]);
        body.style.setProperty("--bg2", place.bg[1]);
        body.style.setProperty("--accent", place.stampColor);
        body.classList.toggle("is-dark", Boolean(place.dark));
        const img = SCENE_IMAGES[place.id];
        /* absolute URL: a url() inside a CSS variable resolves against the stylesheet, not the page */
        $("world").style.setProperty("--scene", img ? `url("${new URL(img, location.href).href}")` : "none");
        const sc = $("scenery");
        /* the faint emoji props are only for places without a painting */
        sc.innerHTML = img ? "" : (place.scenery || []).map((e, i) =>
            `<span style="left:${[6, 78, 40][i % 3]}%;top:${[62, 18, 78][i % 3]}%">${e}</span>`).join("");
    }

    /* ---------- the tracker: where you are in the day ---------- */
    const FACE = "assets/images/guide/kid-02-face.webp";
    function renderProgress() {
        const total = places.length;                     // 12 places, then the treasure box
        const far = reach();
        const pos = (i) => (i / total) * 100;
        const now = Math.min(index, total);
        $("progress").innerHTML = `
            <button class="d-track${started ? " live" : ""}" id="trackBtn" type="button" aria-label="দিনের পথ: যেকোনো আগের জায়গায় ফিরে যাও">
                <span class="dt-rail"><span class="dt-line"><i style="width:${pos(Math.min(far, total))}%"></i></span>
                ${places.map((p, i) => `<span class="dt-stop ${i < far ? "done" : ""} ${i === now ? "now" : ""}" style="left:${pos(i)}%" title="${esc(p.place)}"></span>`).join("")}
                <span class="dt-stop dt-end ${far >= total ? "done" : ""} ${now === total ? "now" : ""}" style="left:100%" title="গুপ্তধনের বাক্স">🎁</span>
                <img class="dt-me" src="${FACE}" alt="" style="left:${pos(now)}%" draggable="false"></span>
            </button>`;
        $("trackBtn").onclick = openTrack;
    }

    function openTrack() {
        if (!started) { toast("আগে যাত্রাটা শুরু করো!"); return; }
        const far = reach();
        const old = document.querySelector(".dt-sheet");
        if (old) { old.remove(); return; }
        const sheet = document.createElement("div");
        sheet.className = "dt-sheet";
        const card = (i) => {
            const end = i === places.length;
            const p = places[i];
            const open = i <= far;
            const touched = end ? 0 : GCP.memoriesOf(p.id).filter((m) => journey.answers[m.id] && journey.answers[m.id].v === "yes").length;
            const gs = end ? [] : p.games.filter((g) => GCP.GAMES[g]);
            const played = gs.filter((g) => journey.games[g] && journey.games[g].played).length;
            const state = i === index ? "এখানে আছ" : !open ? "এখনো যাওনি" : end ? "৯টা জিনিস বাছো" : `${bn(touched)}টা স্মৃতি${gs.length ? ` · খেলা ${bn(played)}/${bn(gs.length)}` : ""}`;
            return `<button type="button" class="dt-card${i === index ? " now" : ""}${open ? "" : " locked"}" data-i="${i}" ${open ? "" : "disabled"}>
                ${i === index ? `<img class="dt-card-me" src="${FACE}" alt="">` : `<span class="dt-card-ic">${open ? (end ? "🎁" : p.icon) : "🔒"}</span>`}
                <b>${bn(i + 1)}. ${end ? "গুপ্তধনের বাক্স" : esc(p.place)}</b><small>${state}</small></button>`;
        };
        sheet.innerHTML = `
            <div class="dt-panel">
                <div class="dt-head"><b>দিনের পথ</b><small>যেখানে গিয়েছ, সেখানে আবার ফিরে যেতে পারো। যা ছুঁয়েছ আর খেলেছ, সব আগের মতোই থাকবে।</small><button class="dt-x" type="button" aria-label="বন্ধ">✕</button></div>
                <div class="dt-grid">${places.map((_, i) => card(i)).join("")}${card(places.length)}</div>
            </div>`;
        document.body.appendChild(sheet);
        requestAnimationFrame(() => sheet.classList.add("in"));
        const close = () => { sheet.classList.remove("in"); setTimeout(() => sheet.remove(), 220); };
        sheet.addEventListener("click", (e) => {
            if (e.target === sheet || e.target.closest(".dt-x")) return close();
            const b = e.target.closest(".dt-card");
            if (!b || b.disabled) return;
            close();
            jumpTo(Number(b.dataset.i));
        });
    }

    function jumpTo(i) {
        if (teardownGame) { try { teardownGame(); } catch (e) { /* ignore */ } teardownGame = null; }
        document.querySelectorAll(".x-modal, .x-blackout, .x-old").forEach((n) => n.remove());
        if (i === index && i < places.length) toast("আবার শুরু থেকে এই জায়গাটা");
        journey.furthest = reach();
        index = i;
        journey.position = i;
        save();
        play("pageFlip");
        arrive();
    }

    /* ---------- sound toggle ---------- */
    const soundBtn = $("soundToggle");
    function paintSound() {
        const on = GCP.sound && GCP.sound.isEnabled();
        soundBtn.textContent = on ? "🔊 শব্দ চালু" : "🔇 শব্দ বন্ধ";
        soundBtn.setAttribute("aria-pressed", String(Boolean(on)));
    }
    function setSound(on) {
        if (!GCP.sound) return;
        GCP.sound.setEnabled(on);
        const settings = GCP.storage.getSettings() || {};
        settings.sound = GCP.sound.isEnabled();
        GCP.storage.saveSettings(settings);
        paintSound();
    }
    soundBtn.addEventListener("click", () => setSound(!GCP.sound.isEnabled()));

    /* ---------- 0. start ---------- */
    function intro() {
        const name = profile && profile.nickname ? profile.nickname : "";
        const gameCount = places.reduce((n, p) => n + p.games.filter((g) => GCP.GAMES[g]).reduce((k, g) => k + (g === "fieldEvening" ? GCP.FIELD_GAMES.length : 1), 0), 0);   // the evening field holds 7 games
        const resuming = index > 0 && index < places.length;
        document.body.style.setProperty("--accent", "#713c35");
        const el = show(`
            <div class="d-panel">
                ${guide(resuming ? "আবার এসেছ! চলো, যেখানে ছিলাম সেখান থেকে।" : "আমি তোমার সফরসঙ্গী! চলো, তোমার ছোটবেলায় ঘুরে আসি।")}
                <span class="d-eyebrow">Chapter 02 · শৈশবের একটা দিন</span>
                <h1>${resuming ? "আবার ফিরে এলে!" : `চলো${name ? ", " + esc(name) : ""}!`}</h1>
                <p>${resuming
                    ? `তুমি ${esc(places[index].place)}-এ ছিলে। সেখান থেকেই চলবে, নাকি নতুন করে শুরু?`
                    : "কোনো প্রশ্ন নেই। প্রতিটা জায়গায় তোমার শৈশবের জিনিসগুলো <b>ছুঁয়ে দেবে</b>, তারপর খেলবে।"}</p>
                <ul class="d-facts">
                    <li><strong>${bn(places.length)}</strong><span>টা জায়গা</span></li>
                    <li><strong>${bn(GCP.MEMORIES.length)}</strong><span>টা স্মৃতি</span></li>
                    <li><strong>${bn(gameCount)}</strong><span>টা খেলা</span></li>
                </ul>
                <div class="d-actions">
                    <button class="d-btn" id="goSound" type="button">🔊 শব্দসহ ${resuming ? "চালিয়ে যাও" : "শুরু করো"}</button>
                    <button class="d-btn ghost" id="goSilent" type="button">শব্দ ছাড়া</button>
                </div>
                ${resuming ? `<p class="d-hint"><button class="d-btn ghost" id="restart" type="button" style="padding:8px 16px;font-size:14px">↺ শুরু থেকে আবার</button></p>` : `<p class="d-hint">১৫–২০ মিনিট · খেলা বাদ দিলে কম · শব্দ চালু রাখলে আরও ভালো লাগবে</p>`}
            </div>`, "d-intro");
        const begin = (withSound) => { setSound(withSound); play("chime"); started = true; arrive(); };
        el.querySelector("#goSound").onclick = () => begin(true);
        el.querySelector("#goSilent").onclick = () => begin(false);
        const restart = el.querySelector("#restart");
        if (restart) restart.onclick = () => {
            if (!confirm("আগের সব মুছে শুরু থেকে খেলবে? (তোমার নাম আর ছবি থাকবে)")) return;
            GCP.storage.resetJourney();
            const settings = GCP.storage.getSettings() || {};
            delete settings.revealed;
            GCP.storage.saveSettings(settings);
            journey = GCP.storage.getJourney();
            journey.furthest = 0;
            index = 0;
            renderProgress();
            begin(GCP.sound && GCP.sound.isEnabled());
        };
    }

    /* ---------- 1. arrive at a place ---------- */
    function arrive() {
        if (index >= places.length) return finale();
        const place = places[index];
        setWorld(place);
        renderProgress();
        const EX = GCP.EXTRAS || {};
        if (!(EX.ownsEntrySound && EX.ownsEntrySound(place))) play(place.entry.sound);
        if (GCP.sound) GCP.sound.ambience(place.ambience || null);
        if (GCP.preloadPlace) {
            GCP.preloadPlace(place.id);
            if (places[index + 1]) setTimeout(() => GCP.preloadPlace(places[index + 1].id), 2500);
        }
        const el = show(`
            <div class="d-panel">
                <span class="d-phase">${PHASE[place.phase] || ""} · ${bn(index + 1)}/${bn(places.length)}</span>
                ${placeArt(place)}
                <h2>${esc(place.entry.line)}</h2>
                <p>${esc(place.place)}</p>
                <div class="d-actions"><button class="d-btn" id="enter" type="button">ভেতরে যাই →</button></div>
            </div>`, "d-entry");
        el.querySelector("#enter").onclick = () => touchScene(place);
        if (EX.arrive) EX.arrive(place, el, { play, journey, save });
    }

    /* ---------- 2. touch the memories ---------- */
    function touchScene(place) {
        const items = GCP.memoriesOf(place.id);
        const firstTime = !journey.visited.length;
        const el = show(`
            <div class="d-scene-head">
                <h2>${place.icon} ${esc(place.place)}</h2>
                <p>${esc(place.entry.sub)}</p>
            </div>
            <div class="d-board" id="board"><div class="d-board-in">
                ${items.map((m, i) => {
                    const on = journey.answers[m.id] && journey.answers[m.id].v === "yes";
                    const r = ((i * 37) % 9) - 4;
                    return `<button class="d-sticker${on ? " on" : ""}" type="button" data-id="${m.id}" aria-pressed="${on}"
                        style="--r:${r}deg;animation-delay:${i * 35}ms">${icon(m)}<span class="lb">${esc(m.label)}</span></button>`;
                }).join("")}
            </div>${firstTime ? `<span class="d-tutor" aria-hidden="true">👆</span>` : ""}</div>
            <div class="d-bar">
                <span class="d-count" id="count"></span>
                <button class="d-btn gold" id="done" type="button">পরের দিকে →</button>
            </div>`, "d-scene");

        const count = () => {
            const n = el.querySelectorAll(".d-sticker.on").length;
            el.querySelector("#count").innerHTML = `<b>${bn(n)}</b>/${bn(items.length)} ছুঁয়েছ`;
            return n;
        };
        count();
        const hook = GCP.EXTRAS && GCP.EXTRAS.scene ? GCP.EXTRAS.scene(place, el, { play, journey, save }) : null;

        if (place.dark) {
            el.addEventListener("pointermove", (e) => {
                document.body.style.setProperty("--lx", (e.clientX / innerWidth * 100) + "%");
                document.body.style.setProperty("--ly", (e.clientY / innerHeight * 100) + "%");
            });
        }

        el.querySelector("#board").addEventListener("click", (e) => {
            const btn = e.target.closest(".d-sticker");
            if (!btn) return;
            const tutor = el.querySelector(".d-tutor");
            if (tutor) tutor.remove();
            const on = !btn.classList.contains("on");
            btn.classList.toggle("on", on);
            btn.setAttribute("aria-pressed", String(on));
            play(on ? "stamp" : "tick");
            if (navigator.vibrate && on) navigator.vibrate(12);
            count();
            if (hook && hook.touch) hook.touch(btn.dataset.id, on);
        });

        el.querySelector("#done").onclick = () => {
            const n = count();
            if (n === 0 && !confirm("একটাও ছোঁওনি! এর কোনোটাই তোমার শৈশবে ছিল না?")) return;
            items.forEach((m) => {
                const on = el.querySelector(`.d-sticker[data-id="${m.id}"]`).classList.contains("on");
                journey.answers[m.id] = { v: on ? "yes" : "no" };
            });
            if (!journey.visited.includes(place.id)) journey.visited.push(place.id);
            save();
            const go = () => { play("pageFlip"); nextGame(place, 0); };
            if (hook && hook.beforeNext) hook.beforeNext(go); else go();
        };
    }

    /* ---------- 3. the place's games ---------- */
    function nextGame(place, gi) {
        const ids = place.games.filter((g) => GCP.GAMES[g]);
        if (gi >= ids.length) return leave();
        const game = GCP.GAMES[ids[gi]];
        const prev = journey.games[game.id];
        const el = show(`
            <div class="d-panel d-gamecard">
                <span class="d-phase">খেলা</span>
                <span class="d-game-icon">${game.icon}</span>
                <h2>${esc(game.title)}</h2>
                <p>${esc(game.intro)}</p>
                ${prev && prev.played ? `<p class="d-hint">আগের রেকর্ড: ${esc(prev.label)} ${prev.medal || ""}</p>` : ""}
                <div class="d-actions">
                    <button class="d-btn" id="playGame" type="button">খেলি! ▶</button>
                    <button class="d-btn ghost" id="skipGame" type="button">পরে খেলব →</button>
                </div>
            </div>`, "d-gamecard");
        el.querySelector("#playGame").onclick = () => runGame(place, game, gi);
        el.querySelector("#skipGame").onclick = () => {
            if (!journey.games[game.id]) journey.games[game.id] = { played: false };
            save();
            nextGame(place, gi + 1);
        };
    }

    function runGame(place, game, gi) {
        const el = show(`
            <div class="d-game-top"><b>${game.icon} ${esc(game.title)}</b><button class="d-skip" type="button" id="quit">পরে খেলব →</button></div>
            <div class="d-game-stage" id="gameStage"></div>`, "d-game");
        let finished = false;
        let cleanup = null;
        teardownGame = () => { finished = true; if (cleanup) cleanup(); };
        const done = (result) => {
            if (finished) return;
            finished = true;
            teardownGame = null;
            if (cleanup) try { cleanup(); } catch (e) { /* ignore */ }
            if (!result) {
                if (!journey.games[game.id]) journey.games[game.id] = { played: false };
                save();
                return nextGame(place, gi + 1);
            }
            const best = journey.games[game.id];
            const better = !best || !best.played || result.value > (best.value || 0);
            if (better) journey.games[game.id] = { played: true, value: result.value, label: result.label, medal: result.medal || "" };
            save();
            gameResult(place, game, gi, result, better);
        };
        /* a game that holds several small games (the evening field) saves each one here */
        const record = (id, result) => {
            const best = journey.games[id];
            if (!result) { if (!best) journey.games[id] = { played: false }; save(); return; }
            if (!best || !best.played || result.value > (best.value || 0)) {
                journey.games[id] = { played: true, value: result.value, label: result.label, medal: result.medal || "" };
            }
            save();
        };
        el.querySelector("#quit").onclick = () => done(null);
        cleanup = game.mount(el.querySelector("#gameStage"), { done, play, toast, bn, record, best: (id) => journey.games[id] });
    }

    function gameResult(place, game, gi, result, better) {
        play(result.medal ? "sparkle" : "stamp");
        const el = show(`
            <div class="d-panel">
                <span class="d-medal">${result.medal || "✓"}</span>
                <p class="d-result-line">${esc(result.label)}</p>
                ${result.title ? `<p><b>${esc(result.title)}</b></p>` : ""}
                ${!better ? `<p class="d-hint">আগের রেকর্ডটাই ভালো ছিল, সেটাই থাকছে।</p>` : ""}
                <div class="d-actions">
                    <button class="d-btn ghost" id="again" type="button">↺ আবার খেলি</button>
                    <button class="d-btn" id="next" type="button">সামনে এগোই →</button>
                </div>
            </div>`);
        el.querySelector("#again").onclick = () => runGame(place, game, gi);
        el.querySelector("#next").onclick = () => nextGame(place, gi + 1);
    }

    /* ---------- leave the place ---------- */
    function leave() {
        index++;
        journey.position = index;
        journey.furthest = Math.max(journey.furthest || 0, index);
        save();
        arrive();
    }

    /* ---------- 4. end of the day: the treasure box ---------- */
    function finale() {
        if (GCP.sound) GCP.sound.ambience(null);
        renderProgress();
        document.body.classList.remove("is-dark");
        document.body.style.setProperty("--bg1", "#3a2a4a");
        document.body.style.setProperty("--bg2", "#1a1424");
        document.body.style.setProperty("--accent", "#713c35");
        $("scenery").innerHTML = "";
        $("world").style.setProperty("--scene", "none");

        const owned = GCP.MEMORIES.filter((m) => m.thing && journey.answers[m.id] && journey.answers[m.id].v === "yes");
        let picked = (journey.treasure || []).filter((id) => owned.some((m) => m.id === id));
        if (!picked.length) picked = owned.filter((m) => m.rare).concat(owned.filter((m) => !m.rare)).slice(0, 9).map((m) => m.id);

        const el = show(`
            <div class="d-panel">
                ${guide("সারাদিন শেষ! এবার তোমার গুপ্তধন বাছো, তারপর পাসপোর্ট।")}
                <span class="d-eyebrow">দিন শেষ · গুপ্তধনের বাক্স</span>
                <h2>📦 শৈশব থেকে কোন ৯টা জিনিস সাথে নেবে?</h2>
                <p>${owned.length
                    ? "যেগুলো তোমার ছিল তার মধ্যে থেকে ৯টা বাছো। এগুলোই পাসপোর্টে \"সাথে এনেছি\" হিসেবে থাকবে। ✦ = দুর্লভ।"
                    : "তুমি কোনো জিনিস ছোঁওনি, তাই বাক্সটা খালি থাকছে।"}</p>
                <div class="tb-box" id="box"></div>
                <div class="tb-grid" id="grid">
                    ${owned.map((m) => `<button class="tb-item${m.rare ? " rare" : ""}" type="button" data-id="${m.id}">${icon(m)}<span>${esc(m.label)}</span></button>`).join("")}
                </div>
                <div class="d-actions tb-actions">
                    <button class="d-btn gold" id="finish" type="button">আমার পাসপোর্ট বানাও ✦</button>
                </div>
            </div>`, "d-finale");

        const paint = () => {
            el.querySelectorAll(".tb-item").forEach((b) => b.classList.toggle("on", picked.includes(b.dataset.id)));
            el.querySelector("#box").innerHTML = Array.from({ length: 9 }, (_, i) =>
                `<i>${picked[i] ? icon(GCP.MEMORY[picked[i]]) : ""}</i>`).join("");
        };
        paint();
        el.querySelector("#grid").addEventListener("click", (e) => {
            const b = e.target.closest(".tb-item");
            if (!b) return;
            const id = b.dataset.id;
            if (picked.includes(id)) picked = picked.filter((x) => x !== id);
            else if (picked.length < 9) picked.push(id);
            else { toast("বাক্সে ৯টার বেশি ধরে না! আগে একটা সরাও।"); return; }
            play("select");
            paint();
            const fin = el.querySelector("#finish");
            fin.classList.toggle("ready", picked.length >= 9 || picked.length >= owned.length);
            if (picked.length === 9) toast("৯টা বাছা হয়ে গেছে! এবার নিচের বোতামে পাসপোর্ট বানাও ✦");
        });
        el.querySelector("#finish").onclick = () => {
            journey.treasure = picked;
            journey.finished = true;
            journey.position = places.length;
            save();
            play("chime");
            if (GCP.track) GCP.track("journey-finish", "যাত্রা শেষ");
            setTimeout(() => { location.href = "passport.html"; }, 300);
        };
    }

    /* ---------- go ---------- */
    renderProgress();
    paintSound();
    if (journey.finished && index >= places.length) {
        index = 0; // a finished day starts again from the intro
    }
    intro();

})();
