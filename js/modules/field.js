/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   THE EVENING FIELD — "সূর্য ডোবার আগে"
   ------------------------------------------
   Seven field games under one setting sun.
   Play as many as you can. When the sun
   sets, Ammu comes with the broom: run home!
   Each small game is saved on its own
   (api.record), the evening as a whole is
   returned with api.done.
========================================== */

window.GCP = window.GCP || {};
GCP.GAMES = GCP.GAMES || {};

(function () {

    const K = () => GCP.gameKit;
    const SUNSET_SECONDS = 150;

    /* ---------- small helpers ---------- */
    const now = () => performance.now();
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    function html(el, s) { el.innerHTML = s; return el; }
    function tapLike(el, fn) {
        el.addEventListener("pointerdown", (e) => { e.preventDefault(); fn(e); });
    }

    /* =====================================================
       THE SEVEN GAMES
       each: start(el, kit) → stop()
       kit.finish({ value, label, medal } | null)
    ===================================================== */
    const FIELD_GAMES = [

        /* ---------- ১. লাটিম ---------- */
        {
            id: "latim", title: "লাটিম", icon: "🪀",
            how: "বোতাম চেপে ধরে সুতো পেঁচাও। মিটার সবুজ ঘরে এলে ছেড়ে দাও! ২ বার সুযোগ।",
            start(el, kit) {
                html(el, `
                    <div class="fg-latim">
                        <div class="lt-ground"><div class="lt-top" id="ltTop"><i></i></div></div>
                        <div class="lt-meter"><span class="zone"></span><i id="ltMeter"></i></div>
                        <div class="fg-big" id="ltSec">০.০ সে.</div>
                        <button class="d-btn gold fg-hold" id="ltHold" type="button">চেপে ধরো, সুতো পেঁচাও</button>
                        <p class="fg-note" id="ltNote">সুযোগ ১/২</p>
                    </div>`);
                const top = el.querySelector("#ltTop"), meter = el.querySelector("#ltMeter"), sec = el.querySelector("#ltSec"), note = el.querySelector("#ltNote"), btn = el.querySelector("#ltHold");
                let charging = false, t0 = 0, q = 0, raf = 0, tries = 0, best = 0, spinning = false;
                const loop = () => {
                    if (charging) {
                        const t = (now() - t0) / 1000;
                        q = (Math.sin(t * 2.6 - Math.PI / 2) + 1) * 50; // 0 → 100 → 0 …
                        meter.style.width = q + "%";
                    }
                    raf = requestAnimationFrame(loop);
                };
                raf = requestAnimationFrame(loop);
                btn.addEventListener("pointerdown", (e) => {
                    e.preventDefault();
                    if (spinning || tries >= 2) return;
                    charging = true; t0 = now(); kit.play("tick");
                });
                const release = () => {
                    if (!charging) return;
                    charging = false; spinning = true; tries++;
                    // the green zone is 68–90
                    const secs = q < 68 ? (q / 68) * 8 : q <= 90 ? 9 + ((q - 68) / 22) * 9 : Math.max(3, 18 - (q - 90) * 1.3);
                    const total = Math.round(secs * 10) / 10;
                    kit.play("whoosh");
                    top.classList.add("spin");
                    const start = now(), real = 900 + total * 140;
                    const tick = () => {
                        const p = clamp((now() - start) / real, 0, 1);
                        sec.textContent = K().bn((total * p).toFixed(1)) + " সে.";
                        top.style.setProperty("--spd", (0.12 + p * 0.9) + "s");
                        if (p < 1) return requestAnimationFrame(tick);
                        top.classList.remove("spin");
                        top.classList.add("fall");
                        kit.play("latim", { dur: 2.6 });
                        best = Math.max(best, total);
                        setTimeout(() => {
                            top.classList.remove("fall");
                            spinning = false;
                            if (tries >= 2) {
                                const v = Math.round(best);
                                kit.finish({ value: v, label: `লাটিম ঘুরল ${K().bn(v)} সেকেন্ড`, medal: K().medalFor(v, [5, 10, 15]) });
                            } else note.textContent = `সেরা ${K().bn(best.toFixed(1))} সে. · সুযোগ ২/২`;
                        }, 900);
                    };
                    requestAnimationFrame(tick);
                };
                btn.addEventListener("pointerup", release);
                btn.addEventListener("pointerleave", release);
                return () => cancelAnimationFrame(raf);
            }
        },

        /* ---------- ২. ঘুড়ি ---------- */
        {
            id: "ghuri", title: "ঘুড়ি", icon: "🪁",
            how: "চেপে ধরলে সুতো টানো, ঘুড়ি ওঠে। বেশিক্ষণ টানলে সুতো ছিঁড়বে! ছেড়ে ছেড়ে ঢিল দাও। ১৫ সেকেন্ড।",
            start(el, kit) {
                html(el, `
                    <div class="fg-kite">
                        <div class="kt-sky" id="ktSky"><span class="kt-kite" id="ktKite">🪁</span><span class="kt-wind" id="ktWind">🌬️</span></div>
                        <div class="fg-row"><span>উচ্চতা <b id="ktH">০</b> ফুট</span><span>টান <span class="kt-ten"><i id="ktTen"></i></span></span><span id="ktT">১৫</span></div>
                        <button class="d-btn gold fg-hold" id="ktPull" type="button">চেপে ধরে টানো</button>
                    </div>`);
                const kite = el.querySelector("#ktKite"), hEl = el.querySelector("#ktH"), ten = el.querySelector("#ktTen"), tEl = el.querySelector("#ktT"), wind = el.querySelector("#ktWind");
                let pulling = false, h = 10, tension = 0, maxH = 10, gust = 1, raf = 0, last = now(), endAt = now() + 15000, over = false, nextGust = 0;
                const btn = el.querySelector("#ktPull");
                let flap = null;
                const flapStop = () => { if (flap) { flap.stop(0.25); flap = null; } };
                btn.addEventListener("pointerdown", (e) => {
                    e.preventDefault(); pulling = true; kit.play("tick");
                    if (!flap && GCP.sound) flap = GCP.sound.loop("kite", 0.6);
                });
                ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btn.addEventListener(ev, () => { pulling = false; flapStop(); }));
                const end = (snapped) => {
                    if (over) return; over = true;
                    flapStop();
                    const v = Math.round(maxH);
                    if (snapped) { kite.classList.add("cut"); kit.play("missedCall"); }
                    setTimeout(() => kit.finish({ value: v, label: `ঘুড়ি উঠল ${K().bn(v)} ফুট`, medal: K().medalFor(v, [40, 80, 120]) }), snapped ? 900 : 300);
                };
                const loop = (t) => {
                    const dt = Math.min(0.05, (t - last) / 1000); last = t;
                    if (t > nextGust) { gust = K().rand(0.5, 1.7); nextGust = t + K().rand(900, 2200); wind.style.opacity = String(clamp(gust - .4, .2, 1)); }
                    if (pulling) { h += 26 * gust * dt; tension += (38 + 22 * gust) * dt; }
                    else { h -= 9 * dt; tension = Math.max(0, tension - 55 * dt); }
                    h = clamp(h, 0, 160);
                    maxH = Math.max(maxH, h);
                    ten.style.width = clamp(tension, 0, 100) + "%";
                    ten.style.background = tension > 75 ? "#ff6f61" : tension > 45 ? "#ffe39a" : "#5fd38d";
                    kite.style.bottom = (8 + h / 160 * 78) + "%";
                    kite.style.transform = `rotate(${Math.sin(t / 300) * 10 * gust}deg)`;
                    hEl.textContent = K().bn(Math.round(h));
                    const left = Math.max(0, Math.ceil((endAt - t) / 1000));
                    tEl.textContent = K().bn(left) + " সে.";
                    if (tension >= 100) return end(true);
                    if (t >= endAt) return end(false);
                    raf = requestAnimationFrame(loop);
                };
                raf = requestAnimationFrame(loop);
                return () => { cancelAnimationFrame(raf); flapStop(); };
            }
        },

        /* ---------- ৩. মার্বেল ---------- */
        {
            id: "marble", title: "মার্বেল", icon: "🔮",
            how: "মার্বেলটা আঙুল দিয়ে পেছনে টেনে ছাড়ো, গর্তে ফেলো। ৬টা মার্বেল।",
            start(el, kit) {
                html(el, `
                    <div class="fg-marble" id="mbArea">
                        <span class="mb-hole" id="mbHole"></span>
                        <span class="mb-ball" id="mbBall"></span>
                        <svg class="mb-aim" id="mbAim"><line id="mbLine" x1="0" y1="0" x2="0" y2="0"/></svg>
                    </div>
                    <div class="fg-row"><span>গর্তে <b id="mbIn">০</b>টা</span><span>বাকি <b id="mbLeft">৬</b>টা</span></div>`);
                const area = el.querySelector("#mbArea"), ball = el.querySelector("#mbBall"), hole = el.querySelector("#mbHole"), line = el.querySelector("#mbLine");
                let W = area.clientWidth, H = area.clientHeight;
                let bx, by, vx = 0, vy = 0, moving = false, drag = null, shots = 0, inHole = 0, raf = 0, hx, hy;
                const place = () => {
                    W = area.clientWidth; H = area.clientHeight;
                    hx = K().rand(W * .2, W * .8); hy = K().rand(H * .14, H * .4);
                    hole.style.left = hx + "px"; hole.style.top = hy + "px";
                    bx = W / 2; by = H * .84; vx = vy = 0;
                    draw();
                };
                const draw = () => { ball.style.left = bx + "px"; ball.style.top = by + "px"; };
                place();
                area.addEventListener("pointerdown", (e) => {
                    if (moving || shots >= 6) return;
                    const r = area.getBoundingClientRect();
                    drag = { x: e.clientX - r.left, y: e.clientY - r.top };
                    area.setPointerCapture(e.pointerId);
                });
                area.addEventListener("pointermove", (e) => {
                    if (!drag) return;
                    const r = area.getBoundingClientRect();
                    const dx = drag.x - (e.clientX - r.left), dy = drag.y - (e.clientY - r.top);
                    line.setAttribute("x1", bx); line.setAttribute("y1", by);
                    line.setAttribute("x2", bx + dx * 1.4); line.setAttribute("y2", by + dy * 1.4);
                });
                const shoot = (e) => {
                    if (!drag) return;
                    const r = area.getBoundingClientRect();
                    const dx = drag.x - (e.clientX - r.left), dy = drag.y - (e.clientY - r.top);
                    drag = null;
                    line.setAttribute("x2", bx); line.setAttribute("y2", by);
                    if (Math.hypot(dx, dy) < 10) return;
                    vx = dx * .11; vy = dy * .11; moving = true; shots++;
                    el.querySelector("#mbLeft").textContent = K().bn(6 - shots);
                    kit.play("marble");
                };
                area.addEventListener("pointerup", shoot);
                area.addEventListener("pointercancel", () => { drag = null; });
                const loop = () => {
                    if (moving) {
                        bx += vx; by += vy; vx *= .965; vy *= .965;
                        if (bx < 12 || bx > W - 12) { vx = -vx * .7; bx = clamp(bx, 12, W - 12); }
                        if (by < 12 || by > H - 12) { vy = -vy * .7; by = clamp(by, 12, H - 12); }
                        const d = Math.hypot(bx - hx, by - hy), sp = Math.hypot(vx, vy);
                        if (d < 16 && sp < 6.5) { // drops in
                            moving = false; inHole++;
                            el.querySelector("#mbIn").textContent = K().bn(inHole);
                            ball.classList.add("drop"); kit.play("marble", { rate: 0.8 }); kit.play("sparkle");
                            setTimeout(() => { ball.classList.remove("drop"); next(); }, 600);
                        } else if (sp < .25) { moving = false; setTimeout(next, 350); }
                        draw();
                    }
                    raf = requestAnimationFrame(loop);
                };
                const next = () => {
                    if (shots >= 6) {
                        return kit.finish({ value: inHole, label: `মার্বেল গর্তে ${K().bn(inHole)}টা`, medal: K().medalFor(inHole, [2, 4, 6]) });
                    }
                    place();
                };
                raf = requestAnimationFrame(loop);
                return () => cancelAnimationFrame(raf);
            }
        },

        /* ---------- ৪. দাঁড়িয়াবান্ধা ---------- */
        {
            id: "dariabanda", title: "দাঁড়িয়াবান্ধা", icon: "🏃",
            how: "প্রতিটা দাগে একজন পাহারাদার ডানে-বামে দৌড়াচ্ছে। সে দূরে গেলে \"দৌড়!\" চাপো, ছোঁয়া খেলে আউট!",
            start(el, kit) {
                const LINES = 5;
                html(el, `
                    <div class="fg-daria" id="drArea">
                        ${Array.from({ length: LINES }, (_, i) => `<div class="dr-line" style="bottom:${16 + i * 16}%"><span class="dr-guard" id="drG${i}">🧍</span></div>`).join("")}
                        <span class="dr-me" id="drMe">🏃</span>
                        <span class="dr-home">🏁</span>
                    </div>
                    <div class="fg-row"><span>পার হয়েছ <b id="drN">০</b>/${K().bn(LINES)}</span><span id="drT">২০ সে.</span></div>
                    <button class="d-btn gold fg-hold" id="drGo" type="button">দৌড়! ⬆</button>`);
                const guards = Array.from({ length: LINES }, (_, i) => ({ el: el.querySelector("#drG" + i), x: K().rand(10, 90), v: K().rand(28, 46) * (Math.random() < .5 ? 1 : -1) * (1 + i * .12) }));
                const me = el.querySelector("#drMe");
                let pos = 0, raf = 0, last = now(), over = false, endAt = now() + 20000;
                const end = (caught) => {
                    if (over) return; over = true;
                    if (caught) { me.textContent = "😵"; kit.play("missedCall"); }
                    else kit.play("sparkle");
                    setTimeout(() => kit.finish({ value: pos, label: pos >= LINES ? "দাঁড়িয়াবান্ধায় সব দাগ পার!" : `দাঁড়িয়াবান্ধায় ${K().bn(pos)} দাগ পার`, medal: K().medalFor(pos, [2, 4, 5]) }), 800);
                };
                tapLike(el.querySelector("#drGo"), () => {
                    if (over) return;
                    const g = guards[pos];
                    if (Math.abs(g.x - 50) < 13) { me.style.bottom = (16 + pos * 16 - 4) + "%"; return end(true); }
                    pos++;
                    kit.play("run", { dur: 0.7 });
                    me.style.bottom = (pos >= LINES ? 96 : 16 + pos * 16 - 8) + "%";
                    el.querySelector("#drN").textContent = K().bn(pos);
                    if (pos >= LINES) end(false);
                });
                const loop = (t) => {
                    const dt = Math.min(.05, (t - last) / 1000); last = t;
                    guards.forEach((g) => {
                        g.x += g.v * dt;
                        if (g.x < 6 || g.x > 94) { g.v = -g.v; g.x = clamp(g.x, 6, 94); }
                        g.el.style.left = g.x + "%";
                    });
                    el.querySelector("#drT").textContent = K().bn(Math.max(0, Math.ceil((endAt - t) / 1000))) + " সে.";
                    if (t > endAt) return end(false);
                    if (!over) raf = requestAnimationFrame(loop);
                };
                raf = requestAnimationFrame(loop);
                return () => cancelAnimationFrame(raf);
            }
        },

        /* ---------- ৫. কানামাছি ---------- */
        {
            id: "kanamachi", title: "কানামাছি", icon: "🙈",
            how: "চোখে কাপড় বাঁধা! \"কানামাছি ভোঁ ভোঁ…\" আবছা ছায়া দেখে বন্ধুদের ছুঁয়ে ধরো। ১৫ সেকেন্ড।",
            start(el, kit) {
                html(el, `
                    <div class="fg-kana" id="knArea">
                        <div class="kn-cloth"></div>
                        <div class="kn-chant" id="knChant">“কানামাছি ভোঁ ভোঁ, যাকে পাবি তাকে ছোঁ!”</div>
                    </div>
                    <div class="fg-row"><span>ধরেছ <b id="knN">০</b> জন</span><span id="knT">১৫ সে.</span></div>`);
                const area = el.querySelector("#knArea");
                const FACES = ["🧒", "👧", "👦", "🧒🏽"];
                const kids = FACES.map((f) => {
                    const k = { el: document.createElement("span"), x: K().rand(10, 90), y: K().rand(15, 85), vx: K().rand(-22, 22), vy: K().rand(-22, 22) };
                    k.el.className = "kn-kid"; k.el.textContent = f;
                    area.appendChild(k.el);
                    return k;
                });
                let caught = 0, raf = 0, last = now(), endAt = now() + 15000, over = false, nextTease = now() + 1500;
                area.addEventListener("pointerdown", (e) => {
                    if (over) return;
                    const r = area.getBoundingClientRect();
                    const px = (e.clientX - r.left) / r.width * 100, py = (e.clientY - r.top) / r.height * 100;
                    const hit = kids.find((k) => !(k.caughtUntil > now()) && Math.hypot(k.x - px, (k.y - py) * r.height / r.width) < 10);
                    if (!hit) { kit.play("tick"); return; }
                    caught++;
                    el.querySelector("#knN").textContent = K().bn(caught);
                    kit.play("sparkle");
                    hit.el.classList.add("got");
                    hit.caughtUntil = now() + 900;
                    setTimeout(() => { hit.el.classList.remove("got"); hit.x = K().rand(10, 90); hit.y = K().rand(15, 85); }, 350);
                });
                const loop = (t) => {
                    const dt = Math.min(.05, (t - last) / 1000); last = t;
                    kids.forEach((k) => {
                        if (Math.random() < .03) { k.vx = K().rand(-42, 42); k.vy = K().rand(-42, 42); }
                        k.x += k.vx * dt; k.y += k.vy * dt;
                        if (k.x < 6 || k.x > 94) k.vx = -k.vx;
                        if (k.y < 10 || k.y > 90) k.vy = -k.vy;
                        k.x = clamp(k.x, 6, 94); k.y = clamp(k.y, 10, 90);
                        k.el.style.left = k.x + "%"; k.el.style.top = k.y + "%";
                    });
                    if (t > nextTease) { // someone teases you: a short bubble shows where
                        const k = K().pick(kids);
                        k.el.dataset.say = K().pick(["এই যে!", "হিহি!", "এদিকে!", "ধর তো!"]);
                        k.el.classList.add("say");
                        setTimeout(() => k.el.classList.remove("say"), 700);
                        nextTease = t + K().rand(900, 1600);
                    }
                    el.querySelector("#knT").textContent = K().bn(Math.max(0, Math.ceil((endAt - t) / 1000))) + " সে.";
                    if (t > endAt) {
                        over = true;
                        return kit.finish({ value: caught, label: `কানামাছিতে ${K().bn(caught)} জনকে ধরেছি`, medal: K().medalFor(caught, [3, 5, 7]) });
                    }
                    raf = requestAnimationFrame(loop);
                };
                raf = requestAnimationFrame(loop);
                return () => cancelAnimationFrame(raf);
            }
        },

        /* ---------- ৬. সাতচাড়া ---------- */
        {
            id: "satchara", title: "সাতচাড়া", icon: "🪨",
            how: "আগে বল ছুড়ে ৭টা চাড়ার স্তূপ ভাঙো (টেনে ছাড়ো)। তারপর চাড়াগুলো ছুঁয়ে আবার সাজাও — \"বল আসছে!\" দেখলে থামো!",
            start(el, kit) {
                html(el, `
                    <div class="fg-sat" id="stArea">
                        <div class="st-pile" id="stPile"></div>
                        <span class="st-ball" id="stBall">🎾</span>
                        <div class="st-warn" id="stWarn" hidden>⚠ বল আসছে!</div>
                    </div>
                    <div class="fg-row"><span id="stMsg">বলটা টেনে স্তূপের দিকে ছোড়ো (৩ বার সুযোগ)</span><span id="stT"></span></div>`);
                const area = el.querySelector("#stArea"), pile = el.querySelector("#stPile"), ball = el.querySelector("#stBall"), warn = el.querySelector("#stWarn"), msg = el.querySelector("#stMsg");
                const stones = [];
                for (let i = 0; i < 7; i++) {
                    const s = document.createElement("span");
                    s.className = "st-stone"; s.style.setProperty("--w", (64 - i * 6) + "px");
                    pile.appendChild(s); stones.push({ el: s, home: i, stacked: true });
                }
                let phase = "throw", tries = 0, drag = null, over = false, stacked = 0, timers = [], raf = 0, endAt = 0, danger = false;
                const finish = (v, label) => {
                    if (over) return; over = true;
                    timers.forEach(clearTimeout);
                    setTimeout(() => kit.finish({ value: v, label, medal: K().medalFor(v, [3, 5, 7]) }), 700);
                };
                area.addEventListener("pointerdown", (e) => {
                    if (phase !== "throw" || over) return;
                    drag = { x: e.clientX, y: e.clientY }; area.setPointerCapture(e.pointerId);
                });
                area.addEventListener("pointerup", (e) => {
                    if (phase !== "throw" || !drag) return;
                    const dx = drag.x - e.clientX, dy = drag.y - e.clientY; drag = null;
                    if (Math.hypot(dx, dy) < 20) return;
                    tries++;
                    // pull back like a slingshot, or flick upward: both throw toward the pile
                    const vx = dy < 0 ? dx : -dx, vy = dy < 0 ? dy : -dy;
                    const angle = Math.atan2(vx, -vy) * 180 / Math.PI; // 0 = straight up
                    const hit = Math.abs(angle) < 12 + Math.random() * 6;
                    ball.style.transition = "transform .45s ease-out";
                    ball.style.transform = `translate(${Math.sin(angle * Math.PI / 180) * 160}px, -210px) scale(.7)`;
                    kit.play("whoosh");
                    setTimeout(() => {
                        ball.style.transition = "none"; ball.style.transform = "none";
                        if (hit) { scatter(); }
                        else if (tries >= 3) { msg.textContent = "৩ বারই মিস!"; finish(0, "সাতচাড়ায় স্তূপ ভাঙতে পারিনি"); }
                        else msg.textContent = `মিস! আরও সোজা করে ছোড়ো (${K().bn(3 - tries)} বার বাকি)`;
                    }, 460);
                });
                function scatter() {
                    kit.play("stones");
                    phase = "stack";
                    msg.textContent = "চাড়াগুলো ছুঁয়ে আবার সাজাও! ⚠ দেখলে থামো";
                    stones.forEach((s) => {
                        s.stacked = false;
                        area.appendChild(s.el);
                        s.el.classList.add("loose");
                        s.el.style.left = K().rand(8, 82) + "%"; s.el.style.top = K().rand(40, 85) + "%";
                        s.el.style.transform = `rotate(${K().rand(-40, 40)}deg)`;
                    });
                    endAt = now() + 12000;
                    scheduleBall();
                    const tick = () => {
                        if (over) return;
                        const left = Math.max(0, Math.ceil((endAt - now()) / 1000));
                        el.querySelector("#stT").textContent = K().bn(left) + " সে.";
                        if (left <= 0) return finish(stacked, `সাতচাড়ায় ${K().bn(stacked)}/৭ সাজিয়েছি`);
                        raf = requestAnimationFrame(tick);
                    };
                    raf = requestAnimationFrame(tick);
                }
                function scheduleBall() {
                    timers.push(setTimeout(() => {
                        if (over) return;
                        danger = true; warn.hidden = false; kit.play("whistle");
                        timers.push(setTimeout(() => { danger = false; warn.hidden = true; if (!over) scheduleBall(); }, 800));
                    }, K().rand(1200, 2200)));
                }
                area.addEventListener("click", (e) => {
                    const st = e.target.closest(".st-stone.loose");
                    if (!st || phase !== "stack" || over) return;
                    if (danger) {
                        kit.play("missedCall");
                        msg.textContent = "বল খেয়ে আউট! 😵";
                        return finish(stacked, `সাতচাড়ায় ${K().bn(stacked)}/৭ সাজিয়ে বল খেয়ে আউট`);
                    }
                    st.classList.remove("loose");
                    st.style.left = ""; st.style.top = ""; st.style.transform = "";
                    pile.prepend(st);
                    stacked++;
                    kit.play("stones", { dur: 0.22, vol: 0.55, rate: 1.3 });
                    if (stacked >= 7) { msg.textContent = "সাত চাড়া! জিতেছ! 🎉"; finish(7, "সাতচাড়া ৭/৭ সাজিয়েছি ✓"); }
                });
                return () => { timers.forEach(clearTimeout); cancelAnimationFrame(raf); };
            }
        },

        /* ---------- ৭. মোরগ লড়াই (বাচ্চাদের খেলা) ---------- */
        {
            id: "morog", title: "মোরগ লড়াই", icon: "🦵",
            how: "এক পা হাতে ধরে লাফাও! কাঁটা সবুজ ঘরে এলে \"ধাক্কা!\" চাপো। প্রতিপক্ষকে দাগের বাইরে ফেলো। ৩ জন প্রতিপক্ষ।",
            start(el, kit) {
                html(el, `
                    <div class="fg-morog">
                        <div class="mr-ring"><span class="mr-p me" id="mrMe">🧍‍♂️</span><span class="mr-p op" id="mrOp">🧍</span></div>
                        <div class="mr-bar"><span class="g"></span><i id="mrCur"></i></div>
                        <div class="fg-row"><span id="mrMsg">প্রতিপক্ষ ১/৩</span><span>জয় <b id="mrW">০</b></span></div>
                        <button class="d-btn gold fg-hold" id="mrPush" type="button">ধাক্কা! 💥</button>
                    </div>`);
                const meEl = el.querySelector("#mrMe"), opEl = el.querySelector("#mrOp"), cur = el.querySelector("#mrCur"), msg = el.querySelector("#mrMsg");
                let me = 0, op = 0, wins = 0, round = 1, raf = 0, t0 = now(), lastPush = now(), over = false, speed = 1.6;
                const paint = () => {
                    meEl.style.left = (34 - me * 9) + "%";
                    opEl.style.left = (58 + op * 9) + "%";
                };
                paint();
                const nextRound = (won) => {
                    if (won) wins++;
                    el.querySelector("#mrW").textContent = K().bn(wins);
                    kit.play(won ? "sparkle" : "missedCall");
                    if (round >= 3) {
                        over = true;
                        return setTimeout(() => kit.finish({ value: wins, label: `মোরগ লড়াইয়ে ${K().bn(wins)} জনকে হারিয়েছি`, medal: K().medalFor(wins, [1, 2, 3]) }), 700);
                    }
                    round++; me = 0; op = 0; speed += .5;
                    msg.textContent = `${won ? "জিতেছ!" : "পড়ে গেলে!"} · প্রতিপক্ষ ${K().bn(round)}/৩`;
                    paint();
                };
                tapLike(el.querySelector("#mrPush"), () => {
                    if (over) return;
                    const x = (Math.sin((now() - t0) / 1000 * speed * Math.PI) + 1) / 2; // 0..1
                    lastPush = now();
                    if (Math.abs(x - .5) < .12) { op++; kit.play("stamp"); }
                    else if (Math.abs(x - .5) > .32) { me++; kit.play("tick"); }
                    paint();
                    if (op >= 3) nextRound(true);
                    else if (me >= 3) nextRound(false);
                });
                const loop = () => {
                    const x = (Math.sin((now() - t0) / 1000 * speed * Math.PI) + 1) / 2;
                    cur.style.left = (x * 100) + "%";
                    // standing still on one leg = you lose balance
                    if (!over && now() - lastPush > 2600) { me++; lastPush = now(); paint(); msg.textContent = "ভারসাম্য হারাচ্ছ! ধাক্কা দাও!"; if (me >= 3) nextRound(false); }
                    meEl.style.transform = `translateY(${Math.abs(Math.sin(now() / 160)) * -8}px)`;
                    opEl.style.transform = `translateY(${Math.abs(Math.sin(now() / 170 + 1)) * -8}px) scaleX(-1)`;
                    if (!over) raf = requestAnimationFrame(loop);
                };
                raf = requestAnimationFrame(loop);
                return () => cancelAnimationFrame(raf);
            }
        }
    ];

    GCP.FIELD_GAMES = FIELD_GAMES;

    /* =====================================================
       THE EVENING: menu + sunset + broom
    ===================================================== */
    GCP.GAMES.fieldEvening = {
        id: "fieldEvening", title: "সূর্য ডোবার আগে", icon: "🌇",
        intro: "মাঠে ৭টা খেলা! সূর্য ডোবার আগে যতগুলো পারো খেলো। সূর্য ডুবলেই আম্মু ঝাড়ু নিয়ে আসবে, তখন দৌড়ে বাসায় পালাতে হবে!",
        mount(stage, api) {
            const kitBase = { play: api.play };
            const total = GCP.fieldSunsetSeconds || SUNSET_SECONDS;
            let endAt = now() + total * 1000, timer = 0, current = null, played = {}, finished = false, feet = null;

            stage.innerHTML = `
                <div class="fe-wrap" id="feWrap">
                    <div class="fe-sky"><span class="fe-sun" id="feSun">☀️</span><span class="fe-time" id="feTime"></span></div>
                    <div class="fe-body" id="feBody"></div>
                </div>`;
            const wrap = stage.querySelector("#feWrap"), body = stage.querySelector("#feBody");

            function menu() {
                current = null;
                body.innerHTML = `
                    <p class="fe-lead">সূর্য ডোবার আগে যতগুলো পারো খেলো!</p>
                    <div class="fe-grid">
                        ${FIELD_GAMES.map((g) => {
                            const r = played[g.id] || api.best(g.id);
                            const done = r && r.played;
                            return `<button class="fe-tile${played[g.id] ? " done" : ""}" type="button" data-id="${g.id}">
                                ${GCP.FIELD_ART && GCP.FIELD_ART[g.id] ? `<img class="ic art" src="${GCP.FIELD_ART[g.id]}" alt="" draggable="false">` : `<span class="ic">${g.icon}</span>`}<b>${g.title}</b>
                                <small>${done ? (r.medal || "✓") + " " + r.label : "খেলা হয়নি"}</small></button>`;
                        }).join("")}
                    </div>
                    <button class="d-btn ghost fe-home" id="feHome" type="button">🏠 এখনই বাসায় যাই</button>`;
                body.querySelectorAll(".fe-tile").forEach((b) => { b.onclick = () => startGame(FIELD_GAMES.find((g) => g.id === b.dataset.id)); });
                body.querySelector("#feHome").onclick = () => goHome(true);
            }

            function startGame(g) {
                api.play("whistle");
                body.innerHTML = `
                    <div class="fe-gtop"><b>${g.icon} ${g.title}</b><button class="d-skip" type="button" id="feBack">← মাঠে ফিরি</button></div>
                    <p class="fe-how">${g.how}</p>
                    <div class="fe-game" id="feGame"></div>`;
                let stop = null, closed = false;
                const close = (result) => {
                    if (closed) return; closed = true;
                    if (stop) try { stop(); } catch (e) { /* ignore */ }
                    if (result) {
                        played[g.id] = { played: true, ...result };
                        api.record(g.id, result);
                        api.toast(`${result.medal || "✓"} ${result.label}`);
                    }
                    current = null;
                    if (finished) return;
                    if (Object.keys(played).length >= FIELD_GAMES.length) return allDone();
                    menu();
                };
                current = { close };
                body.querySelector("#feBack").onclick = () => close(null);
                stop = g.start(body.querySelector("#feGame"), { ...kitBase, finish: close });
            }

            function tick() {
                const left = Math.max(0, endAt - now());
                const p = 1 - left / (total * 1000);
                wrap.style.setProperty("--dusk", p.toFixed(3));
                const sun = stage.querySelector("#feSun");
                sun.style.left = (6 + p * 86) + "%";
                sun.style.bottom = (Math.sin(Math.PI * (0.15 + p * 0.85)) * 60 - 8) + "%";
                if (p > .82) sun.textContent = "🌇";
                const s = Math.ceil(left / 1000);
                stage.querySelector("#feTime").textContent = `সূর্য ডুবতে ${api.bn(Math.floor(s / 60))}:${api.bn(String(s % 60).padStart(2, "0"))}`;
                if (left <= 0) return sunset();
            }
            timer = setInterval(tick, 250);
            tick();
            menu();

            function sunset() {
                clearInterval(timer);
                if (finished) return;
                if (current) current.close(null);
                chase();
            }

            function allDone() {
                clearInterval(timer);
                api.play("sparkle");
                body.innerHTML = `<div class="fe-end"><span class="big">👑</span><h3>সব খেলা শেষ, সূর্য ডোবার আগেই!</h3><p>এলাকার মাঠের রাজা। এবার সময়মতো বাসায় ফেরো।</p><button class="d-btn gold" id="feOk" type="button">🏠 বাসায় যাই</button></div>`;
                body.querySelector("#feOk").onclick = () => goHome(true);
            }

            /* ---------- Ammu's broom ---------- */
            function chase() {
                wrap.style.setProperty("--dusk", "1");
                api.play("powerCut");
                if (GCP.sound) { GCP.sound.ambience(null); feet = GCP.sound.loop("run", 0.75); }
                body.innerHTML = `
                    <div class="fe-chase">
                        <p class="fe-shout">“এই! সন্ধ্যা হয়ে গেছে, এখনো মাঠে?! বাসায় আয়!”</p>
                        <div class="ch-track"><span class="ch-mom" id="chMom">👩🧹</span><span class="ch-me" id="chMe">🏃</span><span class="ch-home">🏠</span></div>
                        <button class="d-btn gold fg-hold ch-run" id="chRun" type="button">দৌড়! দৌড়! (জোরে জোরে চাপো)</button>
                    </div>`;
                let me = 25, mom = 0, last = now(), raf = 0, done = false;
                const meEl = body.querySelector("#chMe"), momEl = body.querySelector("#chMom");
                tapLike(body.querySelector("#chRun"), () => { me += 4; api.play("tick"); if (navigator.vibrate) navigator.vibrate(8); });
                const loop = (t) => {
                    const dt = Math.min(.05, (t - last) / 1000); last = t;
                    mom += 22 * dt;
                    meEl.style.left = clamp(me, 0, 92) + "%";
                    momEl.style.left = clamp(mom - 6, -4, 92) + "%";
                    if (!done && me >= 92) { done = true; return goHome(true, "দৌড়ে বাসায় পৌঁছে গেছি, আম্মুর আগেই! 😅"); }
                    if (!done && mom >= me) { done = true; return goHome(false); }
                    raf = requestAnimationFrame(loop);
                };
                raf = requestAnimationFrame(loop);
            }

            function goHome(safe, line) {
                if (finished) return;
                finished = true;
                if (feet) { feet.stop(0.4); feet = null; }
                clearInterval(timer);
                const broom = safe
                    ? { value: 1, label: "সময়মতো বাসায় ফিরেছি ✓", medal: "" }
                    : { value: 0, label: "আম্মুর ঝাড়ু খেয়েছি 🧹", medal: "" };
                api.record("broom", broom);
                api.play(safe ? "chime" : "missedCall");
                const n = Object.keys(played).length;
                body.innerHTML = `<div class="fe-end"><span class="big">${safe ? "🏠" : "🧹"}</span><h3>${safe ? (line || "সময়মতো বাসায়!") : "ধরা খেয়ে গেলে! আম্মুর ঝাড়ু 😂"}</h3><p>আজ মাঠে ${api.bn(n)}টা খেলা খেলেছ।</p><button class="d-btn gold" id="feFin" type="button">সামনে এগোই →</button></div>`;
                body.querySelector("#feFin").onclick = () => api.done({
                    value: n,
                    label: `মাঠে ${api.bn(n)}টা খেলা · ${broom.label}`,
                    medal: n >= 7 ? "👑" : "",
                    title: !safe ? "সন্ধ্যা কখন হয়, জানত শুধু আম্মুর ঝাড়ু 🧹" : ""
                });
            }

            return () => { clearInterval(timer); finished = true; if (feet) feet.stop(0.3); };
        }
    };

})();
