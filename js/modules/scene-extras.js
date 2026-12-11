/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   SCENE EXTRAS — small moments inside the places
   1. লোডশেডিং: the lights go out as you arrive
   2. সাইবার ক্যাফে: the hourly meter runs, then the bill
   3. মেমোরি কার্ডের দোকান: "১X, ২X না ৩X?"
   4. মাঠের পুরোনো খেলা: a 3-second picture of how we played
   day.js calls: arrive(place, el, api) and scene(place, el, api)
   api = { play, journey, save }
========================================== */

window.GCP = window.GCP || {};

GCP.EXTRAS = (function () {

    const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    const reduced = () => window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    const pick = (a) => a[Math.floor(Math.random() * a.length)];

    function age() {
        const p = (GCP.storage && GCP.storage.getProfile()) || {};
        const by = Number(p.birthYear) || (p.dateOfBirth ? Number(String(p.dateOfBirth).slice(0, 4)) : 0);
        return by ? new Date().getFullYear() - by : 0;
    }
    function modal(html, cls) {
        const m = document.createElement("div");
        m.className = "x-modal " + (cls || "");
        m.innerHTML = `<div class="x-card">${html}</div>`;
        document.body.appendChild(m);
        requestAnimationFrame(() => m.classList.add("in"));
        m.close = () => { m.classList.remove("in"); setTimeout(() => m.remove(), 260); };
        return m;
    }

    /* =====================================================
       1. লোডশেডিং — the light, the fan, the TV… টুক!
    ===================================================== */
    function blackout(place, el, api) {
        if (reduced()) { api.play(place.entry.sound); return; }
        const o = document.createElement("div");
        o.className = "x-blackout";
        o.innerHTML = `
            <div class="xb-room">
                <span class="xb-wire"></span><span class="xb-bulb"></span>
                <span class="xb-fan"><i></i></span>
                <div class="xb-tv"><span>রাত ৮টার নাটক চলছে…</span></div>
            </div>
            <b class="xb-tuk">টুক!</b>
            <div class="xb-shouts"></div>
            <div class="xb-lamp"><span>🏮</span></div>
            <button class="xb-skip" type="button">এগোও →</button>`;
        document.body.appendChild(o);
        const lines = ["কারেন্ট গেছে!", "যাহ! নাটকটা শেষ হলো না!", "আম্মু, মোমবাতি কই?", "ওই! চল মাঠে!", "আবার গেল?!", "হারিকেনটা জ্বালাও!"];
        const timers = [];
        const at = (ms, fn) => timers.push(setTimeout(fn, ms));
        let ended = false;
        const end = () => {
            if (ended) return;
            ended = true;
            timers.forEach(clearTimeout);
            o.classList.add("gone");
            setTimeout(() => o.remove(), 600);
        };
        at(1000, () => { o.classList.add("off"); api.play(place.entry.sound); if (navigator.vibrate) navigator.vibrate(40); });
        lines.slice(0, 5).forEach((t, i) => at(1500 + i * 300, () => {
            const s = document.createElement("span");
            s.textContent = t;
            s.style.left = (8 + ((i * 37) % 62)) + "%";
            s.style.top = (14 + ((i * 23) % 56)) + "%";
            o.querySelector(".xb-shouts").appendChild(s);
        }));
        at(3300, () => { o.classList.add("lamp"); api.play("matchStrike"); });
        at(4500, end);
        o.querySelector(".xb-skip").onclick = end;
        o.addEventListener("click", (e) => { if (o.classList.contains("off") && !e.target.closest(".xb-skip")) end(); });
    }

    /* =====================================================
       2. সাইবার ক্যাফে — ঘণ্টায় ২০ টাকা, the meter is running
    ===================================================== */
    function cyberCafe(place, el, api) {
        const head = el.querySelector(".d-scene-head");
        const meter = document.createElement("div");
        meter.className = "x-meter";
        meter.innerHTML = `<span class="xm-led">⏱ <b id="xmTime">০:০০</b></span><span class="xm-led">৳ <b id="xmTk">০</b></span><small>ঘণ্টায় ২০ টাকা · মিটার চলছে</small>`;
        head.appendChild(meter);
        const t0 = performance.now();
        let extra = 0;
        const minutes = () => Math.round((performance.now() - t0) / 1000) + extra;    // one second here = one minute there
        const taka = (m) => Math.ceil((m / 60) * 20);
        const tick = () => {
            if (!document.body.contains(meter)) return clearInterval(iv);
            const m = minutes();
            meter.querySelector("#xmTime").textContent = `${bn(Math.floor(m / 60))}:${bn(String(m % 60).padStart(2, "0"))}`;
            meter.querySelector("#xmTk").textContent = bn(taka(m));
        };
        const iv = setInterval(tick, 500);
        tick();
        const on = (id) => { const b = el.querySelector(`.d-sticker[data-id="${id}"]`); return b && b.classList.contains("on"); };

        return {
            touch(id, isOn) { extra += isOn ? 7 : -7; extra = Math.max(0, extra); tick(); meter.classList.remove("bump"); void meter.offsetWidth; meter.classList.add("bump"); },
            beforeNext(go) {
                clearInterval(iv);
                const m = Math.max(1, minutes());
                const tk = Math.max(1, taka(m));
                const pay = tk % 5 ? Math.ceil(tk / 5) * 5 : tk;
                const n = el.querySelectorAll(".d-sticker.on").length;
                let lines = [`“${bn(m)} মিনিট হইছে, ${bn(tk)} টাকা।”`];
                if (pay !== tk) lines.push(`“ভাংতি নাই, ${bn(pay)} টাকাই দেন 😏”`);
                if (on("I09") || on("I10")) lines.push("“আর chat-এর history মুইছা যাইয়েন, পরে আরেকজন বসবে!”");
                else if (on("I13")) lines.push("“মোস্তফা গেমের কয়েনের টাকা কিন্তু আলাদা!”");
                if (!n) lines = ["“কিছুই তো করলেন না! খালি বসে থাকারও টাকা লাগে 😑”", `“${bn(tk)} টাকা দেন।”`];
                const mo = modal(`
                    <div class="xc-bill">
                        <span class="xc-man">🧔</span>
                        <div class="xc-slip"><b>সাইবার ক্যাফে</b><span>সময়: ${bn(m)} মিনিট</span><span>বিল: ৳${bn(tk)}</span></div>
                    </div>
                    <p class="x-say">ক্যাফের মামা: ${lines.join(" ")}</p>
                    <button class="d-btn gold" type="button" id="xcPay">💵 ${bn(pay)} টাকা দিয়ে বের হলাম →</button>`, "x-cafe");
                api.play("cassette");
                mo.querySelector("#xcPay").onclick = () => { api.play("coins"); mo.close(); go(); };
            }
        };
    }

    /* =====================================================
       3. মেমোরি কার্ডের দোকান — the shopkeeper winks
       Only a joke: nothing explicit is ever shown or written.
       Under 18 (by birth year) the X question never comes.
    ===================================================== */
    function memoryCardShop(api) {
        const grown = age() >= 18;
        const mo = modal(`
            <div class="xs-shop">
                <span class="xs-man" id="xsMan">🧔</span>
                <div class="xs-desk"><span class="xs-pc">🖥️</span><span class="xs-card" id="xsCard">💾</span></div>
            </div>
            <p class="x-say" id="xsSay">দোকানদার: “মেমোরি কার্ড? দেন দেখি… ৫১২ MB। কী ভরবেন?”</p>
            <div class="xs-opts" id="xsOpts"></div>`, "x-shopm");
        const $ = (s) => mo.querySelector(s);
        const say = (t) => { $("#xsSay").textContent = t; };
        const options = (list) => {
            $("#xsOpts").innerHTML = list.map(([k, label]) => `<button class="xs-opt${k.endsWith("x") ? " x" : ""}" type="button" data-k="${k}">${label}</button>`).join("");
        };
        const RESP = {
            gaan: ["🙂", "“এই নেন, ১৫০টা গান ভরে দিলাম: ব্যান্ডের গান, হিন্দি, সব আছে। ২০ টাকা।”"],
            "1x": ["😏", "“হুমম… ‘গরম’ গানের ভিডিও। আব্বুর ফোনে ঢুকাইয়েন না কিন্তু!”"],
            "2x": ["😳", "“এই বয়সেই ২X? আপনার আম্মুরে কিন্তু আমি চিনি!”"],
            "3x": ["😂", "“হেহে, এগুলো বড়দের জিনিস! বাচ্চা মানুষ, গান নাও।” (৩X-এর জায়গায় ১৫০টা গান ভরে দিল)"],
            bangla: ["🙂", "“এই নেন, বাংলা ব্যান্ডের সব হিট গান। ২০ টাকা।”"],
            hindi: ["🙂", "“হিন্দি সিনেমার সব নতুন গান ভরে দিলাম!”"],
            java: ["😄", "“৫টা Java গেম দিলাম, সাপের খেলা থেকে গাড়ির খেলা!”"]
        };
        const answer = (k) => {
            const [face, line] = RESP[k];
            $("#xsMan").textContent = face;
            say("দোকানদার: " + line);
            api.play(k.endsWith("x") ? "tick" : "coins");
            $("#xsOpts").innerHTML = `<button class="d-btn gold" type="button" id="xsDone">কার্ড নিয়ে বাসায় →</button>`;
            $("#xsDone").onclick = () => mo.close();
            api.journey.extras = Object.assign({}, api.journey.extras, { memcard: k });
            api.save();
        };
        $("#xsOpts").addEventListener("click", (e) => { const b = e.target.closest(".xs-opt"); if (b) answer(b.dataset.k); });
        if (grown) {
            options([]);
            setTimeout(() => {
                if (!mo.isConnected) return;
                $("#xsMan").textContent = "😉";
                say("দোকানদার (চোখ টিপে, গলা নামিয়ে): “গান দিমু? নাকি… ১X, ২X, ৩X?”");
                options([["gaan", "🎵 শুধু গান"], ["1x", "১X"], ["2x", "২X"], ["3x", "৩X"]]);
            }, 1100);
        } else {
            options([["bangla", "🎵 বাংলা গান"], ["hindi", "🎬 হিন্দি গান"], ["java", "👾 Java গেম"]]);
        }
    }

    /* =====================================================
       4. মাঠের পুরোনো খেলা — touch one, see how we played it
    ===================================================== */
    const AW = 300, AH = 130, GY = 112;
    function kid(c, x, y, col, o = {}) {
        const t = o.t || 0;
        const bob = o.run ? Math.abs(Math.sin(t * 12)) * 3 : 0;
        const sw = o.run ? Math.sin(t * 12) * 6 : (o.legs || 0);
        const hip = y - 16 - bob, sh = y - 29 - bob, hy = y - 37 - bob;
        c.lineCap = "round"; c.strokeStyle = "#4a3020"; c.lineWidth = 3;
        if (o.sit) { c.beginPath(); c.moveTo(x, hip + 8); c.lineTo(x + 9, hip + 10); c.stroke(); }
        else if (o.oneLeg) { c.beginPath(); c.moveTo(x, hip); c.lineTo(x, y - bob); c.moveTo(x, hip); c.lineTo(x - 7, hip + 6); c.stroke(); }
        else { c.beginPath(); c.moveTo(x, hip); c.lineTo(x + sw, y - bob * 0.3); c.moveTo(x, hip); c.lineTo(x - sw, y - bob * 0.3); c.stroke(); }
        c.fillStyle = o.ice ? "#bfe8ff" : col;
        c.beginPath(); c.roundRect ? c.roundRect(x - 6, sh - 2, 12, 17, 4) : c.rect(x - 6, sh - 2, 12, 17); c.fill();
        c.strokeStyle = o.ice ? "#7fc4ea" : "#c98f5e"; c.lineWidth = 2.5;
        const arms = o.arms || [[x - 9, sh + 10], [x + 9, sh + 10]];
        c.beginPath(); c.moveTo(x - 4, sh + 2); c.lineTo(arms[0][0], arms[0][1]); c.moveTo(x + 4, sh + 2); c.lineTo(arms[1][0], arms[1][1]); c.stroke();
        c.fillStyle = o.ice ? "#d9f2ff" : "#d9a06c";
        c.beginPath(); c.arc(x, hy, 6.5, 0, Math.PI * 2); c.fill();
        c.fillStyle = "#2a1a10"; c.beginPath(); c.arc(x, hy - 1.5, 6.5, Math.PI * 1.05, Math.PI * 1.95); c.fill();
        if (o.say) bubble(c, x, hy - 12, o.say);
    }
    function bubble(c, x, y, text) {
        c.font = "700 11px 'Hind Siliguri', sans-serif";
        const w = c.measureText(text).width + 12;
        const bx = Math.max(2, Math.min(AW - w - 2, x - w / 2));
        c.fillStyle = "rgba(255,255,255,.95)";
        c.beginPath(); c.roundRect ? c.roundRect(bx, y - 16, w, 17, 8) : c.rect(bx, y - 16, w, 17); c.fill();
        c.fillStyle = "#3a2614"; c.textAlign = "left"; c.fillText(text, bx + 6, y - 4);
    }
    function ground(c, sky) {
        const g = c.createLinearGradient(0, 0, 0, GY);
        g.addColorStop(0, sky || "#fbd9a0"); g.addColorStop(1, "#fdebc8");
        c.fillStyle = g; c.fillRect(0, 0, AW, GY);
        c.fillStyle = "#9cbf6a"; c.fillRect(0, GY, AW, AH - GY);
        c.fillStyle = "#88ad58"; for (let x = 4; x < AW; x += 17) c.fillRect(x, GY + 6 + (x % 3) * 3, 6, 2);
    }
    function tree(c, x) {
        c.fillStyle = "#7a5233"; c.fillRect(x - 5, GY - 50, 10, 50);
        c.fillStyle = "#5f8f45"; [[0, -62, 26], [-18, -52, 18], [18, -52, 18]].forEach(([dx, dy, r]) => { c.beginPath(); c.arc(x + dx, GY + dy, r, 0, Math.PI * 2); c.fill(); });
    }
    const lerp = (a, b, k) => a + (b - a) * Math.max(0, Math.min(1, k));
    const C = { a: "#e05a47", b: "#3d7fd6", c: "#f2b233", d: "#5fae63", e: "#a463d6" };

    const OLD_GAMES = {
        G08: {
            name: "লুকোচুরি",
            cap: "একজন গাছে মুখ ঢেকে গোনে, বাকিরা লুকায়। খুঁজে পেলেই “টুকি!”",
            draw(c, t) {
                ground(c); tree(c, 250);
                const n = Math.min(10, Math.floor(t * 4) + 1);
                kid(c, 36, GY, C.a, { t, arms: [[30, GY - 38], [42, GY - 38]], say: t < 2.3 ? `${bn(n)}…` : "আসছি!" });
                kid(c, lerp(120, 240, t / 1.4), GY, C.b, { t, run: t < 1.4 });
                kid(c, lerp(150, 262, (t - 0.2) / 1.4), GY, C.c, { t, run: t < 1.6 });
                tree(c, 250);
                if (t > 2.3) { c.fillStyle = "#d9a06c"; c.beginPath(); c.arc(270, GY - 54, 6.5, 0, Math.PI * 2); c.fill(); bubble(c, 270, GY - 64, "টুকি!"); }
            }
        },
        G02: {
            name: "গোল্লাছুট",
            cap: "গোল্লা ধরে ঘুরতে ঘুরতে হঠাৎ ছুট! প্রতিপক্ষ ছোঁয়ার আগে দূরের গাছ ছুঁতে হবে।",
            draw(c, t) {
                ground(c); tree(c, 270);
                c.strokeStyle = "#7a5233"; c.lineWidth = 4; c.beginPath(); c.moveTo(50, GY); c.lineTo(50, GY - 44); c.stroke();
                const a = t * 3;
                if (t < 1.1) [0, 1, 2].forEach((i) => kid(c, 50 + Math.cos(a + i * 2.1) * 22, GY + Math.sin(a + i * 2.1) * 3, [C.b, C.c, C.d][i], { t, run: true }));
                else {
                    kid(c, 40, GY, C.c, { t }); kid(c, 62, GY, C.d, { t });
                    const x = lerp(70, 262, (t - 1.1) / 1.4);
                    kid(c, x, GY, C.b, { t, run: x < 262, say: x >= 262 ? "পার!" : "ছুট!" });
                    kid(c, lerp(230, x + 26, (t - 1.2) / 1.2), GY, C.a, { t, run: true });
                }
            }
        },
        G09: {
            name: "বরফ-পানি",
            cap: "ছুঁয়ে দিলেই “বরফ!”, জমে দাঁড়িয়ে থাকো। বন্ধু ছুঁয়ে “পানি!” বললে আবার দৌড়।",
            draw(c, t) {
                ground(c, "#cfe6f5");
                const ice = t > 0.9 && t < 2.2;
                const bx = t < 0.9 ? lerp(160, 140, t / 0.9) : t < 2.2 ? 140 : lerp(140, 280, (t - 2.2) / 0.8);
                kid(c, bx, GY, C.b, { t, run: !ice, ice, say: ice ? (t < 1.6 ? "বরফ! 🧊" : "") : t > 2.2 ? "পানি! 💧" : "" });
                kid(c, t < 0.9 ? lerp(40, 124, t / 0.9) : lerp(124, 30, (t - 0.9) / 1.2), GY, C.a, { t, run: true });
                if (t > 1.4) kid(c, lerp(290, 158, (t - 1.4) / 0.8), GY, C.d, { t, run: t < 2.2 });
            }
        },
        G10: {
            name: "এক্কাদোক্কা",
            cap: "ঘরে চাড়া ছুড়ে এক পায়ে লাফিয়ে লাফিয়ে ঘর পার। দাগে পা পড়লেই আউট!",
            draw(c, t) {
                ground(c);
                c.fillStyle = "#c9b27a"; c.fillRect(40, GY + 2, 240, 14);
                c.strokeStyle = "#fff"; c.lineWidth = 1.5;
                for (let i = 0; i <= 6; i++) { c.beginPath(); c.moveTo(60 + i * 34, GY + 2); c.lineTo(60 + i * 34, GY + 16); c.stroke(); }
                c.fillStyle = "#fff"; c.font = "600 9px sans-serif"; c.textAlign = "center";
                for (let i = 0; i < 6; i++) c.fillText(bn(i + 1), 77 + i * 34, GY + 13);
                const sx = t < 0.6 ? lerp(40, 145, t / 0.6) : 145, sy = t < 0.6 ? GY - 20 - Math.sin(t / 0.6 * Math.PI) * 24 : GY + 9;
                c.fillStyle = "#6b6b6b"; c.beginPath(); c.ellipse(sx, sy, 5, 3, 0, 0, Math.PI * 2); c.fill();
                const hop = Math.max(0, t - 0.7), k = Math.floor(hop / 0.35), f = (hop % 0.35) / 0.35;
                const cells = [43, 77, 111, 179, 213, 247, 280];
                const from = cells[Math.min(k, 6)], to = cells[Math.min(k + 1, 6)];
                const x = t < 0.7 ? 30 : lerp(from, to, f), y = GY - (t < 0.7 || k >= 6 ? 0 : Math.sin(f * Math.PI) * 14);
                kid(c, x, y, C.e, { t, oneLeg: true, arms: [[x - 11, y - 30], [x + 11, y - 30]] });
            }
        },
        G11: {
            name: "রুমাল চুরি",
            cap: "সবাই গোল হয়ে বসে, একজন চুপিচুপি কারো পেছনে রুমাল ফেলে দৌড়! টের পেলেই তাড়া।",
            draw(c, t) {
                ground(c);
                const seats = [[110, GY - 6], [150, GY - 10], [190, GY - 6], [130, GY + 6], [175, GY + 6]];
                seats.forEach(([x, y], i) => kid(c, x, y + 10, [C.b, C.c, C.d, C.e, C.b][i], { sit: true, t, say: i === 1 && t > 2 ? "আরে!" : "" }));
                const a = t * 2.2;
                const wx = t < 1.5 ? 150 + Math.cos(a) * 70 : t < 2 ? 150 + Math.cos(1.5 * 2.2) * 70 : lerp(150 + Math.cos(3.3) * 70, 20, (t - 2) / 0.8);
                kid(c, wx, GY + 4, C.a, { t, run: true, say: t > 2 ? "ধর তো দেখি!" : "" });
                const hx = t < 1.5 ? wx + 8 : 158, hy = t < 1.5 ? GY - 22 : GY - 6;
                c.fillStyle = "#e53935"; c.fillRect(hx - 5, hy - 4, 10, 8);
                if (t > 2.1) kid(c, lerp(150, 60, (t - 2.1) / 0.7), GY + 4, C.c, { t, run: true });
            }
        },
        G13: {
            name: "দড়িলাফ",
            cap: "কে কতবার না আটকে লাফাতে পারে! সবাই মিলে গুনে গুনে।",
            draw(c, t) {
                ground(c);
                const p = (t * 1.6) % 1, ang = p * Math.PI * 2;
                const jump = Math.max(0, Math.sin((p - 0.35) / 0.3 * Math.PI)) * (p > 0.35 && p < 0.65 ? 16 : 0);
                const x = 150, y = GY - jump;
                const ry = Math.cos(ang);
                const back = ry < 0;
                const rope = () => { c.strokeStyle = "#e0532f"; c.lineWidth = 2; c.beginPath(); c.moveTo(x - 12, y - 22); c.quadraticCurveTo(x, y - 24 - ry * 30 + 8, x + 12, y - 22); c.stroke(); };
                if (back) rope();
                kid(c, x, y, C.e, { t, arms: [[x - 12, y - 22], [x + 12, y - 22]], legs: jump > 2 ? 3 : 0, say: `${bn(Math.floor(t * 1.6) + 1)}!` });
                if (!back) rope();
                kid(c, 60, GY, C.c, { t, say: t > 1.2 ? "৩০ পর্যন্ত!" : "" });
            }
        },
        G14: {
            name: "চাকা চালানো",
            cap: "পুরোনো সাইকেলের চাকা কাঠি দিয়ে ঠেলে ঠেলে পুরো এলাকা ঘোরা।",
            draw(c, t) {
                ground(c);
                c.fillStyle = "#b9a37a"; for (let i = 0; i < 8; i++) { const x = ((i * 50 - t * 90) % 400 + 400) % 400 - 50; c.fillRect(x, GY - 30, 4, 30); }
                const x = 120, wx = 160, ang = t * 9;
                kid(c, x, GY, C.b, { t, run: true, arms: [[x + 10, GY - 22], [wx - 6, GY - 14]] });
                c.strokeStyle = "#5a4a3a"; c.lineWidth = 2; c.beginPath(); c.moveTo(x + 8, GY - 22); c.lineTo(wx - 4, GY - 12); c.stroke();
                c.strokeStyle = "#333"; c.lineWidth = 3; c.beginPath(); c.arc(wx, GY - 13, 13, 0, Math.PI * 2); c.stroke();
                c.lineWidth = 1; for (let i = 0; i < 6; i++) { const a = ang + i * Math.PI / 3; c.beginPath(); c.moveTo(wx, GY - 13); c.lineTo(wx + Math.cos(a) * 12, GY - 13 + Math.sin(a) * 12); c.stroke(); }
            }
        },
        G03: {
            name: "ডাংগুলি",
            cap: "ছোট গুলিটা টোকা দিয়ে শূন্যে তুলে ডাং দিয়ে জোরে মারা। কেউ লুফে নিলে আউট!",
            draw(c, t) {
                ground(c);
                const x = 60;
                const swing = t < 0.5 ? -0.6 : t < 0.8 ? lerp(-0.6, 1.2, (t - 0.5) / 0.3) : 1.2;
                kid(c, x, GY, C.a, { t, arms: [[x + 8, GY - 24], [x + 10, GY - 22]] });
                c.save(); c.translate(x + 9, GY - 23); c.rotate(swing); c.strokeStyle = "#8a5a2a"; c.lineWidth = 4; c.beginPath(); c.moveTo(0, 0); c.lineTo(34, 0); c.stroke(); c.restore();
                let gx, gy;
                if (t < 0.5) { gx = x + 30; gy = GY - Math.sin(t / 0.5 * Math.PI) * 26 - 2; }
                else if (t < 0.75) { gx = x + 30; gy = GY - 24; }
                else { const k = (t - 0.75) / 1.5; gx = lerp(x + 30, 260, k); gy = GY - 24 - Math.sin(Math.min(1, k) * Math.PI) * 50; }
                c.save(); c.translate(gx, gy); c.rotate(t * 14); c.fillStyle = "#a0703a"; c.fillRect(-6, -2, 12, 4); c.restore();
                kid(c, lerp(290, 262, t / 2.2), GY, C.d, { t, run: t < 2.2, arms: [[255, GY - 40], [270, GY - 40]], say: t > 2.3 ? "ধরলাম!" : "" });
            }
        }
    };
    let anim = null;
    function showOldGame(id, el) {
        const g = OLD_GAMES[id];
        if (!g) return;
        if (anim) anim.stop();
        const box = document.createElement("div");
        box.className = "x-old";
        box.innerHTML = `<b>${g.name}: এভাবেই খেলতাম!</b><canvas></canvas><p>${g.cap}</p>`;
        el.appendChild(box);
        const cv = box.querySelector("canvas");
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        cv.width = AW * dpr; cv.height = AH * dpr;
        const c = cv.getContext("2d"); c.setTransform(dpr, 0, 0, dpr, 0, 0);
        const t0 = performance.now();
        let raf = 0, alive = true;
        const LEN = 3.2;
        const loop = (now) => {
            if (!alive) return;
            const t = ((now - t0) / 1000) % LEN;
            c.clearRect(0, 0, AW, AH);
            g.draw(c, reduced() ? 2.4 : t);
            raf = requestAnimationFrame(loop);
        };
        raf = requestAnimationFrame(loop);
        const stop = () => { if (!alive) return; alive = false; cancelAnimationFrame(raf); clearTimeout(timer); box.classList.add("out"); setTimeout(() => box.remove(), 300); if (anim && anim.box === box) anim = null; };
        const timer = setTimeout(stop, 3500);                     // one play-through, then it goes
        box.addEventListener("click", stop);
        anim = { stop, box };
    }

    return {
        OLD_GAMES,
        ownsEntrySound: (place) => place.id === "electricity-nightlife",
        arrive(place, el, api) {
            if (place.id === "electricity-nightlife") blackout(place, el, api);
        },
        scene(place, el, api) {
            if (place.id === "internet-digital-life") return cyberCafe(place, el, api);
            if (place.id === "communication-technology") return { touch(id, on) { if (id === "T10" && on) memoryCardShop(api); } };
            if (place.id === "games-sports") return { touch(id, on) { if (on) showOldGame(id, el); else if (anim) anim.stop(); }, beforeNext(go) { if (anim) anim.stop(); go(); } };
            return null;
        }
    };
})();
