/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   AFTERNOON GAMES — ঢিলের ব্যাঙলাফ, রান্নাবাটি,
   ফেরিওয়ালাকে ধরো, বায়োস্কোপ
========================================== */

window.GCP = window.GCP || {};
GCP.GAMES = GCP.GAMES || {};

(function () {

    const K = () => GCP.gameKit;
    const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    function fitCanvas(canvas, w, h) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return ctx;
    }

    /* =====================================================
       ঢিলের ব্যাঙলাফ — skim a flat stone across the pond
    ===================================================== */
    GCP.GAMES.dhil = {
        id: "dhil", title: "ঢিলের ব্যাঙলাফ", icon: "🌊",
        intro: "পুকুরঘাটে চ্যাপ্টা ঢিল! ঢিলটা আঙুলে চেপে পেছনে টেনে ছাড়ো। প্রায় পানির সমান করে নিচু করে ছুড়লে ব্যাঙের মতো লাফাবে, উঁচু করে ছুড়লে টুপ করে ডুবে যাবে। ৩ বার ছোড়ার সুযোগ।",
        mount(stage, api) {
            const W = 360, H = 250, WATER = 150, START = { x: 34, y: 146 };   // thrown low, close to the water
            stage.innerHTML = `
                <div class="dh-wrap">
                    <div class="dh-top"><span id="dhThrow">ঢিল ১/৩</span><b id="dhBest">সেরা: ০ লাফ</b></div>
                    <canvas id="dhCanvas" class="dh-canvas"></canvas>
                    <p class="dh-msg" id="dhMsg">👆 ঢিলটা পেছনে টেনে নিচু করে ছাড়ো</p>
                </div>`;
            const canvas = stage.querySelector("#dhCanvas");
            const ctx = fitCanvas(canvas, W, H);
            const msg = stage.querySelector("#dhMsg");

            /* sky, far bank and water: drawn once */
            const bg = document.createElement("canvas");
            const b = fitCanvas(bg, W, H);
            (function paint() {
                let g = b.createLinearGradient(0, 0, 0, WATER);
                g.addColorStop(0, "#f6c98a"); g.addColorStop(1, "#fbe3b8");
                b.fillStyle = g; b.fillRect(0, 0, W, WATER);
                b.fillStyle = "#4f7a45";
                for (let x = 0; x < W; x += 18) { b.beginPath(); b.arc(x + 9, WATER - 14 - (x % 36 ? 4 : 10), 16 + (x % 54 ? 0 : 6), 0, Math.PI * 2); b.fill(); }
                b.fillStyle = "#3e6638"; b.fillRect(0, WATER - 14, W, 14);
                g = b.createLinearGradient(0, WATER, 0, H);
                g.addColorStop(0, "#7fb1b0"); g.addColorStop(1, "#3f7676");
                b.fillStyle = g; b.fillRect(0, WATER, W, H - WATER);
                b.strokeStyle = "rgba(255,255,255,.18)"; b.lineWidth = 1;
                for (let y = WATER + 8; y < H; y += 9) { b.beginPath(); for (let x = 0; x <= W; x += 12) b.lineTo(x, y + Math.sin(x * 0.08 + y) * 1.5); b.stroke(); }
                b.fillStyle = "#a0603a"; b.fillRect(0, 150, 46, H - 150);              // the brick ghat
                b.fillStyle = "#b8774b"; for (let y = 150; y < H; y += 12) b.fillRect(0, y, 46 - (y - 150) / 4, 5);
            })();

            let throws = 0, best = 0, skips = 0, stone = null, drag = null, rings = [], raf = 0, timer = 0, over = false;
            const reset = () => { stone = { x: START.x, y: START.y, vx: 0, vy: 0, a: 0, live: false, sunk: false }; skips = 0; };
            reset();

            function launch(vx, vy) {
                stone.vx = vx; stone.vy = vy; stone.live = true; throws++;
                stage.querySelector("#dhThrow").textContent = `ঢিল ${bn(throws)}/৩`;
                api.play("whoosh");
                msg.textContent = "…";
            }
            function endThrow(text) {
                stone.live = false;
                best = Math.max(best, skips);
                stage.querySelector("#dhBest").textContent = `সেরা: ${bn(best)} লাফ`;
                msg.textContent = text;
                timer = setTimeout(() => {
                    if (throws >= 3) return finish();
                    reset();
                    msg.textContent = "👆 আবার ছোড়ো";
                }, 1300);
            }
            function step() {
                rings.forEach((r) => { r.r += 0.7; r.a -= 0.018; });
                rings = rings.filter((r) => r.a > 0);
                if (!stone.live) return;
                stone.vy += 0.12;
                stone.x += stone.vx; stone.y += stone.vy; stone.a += 0.4;
                if (stone.y >= WATER + 6 && stone.vy > 0) {
                    const angle = Math.atan2(stone.vy, stone.vx) * 180 / Math.PI;
                    const fast = stone.vx > 1.5;
                    const chance = angle < 10 ? 0.97 : angle < 16 ? 0.88 : angle < 22 ? 0.5 : 0;
                    if (fast && Math.random() < chance) {
                        skips++;
                        stone.y = WATER + 5;
                        stone.vy = -(Math.abs(stone.vy) * 0.42 + 0.25);   // short hops that shrink
                        stone.vx *= 0.84;
                        rings.push({ x: stone.x, y: WATER + 6, r: 3, a: 0.9 });
                        api.play("plop", { vol: 0.35, rate: 1.6, dur: 0.35 });
                        msg.textContent = `${bn(skips)} লাফ!`;
                    } else {
                        rings.push({ x: stone.x, y: WATER + 6, r: 4, a: 1 }, { x: stone.x, y: WATER + 6, r: 1, a: 1 });
                        api.play("plop");
                        stone.sunk = true;
                        endThrow(skips === 0 ? (angle > 21 ? "টুপ! বেশি উঁচু করে ছুড়েছ" : "টুপ! আরেকটু জোরে") : `${bn(skips)}টা লাফ দিয়ে ডুবল!`);
                    }
                }
                if (stone.x > W + 20) endThrow(`পুকুর পার! ${bn(skips)}টা লাফ 🐸`);
            }
            function draw() {
                ctx.drawImage(bg, 0, 0, W, H);
                rings.forEach((r) => { ctx.strokeStyle = `rgba(255,255,255,${r.a})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.ellipse(r.x, r.y, r.r * 2, r.r * 0.5, 0, 0, Math.PI * 2); ctx.stroke(); });
                if (drag) {
                    const dx = drag.sx - drag.x, dy = drag.sy - drag.y;
                    ctx.save(); ctx.setLineDash([4, 6]); ctx.strokeStyle = "rgba(255,255,255,.85)"; ctx.lineWidth = 2;
                    ctx.beginPath(); let px = START.x, py = START.y, vx = dx * 0.085, vy = dy * 0.085;
                    ctx.moveTo(px, py);
                    for (let i = 0; i < 28; i++) { vy += 0.12; px += vx; py += vy; if (py > WATER + 6) break; ctx.lineTo(px, py); }
                    ctx.stroke(); ctx.restore();
                }
                if (!stone.sunk) {
                    ctx.save(); ctx.translate(stone.x, stone.y); ctx.rotate(stone.a);
                    ctx.fillStyle = "#6b6b6b"; ctx.beginPath(); ctx.ellipse(0, 0, 8, 4, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.beginPath(); ctx.ellipse(-2, -1, 4, 1.4, 0, 0, Math.PI * 2); ctx.fill();
                    ctx.restore();
                }
            }
            function loop() { step(); draw(); raf = requestAnimationFrame(loop); }

            const toLocal = (e) => { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) }; };
            canvas.addEventListener("pointerdown", (e) => {
                if (stone.live || over || throws >= 3) return;
                const p = toLocal(e);
                canvas.setPointerCapture(e.pointerId);
                drag = { sx: p.x, sy: p.y, x: p.x, y: p.y };
                e.preventDefault();
            });
            canvas.addEventListener("pointermove", (e) => { if (drag) { const p = toLocal(e); drag.x = p.x; drag.y = p.y; } });
            canvas.addEventListener("pointerup", () => {
                if (!drag) return;
                const dx = drag.sx - drag.x, dy = drag.sy - drag.y;
                drag = null;
                if (Math.hypot(dx, dy) < 10 || dx <= 0) { msg.textContent = "ঢিলটা পেছনে (বাঁদিকে) টানো, তারপর ছাড়ো"; return; }
                const k = 0.085, max = 6.4;
                let vx = dx * k, vy = dy * k;
                const sp = Math.hypot(vx, vy);
                if (sp > max) { vx *= max / sp; vy *= max / sp; }
                launch(vx, vy);
            });
            canvas.addEventListener("pointercancel", () => { drag = null; });

            function finish() {
                over = true;
                api.done({ value: best, label: `এক ঢিলে ${bn(best)}টা লাফ`, medal: K().medalFor(best, [3, 5, 7]), title: best >= 7 ? "পুকুরের ব্যাঙ-রাজা" : "" });
            }
            loop();
            return () => { cancelAnimationFrame(raf); clearTimeout(timer); over = true; };
        }
    };

    /* =====================================================
       রান্নাবাটি — cook pretend food for the dolls' feast
    ===================================================== */
    GCP.GAMES.rannabati = {
        id: "rannabati", title: "রান্নাবাটি", icon: "🍳",
        intro: "পুতুলের বিয়েতে দাওয়াত! অতিথি যা চাইবে, ঠিক সেগুলো মাটির হাঁড়িতে দাও, তারপর হাঁড়িতে চাপ দিয়ে নাড়ো আর পরিবেশন করো। ভুল জিনিস দিলে হাঁড়ি খালি করে আবার শুরু। ৫ জন অতিথি।",
        mount(stage, api) {
            const ING = [
                { id: "sand", icon: "🏖️", name: "বালি", dish: "ভাত" },
                { id: "leaf", icon: "🍃", name: "পাতা", dish: "শাক" },
                { id: "brick", icon: "🧱", name: "ইটের গুঁড়ো", dish: "মরিচ" },
                { id: "petal", icon: "🌼", name: "ফুলের পাপড়ি", dish: "ডিম ভাজি" },
                { id: "mud", icon: "🟤", name: "কাদা", dish: "ডাল" },
                { id: "grass", icon: "🌿", name: "ঘাস", dish: "সবজি" }
            ];
            const GUESTS = ["👧", "🧒", "👦", "👩‍🦱", "🧑"];
            const TOTAL = 5;
            stage.innerHTML = `
                <div class="rb-wrap">
                    <div class="rb-top"><span id="rbGuest">অতিথি ১/৫</span><b id="rbServed">খাওয়ালাম ০</b></div>
                    <div class="rb-order"><span class="rb-face" id="rbFace">👧</span><div><small>আমার জন্য বানাও:</small><p id="rbWant"></p></div></div>
                    <div class="rb-timer"><i id="rbBar"></i></div>
                    <button class="rb-pot" id="rbPot" type="button" aria-label="মাটির হাঁড়ি"><span class="rb-in" id="rbIn"></span><span class="rb-steam" id="rbSteam">♨️</span></button>
                    <p class="rb-msg" id="rbMsg">নিচ থেকে জিনিস তুলে হাঁড়িতে দাও</p>
                    <div class="rb-shelf">${ING.map((g) => `<button type="button" class="rb-ing" data-id="${g.id}"><span>${g.icon}</span><b>${g.dish}</b><small>${g.name} দিয়ে</small></button>`).join("")}</div>
                </div>`;
            const $ = (sel) => stage.querySelector(sel);
            let guest = 0, served = 0, want = [], inPot = [], stir = 0, timeLeft = 0, limit = 0, over = false, tick = 0, wait = 0;

            function newGuest() {
                if (guest >= TOTAL) return finish();
                const n = guest < 2 ? 2 : 3;
                want = K().shuffle(ING).slice(0, n);
                inPot = []; stir = 0;
                limit = 16 - guest * 1.5; timeLeft = limit;
                $("#rbGuest").textContent = `অতিথি ${bn(guest + 1)}/${bn(TOTAL)}`;
                $("#rbFace").textContent = GUESTS[guest % GUESTS.length];
                $("#rbWant").innerHTML = want.map((g) => `<span data-w="${g.id}">${g.icon} ${g.dish}</span>`).join(" + ");
                $("#rbIn").textContent = "";
                $("#rbSteam").classList.remove("on");
                $("#rbMsg").textContent = "নিচ থেকে জিনিস তুলে হাঁড়িতে দাও";
            }
            function next(text) {
                $("#rbMsg").textContent = text;
                guest++;
                wait = setTimeout(newGuest, 1300);
            }
            stage.querySelectorAll(".rb-ing").forEach((btn) => btn.addEventListener("click", () => {
                if (over || wait && timeLeft <= 0) return;
                if (inPot.length >= want.length) return;
                const g = ING.find((x) => x.id === btn.dataset.id);
                if (!want.some((w) => w.id === g.id) || inPot.includes(g.id)) {
                    api.play("buzz");
                    inPot = []; stir = 0; $("#rbIn").textContent = "";
                    $("#rbMsg").textContent = `ছি! ${g.name} দিলে কেউ খাবে? হাঁড়ি খালি করো, আবার দাও`;
                    stage.querySelectorAll("[data-w]").forEach((s) => s.classList.remove("ok"));
                    return;
                }
                inPot.push(g.id);
                api.play("crunch");
                $("#rbIn").textContent = inPot.map((id) => ING.find((x) => x.id === id).icon).join("");
                stage.querySelector(`[data-w="${g.id}"]`).classList.add("ok");
                $("#rbMsg").textContent = inPot.length === want.length ? "সব দেওয়া হয়েছে! এবার হাঁড়িতে চাপ দিয়ে নাড়ো 🥄" : "আর কী লাগবে?";
            }));
            $("#rbPot").addEventListener("click", () => {
                if (over || inPot.length < want.length || timeLeft <= 0) return;
                stir++;
                api.play("sizzle");
                const pot = $("#rbPot");
                pot.classList.remove("stir"); void pot.offsetWidth; pot.classList.add("stir");
                if (stir >= 4) {
                    $("#rbSteam").classList.add("on");
                    served++;
                    $("#rbServed").textContent = `খাওয়ালাম ${bn(served)}`;
                    api.play("sparkle");
                    timeLeft = 0;
                    next(K().pick(["আহা, কী মজা হয়েছে! 😋", "পুতুলের বাবা খুশি! আরেক বাটি দাও", "এমন রান্না আম্মুও পারে না!"]));
                } else $("#rbMsg").textContent = `নাড়ো… ${bn(4 - stir)} বার আরও`;
            });
            tick = setInterval(() => {
                if (over || timeLeft <= 0) return;
                timeLeft -= 0.1;
                $("#rbBar").style.width = clamp((timeLeft / limit) * 100, 0, 100) + "%";
                if (timeLeft <= 0) { api.play("buzz"); next("দেরি হয়ে গেল, অতিথি রাগ করে চলে গেল 😤"); }
            }, 100);
            function finish() {
                over = true;
                clearInterval(tick);
                api.done({ value: served, label: `${bn(served)} জন অতিথিকে খাওয়ালাম`, medal: K().medalFor(served, [2, 4, 5]), title: served === TOTAL ? "খেলাঘরের সেরা রাঁধুনি" : "" });
            }
            newGuest();
            return () => { over = true; clearInterval(tick); clearTimeout(wait); };
        }
    };

    /* =====================================================
       ফেরিওয়ালাকে ধরো — tap the hawker while he's at your gate
    ===================================================== */
    GCP.GAMES.feriwala = {
        id: "feriwala", title: "ফেরিওয়ালাকে ধরো", icon: "🍭",
        intro: "টুংটাং! ফেরিওয়ালা আসছে। ঘণ্টা কোন দিক থেকে বাজছে দেখো। সে যখন তোমার গেটের সামনে (সবুজ জায়গায়), ঠিক তখন তাকে চাপ দিয়ে থামাও! রিকশা আর কুকুরে চাপ দিও না। ৬ জন ফেরিওয়ালা।",
        mount(stage, api) {
            const SELLERS = [
                { icon: "🍭", what: "হাওয়াই মিঠাই" }, { icon: "🍦", what: "কাঠি আইসক্রিম" },
                { icon: "🥜", what: "বাদাম" }, { icon: "🍡", what: "কটকটি" }, { icon: "🌽", what: "পোড়া ভুট্টা" }, { icon: "🧆", what: "চানাচুর" }
            ];
            const DECOYS = ["🛺", "🐕", "🚲", "🐐"];
            const TOTAL = 6;
            stage.innerHTML = `
                <div class="fw-top"><span id="fwCount">ফেরিওয়ালা ০/৬</span><b id="fwGot">ধরেছি ০</b></div>
                <div class="fw-street" id="fwStreet">
                    <div class="fw-gate"><span>🏠</span><small>তোমার গেট</small></div>
                    <div class="fw-zone"></div>
                    <span class="fw-bell l" id="fwBellL">🔔</span><span class="fw-bell r" id="fwBellR">🔔</span>
                </div>
                <p class="fw-msg" id="fwMsg">কান পেতে থাকো…</p>`;
            const street = stage.querySelector("#fwStreet");
            const msg = stage.querySelector("#fwMsg");
            let passed = 0, got = 0, over = false, raf = 0, last = performance.now(), nextIn = 1.2, walkers = [];

            function spawn(decoy) {
                const fromLeft = Math.random() < 0.5;
                const el = document.createElement("button");
                el.type = "button";
                el.className = "fw-walker" + (decoy ? " decoy" : "");
                const s = decoy ? null : K().pick(SELLERS);
                el.innerHTML = decoy ? `<span>${K().pick(DECOYS)}</span>` : `<span>🧔🏽</span><em>${s.icon}</em>`;
                if (!fromLeft) el.classList.add("flip");
                street.appendChild(el);
                const w = { el, s, decoy, x: fromLeft ? -0.12 : 1.12, dir: fromLeft ? 1 : -1, speed: (decoy ? 0.32 : 0.2 + passed * 0.035) * K().rand(0.9, 1.15), done: false };
                el.addEventListener("pointerdown", (e) => { e.preventDefault(); tap(w); });
                walkers.push(w);
                if (!decoy) {
                    passed++;
                    stage.querySelector("#fwCount").textContent = `ফেরিওয়ালা ${bn(passed)}/${bn(TOTAL)}`;
                    api.play("hawkerBell");
                    const bell = stage.querySelector(fromLeft ? "#fwBellL" : "#fwBellR");
                    bell.classList.remove("ring"); void bell.offsetWidth; bell.classList.add("ring");
                    msg.textContent = `টুংটাং… ${s.what}! ${fromLeft ? "বাঁদিক" : "ডানদিক"} থেকে আসছে`;
                }
            }
            function tap(w) {
                if (w.done || over) return;
                if (w.decoy) { api.play("buzz"); msg.textContent = "আরে! ওটা তো ফেরিওয়ালা না 😂"; w.el.classList.add("shake"); return; }
                w.done = true;
                const inZone = Math.abs(w.x - 0.5) < 0.13;
                if (inZone) {
                    got++;
                    stage.querySelector("#fwGot").textContent = `ধরেছি ${bn(got)}`;
                    api.play("coins");
                    w.el.classList.add("caught");
                    msg.textContent = `"মামা, দুই টাকার ${w.s.what} দেন!" ✓`;
                    w.speed = 0;
                    setTimeout(() => { w.speed = 0.5; }, 700);
                } else {
                    api.play("buzz");
                    w.el.classList.add("miss");
                    msg.textContent = w.dir * (w.x - 0.5) < 0 ? "একটু আগে ডেকে ফেললে, শুনতে পায়নি!" : "দেরি হয়ে গেল, মামা চলে গেছে!";
                }
            }
            function loop(now) {
                const dt = Math.min(0.05, (now - last) / 1000); last = now;
                nextIn -= dt;
                const sellersOut = walkers.some((w) => !w.decoy && !w.gone);
                if (nextIn <= 0 && !sellersOut && passed < TOTAL) { spawn(false); nextIn = K().rand(1.8, 3); if (passed > 1 && Math.random() < 0.6) setTimeout(() => !over && spawn(true), K().rand(300, 900)); }
                walkers.forEach((w) => {
                    if (w.gone) return;
                    w.x += w.dir * w.speed * dt;
                    w.el.style.left = (w.x * 100) + "%";
                    if (w.x < -0.2 || w.x > 1.2) {
                        w.gone = true; w.el.remove();
                        if (!w.decoy && !w.done) msg.textContent = `${w.s.what} চলে গেল… 😢`;
                    }
                });
                walkers = walkers.filter((w) => !w.gone);
                if (passed >= TOTAL && !walkers.some((w) => !w.decoy)) return finish();
                raf = requestAnimationFrame(loop);
            }
            function finish() {
                if (over) return;
                over = true;
                api.done({ value: got, label: `${bn(TOTAL)} জন ফেরিওয়ালার ${bn(got)} জনকে ধরেছি`, medal: K().medalFor(got, [2, 4, 6]), title: got === TOTAL ? "এলাকার সব ফেরিওয়ালা চেনে" : "" });
            }
            raf = requestAnimationFrame(loop);
            return () => { over = true; cancelAnimationFrame(raf); };
        }
    };

    /* =====================================================
       বায়োস্কোপ — turn the handle steadily, watch the pictures
    ===================================================== */
    GCP.GAMES.bioscope = {
        id: "bioscope", title: "বায়োস্কোপ", icon: "🎞️",
        intro: "দুই টাকায় বায়োস্কোপ! হাতলটা আঙুল দিয়ে গোল গোল ঘোরাও। খুব জোরেও না, খুব আস্তেও না, সমান তালে ঘোরালে ছবি পরিষ্কার দেখাবে আর পরের ছবি আসবে। ৪০ সেকেন্ডে যত ছবি দেখতে পারো!",
        mount(stage, api) {
            const PICS = (GCP.HERO_ART || []).slice(0, 10);
            const LINES = [
                "কী চমৎকার দেখা গেল, হারিকেনের আলোয় পড়া এল!",
                "আহা দেখো, ছাদের উপর ঘুড়ি ওড়ে আকাশজুড়ে!",
                "এই দেখো বাটন ফোন, সাপ খেলে সারাক্ষণ!",
                "সন্ধ্যা হলো, পালাও সবাই, আম্মু আসে ঝাড়ু হাতে ভাই!",
                "অ্যান্টেনা ঘোরে ছাদে, ছবি আসে কাঁদে কাঁদে!",
                "মোস্তফা খেলে দশ টাকায়, ঘণ্টা কাটে কোন ফাঁকে হায়!",
                "কলার ভেলায় পুকুর পার, এমন মজা আর কোথায় আর!",
                "কলম খেলায় বেঞ্চ কাঁপে, স্যার এলেই সবাই চুপে!",
                "বায়োস্কোপের বাক্স খোলে, ছোটবেলা আবার দোলে!",
                "রাতে রেডিও, ভূতের গল্প, ভয়ে ভয়ে শুনি অল্প!"
            ];
            const TOTAL = 40, PER = 1440;   // four steady turns of the handle per picture
            stage.innerHTML = `
                <div class="bs-wrap">
                    <div class="bs-top"><span id="bsTime">⏱ ৪০</span><b id="bsSeen">দেখেছি ০</b></div>
                    <div class="bs-box">
                        <div class="bs-cloth"></div>
                        <div class="bs-window"><img id="bsPic" alt="" draggable="false"><span class="bs-flick" id="bsFlick"></span></div>
                        <div class="bs-wheel" id="bsWheel" aria-label="হাতল"><span class="bs-arm" id="bsArm"><i></i></span></div>
                    </div>
                    <div class="bs-meter"><span>আস্তে</span><div><i id="bsNeedle"></i><b></b></div><span>জোরে</span></div>
                    <p class="bs-line" id="bsLine">👆 ডানের চাকার হাতলটা গোল গোল ঘোরাও</p>
                </div>`;
            const $ = (s) => stage.querySelector(s);
            const pic = $("#bsPic"), wheel = $("#bsWheel"), arm = $("#bsArm");
            let idx = 0, seen = 0, progress = 0, angle = 0, speed = 0, last = performance.now(), raf = 0, over = false, prevA = null;
            const t0 = performance.now();
            const showPic = () => { if (PICS.length) pic.src = PICS[idx % PICS.length]; };
            showPic();

            const center = () => { const r = wheel.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; };
            let turning = false, recent = 0;
            wheel.addEventListener("pointerdown", (e) => { turning = true; wheel.setPointerCapture(e.pointerId); const c = center(); prevA = Math.atan2(e.clientY - c.y, e.clientX - c.x); e.preventDefault(); });
            wheel.addEventListener("pointermove", (e) => {
                if (!turning) return;
                const c = center();
                const a = Math.atan2(e.clientY - c.y, e.clientX - c.x);
                let d = a - prevA;
                if (d > Math.PI) d -= Math.PI * 2;
                if (d < -Math.PI) d += Math.PI * 2;
                prevA = a;
                recent += Math.abs(d) * 180 / Math.PI;
                angle += d * 180 / Math.PI;
            });
            const stop = () => { turning = false; };
            wheel.addEventListener("pointerup", stop);
            wheel.addEventListener("pointercancel", stop);

            function loop(now) {
                const dt = Math.min(0.05, (now - last) / 1000); last = now;
                const remain = Math.max(0, TOTAL - (now - t0) / 1000);
                $("#bsTime").textContent = `⏱ ${bn(Math.ceil(remain))}`;
                if (remain <= 0) return finish();
                speed = speed * 0.85 + (recent / Math.max(dt, 0.001)) * 0.15;   // degrees per second, smoothed
                recent = 0;
                arm.style.transform = `rotate(${angle}deg)`;
                const good = speed > 220 && speed < 700;
                const blur = speed < 40 ? 0 : good ? 0 : clamp(Math.abs(speed - 460) / 120, 1, 6);
                pic.style.filter = `blur(${blur}px) sepia(.25)`;
                $("#bsNeedle").style.left = clamp(speed / 10, 0, 100) + "%";
                if (good) {
                    progress += speed * dt;
                    if (progress >= PER) {
                        progress = 0; idx++; seen++;
                        $("#bsSeen").textContent = `দেখেছি ${bn(seen)}`;
                        $("#bsLine").textContent = `"${LINES[(idx - 1) % LINES.length]}"`;
                        const f = $("#bsFlick"); f.classList.remove("on"); void f.offsetWidth; f.classList.add("on");
                        api.play("pageFlip");
                        showPic();
                    }
                } else if (speed > 700) $("#bsLine").textContent = "আস্তে! এত জোরে ঘোরালে ছবি ঝাপসা হয়ে যায়";
                raf = requestAnimationFrame(loop);
            }
            function finish() {
                over = true;
                api.done({ value: seen, label: `বায়োস্কোপে ${bn(seen)}টা ছবি দেখেছি`, medal: K().medalFor(seen, [5, 8, 11]), title: seen >= 11 ? "বায়োস্কোপওয়ালার প্রিয় খদ্দের" : "" });
            }
            raf = requestAnimationFrame(loop);
            return () => { over = true; cancelAnimationFrame(raf); };
        }
    };
})();
