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
        const marks = stage.querySelectorAll(".sp-es, .sp-warn, .sp-visa:not(.off), .sp-bw:not(.off):not(.q) .sp-seal");
        marks.forEach((el, i) => el.style.setProperty("--d", 300 + i * 70));
        stage.classList.add("sp-anim");
        let n = 0;
        const thud = setInterval(() => { play("stamp"); if (++n >= Math.min(6, marks.length)) clearInterval(thud); }, 260);
        setTimeout(() => stage.classList.remove("sp-anim"), 900 + marks.length * 70);
    }

    function draw(model, { animate = false } = {}) {
        GCP.spread.render(stage, model, { adult: model.own && model.adultOK && Boolean(settings().adult) });
        if (animate) stampIn();
    }

    // ======================================
    // 2. OPENING THE PASSPORT
    // ======================================

    function reveal(model) {
        show("reveal");
        $("coverName").textContent = model.nickname;
        const opened = model.own && settings().revealed;
        const open = () => {
            $("cover").classList.add("opening");
            play("pageFlip");
            setTimeout(() => {
                $("cover").hidden = true;
                $("view").hidden = false;
                $("actions").hidden = false;
                layout();
                draw(model, { animate: true });
                if (model.own) saveSettings({ revealed: true });
                showPending(model);
            }, reduced ? 0 : 520);
        };
        if (opened) {
            $("cover").hidden = true;
            $("view").hidden = false;
            $("actions").hidden = false;
            layout();
            draw(model);
            showPending(model);
        } else {
            $("cover").onclick = open;
        }
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!$("view").hidden) draw(model); });
    }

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

    function bindActions(model) {
        $("downloadBtn").onclick = async () => {
            const btn = $("downloadBtn");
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
            } catch (e) {
                console.error(e);
                toast("ছবি বানাতে সমস্যা হলো, আবার চেষ্টা করো।");
            }
            btn.disabled = false;
        };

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
                        return toast("পাঠানো হয়েছে ✓");
                    }
                }
                if (navigator.share) {
                    await navigator.share({ title: "শৈশবের পাসপোর্ট", text, url: link });
                    return toast("পাঠানো হয়েছে ✓");
                }
                await navigator.clipboard.writeText(text + " " + link);
                toast("লিংক কপি হয়েছে ✓ বন্ধুদের পাঠাও!");
            } catch (e) {
                if (e && e.name === "AbortError") return;
                try { await navigator.clipboard.writeText(link); toast("লিংক কপি হয়েছে ✓"); } catch (x) { toast("শেয়ার করা গেল না, ছবি নামিয়ে পাঠাও।"); }
            }
        };

        $("photoBtn").onclick = () => {
            saveSettings({ photoDone: false });
            location.reload();
        };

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
            $("makeOwn").hidden = false;
            bindActions(friend);
            reveal(friend);
            return;
        }
    }

    const model = GCP.spread.compute();
    const answered = Object.keys(GCP.storage.getJourney().answers || {}).length;
    if (!GCP.storage.getProfile() || answered < 3) {
        show("empty");
        return;
    }
    bindActions(model);
    if (!settings().photoDone) photoStep(model);
    else reveal(model);
});
