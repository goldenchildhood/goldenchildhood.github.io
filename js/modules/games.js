/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   GAMES — one per place, each skippable
   ------------------------------------------
   A game is { id, title, icon, intro,
   mount(stageEl, api) → cleanup }.
   api.done({ value, label, medal, title })
   saves the result; api.done(null) = skipped.
========================================== */

window.GCP = window.GCP || {};
GCP.GAMES = GCP.GAMES || {};

(function () {

    const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    const rand = (a, b) => a + Math.random() * (b - a);
    const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
    const shuffle = (arr) => arr.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map((x) => x[1]);
    function medalFor(value, [b, s, g]) {
        if (value >= g) return "🥇";
        if (value >= s) return "🥈";
        if (value >= b) return "🥉";
        return "";
    }
    GCP.gameKit = { bn, rand, pick, shuffle, medalFor: (v, t) => medalFor(v, t) };
    function fitCanvas(canvas, w, h) {
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        canvas.width = w * dpr;
        canvas.height = h * dpr;
        const ctx = canvas.getContext("2d");
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        return ctx;
    }

    /* =====================================================
       SNAKE — on a generic button phone
    ===================================================== */
    GCP.GAMES.snake = {
        id: "snake", title: "Snake", icon: "🐍",
        intro: "আব্বুর বাটন ফোনে লুকিয়ে Snake! ২, ৪, ৬, ৮ বোতাম (বা আঙুল টেনে / arrow key) দিয়ে সাপ ঘোরাও। খাবার খাও, নিজের লেজে ধাক্কা খেয়ো না।",
        mount(stage, api) {
            const COLS = 20, ROWS = 14, CELL = 10;
            stage.innerHTML = `
                <div class="ph-body">
                    <div class="ph-ear"></div>
                    <div class="ph-screen">
                        <div class="ph-lcd-top"><span id="snScore">0</span><span id="snMsg">৫ চাপো</span></div>
                        <canvas id="snCanvas"></canvas>
                    </div>
                    <div class="ph-keys">
                        <button class="blank" tabindex="-1">1</button><button data-d="up">2<small>▲</small></button><button class="blank" tabindex="-1">3</button>
                        <button data-d="left">4<small>◀</small></button><button data-d="go">5<small>●</small></button><button data-d="right">6<small>▶</small></button>
                        <button class="blank" tabindex="-1">7</button><button data-d="down">8<small>▼</small></button><button class="blank" tabindex="-1">9</button>
                    </div>
                </div>`;
            const canvas = stage.querySelector("#snCanvas");
            const ctx = fitCanvas(canvas, COLS * CELL, ROWS * CELL);
            canvas.style.aspectRatio = `${COLS} / ${ROWS}`;
            const INK = "#20280f";

            let snake, dir, nextDir, food, score, timer, running = false, dead = false, speed;

            function reset() {
                snake = [{ x: 6, y: 7 }, { x: 5, y: 7 }, { x: 4, y: 7 }];
                dir = { x: 1, y: 0 };
                nextDir = dir;
                score = 0;
                speed = 170;
                placeFood();
                draw();
            }
            function placeFood() {
                do { food = { x: Math.floor(Math.random() * COLS), y: Math.floor(Math.random() * ROWS) }; }
                while (snake.some((s) => s.x === food.x && s.y === food.y));
            }
            function draw() {
                ctx.fillStyle = "#9fb86a";
                ctx.fillRect(0, 0, COLS * CELL, ROWS * CELL);
                ctx.fillStyle = INK;
                snake.forEach((s, i) => ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2 - (i === 0 ? 0 : 0)));
                ctx.fillRect(food.x * CELL + 3, food.y * CELL + 1, 4, 2);
                ctx.fillRect(food.x * CELL + 1, food.y * CELL + 3, 8, 4);
                ctx.fillRect(food.x * CELL + 3, food.y * CELL + 7, 4, 2);
                stage.querySelector("#snScore").textContent = String(score).padStart(4, "0");
            }
            function step() {
                dir = nextDir;
                const head = { x: (snake[0].x + dir.x + COLS) % COLS, y: (snake[0].y + dir.y + ROWS) % ROWS };
                if (snake.some((s) => s.x === head.x && s.y === head.y)) return die();
                snake.unshift(head);
                if (head.x === food.x && head.y === food.y) {
                    score += 10;
                    api.play("keyBeep");
                    if (navigator.vibrate) navigator.vibrate(15);
                    placeFood();
                    speed = Math.max(75, speed - 6);
                    clearInterval(timer);
                    timer = setInterval(step, speed);
                } else {
                    snake.pop();
                }
                draw();
            }
            function start() {
                if (running) return;
                if (dead) { dead = false; reset(); }
                running = true;
                stage.querySelector("#snMsg").textContent = "";
                timer = setInterval(step, speed);
            }
            function die() {
                clearInterval(timer);
                running = false;
                dead = true;
                api.play("missedCall");
                if (navigator.vibrate) navigator.vibrate([60, 40, 60]);
                let blink = 0;
                const b = setInterval(() => {
                    ctx.globalAlpha = blink % 2 ? 1 : .25;
                    draw();
                    ctx.globalAlpha = 1;
                    if (++blink > 5) {
                        clearInterval(b);
                        api.done({
                            value: score,
                            label: `Snake score ${bn(score)}`,
                            medal: medalFor(score, [50, 100, 150]),
                            title: score >= 150 ? "Snake মাস্টার 🐍" : ""
                        });
                    }
                }, 160);
            }
            function turn(d) {
                const map = { up: { x: 0, y: -1 }, down: { x: 0, y: 1 }, left: { x: -1, y: 0 }, right: { x: 1, y: 0 } };
                if (d === "go") return start();
                const nd = map[d];
                if (!nd) return;
                if (nd.x === -dir.x && nd.y === -dir.y) return;
                nextDir = nd;
                if (!running) start();
            }

            stage.querySelector(".ph-keys").addEventListener("pointerdown", (e) => {
                const b = e.target.closest("button[data-d]");
                if (!b) return;
                e.preventDefault();
                api.play("tick");
                turn(b.dataset.d);
            });
            const onKey = (e) => {
                const k = { ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", "2": "up", "8": "down", "4": "left", "6": "right", "5": "go", " ": "go", Enter: "go" }[e.key];
                if (k) { e.preventDefault(); turn(k); }
            };
            document.addEventListener("keydown", onKey);
            let sx = 0, sy = 0;
            const screen = stage.querySelector(".ph-screen");
            screen.addEventListener("pointerdown", (e) => { sx = e.clientX; sy = e.clientY; });
            screen.addEventListener("pointerup", (e) => {
                const dx = e.clientX - sx, dy = e.clientY - sy;
                if (Math.abs(dx) < 18 && Math.abs(dy) < 18) return start();
                turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
            });

            reset();
            api.play("nokiaBoot");
            return () => { clearInterval(timer); document.removeEventListener("keydown", onKey); };
        }
    };

    /* =====================================================
       BEYBLADE — pull the ripcord, last top spinning wins
    ===================================================== */
    GCP.GAMES.beyblade = {
        id: "beyblade", title: "বেব্লেড লড়াই", icon: "🌀",
        intro: "Launcher-এর দড়িটা আঙুল দিয়ে জোরে টেনে ছাড়ো! যত জোরে টানবে, তত জোরে ঘুরবে। যার লাটিম শেষ পর্যন্ত ঘোরে সে জেতে। ৩ রাউন্ড।",
        mount(stage, api) {
            const SIZE = 340;
            stage.innerHTML = `
                <div class="bb-arena"><canvas id="bbCanvas"></canvas></div>
                <div class="bb-launch">
                    <div class="bb-note" id="bbNote">রাউন্ড ১/৩ · দড়ি টেনে ছাড়ো →</div>
                    <div class="bb-rail" id="bbRail"><div class="bb-handle" id="bbHandle">টানো ⟶</div></div>
                    <div class="bb-power"><i id="bbPower"></i></div>
                </div>`;
            const canvas = stage.querySelector("#bbCanvas");
            const ctx = fitCanvas(canvas, SIZE, SIZE);
            const C = SIZE / 2, R = SIZE / 2 - 10;
            let round = 1, wins = 0, raf = null, battling = false;
            let tops = [];

            function drawArena() {
                const g = ctx.createRadialGradient(C, C, 10, C, C, R);
                g.addColorStop(0, "#5b6b7a"); g.addColorStop(.7, "#2f3a45"); g.addColorStop(1, "#1a222a");
                ctx.clearRect(0, 0, SIZE, SIZE);
                ctx.beginPath(); ctx.arc(C, C, R, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
                ctx.lineWidth = 6; ctx.strokeStyle = "#c9a35e"; ctx.stroke();
                ctx.strokeStyle = "rgba(255,255,255,.08)"; ctx.lineWidth = 1;
                for (let r = 30; r < R; r += 30) { ctx.beginPath(); ctx.arc(C, C, r, 0, Math.PI * 2); ctx.stroke(); }
            }
            function drawTop(t) {
                const wob = t.spin < 25 ? (25 - t.spin) * .25 : 0;
                ctx.save();
                ctx.translate(t.x + rand(-wob, wob), t.y + rand(-wob, wob));
                ctx.rotate(t.angle);
                ctx.beginPath(); ctx.arc(0, 0, t.r, 0, Math.PI * 2);
                ctx.fillStyle = t.color; ctx.fill();
                ctx.lineWidth = 3; ctx.strokeStyle = "#111"; ctx.stroke();
                for (let i = 0; i < 4; i++) {
                    ctx.rotate(Math.PI / 2);
                    ctx.beginPath(); ctx.moveTo(4, 0); ctx.lineTo(t.r, -6); ctx.lineTo(t.r - 2, 6); ctx.closePath();
                    ctx.fillStyle = t.edge; ctx.fill();
                }
                ctx.beginPath(); ctx.arc(0, 0, 7, 0, Math.PI * 2); ctx.fillStyle = "#fff"; ctx.fill();
                ctx.restore();
                // spin bar
                ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillRect(t.x - 20, t.y - t.r - 14, 40, 5);
                ctx.fillStyle = t.spin > 40 ? "#5fd38d" : t.spin > 15 ? "#ffe39a" : "#ff6f61";
                ctx.fillRect(t.x - 20, t.y - t.r - 14, 40 * Math.max(0, t.spin) / 100, 5);
            }
            function idle() { drawArena(); }
            idle();

            function battle(power) {
                const enemy = Math.min(96, rand(52, 74) + round * 6);
                tops = [
                    { x: C - 90, y: C + 40, vx: rand(1.5, 3), vy: rand(-3, -1), spin: power, r: 24, color: "#e7b84f", edge: "#8a5a10", angle: 0, me: true },
                    { x: C + 90, y: C - 40, vx: rand(-3, -1.5), vy: rand(1, 3), spin: enemy, r: 24, color: "#5f8fd3", edge: "#1f3e6e", angle: 0, me: false }
                ];
                battling = true;
                api.play("whoosh");
                let last = performance.now();
                const loop = (now) => {
                    const dt = Math.min(2, (now - last) / 16.7);
                    last = now;
                    tops.forEach((t) => {
                        if (t.spin <= 0) return;
                        const dx = C - t.x, dy = C - t.y;
                        t.vx += dx * .0016 * dt + rand(-.12, .12) * t.spin / 60;
                        t.vy += dy * .0016 * dt + rand(-.12, .12) * t.spin / 60;
                        t.vx *= .995; t.vy *= .995;
                        t.x += t.vx * dt; t.y += t.vy * dt;
                        const d = Math.hypot(t.x - C, t.y - C);
                        if (d > R - t.r) { // rim
                            const nx = (t.x - C) / d, ny = (t.y - C) / d;
                            t.x = C + nx * (R - t.r); t.y = C + ny * (R - t.r);
                            const dot = t.vx * nx + t.vy * ny;
                            t.vx -= 1.8 * dot * nx; t.vy -= 1.8 * dot * ny;
                            t.spin -= .6;
                        }
                        t.spin -= .055 * dt;
                        t.angle += (t.spin / 100) * .7 * dt;
                    });
                    const [a, b] = tops;
                    const dist = Math.hypot(a.x - b.x, a.y - b.y);
                    if (a.spin > 0 && b.spin > 0 && dist < a.r + b.r) {
                        const nx = (b.x - a.x) / dist, ny = (b.y - a.y) / dist;
                        const overlap = a.r + b.r - dist;
                        a.x -= nx * overlap / 2; a.y -= ny * overlap / 2;
                        b.x += nx * overlap / 2; b.y += ny * overlap / 2;
                        const rel = (a.vx - b.vx) * nx + (a.vy - b.vy) * ny;
                        if (rel > 0) {
                            const kick = 1.6;
                            a.vx -= rel * nx * kick; a.vy -= rel * ny * kick;
                            b.vx += rel * nx * kick; b.vy += rel * ny * kick;
                        }
                        const hitA = 2 + b.spin * .05, hitB = 2 + a.spin * .05;
                        a.spin -= hitA; b.spin -= hitB;
                        api.play("marbles");
                        if (navigator.vibrate) navigator.vibrate(10);
                    }
                    drawArena();
                    tops.forEach(drawTop);
                    if (a.spin <= 0 || b.spin <= 0) {
                        battling = false;
                        const iWon = a.spin > b.spin;
                        if (iWon) wins++;
                        endRound(iWon);
                        return;
                    }
                    raf = requestAnimationFrame(loop);
                };
                raf = requestAnimationFrame(loop);
            }

            function endRound(iWon) {
                const note = stage.querySelector("#bbNote");
                api.play(iWon ? "sparkle" : "missedCall");
                if (round >= 3) {
                    note.textContent = iWon ? "জিতেছ!" : "হেরে গেলে!";
                    setTimeout(() => api.done({
                        value: wins,
                        label: `বেব্লেডে ${bn(wins)} জয়`,
                        medal: medalFor(wins, [1, 2, 3]),
                        title: wins === 3 ? "বেব্লেড চ্যাম্পিয়ন 🏆" : ""
                    }), 900);
                    return;
                }
                round++;
                note.textContent = `${iWon ? "জিতেছ! 🎉" : "হেরে গেলে 😵"} · রাউন্ড ${bn(round)}/৩ · আবার টানো →`;
                resetHandle();
            }

            // ---- ripcord ----
            const rail = stage.querySelector("#bbRail");
            const handle = stage.querySelector("#bbHandle");
            const powerBar = stage.querySelector("#bbPower");
            let dragging = false, startX = 0, startT = 0, maxV = 0, lastX = 0, lastT = 0;
            function resetHandle() { handle.style.transform = "translateX(0)"; powerBar.style.width = "0"; }
            handle.addEventListener("pointerdown", (e) => {
                if (battling) return;
                dragging = true;
                handle.setPointerCapture(e.pointerId);
                startX = lastX = e.clientX; startT = lastT = performance.now(); maxV = 0;
                api.play("tick");
            });
            handle.addEventListener("pointermove", (e) => {
                if (!dragging) return;
                const max = rail.clientWidth - handle.offsetWidth - 8;
                const x = Math.max(0, Math.min(max, e.clientX - startX));
                handle.style.transform = `translateX(${x}px)`;
                const now = performance.now();
                const v = (e.clientX - lastX) / Math.max(1, now - lastT);
                maxV = Math.max(maxV, v);
                lastX = e.clientX; lastT = now;
                powerBar.style.width = Math.min(100, maxV * 40) + "%";
            });
            const release = () => {
                if (!dragging) return;
                dragging = false;
                const max = rail.clientWidth - handle.offsetWidth - 8;
                const pulled = (lastX - startX) / Math.max(1, max);
                if (pulled < .55) { resetHandle(); stage.querySelector("#bbNote").textContent = "আরও লম্বা করে টানো! শেষ পর্যন্ত →"; return; }
                const power = Math.max(40, Math.min(100, 45 + maxV * 22));
                powerBar.style.width = power + "%";
                api.play("scratchCard");
                if (navigator.vibrate) navigator.vibrate(30);
                stage.querySelector("#bbNote").textContent = `৩… ২… ১… লেট ইট রিপ! (শক্তি ${bn(Math.round(power))})`;
                battle(power);
            };
            handle.addEventListener("pointerup", release);
            handle.addEventListener("pointercancel", release);

            return () => cancelAnimationFrame(raf);
        }
    };

    /* =====================================================
       RAJA-MANTRI-CHOR-POLICE — catch the thief by the faces
    ===================================================== */
    GCP.GAMES.rajaMantri = {
        id: "rajaMantri", title: "রাজা-মন্ত্রী-চোর-পুলিশ", icon: "👑",
        intro: "হারিকেনের আলোয় চার বন্ধু। একটা চিরকুট তোলো। পুলিশ হলে বাকিদের মুখ দেখে চোর ধরো! ৪ রাউন্ড।",
        mount(stage, api) {
            const ROLES = [
                { key: "raja", name: "রাজা", icon: "👑", pts: 1000 },
                { key: "mantri", name: "মন্ত্রী", icon: "🧑‍⚖️", pts: 800 },
                { key: "police", name: "পুলিশ", icon: "👮", pts: 500 },
                { key: "chor", name: "চোর", icon: "🦹", pts: 0 }
            ];
            const FRIENDS = ["রনি", "মিতু", "বাবু"];
            const CALM = ["🙂", "😐", "😄", "😎", "🤓", "😌"];
            const NERVOUS = ["😅", "😬", "🫣", "🙄", "😳"];
            const CALM_LINES = ["তাড়াতাড়ি ধর!", "আমি তো রাজার লোক!", "আমার দিকে তাকাস কেন?", "চোর তো ওদিকে!", "আমি কিছু জানি না 😄"];
            const NERVOUS_LINES = ["আ-আমি না! 😅", "হেহে… কী দেখিস?", "উম… তাড়াতাড়ি ধর", "আমি তো… পানি খেতে যাব", "এভাবে তাকাস না!"];

            const totals = { "তুমি": 0, "রনি": 0, "মিতু": 0, "বাবু": 0 };
            const ROUNDS = 4;
            const policeRounds = new Set(shuffle([0, 1, 2, 3]).slice(0, 3));
            let round = 0, caught = 0;

            function scoreRow() {
                return `<div class="rm-score">${Object.entries(totals).map(([n, p]) => `<span>${n}: ${bn(p)}</span>`).join("")}</div>`;
            }

            function deal() {
                const meIsPolice = policeRounds.has(round);
                const others = shuffle(ROLES.filter((r) => r.key !== "police"));
                let mine, friendRoles;
                if (meIsPolice) {
                    mine = ROLES[2];
                    friendRoles = others;
                } else {
                    mine = pick(ROLES.filter((r) => r.key !== "police"));
                    friendRoles = shuffle(ROLES.filter((r) => r !== mine));
                }
                const people = FRIENDS.map((n, i) => {
                    const role = friendRoles[i];
                    const isChor = role.key === "chor";
                    const nervous = isChor ? Math.random() < .75 : Math.random() < .2;
                    return { name: n, role, face: pick(nervous ? NERVOUS : CALM), line: pick(nervous ? NERVOUS_LINES : CALM_LINES) };
                });
                return { mine, people };
            }

            function showChits() {
                const { mine, people } = deal();
                stage.innerHTML = `
                    <div class="rm-wrap">
                        <div class="rm-lamp">🏮</div>
                        <div class="rm-msg">রাউন্ড ${bn(round + 1)}/${bn(ROUNDS)} · একটা চিরকুট তোলো</div>
                        <div class="rm-chits">${[0, 1, 2, 3].map((i) => `<button class="rm-chit" style="--r:${[-8, 5, -3, 9][i]}deg" data-i="${i}" type="button">ভাঁজ করা<br>চিরকুট</button>`).join("")}</div>
                        ${scoreRow()}
                    </div>`;
                stage.querySelector(".rm-chits").addEventListener("click", (e) => {
                    const b = e.target.closest(".rm-chit");
                    if (!b) return;
                    api.play("paper");
                    b.classList.add("open");
                    b.innerHTML = `${mine.icon}<br>${mine.name}`;
                    stage.querySelectorAll(".rm-chit").forEach((x) => { x.disabled = true; });
                    setTimeout(() => (mine.key === "police" ? policeTurn(people) : watchTurn(mine, people)), 900);
                }, { once: true });
            }

            function friendsHtml(people, reveal) {
                return `<div class="rm-friends">${people.map((p, i) => `
                    <button class="rm-friend${reveal && p.role.key === "chor" ? " chor" : ""}" type="button" data-i="${i}">
                        <span class="face">${reveal ? p.role.icon : p.face}</span>
                        <b>${p.name}</b>
                        <small>${reveal ? p.role.name : "“" + p.line + "”"}</small>
                    </button>`).join("")}</div>`;
            }

            function policeTurn(people) {
                stage.innerHTML = `
                    <div class="rm-wrap">
                        <div class="rm-msg">তুমি পুলিশ 👮! মুখ দেখে চোর ধরো</div>
                        ${friendsHtml(people, false)}
                        <p style="font-size:14px;opacity:.85">কে ঘামছে? কে চোখ সরাচ্ছে? 🤔</p>
                        ${scoreRow()}
                    </div>`;
                stage.querySelector(".rm-friends").addEventListener("click", (e) => {
                    const b = e.target.closest(".rm-friend");
                    if (!b) return;
                    const guess = people[Number(b.dataset.i)];
                    const right = guess.role.key === "chor";
                    const chor = people.find((p) => p.role.key === "chor");
                    people.forEach((p) => { totals[p.name] += p.role.pts; });
                    if (right) { totals["তুমি"] += 500; caught++; }
                    else { totals[chor.name] += 500; }
                    api.play(right ? "sparkle" : "missedCall");
                    finishRound(people, right ? `ধরেছ! ${guess.name}-ই চোর 🦹 (+৫০০)` : `ভুল! চোর ছিল ${chor.name} 😂 পয়েন্ট গেল চোরের কাছে`);
                }, { once: true });
            }

            function watchTurn(mine, people) {
                const police = people.find((p) => p.role.key === "police");
                const suspects = people.filter((p) => p !== police);
                const meIsChor = mine.key === "chor";
                const pool = meIsChor ? suspects.concat([{ name: "তুমি", role: mine }]) : suspects;
                const right = Math.random() < .5;
                const chorPerson = meIsChor ? { name: "তুমি" } : people.find((p) => p.role.key === "chor");
                const guessName = right ? chorPerson.name : pick(pool.filter((p) => p.name !== chorPerson.name)).name;
                totals["তুমি"] += mine.pts;
                people.forEach((p) => { if (p !== police) totals[p.name] += p.role.pts; });
                if (right) totals[police.name] += 500; else totals[chorPerson.name] += 500;
                api.play(right ? "stamp" : "sparkle");
                finishRound(people, `তুমি ${mine.icon} ${mine.name}! পুলিশ ${police.name} ধরল ${guessName === "তুমি" ? "তোমাকে" : guessName + "-কে"}… ${right ? "ঠিক ধরেছে!" : "ভুল! চোর পার পেয়ে গেল 😆"}`);
            }

            function finishRound(people, msg) {
                round++;
                stage.innerHTML = `
                    <div class="rm-wrap">
                        <div class="rm-msg">${msg}</div>
                        ${friendsHtml(people, true)}
                        ${scoreRow()}
                        <button class="d-btn gold" id="rmNext" type="button">${round >= ROUNDS ? "ফলাফল দেখি →" : "পরের রাউন্ড →"}</button>
                    </div>`;
                stage.querySelector("#rmNext").onclick = () => {
                    if (round < ROUNDS) return showChits();
                    api.done({
                        value: caught,
                        label: `চোর ধরেছি ${bn(caught)} বার · ${bn(totals["তুমি"])} পয়েন্ট`,
                        medal: medalFor(caught, [1, 2, 3]),
                        title: caught >= 3 ? "এলাকার গোয়েন্দা 🕵️" : ""
                    });
                };
            }

            showChits();
            return () => {};
        }
    };

})();
