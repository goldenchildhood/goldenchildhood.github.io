/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   THE PASSPORT VIDEO
   The same moment as on the page, as a ~8 second clip:
   the closed passport falls onto the table — thud, the table
   cracks, dust and splinters fly, it hops and settles — the foil
   glints, a finger taps it, the cover swings open on "শুভ যাত্রা!",
   light and stars burst out, the open passport comes up and the
   "অনুমোদিত" stamp lands on the photo's corner.
   Drawn on a canvas, recorded with MediaRecorder (H.264 mp4 where
   the browser can, webm otherwise). The sound is the page's own
   sound, recorded as it plays.
========================================== */

window.GCP = window.GCP || {};

GCP.passportVideo = (function () {

    const W = 1310, H = 1110, FPS = 30, LEN = 8.2;
    const T = { land: 0.6, hop: 0.85, tap: 2.15, open: [2.2, 3.05], burst: 2.6, rise: [3.0, 3.85], stamp: [4.3, 4.6], banner: [5.0, 5.7] };
    const TYPES = [
        // H.264 first: it plays everywhere (phones, WhatsApp, Facebook)
        ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "mp4"], ["video/mp4;codecs=avc1.4D401F,mp4a.40.2", "mp4"],
        ["video/mp4;codecs=avc1.42E01E,opus", "mp4"], ["video/mp4;codecs=avc1,opus", "mp4"], ["video/mp4;codecs=avc1.42E01E", "mp4"],
        ["video/webm;codecs=vp9,opus", "webm"], ["video/webm;codecs=vp8,opus", "webm"], ["video/webm", "webm"]
    ];
    const pickType = () => {
        if (!window.MediaRecorder || !MediaRecorder.isTypeSupported) return null;
        return TYPES.find(([t]) => MediaRecorder.isTypeSupported(t)) || null;
    };
    const supported = () => Boolean(pickType() && HTMLCanvasElement.prototype.captureStream);

    const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
    const seg = (t, a, b) => clamp((t - a) / (b - a));
    const easeOut = (k) => 1 - Math.pow(1 - k, 3);
    const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);
    const backOut = (k) => { const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
    function rr(c, x, y, w, h, r) {
        c.beginPath();
        c.moveTo(x + r[0], y); c.lineTo(x + w - r[1], y); c.quadraticCurveTo(x + w, y, x + w, y + r[1]);
        c.lineTo(x + w, y + h - r[2]); c.quadraticCurveTo(x + w, y + h, x + w - r[2], y + h);
        c.lineTo(x + r[3], y + h); c.quadraticCurveTo(x, y + h, x, y + h - r[3]);
        c.lineTo(x, y + r[0]); c.quadraticCurveTo(x, y, x + r[0], y); c.closePath();
    }

    /* the fall, as on the page: down fast, squash on the table, one hop, settle */
    function fall(t) {
        if (t < T.land) { const k = t / T.land; return { y: -(1 - k * k) * 900, sx: 1, sy: 1, rot: -(1 - k) * 0.28 }; }
        const hop = t < T.hop ? Math.sin(((t - T.land) / (T.hop - T.land)) * Math.PI) * 32 : 0;
        const sq1 = t < 0.7 ? 1 - Math.sin(((t - 0.6) / 0.1) * Math.PI) : 1;
        const sq2 = t > 0.85 && t < 0.93 ? 1 - Math.sin(((t - 0.85) / 0.08) * Math.PI) * 0.4 : 1;
        const squash = Math.min(sq1, sq2);
        return { y: -hop, sx: 1 + (1 - squash) * 0.07, sy: 1 - (1 - squash) * 0.1, rot: t < T.hop ? Math.sin(((t - 0.6) / 0.25) * Math.PI) * -0.03 : 0 };
    }

    /* fixed random numbers, so the cracks, dust and stars are the same every time */
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    const CRACKS = [];
    [[-1, 0], [1, 0], [-1, 1], [1, 1], [-1, 2], [1, 2]].forEach(([dir, n]) => {
        const pts = [[0, 0]];
        let x = 0, y = 0;
        for (let i = 0; i < 7 - n * 2; i++) { x += dir * (34 + rnd() * 34); y += (n - 1) * 8 + (rnd() - 0.4) * 22; pts.push([x, y]); }
        CRACKS.push({ dir, pts, w: n ? 2 : 3.2, delay: n * 0.06 });
    });
    const DUST = Array.from({ length: 26 }, (_, i) => {
        const chip = i % 3 === 0;
        const a = Math.PI + (i / 25) * Math.PI;
        const far = chip ? 150 + rnd() * 160 : 90 + rnd() * 120;
        return { chip, dx: Math.cos(a) * far, dy: Math.sin(a) * (chip ? 60 + rnd() * 70 : 15 + rnd() * 40) - 8, r: chip ? 0 : 10 + rnd() * 12, spin: rnd() * 6 };
    });
    const STARS = Array.from({ length: 18 }, (_, i) => ({ a: (i / 18) * Math.PI * 2 + rnd() * 0.2, far: 220 + rnd() * 120, big: i % 3 === 0 }));

    function drawCracks(c, cx, cy, half, g) {
        if (g <= 0) return;
        c.save();
        c.lineCap = "round"; c.lineJoin = "round";
        CRACKS.forEach((L) => {
            const k = clamp((g - L.delay) / (1 - L.delay));
            if (k <= 0) return;
            const ox = cx + L.dir * (half - 30);
            const upto = (L.pts.length - 1) * k;
            const path = () => {
                c.beginPath(); c.moveTo(ox + L.pts[0][0], cy + L.pts[0][1]);
                for (let i = 1; i <= Math.ceil(upto); i++) {
                    const f = Math.min(1, upto - (i - 1));
                    const [x0, y0] = L.pts[i - 1], [x1, y1] = L.pts[i];
                    c.lineTo(ox + x0 + (x1 - x0) * f, cy + y0 + (y1 - y0) * f);
                }
            };
            c.strokeStyle = "rgba(255,220,170,.4)"; c.lineWidth = L.w + 1.5; c.translate(0, 2.5); path(); c.stroke(); c.translate(0, -2.5);
            c.strokeStyle = "rgba(0,0,0,.92)"; c.lineWidth = L.w + 1; path(); c.stroke();
        });
        c.restore();
    }
    function drawDust(c, cx, cy, k) {
        if (k <= 0 || k >= 1) return;
        const e = easeOut(k);
        DUST.forEach((d) => {
            const x = cx + d.dx * e, y = cy + d.dy * e + (d.chip ? 90 * k * k : 0);
            c.save();
            c.globalAlpha = (1 - k) * (d.chip ? 1 : 0.6);
            if (d.chip) { c.translate(x, y); c.rotate(d.spin * k * 4); c.fillStyle = "#6a4a2a"; c.fillRect(-6, -4, 12, 8); }
            else {
                const g = c.createRadialGradient(x, y, 0, x, y, d.r * (0.5 + 1.5 * e));
                g.addColorStop(0, "rgba(240,220,180,.75)"); g.addColorStop(1, "rgba(240,220,180,0)");
                c.fillStyle = g; c.beginPath(); c.arc(x, y, d.r * (0.5 + 1.5 * e), 0, Math.PI * 2); c.fill();
            }
            c.restore();
        });
    }
    function drawDesk(c, th) {
        const g = c.createRadialGradient(W * 0.45, H * 0.45, 60, W * 0.45, H * 0.45, W * 0.8);
        g.addColorStop(0, th.desk[0]); g.addColorStop(1, th.desk[1]);
        c.fillStyle = g; c.fillRect(0, 0, W, H);
        const spot = c.createRadialGradient(W / 2, H / 2, 20, W / 2, H / 2, 560);
        spot.addColorStop(0, "rgba(255,214,140,.25)"); spot.addColorStop(1, "rgba(255,214,140,0)");
        c.fillStyle = spot; c.fillRect(0, 0, W, H);
    }
    function drawCover(c, th, name, x, y, w, h, shine) {
        c.save();
        rr(c, x, y, w, h, [14, 26, 26, 14]);
        const g = c.createLinearGradient(x, y, x + w, y + h);
        g.addColorStop(0, th.cov[0]); g.addColorStop(1, th.cov[1]);
        c.fillStyle = g; c.fill();
        c.clip();
        c.strokeStyle = "rgba(236,196,120,.55)"; c.setLineDash([10, 7]); c.lineWidth = 3;
        rr(c, x + 14, y + 14, w - 28, h - 28, [8, 18, 18, 8]); c.stroke(); c.setLineDash([]);
        c.textAlign = "center"; c.fillStyle = "#f2d28a";
        const cx = x + w / 2;
        c.font = `700 ${w * 0.06}px "Noto Serif Bengali", "Hind Siliguri", serif`; c.fillText("গণ-শৈশব প্রজাতন্ত্র", cx, y + h * 0.2);
        c.shadowColor = "rgba(255,220,140,.9)"; c.shadowBlur = 30;
        c.font = `700 ${w * 0.3}px "Cinzel", serif`; c.fillText("✦", cx, y + h * 0.47);
        c.shadowBlur = 0;
        c.font = `800 ${w * 0.11}px "Baloo Da 2", "Hind Siliguri", sans-serif`; c.fillStyle = "#f6dc9c"; c.fillText("শৈশবের পাসপোর্ট", cx, y + h * 0.63);
        c.font = `600 ${w * 0.04}px "Cinzel", serif`; c.fillStyle = "#f2d28a"; c.fillText("C H I L D H O O D   P A S S P O R T", cx, y + h * 0.7);
        c.font = `700 ${w * 0.075}px "Baloo Da 2", "Hind Siliguri", sans-serif`; c.fillStyle = "#fff1cf"; c.fillText(name, cx, y + h * 0.82, w * 0.85);
        if (shine > 0 && shine < 1) {
            const sx = x - w + shine * w * 3;
            const sg = c.createLinearGradient(sx, y, sx + w * 0.5, y + h);
            sg.addColorStop(0, "rgba(255,240,200,0)"); sg.addColorStop(0.5, "rgba(255,240,200,.5)"); sg.addColorStop(1, "rgba(255,240,200,0)");
            c.fillStyle = sg; c.fillRect(x, y, w, h);
        }
        c.restore();
    }
    function drawInside(c, w, h) {
        const ig = c.createRadialGradient(w * 0.45, h * 0.45, 10, w * 0.45, h * 0.45, w);
        ig.addColorStop(0, "#fff6dc"); ig.addColorStop(0.6, "#f1dfb3"); ig.addColorStop(1, "#dcc28a");
        c.fillStyle = ig; rr(c, 0, 0, w, h, [14, 26, 26, 14]); c.fill();
        c.textAlign = "center";
        c.shadowColor = "rgba(255,200,90,.9)"; c.shadowBlur = 26;
        c.fillStyle = "#b8860b"; c.font = '700 96px "Cinzel", serif'; c.fillText("✦", w / 2, h * 0.5);
        c.shadowBlur = 0;
        c.fillStyle = "#7a1d1d"; c.font = '800 30px "Baloo Da 2", "Hind Siliguri", sans-serif'; c.fillText("শুভ যাত্রা!", w / 2, h * 0.5 + 58);
    }
    function drawStamp(c, x, y, k) {
        if (k <= 0) return;
        const s = (2.4 - 1.4 * easeOut(k)) * 0.6, a = clamp(k * 2) * 0.88;
        c.save();
        c.translate(x, y); c.rotate(-0.22); c.scale(s, s); c.globalAlpha = a;
        c.strokeStyle = "#c23b22"; c.fillStyle = "#c23b22";
        c.lineWidth = 7; c.beginPath(); c.arc(0, 0, 92, 0, Math.PI * 2); c.stroke();
        c.lineWidth = 3; c.beginPath(); c.arc(0, 0, 78, 0, Math.PI * 2); c.stroke();
        c.textAlign = "center";
        c.font = '800 38px "Baloo Da 2", "Hind Siliguri", sans-serif'; c.fillText("অনুমোদিত", 0, 10);
        c.font = '700 17px "Hind Siliguri", sans-serif'; c.fillText("✦ শৈশবে প্রবেশ ✦", 0, 40);
        c.font = '600 14px "Cinzel", serif'; c.fillText("APPROVED", 0, -36);
        c.restore();
    }
    function pill(c, text, x, y, alpha, scale = 1) {
        if (alpha <= 0) return;
        c.save();
        c.globalAlpha = alpha;
        c.font = '800 30px "Baloo Da 2", "Hind Siliguri", sans-serif';
        const w = c.measureText(text).width + 56;
        c.translate(x, y); c.scale(scale, scale);
        c.fillStyle = "rgba(0,0,0,.45)"; rr(c, -w / 2, -30, w, 60, [30, 30, 30, 30]); c.fill();
        c.fillStyle = "#ffe9bf"; c.textAlign = "center"; c.fillText(text, 0, 10);
        c.restore();
    }

    /* sound: the page's own sounds, played on cue while recording; small home-made ones if those can't be recorded */
    const CUES = [[T.land, ["stamp", "tableCrack"]], [T.hop, ["tick"]], [T.tap - 0.05, ["tick"]], [T.open[0], ["pageFlip"]], [T.burst, ["sparkle"]],
        [T.rise[0] + 0.1, ["whoosh"]], [T.stamp[0], ["stamp"]], [T.stamp[1] + 0.2, ["chime"]]];
    function fallbackAudio() {
        const AC = window.AudioContext || window.webkitAudioContext;
        if (!AC) return null;
        const ctx = new AC();
        const dest = ctx.createMediaStreamDestination();
        const out = ctx.createGain(); out.gain.value = 0.9; out.connect(dest);
        const buf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
        const noise = (at, dur, f, vol, type = "lowpass") => {
            const s = ctx.createBufferSource(); s.buffer = buf;
            const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.value = f;
            const g = ctx.createGain(); g.gain.setValueAtTime(vol, at); g.gain.exponentialRampToValueAtTime(0.001, at + dur);
            s.connect(fl).connect(g).connect(out); s.start(at); s.stop(at + dur + 0.05);
        };
        const tone = (at, f, f2, dur, vol, type = "sine") => {
            const o = ctx.createOscillator(); o.type = type;
            o.frequency.setValueAtTime(f, at); if (f2) o.frequency.exponentialRampToValueAtTime(f2, at + dur);
            const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(vol, at + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, at + dur);
            o.connect(g).connect(out); o.start(at); o.stop(at + dur + 0.05);
        };
        const SOUNDS = {
            stamp: (a) => { tone(a, 120, 45, 0.4, 0.95); noise(a, 0.25, 400, 0.7); },
            tableCrack: (a) => [0.02, 0.07, 0.11, 0.18, 0.26].forEach((s, i) => noise(a + s, 0.05, 3000 + i * 400, 0.25, "highpass")),
            tick: (a) => tone(a, 1800, null, 0.03, 0.05, "square"),
            pageFlip: (a) => noise(a, 0.4, 1800, 0.25, "bandpass"),
            sparkle: (a) => [1320, 1760, 2093, 2637].forEach((f, i) => tone(a + i * 0.07, f, null, 0.5, 0.08)),
            whoosh: (a) => noise(a, 0.4, 1200, 0.2, "bandpass"),
            chime: (a) => [784, 988, 1175, 1568].forEach((f, i) => tone(a + i * 0.16, f, null, 1.2, 0.08, "triangle"))
        };
        return {
            stream: dest.stream,
            async start() {
                if (ctx.state === "suspended") await ctx.resume();
                const t0 = ctx.currentTime + 0.05;
                CUES.forEach(([s, names]) => names.forEach((n) => SOUNDS[n] && SOUNDS[n](t0 + s)));
            },
            stop() { ctx.close(); }
        };
    }
    function pageAudio() {
        const S = GCP.sound;
        if (!S || !S.capture) return null;
        const wasOn = S.isEnabled();
        if (!wasOn) S.setEnabled(true);
        const cap = S.capture();
        if (!cap) { if (!wasOn) S.setEnabled(false); return null; }
        const timers = [];
        return {
            stream: cap.stream,
            start() { CUES.forEach(([s, names]) => timers.push(setTimeout(() => names.forEach((n) => S.play(n)), s * 1000))); },
            stop() { timers.forEach(clearTimeout); setTimeout(() => { cap.stop(); if (!wasOn) S.setEnabled(false); }, 300); }
        };
    }

    async function record({ png, theme, name, site, mount, progress, stampAt }) {
        const type = pickType();
        if (!type) throw new Error("recording not supported");
        const img = await createImageBitmap(png);
        if (document.fonts && document.fonts.ready) await document.fonts.ready;

        const canvas = document.createElement("canvas");
        canvas.width = W; canvas.height = H;
        const c = canvas.getContext("2d");
        if (mount) { mount.innerHTML = ""; mount.appendChild(canvas); }

        const th = theme && theme.cov ? theme : { cov: ["#8a2320", "#4e1210"], desk: ["#2a6964", "#0a201e"] };
        const BW = 400, BH = 566, BX = (W - BW) / 2, BY = (H - BH) / 2 - 30;
        const TABLE = BY + BH + 16;

        function frame(t) {
            drawDesk(c, th);

            const open = easeInOut(seg(t, T.open[0], T.open[1]));       // 0 closed … 1 open
            const shake = t > T.land && t < 0.95 ? Math.sin(t * 90) * 9 * (0.95 - t) / 0.35 : 0;
            c.save(); c.translate(shake, shake * 0.4);

            // the open passport coming up, as on the page: from a little smaller and lower, into place
            if (t > T.rise[0]) {
                const k = backOut(seg(t, T.rise[0], T.rise[1]));
                const s = 0.82 + 0.18 * k + 0.02 * seg(t, T.rise[1], LEN);
                c.save();
                c.globalAlpha = clamp(seg(t, T.rise[0], T.rise[0] + 0.35));
                c.translate(W / 2, H / 2 + (1 - clamp(k)) * 40); c.scale(s, s);
                c.shadowColor = "rgba(0,0,0,.55)"; c.shadowBlur = 40; c.shadowOffsetY = 20;
                c.drawImage(img, -W / 2, -H / 2, W, H);
                c.restore();
            }

            // the closed book on the table
            if (t < T.rise[0] + 0.3) {
                const f = fall(t);
                const near = clamp(1 + f.y / 900);
                const fade = 1 - seg(t, T.rise[0] - 0.1, T.rise[0] + 0.3);
                const lift = easeInOut(seg(t, T.open[0], T.rise[0])) * 0.12;   // it lifts a little as it opens, like on the page
                c.save();
                c.globalAlpha = fade;
                drawCracks(c, W / 2, TABLE, BW / 2, easeOut(seg(t, T.land, T.land + 0.55)));
                c.fillStyle = `rgba(0,0,0,${0.45 * near})`;
                c.beginPath(); c.ellipse(W / 2, BY + BH + 24, BW * 0.5 * (0.4 + 0.6 * near) * f.sx, 22, 0, 0, Math.PI * 2); c.fill();
                c.translate(BX + BW / 2, BY + BH + f.y); c.rotate(f.rot); c.scale(f.sx * (1 + lift), f.sy * (1 + lift)); c.translate(-BW / 2, -BH);
                c.fillStyle = "#e8d5a8"; rr(c, 10, 8, BW, BH - 16, [6, 14, 14, 6]); c.fill();       // the page block
                drawInside(c, BW, BH);
                if (open > 0.05) {                                                                 // light pouring out
                    const lg = c.createRadialGradient(BW / 2, BH / 2, 5, BW / 2, BH / 2, 80 + open * 650);
                    lg.addColorStop(0, `rgba(255,251,232,${0.9 * open})`); lg.addColorStop(0.4, `rgba(255,214,120,${0.55 * open})`); lg.addColorStop(1, "rgba(255,180,60,0)");
                    c.fillStyle = lg; c.fillRect(-700, -700, BW + 1400, BH + 1400);
                }
                const sx = Math.cos(open * Math.PI);                                                // the cover swings on its left edge
                c.save();
                c.scale(sx, 1);
                if (sx > 0) drawCover(c, th, name, 0, 0, BW, BH, seg(t, 1.1, 1.9));
                else { c.fillStyle = th.cov[1]; rr(c, 0, 0, BW, BH, [14, 26, 26, 14]); c.fill(); c.strokeStyle = "rgba(236,196,120,.35)"; c.lineWidth = 3; rr(c, 14, 14, BW - 28, BH - 28, [8, 18, 18, 8]); c.stroke(); }
                c.restore();
                c.restore();
            }
            drawDust(c, W / 2, TABLE, seg(t, T.land, T.land + 0.95));
            c.restore();

            // "ছুঁয়ে পাসপোর্ট খোলো" and the finger that taps it
            const label = seg(t, 1.15, 1.45) * (1 - seg(t, T.tap, T.tap + 0.2));
            pill(c, "👆 ছুঁয়ে পাসপোর্ট খোলো", W / 2, TABLE + 62, label);
            if (t > 1.6 && t < T.tap + 0.45) {
                const k = easeInOut(seg(t, 1.6, T.tap));
                const hx = W / 2 + 80 + (1 - k) * 260, hy = BY + BH * 0.55 + (1 - k) * 260;
                c.save(); c.globalAlpha = 1 - seg(t, T.tap + 0.15, T.tap + 0.45);
                c.font = "84px sans-serif"; c.textAlign = "center";
                c.fillText("👆", hx, hy + (t > T.tap - 0.08 && t < T.tap + 0.1 ? 10 : 0));
                c.restore();
            }
            const rip = seg(t, T.tap, T.tap + 0.55);
            if (rip > 0 && rip < 1) {
                c.save(); c.strokeStyle = `rgba(255,236,180,${0.8 * (1 - rip)})`; c.lineWidth = 6;
                c.beginPath(); c.arc(W / 2 + 60, BY + BH * 0.5 - 30, 20 + rip * 120, 0, Math.PI * 2); c.stroke(); c.restore();
            }

            // stars bursting out as it opens
            const sk = seg(t, T.burst, T.burst + 1.0);
            if (sk > 0 && sk < 1) {
                const e = easeOut(sk);
                c.save(); c.textAlign = "center"; c.fillStyle = "#ffd98a";
                c.shadowColor = "rgba(255,210,120,.9)"; c.shadowBlur = 14;
                STARS.forEach((st) => {
                    c.globalAlpha = 1 - sk;
                    c.font = `${st.big ? 44 : 30}px sans-serif`;
                    c.save(); c.translate(W / 2 + Math.cos(st.a) * st.far * e, BY + BH / 2 + Math.sin(st.a) * st.far * e); c.rotate(sk * 2.6);
                    c.fillText(st.big ? "★" : "✦", 0, 0); c.restore();
                });
                c.restore();
            }

            // a flash as the book hands over to the open passport
            const fl = seg(t, T.burst, T.burst + 0.3) * (1 - seg(t, T.rise[0] - 0.1, T.rise[0] + 0.4));
            if (fl > 0) {
                const fg = c.createRadialGradient(W / 2, H / 2, 10, W / 2, H / 2, W * 0.75);
                fg.addColorStop(0, `rgba(255,250,230,${0.95 * fl})`); fg.addColorStop(0.5, `rgba(255,220,140,${0.6 * fl})`); fg.addColorStop(1, `rgba(255,200,100,${0.15 * fl})`);
                c.fillStyle = fg; c.fillRect(0, 0, W, H);
            }

            // the stamp lands on the round mark at the photo's corner
            drawStamp(c, stampAt ? stampAt.x : W * 0.17, stampAt ? stampAt.y : H * 0.3, seg(t, T.stamp[0], T.stamp[1]));

            // the line at the bottom
            const b = easeOut(seg(t, T.banner[0], T.banner[1]));
            if (b > 0) {
                c.save();
                c.globalAlpha = b;
                c.fillStyle = "rgba(20,12,6,.78)";
                rr(c, W / 2 - 330, H - 96 + (1 - b) * 30, 660, 64, [32, 32, 32, 32]); c.fill();
                c.fillStyle = "#ffd27a"; c.textAlign = "center";
                c.font = '800 28px "Baloo Da 2", "Hind Siliguri", sans-serif';
                c.fillText(`তোমার শৈশবের পাসপোর্ট বানাও → ${site}`, W / 2, H - 54 + (1 - b) * 30, 620);
                c.restore();
            }
        }

        const audio = pageAudio() || fallbackAudio();
        const stream = canvas.captureStream(FPS);
        if (audio) audio.stream.getAudioTracks().forEach((tr) => stream.addTrack(tr));
        const rec = new MediaRecorder(stream, { mimeType: type[0], videoBitsPerSecond: 6000000 });
        const chunks = [];
        rec.ondataavailable = (e) => { if (e.data && e.data.size) chunks.push(e.data); };
        const done = new Promise((res) => { rec.onstop = res; });

        frame(0);
        rec.start(250);
        if (audio) await audio.start();
        const t0 = performance.now();
        await new Promise((resolve) => {
            function tick(now) {
                const t = (now - t0) / 1000;
                frame(Math.min(t, LEN));
                if (progress) progress(Math.min(1, t / LEN));
                if (t < LEN) requestAnimationFrame(tick); else resolve();
            }
            requestAnimationFrame(tick);
        });
        rec.stop();
        await done;
        if (audio) audio.stop();
        const blob = new Blob(chunks, { type: type[0].split(";")[0] });
        if (!blob.size) throw new Error("empty video");
        return { blob, ext: type[1], type: type[0].split(";")[0] };
    }

    return { supported, record };
})();
