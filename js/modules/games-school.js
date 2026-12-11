/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   SCHOOL GAMES — কলম খেলা, খাতায় ক্রিকেট, টিফিন বাঁচাও
   (same shape as games.js: mount(stage, api) → cleanup)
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
       কলম খেলা — flick your pen, knock the friend's pen off the bench
    ===================================================== */
    GCP.GAMES.kolom = {
        id: "kolom", title: "কলম খেলা", icon: "🖊️",
        intro: "বেঞ্চের উপর তোমার নীল কলম, বন্ধুর লাল কলম। নিজের কলমটা আঙুল দিয়ে পেছনে টেনে ছেড়ে দাও, টোকা খেয়ে ছুটবে। বন্ধুরটা বেঞ্চ থেকে ফেলে দাও, কিন্তু নিজেরটা যেন না পড়ে! ৩ রাউন্ড।",
        mount(stage, api) {
            const W = 340, H = 440, DESK = { x: 22, y: 34, w: 296, h: 372 };
            const L = 92, R = 7, I = (L * L) / 12, FR = 0.966, AFR = 0.93, E = 0.65;
            stage.innerHTML = `
                <div class="kp-wrap">
                    <div class="kp-score"><span id="kpRound"></span><b id="kpTally"></b></div>
                    <canvas id="kpCanvas" class="kp-canvas"></canvas>
                    <p class="kp-msg" id="kpMsg"></p>
                </div>`;
            const canvas = stage.querySelector("#kpCanvas");
            const ctx = fitCanvas(canvas, W, H);
            const msg = stage.querySelector("#kpMsg");

            /* the wooden bench, drawn once */
            const wood = document.createElement("canvas");
            const wctx = fitCanvas(wood, W, H);
            (function paintBench() {
                const g = wctx.createLinearGradient(0, 0, W, 0);
                g.addColorStop(0, "#8b5a2b"); g.addColorStop(.5, "#a86d36"); g.addColorStop(1, "#7c4f25");
                wctx.fillStyle = "#3b2414"; wctx.fillRect(0, 0, W, H);
                wctx.fillStyle = g; roundRect(wctx, DESK.x, DESK.y, DESK.w, DESK.h, 14); wctx.fill();
                wctx.strokeStyle = "rgba(60,30,10,.35)"; wctx.lineWidth = 1;
                for (let i = 0; i < 26; i++) {
                    const x = DESK.x + 8 + i * 11.2 + Math.sin(i) * 3;
                    wctx.beginPath(); wctx.moveTo(x, DESK.y + 4);
                    wctx.bezierCurveTo(x + 6, DESK.y + 120, x - 6, DESK.y + 250, x + 3, DESK.y + DESK.h - 4); wctx.stroke();
                }
                wctx.fillStyle = "rgba(255,255,255,.18)"; wctx.font = "700 18px Atma, sans-serif";
                wctx.save(); wctx.translate(DESK.x + 40, DESK.y + DESK.h - 40); wctx.rotate(-0.12); wctx.fillText("রাফি + টুটুল", 0, 0); wctx.restore();
                wctx.save(); wctx.translate(DESK.x + DESK.w - 120, DESK.y + 44); wctx.rotate(0.1); wctx.fillText("X  O  X", 0, 0); wctx.restore();
                wctx.strokeStyle = "rgba(255,230,180,.35)"; wctx.lineWidth = 3; roundRect(wctx, DESK.x, DESK.y, DESK.w, DESK.h, 14); wctx.stroke();
            })();

            function roundRect(c, x, y, w, h, r) {
                c.beginPath(); c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
                c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
            }

            const pens = [
                { name: "me", body: "#2b5fd9", cap: "#16357f" },
                { name: "foe", body: "#d9452b", cap: "#7f2416" }
            ];
            let round = 0, wins = 0, losses = 0, turn = "me", turns = 0, raf = 0, timer = 0, busy = false, over = false, drag = null;
            canvas._kp = () => ({ pens, turn, busy });   // read-only peek for automated tests

            function placePens() {
                const a = K().rand(-0.5, 0.5), b = K().rand(-0.5, 0.5);
                Object.assign(pens[0], { x: W / 2 + K().rand(-40, 40), y: 300, a, vx: 0, vy: 0, va: 0, fall: 0 });
                Object.assign(pens[1], { x: W / 2 + K().rand(-50, 50), y: 140, a: b, vx: 0, vy: 0, va: 0, fall: 0 });
            }
            const ends = (p) => {
                const dx = Math.cos(p.a) * L / 2, dy = Math.sin(p.a) * L / 2;
                return [{ x: p.x - dx, y: p.y - dy }, { x: p.x + dx, y: p.y + dy }];
            };
            function closestOnSeg(p, a, b) {
                const abx = b.x - a.x, aby = b.y - a.y;
                const t = clamp(((p.x - a.x) * abx + (p.y - a.y) * aby) / (abx * abx + aby * aby), 0, 1);
                return { x: a.x + abx * t, y: a.y + aby * t };
            }
            function segClosest(A, B) {
                const [a0, a1] = ends(A), [b0, b1] = ends(B);
                let best = null;
                const tryPair = (p, q) => { const d = Math.hypot(p.x - q.x, p.y - q.y); if (!best || d < best.d) best = { p, q, d }; };
                tryPair(closestOnSeg(b0, a0, a1), b0); tryPair(closestOnSeg(b1, a0, a1), b1);
                tryPair(a0, closestOnSeg(a0, b0, b1)); tryPair(a1, closestOnSeg(a1, b0, b1));
                // middle crossing
                const mA = closestOnSeg({ x: B.x, y: B.y }, a0, a1), mB = closestOnSeg(mA, b0, b1); tryPair(mA, mB);
                return best;
            }
            const onDesk = (p) => p.x > DESK.x && p.x < DESK.x + DESK.w && p.y > DESK.y && p.y < DESK.y + DESK.h;
            const moving = () => pens.some((p) => !p.fall && (Math.abs(p.vx) + Math.abs(p.vy) > 0.06 || Math.abs(p.va) > 0.002));

            function step() {
                pens.forEach((p) => {
                    if (p.fall) { p.fall = Math.min(1, p.fall + 0.05); p.x += p.vx * 0.5; p.y += p.vy * 0.5; return; }
                    p.x += p.vx; p.y += p.vy; p.a += p.va;
                    p.vx *= FR; p.vy *= FR; p.va *= AFR;
                    if (Math.abs(p.vx) + Math.abs(p.vy) < 0.06) { p.vx = 0; p.vy = 0; }
                    if (Math.abs(p.va) < 0.002) p.va = 0;
                    if (!onDesk(p)) { p.fall = 0.01; api.play("pen", { vol: 0.9 }); }
                });
                const [A, B] = pens;
                if (!A.fall && !B.fall) {
                    const c = segClosest(A, B);
                    if (c && c.d < 2 * R && c.d > 0.001) {
                        const nx = (c.q.x - c.p.x) / c.d, ny = (c.q.y - c.p.y) / c.d;
                        const rA = { x: c.p.x - A.x, y: c.p.y - A.y }, rB = { x: c.q.x - B.x, y: c.q.y - B.y };
                        const vAx = A.vx - A.va * rA.y, vAy = A.vy + A.va * rA.x;
                        const vBx = B.vx - B.va * rB.y, vBy = B.vy + B.va * rB.x;
                        const rel = (vBx - vAx) * nx + (vBy - vAy) * ny;
                        if (rel < 0) {
                            const cA = rA.x * ny - rA.y * nx, cB = rB.x * ny - rB.y * nx;
                            const j = -(1 + E) * rel / (2 + (cA * cA) / I + (cB * cB) / I);
                            A.vx -= j * nx; A.vy -= j * ny; A.va -= (cA * j) / I;
                            B.vx += j * nx; B.vy += j * ny; B.va += (cB * j) / I;
                            api.play("tick");
                        }
                        const push = (2 * R - c.d) / 2;
                        A.x -= nx * push; A.y -= ny * push; B.x += nx * push; B.y += ny * push;
                    }
                }
            }

            function drawPen(p) {
                const s = 1 - p.fall * 0.6;
                ctx.save();
                ctx.globalAlpha = 1 - p.fall;
                ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(s, s);
                ctx.fillStyle = "rgba(0,0,0,.25)"; ctx.fillRect(-L / 2 + 3, -R + 4, L, R * 2);
                ctx.fillStyle = p.body; ctx.fillRect(-L / 2 + 10, -R, L - 22, R * 2);
                ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(-L / 2 + 10, -R + 2, L - 22, 3);
                ctx.fillStyle = p.cap; ctx.fillRect(-L / 2, -R - 1, 22, R * 2 + 2);
                ctx.fillStyle = "#d8d8d8"; ctx.fillRect(-L / 2 + 4, -R - 3, 12, 3);
                ctx.fillStyle = "#e9d9b0"; ctx.beginPath(); ctx.moveTo(L / 2 - 12, -R); ctx.lineTo(L / 2, 0); ctx.lineTo(L / 2 - 12, R); ctx.closePath(); ctx.fill();
                ctx.fillStyle = "#333"; ctx.beginPath(); ctx.arc(L / 2 - 1, 0, 1.6, 0, Math.PI * 2); ctx.fill();
                ctx.restore();
            }
            function draw() {
                ctx.clearRect(0, 0, W, H);
                ctx.drawImage(wood, 0, 0, W, H);
                if (drag) {
                    const me = pens[0];
                    const dx = drag.sx - drag.x, dy = drag.sy - drag.y;
                    const len = Math.min(110, Math.hypot(dx, dy));
                    const ang = Math.atan2(dy, dx);
                    ctx.save(); ctx.setLineDash([6, 6]); ctx.strokeStyle = "rgba(255,240,200,.9)"; ctx.lineWidth = 3;
                    ctx.beginPath(); ctx.moveTo(drag.hx, drag.hy); ctx.lineTo(drag.hx + Math.cos(ang) * len * 1.6, drag.hy + Math.sin(ang) * len * 1.6); ctx.stroke(); ctx.restore();
                    ctx.fillStyle = "rgba(255,240,200,.95)"; ctx.beginPath(); ctx.arc(drag.hx, drag.hy, 6, 0, Math.PI * 2); ctx.fill();
                    void me;
                }
                pens.forEach(drawPen);
            }
            function loop() {
                step(); draw();
                if (busy && !moving() && pens.every((p) => !p.fall || p.fall >= 1)) settle();
                raf = requestAnimationFrame(loop);
            }

            function tally() {
                stage.querySelector("#kpRound").textContent = `রাউন্ড ${bn(Math.min(round + 1, 3))}/৩`;
                stage.querySelector("#kpTally").textContent = `তুমি ${bn(wins)} – ${bn(losses)} বন্ধু`;
            }
            function startRound() {
                placePens(); turns = 0; turn = round % 2 ? "foe" : "me"; busy = false; tally();
                nextTurn();
            }
            function nextTurn() {
                if (over) return;
                if (turn === "me") msg.textContent = "তোমার পালা: নীল কলমটা পেছনে টেনে ছেড়ে দাও 👆";
                else { msg.textContent = "বন্ধুর পালা…"; timer = setTimeout(foeShot, 800); }
            }
            function settle() {
                busy = false;
                const [me, foe] = pens;
                turns++;
                let result = null;
                if (foe.fall && !me.fall) result = "win";
                else if (me.fall && !foe.fall) result = "lose";
                else if (me.fall && foe.fall) result = "draw";
                else if (turns >= 12) result = "draw";
                if (!result) { turn = turn === "me" ? "foe" : "me"; return nextTurn(); }
                if (result === "win") { wins++; api.play("sparkle"); msg.textContent = "ফেলে দিয়েছ! রাউন্ড তোমার 🎉"; }
                else if (result === "lose") { losses++; api.play("buzz"); msg.textContent = "ইশ! তোমার কলমটাই পড়ে গেল 😅"; }
                else msg.textContent = "কেউ জিতল না, রাউন্ড ড্র!";
                round++; tally();
                timer = setTimeout(() => (round >= 3 ? finish() : startRound()), 1500);
            }
            function shoot(p, vx, vy, va) {
                const sp = Math.hypot(vx, vy), max = 13.5;
                if (sp > max) { vx *= max / sp; vy *= max / sp; }
                p.vx = vx; p.vy = vy; p.va = va; busy = true;
                api.play("pencil");
            }
            function foeShot() {
                const [me, foe] = pens;
                const [m0, m1] = ends(me);
                const t = closestOnSeg({ x: foe.x, y: foe.y }, m0, m1);
                const noise = (K().rand(-1, 1) * (14 - round * 3)) * Math.PI / 180;   // the friend gets sharper each round
                const ang = Math.atan2(t.y - foe.y, t.x - foe.x) + noise;
                const d = Math.hypot(t.x - foe.x, t.y - foe.y);
                const v = clamp(d * (1 - FR) + K().rand(3, 6.5), 4, 13.5);
                shoot(foe, Math.cos(ang) * v, Math.sin(ang) * v, K().rand(-0.03, 0.03));
                msg.textContent = "ঠক!";
            }

            const toLocal = (e) => {
                const r = canvas.getBoundingClientRect();
                return { x: (e.clientX - r.left) * (W / r.width), y: (e.clientY - r.top) * (H / r.height) };
            };
            const down = (e) => {
                if (turn !== "me" || busy || over) return;
                const p = toLocal(e), me = pens[0];
                const [a0, a1] = ends(me);
                const c = closestOnSeg(p, a0, a1);
                if (Math.hypot(p.x - c.x, p.y - c.y) > 34) return;
                canvas.setPointerCapture(e.pointerId);
                drag = { sx: p.x, sy: p.y, x: p.x, y: p.y, hx: c.x, hy: c.y };
                e.preventDefault();
            };
            const move = (e) => { if (!drag) return; const p = toLocal(e); drag.x = p.x; drag.y = p.y; };
            const up = () => {
                if (!drag) return;
                const me = pens[0];
                const dx = drag.sx - drag.x, dy = drag.sy - drag.y;
                const len = Math.hypot(dx, dy);
                if (len > 8) {
                    const k = 0.13;
                    const rx = drag.hx - me.x, ry = drag.hy - me.y;
                    const va = ((rx * dy - ry * dx) * k) / I * 1.2;
                    shoot(me, dx * k, dy * k, va);
                    msg.textContent = "ঠক!";
                }
                drag = null;
            };
            canvas.addEventListener("pointerdown", down);
            canvas.addEventListener("pointermove", move);
            canvas.addEventListener("pointerup", up);
            canvas.addEventListener("pointercancel", () => { drag = null; });

            function finish() {
                over = true;
                api.done({
                    value: wins,
                    label: `${bn(wins)}টা রাউন্ডে বন্ধুর কলম ফেলেছি`,
                    medal: K().medalFor(wins, [1, 2, 3]),
                    title: wins === 3 ? "বেঞ্চের কলম-সম্রাট" : ""
                });
            }

            startRound();
            loop();
            return () => { cancelAnimationFrame(raf); clearTimeout(timer); over = true; };
        }
    };

    /* =====================================================
       খাতায় ক্রিকেট — roll the six-sided pencil, chase the target
    ===================================================== */
    GCP.GAMES.khataCricket = {
        id: "khataCricket", title: "খাতায় ক্রিকেট", icon: "📒",
        intro: "ছয় কোনা পেন্সিলের গায়ে লেখা ১, ২, ৩, ৪, ৬ আর আউট। পেন্সিলটা আঙুল দিয়ে টেনে গড়িয়ে দাও, উপরে যা উঠবে সেটাই রান! ১২ বলে বন্ধুর রান পার করতে হবে, ৩ উইকেট।",
        mount(stage, api) {
            const FACES = ["১", "২", "৩", "৪", "৬", "আউট"];
            const RUNS = [1, 2, 3, 4, 6, -1];
            const FACE_H = 64, BALLS = 12, WK = 3;
            const target = Math.round(K().rand(24, 37));
            let runs = 0, wickets = 0, balls = 0, face = Math.floor(Math.random() * 6), rolling = false, over = false, timer = 0;
            const strip = Array.from({ length: 12 }, () => FACES).flat();
            stage.innerHTML = `
                <div class="pc-book">
                    <div class="pc-head">
                        <span>বন্ধুর রান <b>${bn(target)}</b></span>
                        <span>তোমার লক্ষ্য <b>${bn(target + 1)}</b></span>
                    </div>
                    <div class="pc-score"><b id="pcRuns">০/০</b><small id="pcBalls">০/১২ বল</small></div>
                    <div class="pc-log" id="pcLog"></div>
                    <div class="pc-pencil" id="pcPencil" role="button" tabindex="0" aria-label="পেন্সিল গড়াও">
                        <span class="pc-tip"></span>
                        <span class="pc-body"><span class="pc-window"><span class="pc-strip" id="pcStrip">${strip.map((f) => `<i>${f}</i>`).join("")}</span></span></span>
                        <span class="pc-eraser"></span>
                    </div>
                    <p class="pc-hint" id="pcHint">👆 পেন্সিলটা উপরে বা নিচে টেনে ছেড়ে দাও</p>
                    <p class="pc-pop" id="pcPop"></p>
                </div>`;
            const stripEl = stage.querySelector("#pcStrip");
            const pencil = stage.querySelector("#pcPencil");
            const pop = stage.querySelector("#pcPop");
            const setStrip = (idx, ms) => {
                stripEl.style.transition = ms ? `transform ${ms}ms cubic-bezier(.12,.75,.2,1)` : "none";
                stripEl.style.transform = `translateY(${-idx * FACE_H}px)`;
            };
            setStrip(face + 6, 0);
            let pos = face + 6;

            function update() {
                stage.querySelector("#pcRuns").textContent = `${bn(runs)}/${bn(wickets)}`;
                stage.querySelector("#pcBalls").textContent = `${bn(balls)}/১২ বল · চাই আরও ${bn(Math.max(0, target + 1 - runs))}`;
            }
            function log(r) {
                const b = document.createElement("span");
                b.className = "pc-ball" + (r < 0 ? " out" : r >= 4 ? " big" : "");
                b.textContent = r < 0 ? "W" : bn(r);
                stage.querySelector("#pcLog").appendChild(b);
            }
            function roll(speed) {
                if (rolling || over) return;
                rolling = true;
                stage.querySelector("#pcHint").textContent = "গড়াচ্ছে…";
                const steps = clamp(Math.round(6 + speed * 9), 7, 34);
                pos = (pos % 6) + 6 + steps;
                if (pos > strip.length - 8) pos = (pos % 6) + 6;
                const ms = 900 + steps * 45;
                setStrip(pos, ms);
                pencil.classList.add("rolling");
                let ticks = 0;
                const tickT = setInterval(() => { api.play("tick"); if (++ticks > steps / 2) clearInterval(tickT); }, ms / (steps / 1.4));
                timer = setTimeout(() => {
                    clearInterval(tickT);
                    pencil.classList.remove("rolling");
                    face = pos % 6;
                    const r = RUNS[face];
                    balls++;
                    if (r < 0) { wickets++; api.play("buzz"); show("আউট! ☝", "out"); }
                    else {
                        runs += r;
                        if (r === 6) { api.play("batHit"); api.play("cheer"); show("ছক্কা! 🚀", "big"); }
                        else if (r === 4) { api.play("batHit"); show("চার! 🏏", "big"); }
                        else { api.play("pencil"); show(`${bn(r)} রান`, ""); }
                    }
                    log(r); update();
                    rolling = false;
                    if (runs > target || wickets >= WK || balls >= BALLS) timer = setTimeout(finish, 1200);
                    else stage.querySelector("#pcHint").textContent = "👆 আবার গড়াও";
                }, ms + 60);
            }
            function show(text, cls) {
                pop.className = "pc-pop on " + cls;
                pop.textContent = text;
                setTimeout(() => { pop.className = "pc-pop"; }, 900);
            }

            let start = null;
            pencil.addEventListener("pointerdown", (e) => { start = { y: e.clientY, t: performance.now() }; pencil.setPointerCapture(e.pointerId); });
            pencil.addEventListener("pointerup", (e) => {
                if (!start) return;
                const dy = Math.abs(e.clientY - start.y), dt = Math.max(60, performance.now() - start.t);
                start = null;
                const speed = dy < 10 ? K().rand(0.6, 1.6) : clamp((dy / dt) * 1.6, 0.3, 3);
                roll(speed);
            });
            pencil.addEventListener("keydown", (e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); roll(K().rand(0.6, 2.2)); } });

            function finish() {
                over = true;
                const won = runs > target;
                api.done({
                    value: runs,
                    label: `${bn(runs)} রান${won ? `, বন্ধুর ${bn(target)} পার করে জিতেছি!` : ` (বন্ধুর ছিল ${bn(target)})`}`,
                    medal: K().medalFor(runs, [18, 28, 38]),
                    title: won && wickets === 0 ? "খাতার শচীন" : won ? "ম্যাচ জিতেছি!" : ""
                });
            }
            update();
            return () => { clearTimeout(timer); over = true; };
        }
    };

    /* =====================================================
       টিফিন বাঁচাও — swat the hands, grab from the friend's box
    ===================================================== */
    GCP.GAMES.tiffin = {
        id: "tiffin", title: "টিফিন বাঁচাও", icon: "🍱",
        intro: "টিফিনের ঘণ্টা! চারদিক থেকে বন্ধুদের হাত আসছে তোমার টিফিন বক্সে। হাতে চাপ দিয়ে ঠাস করে সরাও। পাশে কারও বক্স খোলা দেখলে টুক করে একটা তুলে নাও! ৩০ সেকেন্ড।",
        mount(stage, api) {
            const FOOD = ["🥟", "🥚", "🍪", "🥭", "🍞", "🍬"];
            const TOTAL = 30;
            const box = GCP.STICKER_ART && GCP.STICKER_ART.S01;
            stage.innerHTML = `
                <div class="tf-top"><span id="tfTime">⏱ ৩০</span><span id="tfLeft">বক্সে ৬টা</span><span id="tfStole">চুরি ০</span></div>
                <div class="tf-desk" id="tfDesk">
                    <div class="tf-box">${box ? `<img src="${box}" alt="">` : ""}<div class="tf-food" id="tfFood">${FOOD.map((f, i) => `<i data-i="${i}">${f}</i>`).join("")}</div></div>
                </div>`;
            const desk = stage.querySelector("#tfDesk");
            let left = FOOD.length, stolen = 0, swats = 0, over = false, raf = 0, last = performance.now(), spawnIn = 0.6, friendIn = 4;
            const t0 = performance.now();
            const hands = [];

            const size = () => desk.getBoundingClientRect();
            function spawnHand() {
                const r = size(), cx = r.width / 2, cy = r.height / 2;
                const side = Math.floor(Math.random() * 4);
                const along = K().rand(0.15, 0.85);
                const x = side === 1 ? r.width + 30 : side === 3 ? -30 : along * r.width;
                const y = side === 0 ? -30 : side === 2 ? r.height + 30 : along * r.height;
                const el = document.createElement("button");
                el.type = "button";
                el.className = "tf-hand";
                el.innerHTML = `<span class="tf-arm"></span><span class="tf-palm">🤚</span>`;
                const ang = Math.atan2(cy - y, cx - x);
                el.style.setProperty("--rot", ang + Math.PI / 2 + "rad");
                desk.appendChild(el);
                const elapsed = (performance.now() - t0) / 1000;
                const h = { el, x, y, ang, speed: 70 + elapsed * 3.2, state: "in" };
                el.addEventListener("pointerdown", (e) => { e.preventDefault(); swat(h); });
                hands.push(h);
            }
            function swat(h) {
                if (h.state !== "in" || over) return;
                h.state = "out"; h.speed = 420; swats++;
                h.el.classList.add("hit");
                api.play("stamp");
                float(h.x, h.y, "ঠাস!");
            }
            function steal(h) {
                const items = [...stage.querySelectorAll(".tf-food i:not(.gone)")];
                if (!items.length) return;
                const it = K().pick(items);
                it.classList.add("gone");
                h.el.querySelector(".tf-palm").textContent = "✊";
                h.el.insertAdjacentHTML("beforeend", `<span class="tf-loot">${it.textContent}</span>`);
                left--; api.play("whoosh");
                float(h.x, h.y, "গেল! 😭");
                h.state = "out"; h.speed = 160;
                stage.querySelector("#tfLeft").textContent = `বক্সে ${bn(left)}টা`;
                if (left <= 0) setTimeout(finish, 600);
            }
            function friendBox() {
                const r = size();
                const el = document.createElement("button");
                el.type = "button";
                el.className = "tf-friend";
                el.textContent = K().pick(["🍱", "🍙", "🥪"]);
                el.style.left = K().rand(6, 80) + "%";
                el.style.top = (Math.random() < 0.5 ? K().rand(4, 16) : K().rand(72, 84)) + "%";
                desk.appendChild(el);
                const kill = setTimeout(() => el.remove(), 2200);
                el.addEventListener("pointerdown", (e) => {
                    e.preventDefault();
                    if (over) return;
                    clearTimeout(kill);
                    stolen++;
                    api.play("sparkle");
                    stage.querySelector("#tfStole").textContent = `চুরি ${bn(stolen)}`;
                    const rr = el.getBoundingClientRect(), dr = desk.getBoundingClientRect();
                    float(rr.left - dr.left + 20, rr.top - dr.top, "টুক! +১ 😋");
                    el.remove();
                });
                void r;
            }
            function float(x, y, text) {
                const f = document.createElement("span");
                f.className = "tf-float";
                f.textContent = text;
                f.style.left = x + "px"; f.style.top = y + "px";
                desk.appendChild(f);
                setTimeout(() => f.remove(), 900);
            }

            function loop(now) {
                const dt = Math.min(0.05, (now - last) / 1000); last = now;
                const elapsed = (now - t0) / 1000;
                const remain = Math.max(0, TOTAL - elapsed);
                stage.querySelector("#tfTime").textContent = `⏱ ${bn(Math.ceil(remain))}`;
                if (remain <= 0) return finish();
                const r = size(), cx = r.width / 2, cy = r.height / 2;
                spawnIn -= dt; friendIn -= dt;
                const maxHands = elapsed < 8 ? 1 : elapsed < 18 ? 2 : 3;
                if (spawnIn <= 0 && hands.filter((h) => h.state === "in").length < maxHands) { spawnHand(); spawnIn = K().rand(0.5, 1.3) - elapsed * 0.012; }
                if (friendIn <= 0) { friendBox(); friendIn = K().rand(4.5, 7); }
                for (let i = hands.length - 1; i >= 0; i--) {
                    const h = hands[i];
                    const dir = h.state === "in" ? 1 : -1;
                    h.x += Math.cos(h.ang) * h.speed * dt * dir;
                    h.y += Math.sin(h.ang) * h.speed * dt * dir;
                    h.el.style.transform = `translate(${h.x}px, ${h.y}px) rotate(var(--rot))`;
                    if (h.state === "in" && Math.hypot(h.x - cx, h.y - cy) < Math.min(r.width, r.height) * 0.16) steal(h);
                    if (h.state === "out" && (h.x < -90 || h.y < -90 || h.x > r.width + 90 || h.y > r.height + 90)) { h.el.remove(); hands.splice(i, 1); }
                }
                raf = requestAnimationFrame(loop);
            }
            function finish() {
                if (over) return;
                over = true;
                cancelAnimationFrame(raf);
                const score = left + stolen;
                api.done({
                    value: score,
                    label: `${bn(left)}টা খাবার বাঁচিয়েছি, ${bn(stolen)}টা চুরি করেছি, ${bn(swats)}টা হাতে ঠাস!`,
                    medal: K().medalFor(score, [4, 6, 8]),
                    title: stolen >= 3 ? "আসল টিফিন চোর" : left === FOOD.length ? "টিফিনের পাহারাদার" : ""
                });
            }
            raf = requestAnimationFrame(loop);
            return () => { over = true; cancelAnimationFrame(raf); };
        }
    };
})();
