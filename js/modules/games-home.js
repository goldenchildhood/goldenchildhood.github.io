/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   EVENING & HOME GAMES — অ্যান্টেনা ঘোরাও,
   Arcade মারামারি, দুপুরে পালাও
========================================== */

window.GCP = window.GCP || {};
GCP.GAMES = GCP.GAMES || {};

(function () {

    const K = () => GCP.gameKit;
    const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    function fitCanvas(canvas, w, h) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return ctx;
    }
    const sfxLoop = (name, vol) => (GCP.sound && GCP.sound.loop ? GCP.sound.loop(name, vol) : null);
    const hiss = (vol) => (GCP.sound && GCP.sound.hiss ? GCP.sound.hiss(vol) : null);

    /* =====================================================
       অ্যান্টেনা ঘোরাও — turn the antenna on the roof until
       the snowy TV downstairs shows a clean picture
    ===================================================== */
    GCP.GAMES.antenna = {
        id: "antenna", title: "অ্যান্টেনা ঘোরাও", icon: "📡",
        intro: "ছাদে বাঁশের মাথায় অ্যান্টেনা, আর নিচে টিভিতে শুধু ঝিরঝির! ছাদের ছবিটার উপর আঙুল রেখে ডানে-বামে টেনে অ্যান্টেনা ঘোরাও। ছবি পরিষ্কার হলে ওখানেই থেমে থাকো। নিচ থেকে সবাই চেঁচাবে, “হইছে? হইছে?” ৩টা চ্যানেল ঠিক করতে হবে।",
        mount(stage, api) {
            const ROUND = 20, LOCK = 1.2;
            const pics = (GCP.HERO_ART || []).slice().sort(() => Math.random() - 0.5);
            const caps = ["শুক্রবার বিকেলের বাংলা সিনেমা", "রাত ৮টার নাটক", "ছুটির দিনের কার্টুন", "সাপ্তাহিক গানের অনুষ্ঠান", "রাতের খবর"]
                .sort(() => Math.random() - 0.5);
            stage.innerHTML = `
                <div class="an-wrap">
                    <div class="an-top"><span id="anCh">চ্যানেল ১/৩</span><b id="anTime">⏱ ${bn(ROUND)}</b></div>
                    <div class="an-tv">
                        <div class="an-screen" id="anScreen">
                            <img class="an-pic" id="anPic" alt="">
                            <img class="an-pic an-ghost" id="anGhost" alt="">
                            <canvas class="an-snow" id="anSnow"></canvas>
                            <span class="an-cap" id="anCap"></span>
                            <span class="an-lock" id="anLock"></span>
                        </div>
                        <div class="an-knobs"><i></i><i></i><span></span></div>
                    </div>
                    <p class="an-shout" id="anShout">নিচ থেকে: “কী রে, ছবি আসে না কেন?!”</p>
                    <div class="an-roof"><canvas id="anAnt"></canvas><span class="an-hint">⟵ টেনে ঘোরাও ⟶</span></div>
                </div>`;
            const $ = (s) => stage.querySelector(s);
            const pic = $("#anPic"), ghost = $("#anGhost"), snow = $("#anSnow"), shout = $("#anShout");
            const SW = 96, SH = 72;
            snow.width = SW; snow.height = SH;
            const sctx = snow.getContext("2d");
            const img = sctx.createImageData(SW, SH);

            const AW = 320, AH = 140;
            const antC = $("#anAnt");
            const actx = fitCanvas(antC, AW, AH);

            let ch = 0, angle = rand(0, 360), target = 0, t = 0, lockT = 0, tuned = 0, total = 0;
            let state = "play", raf = 0, last = performance.now(), timer = 0, shoutAt = 0, gust = null, nextGust = 0, crow = null, crows = 0;
            const noise = hiss(0.14);

            const diff = (a, b) => { const d = Math.abs(((a - b) % 360 + 540) % 360 - 180); return d; };
            const signal = () => {
                const d = diff(angle, target);
                const main = Math.exp(-Math.pow(d / 22, 2));
                const echo = 0.42 * Math.exp(-Math.pow((180 - d) / 20, 2));     // the back of the antenna: a ghosty double picture
                return { q: Math.max(main, echo), echo: echo > main };
            };
            function startChannel() {
                t = 0; lockT = 0; state = "play"; gust = null; crow = null; crows = 0;
                nextGust = rand(2, 3.5);
                do { target = rand(0, 360); } while (diff(target, angle) < 100);
                pic.src = ghost.src = pics.length ? pics[ch % pics.length] : "";
                $("#anCap").textContent = caps[ch % caps.length];
                $("#anCh").textContent = `চ্যানেল ${bn(ch + 1)}/৩`;
                $("#anLock").textContent = "";
                $("#anScreen").classList.remove("ok");
                say(ch === 0 ? "নিচ থেকে: “কী রে, ছবি আসে না কেন?!”" : ch === 1 ? "আজকে বাতাস খুব! অ্যান্টেনা ঘুরে যায় 🌬️" : "ছাদে কাকেরা ঘুরঘুর করছে… 🐦‍⬛", true);
            }
            function say(text, force) {
                if (!force && performance.now() - shoutAt < 600) return;
                if (shout.textContent === text) return;
                shout.textContent = text; shoutAt = performance.now();
            }
            function talk(q, echo) {
                if (echo && q > 0.2) return say("দুইটা করে মানুষ দেখা যায়! 😂 উল্টা দিকে ঘোরা!");
                if (q < 0.12) return say(pick(["“ঝিরঝির! কিছুই দেখা যায় না!”", "“আরে ঘোরা না! আরো ঘোরা!”", "“হইছে? … না, হয় নাই!”"]));
                if (q < 0.5) return say(pick(["“একটু একটু আসছে… আরেকটু!”", "“মানুষ নড়ে, কিন্তু চেহারা বোঝা যায় না!”"]));
                if (q < 0.82) return say("“এইতো এইতো! আস্তে আস্তে…”");
                say("“হইছে! হইছে! আর ধরিস না!”");
            }
            function finishChannel(ok) {
                state = "pause";
                if (ok) {
                    tuned++; total += t;
                    $("#anScreen").classList.add("ok");
                    $("#anLock").textContent = `✓ ${bn(Math.round(t))} সেকেন্ডে`;
                    say(pick(["“একদম পরিষ্কার! এবার নাম, সিনেমা শুরু!” 🎬", "“ব্যস ব্যস! বাঁশটা আর ধরিস না!”", "“এইবার দেখা যায়!” 📺"]), true);
                    api.play("chime");
                } else {
                    say("“থাক, এই চ্যানেল আজ আর আসবে না” 😩", true);
                    api.play("buzz");
                }
                ch++;
                timer = setTimeout(() => (ch >= 3 ? finish() : startChannel()), 1600);
            }
            function finish() {
                state = "over";
                const gold = tuned === 3 && total <= 24;
                const medal = gold ? "🥇" : tuned === 3 ? "🥈" : tuned === 2 ? "🥉" : "";
                api.done({
                    value: tuned,
                    label: tuned ? `${bn(tuned)}টা চ্যানেলের ছবি এনেছি (${bn(Math.round(total))} সেকেন্ডে)` : "ঝিরঝির ছাড়া কিছুই আসেনি 📺",
                    medal,
                    title: gold ? "এলাকার অ্যান্টেনা-মিস্ত্রি" : ""
                });
            }

            /* ---------- dragging the antenna ---------- */
            let drag = null;
            antC.addEventListener("pointerdown", (e) => { drag = e.clientX; antC.setPointerCapture(e.pointerId); e.preventDefault(); });
            antC.addEventListener("pointermove", (e) => {
                if (drag === null || state !== "play") return;
                const r = antC.getBoundingClientRect();
                angle += (e.clientX - drag) * (300 / r.width) * 0.75;
                drag = e.clientX;
            });
            const up = () => { drag = null; };
            antC.addEventListener("pointerup", up);
            antC.addEventListener("pointercancel", up);

            /* ---------- drawing ---------- */
            function drawSnow(q) {
                const d = img.data;
                const amt = 1 - q;
                for (let i = 0; i < d.length; i += 4) {
                    const v = Math.random() * 255;
                    d[i] = d[i + 1] = d[i + 2] = v;
                    d[i + 3] = 255;
                }
                sctx.putImageData(img, 0, 0);
                if (amt > 0.3) {                                    // the rolling dark band of a weak signal
                    const y = (performance.now() / 12) % (SH + 20) - 10;
                    sctx.fillStyle = "rgba(0,0,0,.35)"; sctx.fillRect(0, y, SW, 8);
                }
                snow.style.opacity = clamp(amt * 1.05, 0, 1).toFixed(2);
            }
            function drawAntenna() {
                const c = actx;
                let g = c.createLinearGradient(0, 0, 0, AH);
                g.addColorStop(0, "#f4b46c"); g.addColorStop(1, "#fbe0b4");
                c.fillStyle = g; c.fillRect(0, 0, AW, AH);
                c.fillStyle = "#9fb4a0";                                   // far trees and roofs
                for (let x = 0; x < AW; x += 26) c.fillRect(x, AH - 38 - (x * 7 % 18), 22, 40);
                c.fillStyle = "#c9a27a"; c.fillRect(0, AH - 18, AW, 18);   // the roof parapet
                c.fillStyle = "#b08860"; for (let x = 0; x < AW; x += 20) c.fillRect(x, AH - 18, 2, 18);
                const cx = AW / 2, top = 34;
                c.strokeStyle = "#7a5a2a"; c.lineWidth = 6; c.lineCap = "round";   // the bamboo
                c.beginPath(); c.moveTo(cx, AH - 6); c.lineTo(cx, top); c.stroke();
                c.strokeStyle = "rgba(255,255,255,.25)"; c.lineWidth = 1.5;
                for (let y = top + 18; y < AH - 10; y += 22) { c.beginPath(); c.moveTo(cx - 3, y); c.lineTo(cx + 3, y); c.stroke(); }
                c.strokeStyle = "#3b3b3b"; c.lineWidth = 1;                // the cable
                c.beginPath(); c.moveTo(cx + 2, top + 4); c.quadraticCurveTo(cx + 20, AH - 50, cx + 60, AH - 18); c.stroke();
                const a = angle * Math.PI / 180, L = 92;
                const ux = Math.cos(a), uy = Math.sin(a) * 0.28;            // the boom, seen slightly from below
                c.strokeStyle = "#cfd4d8"; c.lineWidth = 3;
                c.beginPath(); c.moveTo(cx - ux * L, top - uy * L); c.lineTo(cx + ux * L, top + uy * L); c.stroke();
                const ex = -Math.sin(a), ey = Math.cos(a) * 0.28;
                for (let i = -4; i <= 4; i++) {                             // the elements, longer at the back
                    const s = i / 4, E = 16 + (1 - s) * 16;
                    const px = cx + ux * L * s, py = top + uy * L * s;
                    c.lineWidth = 2;
                    c.beginPath(); c.moveTo(px - ex * E, py - ey * E); c.lineTo(px + ex * E, py + ey * E); c.stroke();
                }
                if (crow) {
                    const s = crow.at, px = cx + ux * L * s, py = top + uy * L * s;
                    c.fillStyle = "#1d1d1f";
                    c.beginPath(); c.ellipse(px, py - 8, 8, 6, 0, 0, Math.PI * 2); c.fill();
                    c.beginPath(); c.arc(px + 6, py - 14, 4, 0, Math.PI * 2); c.fill();
                    c.fillStyle = "#e8a23a"; c.beginPath(); c.moveTo(px + 9, py - 15); c.lineTo(px + 15, py - 13); c.lineTo(px + 9, py - 12); c.fill();
                }
            }
            function loop(now) {
                const dt = Math.min(0.05, (now - last) / 1000); last = now;
                if (state === "play") {
                    t += dt;
                    if (ch === 1 && t > nextGust && !gust) {                      // the wind pushes it
                        gust = { left: 0.7, push: (Math.random() < 0.5 ? -1 : 1) * rand(30, 45) };
                        nextGust = t + rand(2.6, 4);
                        say("শোঁ শোঁ বাতাস! অ্যান্টেনা ঘুরে গেল! 🌬️", true);
                        api.play("wind");
                    }
                    if (gust) { const k = Math.min(dt, gust.left); angle += gust.push * (k / 0.7); gust.left -= dt; if (gust.left <= 0) gust = null; }
                    if (ch === 2 && !crow && crows < 2 && t > 3 && lockT > 0.25 && Math.random() < 0.6 * dt * 4) {   // a crow lands just when it's nearly fine
                        crow = { at: rand(0.3, 0.9), left: 2.2 }; crows++;
                        angle += (Math.random() < 0.5 ? -1 : 1) * rand(55, 80);
                        say("কা কা! কাকটা বসে অ্যান্টেনা ঘুরিয়ে দিল! 🐦‍⬛", true);
                        api.play("whoosh");
                    }
                    if (crow && (crow.left -= dt) <= 0) crow = null;

                    const { q, echo } = signal();
                    if (q >= 0.82) lockT += dt; else lockT = Math.max(0, lockT - dt * 2);
                    talk(q, echo);
                    const blur = (1 - q) * 5;
                    pic.style.filter = `blur(${blur.toFixed(1)}px) saturate(${(0.3 + q * 0.9).toFixed(2)})`;
                    pic.style.opacity = (0.25 + q * 0.75).toFixed(2);
                    pic.style.transform = `translateX(${((1 - q) * (Math.random() * 8 - 4)).toFixed(1)}px)`;
                    ghost.style.opacity = echo ? 0.55 : (0.3 * (1 - q)).toFixed(2);
                    drawSnow(q);
                    if (noise) noise.setVolume(0.15 * (1 - q) + 0.005);
                    $("#anLock").textContent = lockT > 0.15 ? "●".repeat(Math.ceil(lockT / LOCK * 4)) : "";
                    $("#anTime").textContent = `⏱ ${bn(Math.max(0, Math.ceil(ROUND - t)))}`;
                    if (lockT >= LOCK) finishChannel(true);
                    else if (t >= ROUND) finishChannel(false);
                } else if (state === "pause") {
                    if (noise) noise.setVolume(0.0001);
                    snow.style.opacity = "0";
                    pic.style.filter = "none"; pic.style.opacity = "1"; pic.style.transform = "none"; ghost.style.opacity = "0";
                }
                drawAntenna();
                if (state !== "over") raf = requestAnimationFrame(loop);
            }
            antC._an = () => ({ angle, target, ch, tuned, state, q: signal().q });
            startChannel();
            raf = requestAnimationFrame(loop);
            return () => { state = "over"; cancelAnimationFrame(raf); clearTimeout(timer); if (noise) noise.stop(); };
        }
    };

    /* =====================================================
       Arcade মারামারি — a coin-op street brawler in the
       game shop. All characters and art drawn here.
    ===================================================== */
    GCP.GAMES.arcade = {
        id: "arcade", title: "Arcade মারামারি", icon: "🕹️",
        intro: "গেমের দোকানে মামার কাছ থেকে কয়েন কিনেছ, এক কয়েনে এক জান! রাস্তার মাস্তানরা দুই দিক থেকে আসবে। ◀ ▶ দিয়ে হাঁটো, 👊 ঘুষি, 🦘 লাফ। লাফ দিয়ে ঘুষি দিলে উড়ন্ত লাথি! ওদের মাথার উপর ‘!’ দেখলে বুঝবে মারতে আসছে। ৩টা স্টেজ, শেষে বস।",
        mount(stage, api) {
            const W = 360, H = 220, GROUND = 188, P = 3;
            stage.innerHTML = `
                <div class="ar-wrap">
                    <div class="ar-cab">
                        <div class="ar-marquee">রাস্তার রাজা</div>
                        <canvas id="arCanvas" class="ar-canvas"></canvas>
                        <div class="ar-start" id="arStart"><button class="d-btn gold" id="arCoin" type="button">🪙 কয়েন ঢোকাও</button><small>মামা: “৩টা কয়েন ১০ টাকা, বেশি সময় খেলবি না কিন্তু!”</small></div>
                    </div>
                    <p class="ar-back" id="arBack">পেছনে ভিড় করে দাঁড়িয়ে আছে এলাকার পোলাপান…</p>
                    <div class="ar-pad">
                        <div class="ar-dir"><button type="button" data-k="left">◀</button><button type="button" data-k="right">▶</button></div>
                        <div class="ar-act"><button type="button" data-k="jump">🦘<small>লাফ</small></button><button type="button" data-k="hit" class="hit">👊<small>ঘুষি</small></button></div>
                    </div>
                </div>`;
            const $ = (s) => stage.querySelector(s);
            const canvas = $("#arCanvas");
            const ctx = fitCanvas(canvas, W, H);
            const back = $("#arBack");

            /* street at night: drawn once */
            const bg = document.createElement("canvas");
            const b = fitCanvas(bg, W, H);
            (function paint() {
                let g = b.createLinearGradient(0, 0, 0, GROUND);
                g.addColorStop(0, "#1b1338"); g.addColorStop(1, "#43305e");
                b.fillStyle = g; b.fillRect(0, 0, W, GROUND);
                b.fillStyle = "#fff6c8"; for (let i = 0; i < 26; i++) b.fillRect((i * 53) % W, (i * 29) % 70, 2, 2);
                const shops = [["#5b4a6e", "চা"], ["#4a5d6e", "সেলুন"], ["#6e4a4a", "ভিডিও গেম"], ["#4f6a4c", "মুদি"], ["#5f5468", "টেইলার্স"]];
                shops.forEach(([c, name], i) => {
                    const x = i * 74 - 6, w = 70, top = 70 + (i % 2) * 10;
                    b.fillStyle = c; b.fillRect(x, top, w, GROUND - top);
                    b.fillStyle = "rgba(0,0,0,.25)"; for (let y = top + 26; y < GROUND - 6; y += 6) b.fillRect(x + 6, y, w - 12, 2);   // the shutter
                    b.fillStyle = i === 2 ? "#ff4d8d" : "#ffd36e"; b.fillRect(x + 6, top + 6, w - 12, 15);
                    b.fillStyle = "#2a1a2a"; b.font = "600 11px 'Hind Siliguri', sans-serif"; b.textAlign = "center"; b.fillText(name, x + w / 2, top + 17);
                });
                b.fillStyle = "#3a3340"; b.fillRect(0, GROUND, W, H - GROUND);
                b.fillStyle = "#4d4554"; for (let x = 0; x < W; x += 30) b.fillRect(x, GROUND + 14, 18, 3);
                b.fillStyle = "#2a2430"; b.fillRect(0, GROUND, W, 3);
            })();

            const PAL = {
                hero: { skin: "#e0a370", hair: "#1c1410", band: "#e53935", top: "#2b6fd6", pants: "#2a2a36", shoe: "#f2f2f2" },
                punk: { skin: "#c98f5e", hair: "#3ddc84", band: null, top: "#f08a24", pants: "#4a3b2a", shoe: "#222" },
                punk2: { skin: "#b97f50", hair: "#7a3fe0", band: null, top: "#c7334a", pants: "#2f3b4a", shoe: "#222" },
                boss: { skin: "#a8744a", hair: "#111", band: "#ffd23f", top: "#2e2e2e", pants: "#5a2020", shoe: "#111" }
            };
            /* a chunky pixel fighter, drawn from rectangles (feet at 0,0, facing right) */
            function fighter(e, pal, big) {
                const s = big ? 1.35 : 1;
                ctx.save();
                ctx.translate(Math.round(e.x), Math.round(GROUND + e.y));
                ctx.scale(e.face * s, s);
                if (e.flash && Math.floor(e.flash * 20) % 2) ctx.globalAlpha = 0.4;
                if (e.state === "down") { ctx.rotate(-Math.PI / 2 * Math.min(1, e.t * 4)); }
                const r = (x, y, w, h, c) => { if (!c) return; ctx.fillStyle = c; ctx.fillRect(x * P, y * P, w * P, h * P); };
                const walk = e.state === "walk" || e.moving ? Math.floor(e.anim * 8) % 2 : 0;
                const air = e.y < -2;
                // legs
                if (air) { r(-3, -6, 3, 4, pal.pants); r(1, -5, 4, 3, pal.pants); r(5, -5, 2, 2, pal.shoe); r(-3, -2, 3, 1, pal.shoe); }
                else { r(-3 + walk, -6, 3, 5, pal.pants); r(1 - walk, -6, 3, 5, pal.pants); r(-3 + walk, -1, 3, 1, pal.shoe); r(1 - walk, -1, 3, 1, pal.shoe); }
                // body
                r(-3, -13, 7, 7, pal.top);
                r(-3, -7, 7, 1, "rgba(0,0,0,.25)");
                // head
                r(-2, -18, 5, 5, pal.skin);
                r(-2, -19, 5, 2, pal.hair);
                if (pal.hair === PAL.punk.hair || pal.hair === PAL.punk2.hair) r(-1, -21, 3, 2, pal.hair);   // mohawk
                r(-3, -18, 1, 2, pal.hair);
                if (pal.band) { r(-2, -17, 5, 1, pal.band); r(-4, -17, 2, 1, pal.band); r(-5, -16, 1, 1, pal.band); }
                r(2, -16, 1, 1, "#111");                                      // eye
                if (e.state === "hurt") r(1, -14, 2, 1, "#111");               // ouch mouth
                // arms
                const punching = e.punch > 0 || e.state === "hit";
                if (air && e.kick > 0) { r(4, -6, 6, 2, pal.pants); r(10, -6, 2, 2, pal.shoe); r(-4, -12, 2, 4, pal.skin); }
                else if (punching) { r(3, -12, 7, 2, pal.skin); r(10, -12, 2, 2, e.up ? "#ffd23f" : pal.skin); r(-4, -12, 2, 4, pal.skin); }
                else if (e.state === "wind") { r(-6, -13, 3, 2, pal.skin); r(3, -12, 2, 4, pal.skin); }
                else { r(3, -12, 2, 5, pal.skin); r(-4, -12, 2, 5, pal.skin); }
                ctx.restore();
                if (e.state === "wind") {                                         // the warning
                    ctx.fillStyle = Math.floor(e.t * 12) % 2 ? "#ffe14a" : "#ff5a3c";
                    ctx.font = "800 18px sans-serif"; ctx.textAlign = "center";
                    ctx.fillText("!", e.x, GROUND + e.y - 21 * P * (big ? 1.35 : 1) - 4);
                }
            }

            const keys = { left: false, right: false };
            const hero = { x: W / 2, y: 0, vy: 0, face: 1, hp: 8, punch: 0, kick: 0, up: false, combo: 0, comboT: 0, hurt: 0, flash: 0, anim: 0, moving: false, state: "idle" };
            const WAVES = [
                { n: 4, hp: 2, max: 2, speed: [38, 48] },
                { n: 6, hp: 3, max: 3, speed: [44, 56] },
                { n: 3, hp: 3, max: 2, speed: [46, 58], boss: true }
            ];
            let wave = 0, spawned = 0, beaten = 0, enemies = [], credits = 3, pops = [], state = "coin", raf = 0, last = 0, timer = 0, side = 1, bossOut = false, talkAt = 0, lostCredits = 0;

            function hud() {
                ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(6, 6, 104, 14);
                ctx.fillStyle = "#e53935"; ctx.fillRect(8, 8, 100, 10);
                ctx.fillStyle = "#ffd23f"; ctx.fillRect(8, 8, 100 * hero.hp / 8, 10);
                ctx.fillStyle = "#fff"; ctx.font = "600 12px 'Hind Siliguri', sans-serif"; ctx.textAlign = "left";
                ctx.fillText("🪙".repeat(credits), 116, 18);
                ctx.textAlign = "right"; ctx.fillText(`স্টেজ ${bn(wave + 1)}/৩`, W - 8, 18);
                const boss = enemies.find((e) => e.boss && e.state !== "down");
                if (boss) {
                    ctx.fillStyle = "rgba(0,0,0,.45)"; ctx.fillRect(W - 128, 24, 120, 10);
                    ctx.fillStyle = "#b14cff"; ctx.fillRect(W - 127, 25, 118 * boss.hp / boss.max, 8);
                    ctx.fillStyle = "#fff"; ctx.textAlign = "right"; ctx.fillText("বস: কালু ভাই", W - 8, 46);
                }
            }
            function banner(text, sub) {
                ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(0, 76, W, 56);
                ctx.fillStyle = "#ffe14a"; ctx.font = "800 26px 'Hind Siliguri', sans-serif"; ctx.textAlign = "center";
                ctx.fillText(text, W / 2, 108);
                if (sub) { ctx.fillStyle = "#fff"; ctx.font = "600 13px 'Hind Siliguri', sans-serif"; ctx.fillText(sub, W / 2, 126); }
            }
            let bannerText = null;

            function spawn() {
                const w = WAVES[wave];
                const alive = enemies.filter((e) => e.state !== "down").length;
                if (w.boss && !bossOut && spawned >= 1) {
                    bossOut = true;
                    side = -side;
                    enemies.push({ boss: true, x: side > 0 ? W + 30 : -30, y: 0, face: -side, hp: 14, max: 14, state: "walk", t: 0, anim: 0, speed: 34, cool: 0, flash: 0 });
                    say("“ওই! আমার এলাকায় কে মাস্তানি করে?!” — কালু ভাই");
                    return;
                }
                if (spawned >= w.n || alive >= w.max) return;
                side = -side;
                spawned++;
                enemies.push({ x: side > 0 ? W + 16 : -16, y: 0, face: -side, hp: w.hp, max: w.hp, state: "walk", t: 0, anim: Math.random(), speed: rand(...w.speed), cool: rand(0, 0.6), flash: 0, pal: Math.random() < 0.5 ? PAL.punk : PAL.punk2 });
            }
            function say(text) { back.textContent = text; talkAt = performance.now(); }
            function crowd() {
                if (performance.now() - talkAt < 3800) return;
                say(pick(["পেছন থেকে বড় ভাই: “জাম্প দিয়া লাথি মার!”", "এক পিচ্চি: “ভাইয়া, আমারে একবার খেলতে দিবেন?”", "পেছন থেকে: “বাম দিকে! বাম দিকে আসতেছে!”", "মামা: “জোরে বাটন টিপবি না, ভাইঙ্গা যাইবো!”", "কে যেন: “তিন ঘুষি একসাথে দে, আপারকাট হইবো!”"]));
            }
            function hit(e, dmg, kb) {
                e.hp -= dmg; e.state = "hurt"; e.t = 0; e.flash = 0.25;
                e.x += kb * (e.boss ? 0.5 : 1);
                pops.push({ x: e.x, y: GROUND - 50, t: 0, text: dmg > 1 ? "ধুম!" : pick(["ঠাস!", "ধাম!", "পাও!"]) });
                api.play("batHit");
                if (navigator.vibrate) navigator.vibrate(12);
                if (e.hp <= 0) { e.state = "down"; e.t = 0; e.vx = kb * 4; beaten++; api.play("crunch"); }
            }
            function attack() {
                if (state !== "fight" || hero.hurt > 0) return;
                if (hero.y < -2) { if (hero.kick <= 0) { hero.kick = 0.35; api.play("whoosh"); } return; }
                if (hero.punch > 0.06) return;
                hero.combo = hero.comboT > 0 ? hero.combo + 1 : 1;
                hero.comboT = 0.45;
                hero.up = hero.combo >= 3;
                hero.punch = hero.up ? 0.28 : 0.16;
                api.play("whoosh");
                const reach = hero.up ? 34 : 30;
                const target = enemies.filter((e) => e.state !== "down" && Math.sign(e.x - hero.x) === hero.face && Math.abs(e.x - hero.x) < reach + (e.boss ? 8 : 0))
                    .sort((a, c) => Math.abs(a.x - hero.x) - Math.abs(c.x - hero.x))[0];
                if (target) { hit(target, hero.up ? 2 : 1, hero.face * (hero.up ? 30 : 12)); if (hero.up) { hero.combo = 0; pops[pops.length - 1].text = "আপারকাট!"; } }
            }
            function jump() { if (state === "fight" && hero.y >= 0 && hero.hurt <= 0) { hero.vy = -290; api.play("tick"); } }

            function step(dt) {
                hero.anim += dt; hero.comboT -= dt; hero.punch -= dt; hero.hurt -= dt; hero.flash = Math.max(0, hero.flash - dt);
                if (hero.comboT <= 0) hero.combo = 0;
                hero.moving = false;
                if (hero.hurt <= 0) {
                    const dir = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
                    if (dir) { hero.x += dir * 96 * dt; hero.face = dir; hero.moving = hero.y >= 0; }
                }
                hero.x = clamp(hero.x, 14, W - 14);
                if (hero.y < 0 || hero.vy < 0) {
                    hero.vy += 860 * dt; hero.y += hero.vy * dt;
                    if (hero.y >= 0) { hero.y = 0; hero.vy = 0; hero.kick = 0; }
                }
                if (hero.kick > 0) {
                    hero.kick -= dt;
                    enemies.forEach((e) => {
                        if (e.state === "down" || e.kicked) return;
                        if (Math.sign(e.x - hero.x) === hero.face && Math.abs(e.x - hero.x) < 36 + (e.boss ? 8 : 0)) { e.kicked = true; hit(e, 2, hero.face * 26); pops[pops.length - 1].text = "উড়ন্ত লাথি!"; }
                    });
                    if (hero.kick <= 0) enemies.forEach((e) => { e.kicked = false; });
                }

                enemies.forEach((e) => {
                    e.t += dt; e.anim += dt; e.flash = Math.max(0, e.flash - dt); e.cool -= dt;
                    const dx = hero.x - e.x, dist = Math.abs(dx);
                    if (e.state === "down") { e.x += (e.vx || 0) * dt * 10; e.vx *= 0.9; return; }
                    if (e.state === "hurt") { if (e.t > 0.32) { e.state = "walk"; e.t = 0; e.cool = Math.max(e.cool, 0.3); } return; }
                    e.face = Math.sign(dx) || e.face;
                    const range = e.boss ? 38 : 30;
                    if (e.state === "walk") {
                        if (dist > range - 4) {
                            let nx = e.x + Math.sign(dx) * e.speed * dt;
                            const blocked = enemies.some((o) => o !== e && o.state !== "down" && Math.sign(o.x - e.x) === Math.sign(dx) && Math.abs(o.x - nx) < 20 && Math.abs(hero.x - o.x) < dist);
                            if (!blocked) e.x = nx;
                        }
                        if (dist < range + 2 && e.cool <= 0) { e.state = "wind"; e.t = 0; }
                    } else if (e.state === "wind") {
                        if (e.t > (e.boss ? 0.55 : 0.5)) {
                            e.state = "hit"; e.t = 0;
                            if (dist < range + 8 && hero.y > -16 && hero.hurt <= 0 && hero.flash <= 0) {
                                hero.hp -= e.boss ? 2 : 1; hero.hurt = 0.35; hero.flash = 1;
                                hero.x = clamp(hero.x + Math.sign(dx || 1) * 16, 14, W - 14);   // knocked back
                                api.play("buzz");
                                pops.push({ x: hero.x, y: GROUND - 54, t: 0, text: "উফ!" });
                                if (hero.hp <= 0) loseCredit();
                            }
                        }
                    } else if (e.state === "hit") {
                        if (e.t > 0.22) { e.state = "walk"; e.t = 0; e.cool = e.boss ? rand(0.5, 0.9) : rand(0.8, 1.4); e.x -= Math.sign(dx) * 10; }
                    }
                });
                enemies = enemies.filter((e) => !(e.state === "down" && e.t > 1.1));
                pops.forEach((p) => { p.t += dt; }); pops = pops.filter((p) => p.t < 0.7);

                const w = WAVES[wave];
                if (Math.random() < dt * 1.6) spawn();
                const bossDone = !w.boss || (bossOut && !enemies.some((e) => e.boss));
                if (spawned >= w.n && bossDone && enemies.length === 0) clearWave();
                crowd();
            }
            function loseCredit() {
                credits--; lostCredits++;
                if (credits <= 0) {
                    state = "end"; bannerText = ["GAME OVER", "কয়েন শেষ! 😭"];
                    api.play("powerCut");
                    timer = setTimeout(() => finish(), 1700);
                    return;
                }
                hero.hp = 8; hero.flash = 1.5;
                bannerText = ["আরেকটা কয়েন! 🪙", `আর ${bn(credits)}টা কয়েন বাকি`];
                api.play("coins");
                say("মামা: “আবার কয়েন? পড়াশোনা নাই?” 😂");
                clearTimeout(timer); timer = setTimeout(() => { bannerText = null; }, 1200);
            }
            function clearWave() {
                wave++;
                if (wave >= WAVES.length) {
                    state = "end"; bannerText = ["তুমি জিতেছ! 🏆", "পেছনের সবাই হাততালি দিচ্ছে"];
                    api.play("cheer");
                    say("সবাই: “উরে বাবা! পুরা গেম এক কয়েনে প্রায়!” 👏");
                    timer = setTimeout(() => finish(), 2000);
                    return;
                }
                state = "between"; spawned = 0; bossOut = false;
                bannerText = [`স্টেজ ${bn(wave + 1)}`, wave === 2 ? "সাবধান! বস আসছে…" : "সামনে এগোও →"];
                api.play("xpChime");
                timer = setTimeout(() => { bannerText = null; state = "fight"; }, 1500);
            }
            function finish() {
                state = "over";
                const cleared = Math.min(wave, 3);
                const left = cleared >= 3 ? credits : 0;
                const value = cleared * 3 + left;                 // more coins left over = a better run
                api.done({
                    value,
                    label: cleared >= 3 ? `৩টা স্টেজই পার! বস কালু ভাই কুপোকাত (${bn(lostCredits + 1)} কয়েনে)` : cleared ? `${bn(cleared)}টা স্টেজ পার করেছি` : "প্রথম স্টেজেই কয়েন শেষ 😅",
                    medal: K().medalFor(value, [6, 10, 11]),
                    title: cleared >= 3 && lostCredits === 0 ? "গেমের দোকানের হাই-স্কোর 👑" : ""
                });
            }
            function draw() {
                ctx.drawImage(bg, 0, 0, W, H);
                const all = enemies.slice().sort((a, c) => (a.state === "down") - (c.state === "down"));
                all.forEach((e) => {
                    ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(e.x, GROUND + 2, e.boss ? 18 : 13, 3, 0, 0, Math.PI * 2); ctx.fill();
                    fighter(e, e.boss ? PAL.boss : e.pal, e.boss);
                });
                ctx.fillStyle = "rgba(0,0,0,.3)"; ctx.beginPath(); ctx.ellipse(hero.x, GROUND + 2, 13, 3, 0, 0, Math.PI * 2); ctx.fill();
                fighter({ ...hero, state: hero.hurt > 0 ? "hurt" : hero.punch > 0 ? "hit" : "idle", t: 0 }, PAL.hero, false);
                pops.forEach((p) => {
                    ctx.globalAlpha = 1 - p.t / 0.7;
                    ctx.fillStyle = "#fff"; ctx.strokeStyle = "#000"; ctx.lineWidth = 3;
                    ctx.font = "800 15px 'Hind Siliguri', sans-serif"; ctx.textAlign = "center";
                    ctx.strokeText(p.text, p.x, p.y - p.t * 30); ctx.fillText(p.text, p.x, p.y - p.t * 30);
                    ctx.globalAlpha = 1;
                });
                hud();
                if (bannerText) banner(bannerText[0], bannerText[1]);
                if (state === "coin") { ctx.fillStyle = "#ffe14a"; ctx.font = "800 26px 'Hind Siliguri', sans-serif"; ctx.textAlign = "center"; ctx.fillText("INSERT COIN", W / 2, 80); }
            }
            function loop(now) {
                const dt = Math.min(0.04, (now - (last || now)) / 1000); last = now;
                if (state === "fight") step(dt);
                else if (state === "between" || state === "end") { pops.forEach((p) => { p.t += dt; }); pops = pops.filter((p) => p.t < 0.7); enemies.forEach((e) => { e.t += dt; }); enemies = enemies.filter((e) => !(e.state === "down" && e.t > 1.1)); }
                draw();
                if (state !== "over") raf = requestAnimationFrame(loop);
            }

            $("#arCoin").addEventListener("click", () => {
                $("#arStart").classList.add("gone");
                api.play("coins");
                setTimeout(() => api.play("chiptune"), 250);
                state = "between"; bannerText = ["স্টেজ ১", "শুরু! 👊"];
                timer = setTimeout(() => { bannerText = null; state = "fight"; }, 1300);
            });
            /* on-screen pad: hold the arrows, tap the actions */
            stage.querySelectorAll(".ar-pad button").forEach((btn) => {
                const k = btn.dataset.k;
                const down = (e) => {
                    e.preventDefault(); btn.classList.add("on");
                    if (k === "left" || k === "right") keys[k] = true;
                    else if (k === "jump") jump(); else attack();
                };
                const upF = () => { btn.classList.remove("on"); if (k === "left" || k === "right") keys[k] = false; };
                btn.addEventListener("pointerdown", down);
                btn.addEventListener("pointerup", upF);
                btn.addEventListener("pointercancel", upF);
                btn.addEventListener("pointerleave", upF);
                btn.addEventListener("contextmenu", (e) => e.preventDefault());
            });
            const kd = (e) => {
                if (e.repeat && !["ArrowLeft", "ArrowRight"].includes(e.key)) return;
                if (e.key === "ArrowLeft") keys.left = true;
                else if (e.key === "ArrowRight") keys.right = true;
                else if (e.key === "ArrowUp" || e.key === " ") jump();
                else if (["z", "x", "Z", "X", "Enter"].includes(e.key)) attack();
                else return;
                e.preventDefault();
            };
            const ku = (e) => { if (e.key === "ArrowLeft") keys.left = false; if (e.key === "ArrowRight") keys.right = false; };
            window.addEventListener("keydown", kd);
            window.addEventListener("keyup", ku);

            canvas._ar = () => ({ state, wave, hero: { x: hero.x, hp: hero.hp, face: hero.face }, credits, enemies: enemies.map((e) => ({ x: e.x, state: e.state, boss: !!e.boss, hp: e.hp })), keys, attack, jump });
            raf = requestAnimationFrame(loop);
            return () => { state = "over"; cancelAnimationFrame(raf); clearTimeout(timer); window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku); };
        }
    };

    /* =====================================================
       দুপুরে পালাও — Ammu is having her afternoon nap.
       Sneak to the door while she snores; freeze when she stirs.
    ===================================================== */
    GCP.GAMES.dupur = {
        id: "dupur", title: "দুপুরে পালাও", icon: "😴",
        intro: "দুপুর ২টা। আম্মু জোর করে পাশে শুইয়ে রেখেছে, “ঘুমা! বিকালে খেলতে যাবি।” কিন্তু মাঠে সবাই অপেক্ষা করছে! আম্মুর নাক ডাকলে বোতাম চেপে ধরে পা টিপে টিপে দরজার দিকে এগোও। নাক ডাকা থামলেই আঙুল সরিয়ে স্থির! মেঝের ক্যাঁচক্যাঁচে তক্তাটায় সাবধান। দরজায় পৌঁছে ছিটকিনি খুলতে হবে। ৩ বার সুযোগ।",
        mount(stage, api) {
            const START = 16, BOARD = [45, 58], DOOR = 86;
            stage.innerHTML = `
                <div class="dp-wrap">
                    <div class="dp-top"><span id="dpTries">❤️❤️❤️</span><b id="dpState">আম্মু ঘুমাচ্ছে 😴</b></div>
                    <div class="dp-room" id="dpRoom">
                        <div class="dp-window"><i></i></div>
                        <div class="dp-fan"><i></i></div>
                        <div class="dp-clock">২:১০</div>
                        <div class="dp-bed"><span class="dp-pillow"></span><span class="dp-mom" id="dpMom">😴</span><span class="dp-kantha"></span><span class="dp-zz" id="dpZz">z z z</span></div>
                        <div class="dp-board"><small>ক্যাঁচ</small></div>
                        <div class="dp-door" id="dpDoor"><span class="dp-latch" id="dpLatch"></span><span class="dp-sun"></span></div>
                        <span class="dp-me" id="dpMe">🧒</span>
                        <div class="dp-bubble" id="dpBubble"></div>
                    </div>
                    <p class="dp-msg" id="dpMsg">আম্মুর নাক ডাকলে এগোও, থামলেই থামো!</p>
                    <button class="d-btn gold dp-go" id="dpGo" type="button">🤫 পা টিপে টিপে <small>(চেপে ধরো)</small></button>
                </div>`;
            const $ = (s) => stage.querySelector(s);
            const room = $("#dpRoom"), me = $("#dpMe"), mom = $("#dpMom"), zz = $("#dpZz"), bubble = $("#dpBubble"), msg = $("#dpMsg"), go = $("#dpGo");

            let pos = START, tries = 3, latch = 0, holding = false, momState = "sleep", stateLeft = rand(2.6, 4), awakeFor = 0, creakT = 0;
            let raf = 0, last = performance.now(), over = false, frozen = false, timer = 0, cycles = 0, bubbleT = 0;
            const snore = sfxLoop("snore", 0.55);
            const fan = sfxLoop("fan", 0.2);

            function setMom(s, dur) {
                momState = s; stateLeft = dur;
                room.dataset.mom = s;
                if (s === "sleep") {
                    mom.textContent = "😴"; zz.style.opacity = "1";
                    $("#dpState").textContent = "আম্মু ঘুমাচ্ছে 😴";
                    if (snore) snore.setVolume(0.55);
                    if (Math.random() < 0.25 && cycles > 0) pop(pick(["“…ভাত খাইছস?…” (ঘুমের মধ্যে)", "“…চুলা বন্ধ করছি তো?…”", "“…হুমম…”"]), 1.6);
                } else if (s === "stir") {
                    mom.textContent = "😪"; zz.style.opacity = "0";
                    $("#dpState").textContent = "নড়ে উঠেছে! থামো! ✋";
                    if (snore) snore.setVolume(0.0001);
                    pop("উঁহ…", 0.8);
                    api.play("tick");
                } else if (s === "awake") {
                    mom.textContent = "👀"; awakeFor = 0;
                    $("#dpState").textContent = "চোখ খুলেছে! নড়বে না! 👀";
                }
            }
            function pop(text, sec) { bubble.textContent = text; bubble.classList.add("on"); bubbleT = sec; }
            function place() {
                me.style.left = pos + "%";
                me.classList.toggle("walk", holding && !frozen);
            }
            function caught() {
                frozen = true; holding = false; go.classList.remove("on");
                tries--;
                mom.textContent = "😠";
                pop(pick(["“কোথায় যাস?! চুপচাপ শুয়ে থাক!” 😠", "“এই রোদে কোথায় যাওয়া হচ্ছে?!”", "“ঘুমা বলছি! নাইলে বিকালেও যাওয়া বন্ধ!”"]), 1.8);
                api.play("buzz");
                if (navigator.vibrate) navigator.vibrate([30, 40, 30]);
                $("#dpTries").textContent = "❤️".repeat(tries) + "🖤".repeat(3 - tries);
                msg.textContent = tries ? "ধরা খেয়ে গেলে! আবার বিছানায়… 😩" : "আজকে আর হলো না… 😴";
                timer = setTimeout(() => {
                    if (!tries) return finish(false);
                    pos = START; latch = 0; frozen = false; updateLatch();
                    msg.textContent = "আম্মু আবার ঘুমিয়ে পড়ছে… আবার চেষ্টা করো";
                    setMom("sleep", rand(2.2, 3.4));
                    place();
                }, 1900);
            }
            function updateLatch() {
                $("#dpLatch").style.transform = `translateY(${latch * 6}px)`;
                const atDoor = pos >= DOOR;
                go.innerHTML = atDoor ? `🔓 ছিটকিনি খোলো <small>(আস্তে ৩ বার চাপো · ${bn(latch)}/৩)</small>` : `🤫 পা টিপে টিপে <small>(চেপে ধরো)</small>`;
            }
            function escaped() {
                over = true; frozen = true;
                room.classList.add("out");
                msg.textContent = "দরজা খুলে এক দৌড়ে মাঠে! ☀️ সবাই অপেক্ষা করছিল!";
                if (snore) snore.stop(0.4);
                api.play("kidsCheer");
                timer = setTimeout(() => finish(true), 1800);
            }
            function finish(ok) {
                over = true;
                api.done(ok ? {
                    value: tries,
                    label: tries === 3 ? "একবারও ধরা না খেয়ে দুপুরে পালিয়েছি 🤫" : `দুপুরে পালিয়েছি (${bn(3 - tries)} বার ধরা খেয়ে)`,
                    medal: K().medalFor(tries, [1, 2, 3]),
                    title: tries === 3 ? "দুপুরের নিনজা 🥷" : ""
                } : { value: 0, label: "দুপুরে পালাতে গিয়ে আম্মুর কাছে ধরা 😴", medal: "" });
            }

            /* hold to walk; at the door, tap to slide the latch */
            const down = (e) => {
                e.preventDefault();
                if (over || frozen) return;
                if (pos >= DOOR) {
                    go.classList.add("on");
                    if (momState === "awake") return caught();
                    latch++;
                    api.play("tick");
                    stateLeft -= 0.5;                                             // the latch is noisy
                    updateLatch();
                    if (latch >= 3) escaped();
                    return;
                }
                holding = true; go.classList.add("on");
            };
            const up = () => { holding = false; go.classList.remove("on"); };
            go.addEventListener("pointerdown", down);
            go.addEventListener("pointerup", up);
            go.addEventListener("pointercancel", up);
            go.addEventListener("pointerleave", up);
            go.addEventListener("contextmenu", (e) => e.preventDefault());
            const kd = (e) => { if (e.key === " " && !e.repeat) down(e); };
            const ku = (e) => { if (e.key === " ") up(); };
            window.addEventListener("keydown", kd);
            window.addEventListener("keyup", ku);

            function loop(now) {
                const dt = Math.min(0.05, (now - last) / 1000); last = now;
                if (bubbleT > 0) { bubbleT -= dt; if (bubbleT <= 0) bubble.classList.remove("on"); }
                if (!over && !frozen) {
                    stateLeft -= dt;
                    if (stateLeft <= 0) {
                        if (momState === "sleep") setMom("stir", rand(0.75, 1));
                        else if (momState === "stir") {
                            if (Math.random() < 0.28) setMom("sleep", rand(1.6, 2.8));          // false alarm: back to snoring
                            else setMom("awake", rand(1.3, 2.1));
                        } else { cycles++; setMom("sleep", rand(2, 3.8) - Math.min(0.8, cycles * 0.1)); }
                    }
                    const moving = holding && pos < DOOR;
                    if (momState === "awake") {
                        awakeFor += dt;
                        if (moving && awakeFor > 0.14) { caught(); }
                    }
                    if (moving && !frozen) {
                        pos = Math.min(DOOR, pos + 12 * dt);
                        if (pos > BOARD[0] && pos < BOARD[1]) {
                            creakT -= dt;
                            if (creakT <= 0) {
                                creakT = 0.55;
                                api.play("almirah");
                                pop("ক্যাঁচ!", 0.5);
                                if (momState === "sleep") stateLeft -= 0.7;               // the board wakes her sooner
                            }
                        }
                        if (pos >= DOOR) { holding = false; go.classList.remove("on"); updateLatch(); msg.textContent = "দরজায় পৌঁছে গেছ! এবার আস্তে আস্তে ছিটকিনি… আম্মু ঘুমালে চাপো"; }
                    }
                    place();
                }
                if (!over) raf = requestAnimationFrame(loop);
            }
            room._dp = () => ({ pos, tries, latch, momState, frozen, over });
            place(); updateLatch(); setMom("sleep", rand(2.6, 4));
            raf = requestAnimationFrame(loop);
            return () => {
                over = true; cancelAnimationFrame(raf); clearTimeout(timer);
                window.removeEventListener("keydown", kd); window.removeEventListener("keyup", ku);
                if (snore) snore.stop(0.3); if (fan) fan.stop(0.3);
            };
        }
    };
})();
