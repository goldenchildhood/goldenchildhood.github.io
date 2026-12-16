/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   PASSPORT PAGE
   ------------------------------------------
   empty → photo → closed cover → open passport
   • the open passport is one 1310×1110 stage,
     shown scaled; on phones one page at a time
   • the same stage is saved as the share picture
   • #s=… opens a friend's passport
========================================== */

document.addEventListener("DOMContentLoaded", () => {

    const $ = (id) => document.getElementById(id);
    const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    const settings = () => GCP.storage.getSettings() || {};
    const saveSettings = (patch) => GCP.storage.saveSettings(Object.assign(settings(), patch));
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const steps = { empty: $("emptyStep"), photo: $("photoStep"), reveal: $("revealStep") };
    function show(name) {
        Object.entries(steps).forEach(([key, node]) => { node.hidden = key !== name; });
        window.scrollTo({ top: 0, behavior: "auto" });
    }

    let toastTimer = 0;
    function toast(text) {
        const t = $("toast");
        t.textContent = text;
        t.classList.add("on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => t.classList.remove("on"), 2600);
    }
    const play = (name) => { if (GCP.sound && GCP.sound.isEnabled()) GCP.sound.play(name); };

    // ======================================
    // 1. THE OPEN PASSPORT ON SCREEN
    // ======================================

    const stage = $("stage"), scroller = $("scroller"), scaler = $("scaler"), inner = $("inner");
    let mode = "page";

    const SW = GCP.spread.W || 1310, SH = GCP.spread.H || 1110, HALF = 540;
    /* on a phone, "page" mode shows one page at a time: left page, right page, then the boarding pass */
    const LABELS = ["১/৩ · তুমি কে", "২/৩ · ভিসা, গুপ্তধন, ব্যাজ", "৩/৩ · বোর্ডিং পাস"];
    let snaps = [0];
    function layout() {
        const w = scroller.clientWidth;
        const phone = w < 760;
        $("modes").hidden = !phone;
        $("pager").hidden = !(phone && mode === "page");
        const paged = phone && mode === "page";
        const s = paged ? w / HALF : Math.min(1, w / SW);
        scaler.style.width = SW * s + "px";
        scaler.style.height = SH * s + "px";
        inner.style.transform = `scale(${s})`;
        scroller.classList.toggle("paged", paged);
        scaler.style.setProperty("--half", HALF * s + "px");
        scaler.style.setProperty("--end", (SW - HALF) * s + "px");
        snaps = [0, HALF * s, (SW - HALF) * s];
        updatePager();
    }
    const pageNow = () => {
        let best = 0;
        snaps.forEach((x, i) => { if (Math.abs(scroller.scrollLeft - x) < Math.abs(scroller.scrollLeft - snaps[best])) best = i; });
        return best;
    };
    function updatePager() {
        const p = pageNow();
        $("toLeft").disabled = p === 0;
        $("toRight").disabled = p === snaps.length - 1;
        $("pageLabel").textContent = LABELS[p];
    }
    const goPage = (d) => {
        const p = Math.max(0, Math.min(snaps.length - 1, pageNow() + d));
        scroller.scrollTo({ left: snaps[p], behavior: "smooth" });
        play("pageFlip");
    };
    scroller.addEventListener("scroll", () => requestAnimationFrame(updatePager), { passive: true });
    $("toRight").onclick = () => goPage(1);
    $("toLeft").onclick = () => goPage(-1);
    $("modes").addEventListener("click", (e) => {
        const b = e.target.closest("button[data-mode]");
        if (!b) return;
        mode = b.dataset.mode;
        [...$("modes").children].forEach((x) => x.classList.toggle("on", x === b));
        layout();
    });
    window.addEventListener("resize", layout);

    /* stamps land one after another */
    function stampIn() {
        if (reduced) return;
        const marks = stage.querySelectorAll(".sp-approved, .sp-es, .sp-warn, .sp-visa:not(.off), .sp-bw:not(.off):not(.q) .sp-seal");
        marks.forEach((el, i) => el.style.setProperty("--d", 300 + i * 70));
        stage.classList.add("sp-anim");
        let n = 0;
        const thud = setInterval(() => { play("stamp"); if (++n >= Math.min(6, marks.length)) clearInterval(thud); }, 260);
        setTimeout(() => stage.classList.remove("sp-anim"), 900 + marks.length * 70);
    }

    function draw(model, { animate = false } = {}) {
        if (model.own) model.theme = settings().theme || "red";
        GCP.spread.render(stage, model, { adult: model.own && model.adultOK && Boolean(settings().adult), theme: model.theme });
        if (animate) stampIn();
    }

    // ======================================
    // 2. OPENING THE PASSPORT
    // ======================================

    /* the closed passport wears the colour picked under it */
    function coverTheme(model) {
        const id = model.own ? settings().theme || "red" : model.theme;
        const theme = (GCP.PASSPORT_THEMES || []).find((t) => t.id === id) || {};
        if (theme.cov) { $("cover").style.setProperty("--c1", theme.cov[0]); $("cover").style.setProperty("--c2", theme.cov[1]); }
    }

    function reveal(model, { direct = false } = {}) {
        show("reveal");
        $("coverName").textContent = model.nickname;
        coverTheme(model);
        const intro = $("intro");

        /* it lands: a thud, the table cracks, a puff of dust, the screen shakes a little */
        function land() {
            if (reduced) return;
            setTimeout(() => {
                play("stamp");
                play("tableCrack");
                if (navigator.vibrate) navigator.vibrate(30);
                intro.classList.add("shake", "landed");
                const dust = $("dust");
                for (let i = 0; i < 22; i++) {
                    const d = document.createElement("i");
                    const chip = i % 3 === 0;                             // a few bits of wood fly too
                    if (chip) d.className = "chip";
                    const a = Math.PI + (i / 21) * Math.PI;
                    d.style.setProperty("--dx", Math.cos(a) * (chip ? 120 + Math.random() * 120 : 70 + Math.random() * 90) + "px");
                    d.style.setProperty("--dy", Math.sin(a) * (chip ? 40 + Math.random() * 50 : 10 + Math.random() * 30) - 6 + "px");
                    dust.appendChild(d);
                }
                setTimeout(() => play("tick"), 240);                     // the little second bump
                setTimeout(() => { dust.innerHTML = ""; intro.classList.remove("shake"); }, 1000);
            }, 600);
        }
        /* browsers allow no sound before the page is touched, so the passport waits in the
           air: the first touch drops it (with its thud and the crack), the next one opens it */
        /* the landing is the big moment, so it always waits for that first touch and is heard,
           even if the journey was played without sound */
        const canSound = Boolean(GCP.sound && GCP.sound.isSupported());
        let waiting = !reduced && canSound && !direct;
        let droppedAt = 0;
        if (waiting) {
            intro.classList.add("waiting");
            $("coverTap").innerHTML = `<span aria-hidden="true">👆</span> ছুঁয়ে পাসপোর্ট নামাও`;
            const drop = () => {
                window.removeEventListener("pointerdown", drop, true);
                GCP.sound.setEnabled(true);
                waiting = false;
                droppedAt = performance.now();                       // this touch only drops it; the next one opens it
                intro.classList.remove("waiting");
                $("coverTap").innerHTML = `<span aria-hidden="true">👆</span> ছুঁয়ে পাসপোর্ট খোলো`;
                const book = $("cover");
                [book, ...intro.querySelectorAll(".pv-shadow, .pv-tap")].forEach((n) => { n.style.animation = "none"; void n.offsetWidth; n.style.animation = ""; });
                land();
            };
            window.addEventListener("pointerdown", drop, true);
        } else if (!direct) {
            land();
        }

        let opening = false;
        const open = () => {
            if (opening || waiting || performance.now() - droppedAt < 1100) return;
            opening = true;
            $("cover").classList.add("opening");
            $("coverTap").style.visibility = "hidden";
            play("pageFlip");
            setTimeout(() => {
                play("sparkle");
                const box = $("cover").getBoundingClientRect(), host = intro.getBoundingClientRect();
                for (let i = 0; i < 16; i++) {
                    const sp = document.createElement("span");
                    sp.className = "pv-sparkle"; sp.textContent = i % 3 ? "✦" : "★";
                    sp.style.left = box.left - host.left + box.width / 2 + "px";
                    sp.style.top = box.top - host.top + box.height / 2 + "px";
                    const a = (i / 16) * Math.PI * 2;
                    sp.style.setProperty("--dx", Math.cos(a) * 190 + "px");
                    sp.style.setProperty("--dy", Math.sin(a) * 190 + "px");
                    intro.appendChild(sp);
                    setTimeout(() => sp.remove(), 1200);
                }
            }, reduced ? 0 : 420);
            setTimeout(() => intro.classList.add("gone"), reduced ? 0 : 1050);
            setTimeout(showOpen, reduced ? 0 : 1380);
        };
        const showOpen = () => {
                intro.hidden = true;
                $("view").hidden = false;
                $("actions").hidden = false;
                $("view").classList.remove("enter"); void $("view").offsetWidth; $("view").classList.add("enter");
                layout();
                draw(model, { animate: true });
                if (model.own) saveSettings({ revealed: true });
                showPending(model);
                if (!history.state || history.state.pv !== "open") history.pushState({ pv: "open" }, "");   // Back returns to the cover
        };
        $("cover").onclick = open;
        if (direct) showOpen();                                          // came from Facebook: already opened there once

        /* back to the closed cover: it drops onto the table again, in the colour now picked */
        reveal.toCover = () => {
            $("view").hidden = true;
            $("actions").hidden = true;
            intro.hidden = false;
            intro.classList.remove("gone", "landed", "shake");
            $("cover").classList.remove("opening");
            $("coverTap").style.visibility = "";
            coverTheme(model);
            const book = $("cover");
            book.style.animation = "none"; void book.offsetWidth; book.style.animation = "";
            book.querySelectorAll(".pv-shadow").forEach((n) => { n.style.animation = "none"; void n.offsetWidth; n.style.animation = ""; });
            intro.querySelectorAll(".pv-tap").forEach((n) => { n.style.animation = "none"; void n.offsetWidth; n.style.animation = ""; });
            opening = false;
            window.scrollTo({ top: 0, behavior: "auto" });
            land();
        };
        $("toCover").onclick = () => {
            if (history.state && history.state.pv === "open") history.back(); else reveal.toCover();
        };
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!$("view").hidden) draw(model); });
    }

    /* the browser's Back button: closes the video window first, then goes from the open passport to its cover */
    window.addEventListener("popstate", () => {
        if (!$("rec").hidden) { $("rec").hidden = true; $("recFrame").innerHTML = ""; return; }
        if (!$("view").hidden && reveal.toCover) reveal.toCover();
    });

    function showPending(model) {
        if (!model.own) return;
        const left = GCP.VISAS.filter((v) => v.built && !model.games[v.id]).length;
        const notYet = GCP.VISAS.filter((v) => !v.built).length;
        const bits = [];
        if (left) bits.push(`${bn(left)}টা খেলার ভিসা তুমি এখনো নাওনি`);
        if (notYet) bits.push(`আরও ${bn(notYet)}টা খেলা শিগগিরই আসছে`);
        $("pending").hidden = !bits.length;
        $("pending").textContent = bits.join(" · ") + (bits.length ? "।" : "");
    }

    // ======================================
    // 3. SAVE AND SHARE
    // ======================================

    const track = (name, title) => { if (GCP.track) GCP.track(name, title); };

    function shareLink(model) {
        return (GCP.SITE_URL || location.origin + "/") + "passport.html#s=" + GCP.spread.encode(model);
    }
    function fileName(model) {
        const safe = String(model.nickname).replace(/[^\wঀ-৿-]+/g, "-").slice(0, 30) || "passport";
        return `golden-childhood-${safe}.png`;
    }

    async function makeFile(model) {
        const blob = await GCP.spread.toBlob(stage);
        if (!blob) throw new Error("no picture");
        return new File([blob], fileName(model), { type: "image/png" });
    }

    /* the video: the closed passport drops, opens, and the spread comes up */
    async function makeVideo(model) {
        if (GCP.inapp.active) { GCP.inapp.ask("ভিডিও"); return; }
        if (!GCP.passportVideo || !GCP.passportVideo.supported()) {
            toast("এই browser-এ ভিডিও বানানো যায় না 😔 Chrome-এ চেষ্টা করো, নয়তো ছবি নামাও।");
            return;
        }
        const btn = $("videoBtn");
        btn.disabled = true;
        $("rec").hidden = false;
        history.pushState({ pv: "rec" }, "");
        $("recTitle").textContent = "🎬 তোমার ভিডিও তৈরি হচ্ছে… একটু অপেক্ষা করো";
        $("recActions").hidden = true;
        $("recBar").style.width = "0%";
        try {
            stage.classList.add("sp-nostamp");                       // the video stamps it itself, as it lands
            const png = await GCP.spread.toBlob(stage).finally(() => stage.classList.remove("sp-nostamp"));
            /* the stamp lands on the round mark at the lower left corner of the photo, clear of the name and the area */
            const ring = stage.querySelector(".sp-ring2");
            let stampAt = null;
            if (ring) {
                const sr = stage.getBoundingClientRect(), r = ring.getBoundingClientRect(), k = sr.width / (GCP.spread.W || 1310);
                stampAt = { x: (r.left - sr.left + r.width / 2) / k, y: (r.top - sr.top + r.height / 2) / k };
            }
            const theme = (GCP.PASSPORT_THEMES || []).find((t) => t.id === (settings().theme || "red")) || GCP.PASSPORT_THEMES[0];
            const { blob, ext, type } = await GCP.passportVideo.record({
                png, theme, name: model.nickname, stampAt,
                site: (GCP.SITE_URL || location.origin).replace(/^https?:\/\//, "").replace(/\/$/, ""),
                mount: $("recFrame"),
                progress: (k) => { $("recBar").style.width = Math.round(k * 100) + "%"; }
            });
            const file = new File([blob], fileName(model).replace(/\.png$/, "." + ext), { type });
            const url = URL.createObjectURL(file);
            const a = document.createElement("a");
            a.href = url; a.download = file.name;
            document.body.appendChild(a); a.click(); a.remove();
            setTimeout(() => URL.revokeObjectURL(url), 8000);
            play("stamp");
            $("recTitle").textContent = "✓ ভিডিও নামানো হয়েছে! Facebook, WhatsApp-এ দাও।";
            track("video-download", "ভিডিও নামানো");
            $("recActions").hidden = false;
            $("recShare").hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
            $("recShare").onclick = async () => {
                try { await navigator.share({ files: [file], text: "আমার শৈশবের পাসপোর্ট খুলে দেখো! তুমিও তোমারটা বানাও → " + shareLink(model) }); track("share", "বন্ধুকে পাঠানো"); } catch (e) { /* closed */ }
            };
        } catch (e) {
            console.error(e);
            $("recTitle").textContent = "ভিডিও বানাতে সমস্যা হলো 😔 ছবি নামিয়ে পাঠাও।";
            $("recActions").hidden = false;
            $("recShare").hidden = true;
        }
        $("recClose").onclick = () => {
            if (history.state && history.state.pv === "rec") history.back();
            else { $("rec").hidden = true; $("recFrame").innerHTML = ""; }
        };
        btn.disabled = false;
    }

    function bindActions(model) {
        $("downloadBtn").onclick = async () => {
            const btn = $("downloadBtn");
            if (GCP.inapp.active) {
                /* an iPhone's share sheet can save the picture even here; Android must go to Chrome */
                if (GCP.inapp.ios && navigator.canShare) {
                    btn.disabled = true;
                    toast("ছবি তৈরি হচ্ছে…");
                    try {
                        const file = await makeFile(model);
                        if (navigator.canShare({ files: [file] })) {
                            await navigator.share({ files: [file] });
                            btn.disabled = false;
                            return;
                        }
                    } catch (e) {
                        if (e && e.name === "AbortError") { btn.disabled = false; return; }
                    }
                    btn.disabled = false;
                }
                GCP.inapp.ask("ছবি");
                return;
            }
            btn.disabled = true;
            toast("ছবি তৈরি হচ্ছে…");
            try {
                const file = await makeFile(model);
                const url = URL.createObjectURL(file);
                const a = document.createElement("a");
                a.href = url; a.download = file.name;
                document.body.appendChild(a); a.click(); a.remove();
                setTimeout(() => URL.revokeObjectURL(url), 4000);
                play("stamp");
                toast("ছবি নামানো হয়েছে ✓ এবার Facebook-এ দাও!");
                track("image-download", "ছবি নামানো");
            } catch (e) {
                console.error(e);
                toast("ছবি বানাতে সমস্যা হলো, আবার চেষ্টা করো।");
            }
            btn.disabled = false;
        };

        $("videoBtn").onclick = () => makeVideo(model);

        $("shareBtn").onclick = async () => {
            const link = shareLink(model);
            const text = model.own
                ? `ছোটবেলায় ফিরে গিয়ে ${bn(model.memYes)}টা পুরোনো কথা মনে পড়ে গেল, আর বাঁদরামি নাকি ${bn(model.banor)}%! 🐒 তুমিও তোমারটা দেখো →`
                : "তুমিও তোমার শৈশবের পাসপোর্টটা বানিয়ে ফেলো →";
            try {
                if (navigator.canShare) {
                    $("shareBtn").disabled = true;
                    const file = await makeFile(model).catch(() => null);
                    $("shareBtn").disabled = false;
                    if (file && navigator.canShare({ files: [file] })) {
                        await navigator.share({ files: [file], text: text + " " + link });
                        track("share", "বন্ধুকে পাঠানো");
                        return toast("পাঠানো হয়েছে ✓");
                    }
                }
                if (navigator.share) {
                    await navigator.share({ title: "শৈশবের পাসপোর্ট", text, url: link });
                    track("share", "বন্ধুকে পাঠানো");
                    return toast("পাঠানো হয়েছে ✓");
                }
                await navigator.clipboard.writeText(text + " " + link);
                track("share-copy", "লিংক কপি");
                toast("লিংক কপি হয়েছে ✓ বন্ধুদের পাঠাও!");
            } catch (e) {
                if (e && e.name === "AbortError") return;
                try { await navigator.clipboard.writeText(link); track("share-copy", "লিংক কপি"); toast("লিংক কপি হয়েছে ✓"); } catch (x) { toast("শেয়ার করা গেল না, ছবি নামিয়ে পাঠাও।"); }
            }
        };

        $("photoBtn").onclick = () => {
            saveSettings({ photoDone: false });
            location.reload();
        };

        if (model.own && GCP.PASSPORT_THEMES) {
            const box = $("themes");
            box.hidden = false;
            const paint = () => {
                const cur = settings().theme || "red";
                box.innerHTML = `<span>🎨 পাসপোর্টের রং বাছো</span>` + GCP.PASSPORT_THEMES.map((t) =>
                    `<button type="button" class="pv-theme${t.id === cur ? " on" : ""}" data-t="${t.id}"><i style="--a:${t.sw[0]};--b:${t.sw[1]}"></i>${t.name}</button>`).join("");
            };
            paint();
            box.onclick = (e) => {
                const b = e.target.closest(".pv-theme");
                if (!b) return;
                saveSettings({ theme: b.dataset.t });
                paint();
                draw(model);
                play("pageFlip");
            };
        }

        if (model.own && model.adultOK) {
            $("adultRow").hidden = false;
            $("adultToggle").checked = Boolean(settings().adult);
            $("adultToggle").onchange = (e) => {
                saveSettings({ adult: e.target.checked });
                draw(model);
                play(e.target.checked ? "stamp" : "tick");
                if (e.target.checked) toast("😏 অফিসার এবার মুখ খুলেছেন…");
            };
        }
    }

    // ======================================
    // 4. PHOTO STEP
    // ======================================

    let cropper = null;
    function photoStep(model) {
        show("photo");
        if (cropper) return;
        cropper = GCP.photoUpload({
            canvas: $("cropCanvas"),
            input: $("photoInput"),
            zoom: $("zoomRange"),
            onReady: () => {
                $("cropEmpty").hidden = true;
                $("zoomRow").hidden = false;
                $("cropHint").hidden = false;
                $("changePhoto").hidden = false;
                $("usePhoto").disabled = false;
            }
        });
        $("usePhoto").onclick = () => {
            const data = cropper.export();
            if (data && !GCP.storage.savePhoto(data)) alert("ছবিটা সেভ করা গেল না — ব্রাউজারের জায়গা কম। ছবি ছাড়াই চলো।");
            saveSettings({ photoDone: true });
            model.photo = GCP.storage.getPhoto();
            reveal(model);
        };
        $("skipPhoto").onclick = () => {
            saveSettings({ photoDone: true });
            reveal(model);
        };
    }

    // ======================================
    // 5. START
    // ======================================

    if (settings().sound) {
        const unlock = () => { GCP.sound.setEnabled(true); window.removeEventListener("pointerdown", unlock); };
        window.addEventListener("pointerdown", unlock);
    }

    const shared = location.hash.match(/#s=([\w-]+)/);
    if (shared) {
        const friend = GCP.spread.decode(shared[1]);
        if (friend) {
            $("chapterLabel").textContent = "বন্ধুর পাসপোর্ট";
            $("sharedNote").hidden = false;
            $("sharedNote").textContent = `দেখো তো, ${friend.nickname}-এর ছোটবেলা কেমন ছিল! খুলে দেখো, তারপর নিজেরটা বানাও।`;
            $("photoBtn").hidden = true;
            $("downloadBtn").hidden = true;
            $("videoBtn").hidden = true;
            $("makeOwn").hidden = false;
            $("makeOwn").addEventListener("click", () => track("friend-make-own", "বন্ধুর পাসপোর্ট দেখে নিজেরটা বানাতে গেল"));
            bindActions(friend);
            reveal(friend);
            return;
        }
    }

    const arrived = GCP.inapp.receive();                                 // sent here from the Facebook / Messenger browser
    const model = GCP.spread.compute();
    const answered = Object.keys(GCP.storage.getJourney().answers || {}).length;
    if (!GCP.storage.getProfile() || answered < 3) {
        show("empty");
        return;
    }
    bindActions(model);
    if (arrived) { reveal(model, { direct: true }); toast("পাসপোর্ট চলে এসেছে ✓ এবার “ছবি নামাও” চাপো"); }
    else if (!settings().photoDone) photoStep(model);
    else reveal(model);
});
