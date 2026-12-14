/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   THE OPEN PASSPORT (1310 × 1110, landscape)
   ------------------------------------------
   compute(): turns the day's answers, games and
   treasure into a passport model
   render():  draws the open passport into a stage
   toBlob():  the same stage as a PNG to share
   encode()/decode(): the friend link (#s=…)
========================================== */

window.GCP = window.GCP || {};

GCP.spread = (function () {

    const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
    const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
    const PLACE_IDS = () => GCP.JOURNEY.map((p) => p.id);
    const MEDALS = ["", "🥉", "🥈", "🥇"];

    // ======================================
    // 1. THE MODEL
    // ======================================

    function bandFor(p) { return GCP.BANOR_BANDS.find((b) => p >= b.min); }

    /* top four places become the character mix, shares summing to 100 */
    function mixFrom(placePct) {
        const ranked = Object.keys(placePct).filter((k) => placePct[k] > 0)
            .sort((a, b) => placePct[b] - placePct[a]).slice(0, 4);
        if (!ranked.length) return [];
        const sum = ranked.reduce((n, k) => n + placePct[k], 0);
        const mix = ranked.map((k) => ({ place: k, pct: Math.round((placePct[k] / sum) * 100) }));
        mix[0].pct += 100 - mix.reduce((n, c) => n + c.pct, 0);
        return mix;
    }

    function compute() {
        const profile = GCP.storage.getProfile() || {};
        const journey = GCP.storage.getJourney();
        const answers = journey.answers || {};
        const yes = new Set(Object.keys(answers).filter((id) => answers[id] && answers[id].v === "yes" && GCP.MEMORY[id]));
        const birthYear = Number(profile.birthYear) || (profile.dateOfBirth ? Number(profile.dateOfBirth.slice(0, 4)) : 0);

        const placePct = {};
        PLACE_IDS().forEach((pid) => {
            const all = GCP.memoriesOf(pid);
            placePct[pid] = all.length ? Math.round((all.filter((m) => yes.has(m.id)).length / all.length) * 100) : 0;
        });

        const naughty = GCP.MEMORIES.filter((m) => m.naughty);
        const games = {};
        Object.keys(journey.games || {}).forEach((id) => {
            const g = journey.games[id];
            if (g && g.played) games[id] = { value: Number(g.value) || 0, medal: g.medal || "" };
        });
        const broom = games.broom ? games.broom.value : -1;
        let banor = naughty.length ? Math.round((naughty.filter((m) => yes.has(m.id)).length / naughty.length) * 100) : 0;
        if (broom === 0) banor = Math.min(100, banor + 12);
        const card = journey.extras && journey.extras.memcard;
        if (card === "1x" || card === "2x" || card === "3x") banor = Math.min(100, banor + 5);   // the memory-card shop wink

        const owned = GCP.MEMORIES.filter((m) => m.thing && yes.has(m.id)).map((m) => m.id);
        let treasure = (journey.treasure || []).filter((id) => owned.includes(id));
        if (!treasure.length) treasure = owned.filter((id) => GCP.MEMORY[id].rare).concat(owned.filter((id) => !GCP.MEMORY[id].rare));
        treasure = treasure.slice(0, 9);

        const visited = Math.max((journey.visited || []).length, PLACE_IDS().filter((p) => placePct[p] > 0).length);
        const model = {
            own: true,
            nickname: (profile.nickname || profile.name || "শৈশবের যাত্রী").trim(),
            birthYear,
            area: (profile.childhoodLocation || "").trim(),
            photo: GCP.storage.getPhoto ? GCP.storage.getPhoto() : null,
            mix: mixFrom(placePct),
            rare: GCP.MEMORIES.filter((m) => m.rare && yes.has(m.id)).length,
            banor,
            memYes: yes.size,
            visited: Math.min(visited, PLACE_IDS().length),
            games,
            broom,
            treasure
        };

        const ctx = {
            yes, placePct, birthYear, games,
            memoryPct: GCP.MEMORIES.length ? (yes.size / GCP.MEMORIES.length) * 100 : 0,
            played: (id) => Boolean(games[id]),
            builtCount: GCP.VISAS.filter((v) => v.built).length,
            builtPlayed: GCP.VISAS.filter((v) => v.built && games[v.id]).length
        };
        model.badges = GCP.PASSPORT_BADGES.filter((b) => { try { return b.test(ctx); } catch (e) { return false; } }).map((b) => b.id);
        model.level = levelFor(model, answers);
        return finish(model);
    }

    function levelFor(model, answers) {
        /* the era-aware score (a 2010s kid isn't punished for missing আলিফ লায়লা) */
        let score = GCP.MEMORIES.length ? Math.round((model.memYes / GCP.MEMORIES.length) * 100) : 0;
        try { if (GCP.scoring && answers) score = GCP.scoring.compute(answers, model.birthYear || null).total; } catch (e) { /* keep the plain share */ }
        model.score = score;
        const tier = GCP.tierFor ? GCP.tierFor(score) : null;
        return tier ? { n: tier.level, icon: tier.icon, rank: tier.rank } : { n: 1, icon: "🌱", rank: "" };
    }

    /* fields every model gets, mine or a friend's */
    function finish(model) {
        const top = model.mix[0] ? model.mix[0].place : "games-sports";
        model.top = top;
        model.band = bandFor(model.banor);
        model.played = GCP.VISAS.filter((v) => model.games[v.id]).length;
        model.gold = GCP.VISAS.filter((v) => model.games[v.id] && model.games[v.id].medal === "🥇").length;
        model.age = model.birthYear ? new Date().getFullYear() - model.birthYear : 0;
        model.adultOK = model.age >= 18;
        model.rarity = model.rare >= 6 ? "✦✦ অতি দুর্লভ" : model.rare >= 3 ? "✦ দুর্লভ" : "সাধারণ";
        model.number = "GCP-" + hash(model.nickname + model.birthYear).slice(0, 7);
        return model;
    }

    function hash(text) {
        let h = 2166136261;
        for (const ch of String(text)) { h ^= ch.codePointAt(0); h = Math.imul(h, 16777619); }
        return (h >>> 0).toString(36).toUpperCase().padStart(7, "0");
    }

    // ======================================
    // 2. FRIEND LINK
    // ======================================

    function encode(m) {
        const pids = PLACE_IDS();
        const data = {
            v: 1, n: m.nickname.slice(0, 30), y: m.birthYear || 0, a: m.area.slice(0, 40),
            c: m.mix.map((c) => [pids.indexOf(c.place), c.pct]), r: m.rare, b: m.banor, m: m.memYes, p: m.visited,
            g: GCP.VISAS.filter((v) => m.games[v.id]).map((v) => [GCP.VISAS.indexOf(v), m.games[v.id].value, MEDALS.indexOf(m.games[v.id].medal)]),
            w: m.broom, t: m.treasure,
            d: m.badges.map((id) => GCP.PASSPORT_BADGES.findIndex((b) => b.id === id)),
            l: m.level.n, h: m.theme || "red"
        };
        const bytes = new TextEncoder().encode(JSON.stringify(data));
        let bin = "";
        bytes.forEach((x) => { bin += String.fromCharCode(x); });
        return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
    }

    function decode(code) {
        try {
            const bin = atob(code.replace(/-/g, "+").replace(/_/g, "/"));
            const d = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, (c) => c.charCodeAt(0))));
            if (!d || d.v !== 1) return null;
            const pids = PLACE_IDS();
            const num = (x, lo, hi) => Math.max(lo, Math.min(hi, Math.round(Number(x) || 0)));
            const games = {};
            (Array.isArray(d.g) ? d.g : []).forEach(([i, value, medal]) => {
                const v = GCP.VISAS[num(i, 0, GCP.VISAS.length - 1)];
                if (v) games[v.id] = { value: num(value, 0, 99999), medal: MEDALS[num(medal, 0, 3)] || "" };
            });
            const broom = num(d.w, -1, 1);
            if (broom >= 0) games.broom = { value: broom, medal: "" };
            const tier = (GCP.TIERS || []).find((t) => t.level === num(d.l, 1, 4));
            return finish({
                own: false,
                nickname: String(d.n || "বন্ধু").slice(0, 30),
                birthYear: num(d.y, 0, 2030),
                area: String(d.a || "").slice(0, 40),
                photo: null,
                mix: (Array.isArray(d.c) ? d.c : []).slice(0, 4).map(([i, pct]) => ({ place: pids[num(i, 0, pids.length - 1)], pct: num(pct, 0, 100) })),
                rare: num(d.r, 0, 99),
                banor: num(d.b, 0, 100),
                memYes: num(d.m, 0, GCP.MEMORIES.length),
                visited: num(d.p, 0, pids.length),
                games, broom,
                treasure: (Array.isArray(d.t) ? d.t : []).filter((id) => GCP.MEMORY[id]).slice(0, 9),
                badges: (Array.isArray(d.d) ? d.d : []).map((i) => GCP.PASSPORT_BADGES[i]).filter(Boolean).map((b) => b.id),
                level: tier ? { n: tier.level, icon: tier.icon, rank: tier.rank } : { n: 1, icon: "🌱", rank: "" },
                theme: (GCP.PASSPORT_THEMES || []).some((t) => t.id === d.h) ? d.h : "red"
            });
        } catch (e) {
            return null;
        }
    }

    // ======================================
    // 3. DRAWING
    // ======================================

    function shortName(label) {
        return label.split(/,| আর | ও /)[0].trim();
    }

    function roastFor(m, adult) {
        if (adult && m.adultOK) return { text: GCP.ADULT_ROASTS[parseInt(hash(m.nickname), 36) % GCP.ADULT_ROASTS.length], adult: true };
        if (m.broom === 0) return { text: GCP.ROAST_BROOM, icon: "🧹" };
        if (m.banor >= 86) return { text: GCP.ROAST_LEGEND, icon: "🐒" };
        return { text: GCP.ROASTS[m.top] || GCP.ROAST_BROOM, icon: "" };
    }

    function asciiName(text) {
        const t = String(text).toUpperCase().replace(/[^A-Z0-9 ]/g, "").trim().replace(/\s+/g, "<");
        return t || "SHOISHOB";
    }
    const MRZ_CODE = {
        "school-life": "BACKBENCH", "food-tiffin": "TIFFIN<CHOR", "games-sports": "CAPTAIN", "village-nature": "DOSSHI",
        "fashion-lifestyle": "TREASURE", "playhouse": "RADHUNI", "city-transport": "EXPLORER", "music-entertainment": "TV<POKA",
        "communication-technology": "MISSEDCALL", "internet-digital-life": "HACKER", "electricity-nightlife": "HARIKEN", "family-festivals": "NANUBARI"
    };
    const W = 1310, H = 1110;           // the stage, on screen and in the saved picture
    function mrz(m) {
        const pad = (s, n) => (s + "<".repeat(n)).slice(0, n);
        const l1 = pad(`P<BGD<${asciiName(m.nickname)}<<${MRZ_CODE[m.top] || "KID"}<<${m.birthYear || "XXXX"}KID`, 40);
        const l2 = pad(`${m.number.replace("-", "")}<${m.birthYear || "XXXX"}<BGD<<MEM${String(m.memYes).padStart(3, "0")}<<BANOR${String(m.banor).padStart(3, "0")}`, 40);
        return esc(l1) + "<br>" + esc(l2);
    }

    function qrImage() {
        try {
            if (typeof qrcode !== "function") return "";
            const qr = qrcode(0, "M");
            qr.addData(GCP.SITE_URL || location.origin);
            qr.make();
            const n = qr.getModuleCount(), cell = 6, pad = 0;
            const c = document.createElement("canvas");
            c.width = c.height = n * cell + pad * 2;
            const g = c.getContext("2d");
            g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
            g.fillStyle = "#1a140f";
            for (let r = 0; r < n; r++) for (let q = 0; q < n; q++) if (qr.isDark(r, q)) g.fillRect(pad + q * cell, pad + r * cell, cell, cell);
            return c.toDataURL("image/png");
        } catch (e) { return ""; }
    }

    const art = (id) => (GCP.STICKER_ART && GCP.STICKER_ART[id]) || (id && id.startsWith("x-") && GCP.FIELD_ART && Object.values(GCP.FIELD_ART).find((u) => u.includes(id))) || "";

    function render(stage, m, opts = {}) {
        const C = GCP.CHARACTERS;
        const top = C[m.top];
        const roast = roastFor(m, opts.adult);
        const ink = (i) => `var(--i${i % 5})`;
        const site = (GCP.SITE_URL || "").replace(/^https?:\/\//, "").replace(/\/$/, "");
        const charArt = GCP.CHARACTER_ART ? GCP.CHARACTER_ART[top.art - 1] : "";

        const visaCell = (cls, k, icon, name, medal, tip) =>
            `<div class="sp-visa ${cls}"${k ? ` style="--k:${k}"` : ""} title="${esc(tip)}"><span class="sp-ring">${icon}${medal ? `<em>${medal}</em>` : ""}</span><b>${esc(name)}</b></div>`;
        const visas = GCP.VISAS.map((v, i) => {
            const g = m.games[v.id];
            const pic = GCP.VISA_ART[v.id] ? art(GCP.VISA_ART[v.id]) : "";
            const icon = pic ? `<img src="${pic}" alt="">` : `<i>${v.icon}</i>`;
            return g ? visaCell("", ink(i), icon, v.title, g.medal || "✓", v.fmt(g.value)) : visaCell("off", "", icon, v.title, "", "ভিসা বাকি");
        });
        const broom = m.broom === 0
            ? visaCell("fun", "var(--red)", "<i>🧹</i>", "সন্ধ্যায় ফেরা", "!", "আম্মুর ঝাড়ু!")
            : m.broom === 1 ? visaCell("", "var(--teal)", "<i>🏠</i>", "সন্ধ্যায় ফেরা", "✓", "সময়মতো ফিরেছি")
                : visaCell("off", "", "<i>🧹</i>", "সন্ধ্যায় ফেরা", "", "ভিসা বাকি");

        const loot = Array.from({ length: 9 }, (_, i) => {
            const id = m.treasure[i];
            if (!id) return `<span class="sp-loot empty"></span>`;
            const mem = GCP.MEMORY[id];
            const pic = art(id);
            return `<span class="sp-loot${mem.rare ? " rare" : ""}" title="${esc(mem.label)}">${pic ? `<img src="${pic}" alt="">` : mem.icon}</span>`;
        }).join("");

        const badges = GCP.PASSPORT_BADGES.map((b, i) => {
            const got = m.badges.includes(b.id);
            if (b.secret && !got) return `<div class="sp-bw q"><span class="sp-seal">?</span><span class="sp-bn">গোপন সিল</span></div>`;
            if (!got) return `<div class="sp-bw off"><span class="sp-seal"><i>${b.icon}</i></span><span class="sp-bn">${esc(b.name)}</span></div>`;
            return `<div class="sp-bw${b.secret ? " gold" : ""}" style="--k:${ink(i + 1)}"><span class="sp-seal">${b.icon}</span><span class="sp-bn">${esc(b.name)}</span></div>`;
        }).join("");

        const mix = m.mix.length ? m.mix : [{ place: m.top, pct: 100 }];
        const bar = mix.map((c) => `<i style="width:${c.pct}%;background:${C[c.place].color}"></i>`).join("");
        const others = mix.filter((c) => c.place !== m.top).slice(0, 2).map((c) => `${esc(C[c.place].name)} ${bn(c.pct)}%`).join(" · ");
        const topPct = (mix.find((c) => c.place === m.top) || { pct: 100 }).pct;
        const photo = m.photo
            ? `<img src="${m.photo}" alt="">`
            : `<span class="sp-nophoto"><b>${top.icon}</b>${m.own ? "ছবি লাগাওনি" : ""}</span>`;
        const from = m.birthYear ? bn(m.birthYear + 5) : "—";
        const to = m.birthYear ? bn(m.birthYear + 14) : "—";
        const era = m.birthYear && GCP.generation ? (GCP.generation.describe(m.birthYear) || {}).label : "";
        const qr = qrImage();
        const line1 = m.played
            ? `ছোটবেলায় ফিরে গিয়ে ${bn(m.played)}টা খেলা খেলে ফেললাম, ${bn(m.memYes)}টা পুরোনো কথা মনে পড়ে গেল!`
            : `ছোটবেলায় ফিরে গিয়ে ${bn(m.memYes)}টা পুরোনো কথা মনে পড়ে গেল!`;
        const themes = (GCP.PASSPORT_THEMES || []).map((t) => t.id);
        const theme = themes.includes(opts.theme) ? opts.theme : "red";
        themes.forEach((t) => stage.classList.toggle("th-" + t, t === theme));
        /* a long name signs with its first real word: "মোঃ নাফিজুল ইসলাম" → "নাফিজুল", not "মোঃ" */
        const firstWord = (n) => {
            const w = String(n).trim().split(/\s+/);
            while (w.length > 1 && /^(মোঃ|মো:|মোঃ|মো\.|মোহাম্মদ|মোহাম্মাদ|মুহাম্মদ|মুহাম্মাদ|মোছাঃ|মোসাঃ|মোসাম্মৎ|মিসেস|শেখ|সৈয়দ|md\.?|mohammad|mohammed|muhammad|mst\.?|mrs\.?|sk\.?|syed)$/i.test(w[0])) w.shift();
            return w[0];
        };
        const sign = m.nickname.length > 12 ? firstWord(m.nickname) : m.nickname;

        stage.innerHTML = `
        <div class="sp-book">
          <div class="sp-stack l"></div><div class="sp-stack r"></div>
          <section class="sp-pg sp-L">
            <div class="sp-level">${m.level.icon} লেভেল ${bn(m.level.n)}/৪</div>
            <header class="sp-ph"><span>গণ-শৈশব প্রজাতন্ত্র</span><b>শৈশবের পাসপোর্ট</b><small>CHILDHOOD PASSPORT · ${esc(m.number)}</small></header>
            <div class="sp-bio">
              <div class="sp-photo">${photo}<span class="sp-ring2"></span><span class="sp-approved"><i>APPROVED</i><b>অনুমোদিত</b><small>✦ শৈশবে প্রবেশ ✦</small></span></div>
              <div class="sp-fields">
                <div class="sp-f"><label>নাম</label><b data-fit="40">${esc(m.nickname)}</b></div>
                <div class="sp-f"><label>যুগ</label><b data-fit="27">${esc(era || "—")}</b></div>
                <div class="sp-f"><label>শৈশবের এলাকা</label><b data-fit="27">${esc(m.area || "—")}</b></div>
                <div class="sp-sign"><span data-fit="34">${esc(sign)}</span><small>বাহকের সই</small></div>
              </div>
            </div>
            <div class="sp-ident">
              <div class="sp-who">
                ${charArt ? `<img class="sp-char" src="${charArt}" alt="">` : `<span class="sp-char e">${top.icon}</span>`}
                <div><label>শৈশবের পরিচয় <span class="sp-rar">${esc(m.rarity)}</span></label><h2 data-fit="50">${esc(top.name)}</h2><p>${esc(top.line)}</p></div>
              </div>
              <div class="sp-mixbar">${bar}</div>
              <p class="sp-mixtxt"><b>${bn(topPct)}%</b> ${esc(top.name)}${others ? ` · ${others}` : ""}</p>
            </div>
            <div class="sp-stats">
              <div class="sp-st red">
                ${GCP.GUIDE ? `<img class="sp-kid" src="${GCP.GUIDE.hello}" alt="">` : ""}
                <small>বাঁদরামি</small><b>${bn(m.banor)}%</b>
                <div class="sp-meter"><i style="width:${Math.max(4, m.banor)}%"></i></div>
                <p>${esc(m.band.title)}</p>
              </div>
              <div class="sp-st"><small>স্মৃতি</small><b>${bn(m.memYes)}<u>/${bn(GCP.MEMORIES.length)}</u></b><p>${bn(m.visited)}টা জায়গা ঘুরেছি</p></div>
              <div class="sp-st"><small>খেলা</small><b>${bn(m.played)}<u>/${bn(GCP.VISAS.length)}</u></b><p>${bn(m.gold)}টা সোনার পদক</p></div>
            </div>
            <div class="sp-roast${roast.adult ? " adult" : ""}">
              <span class="sp-warn">${roast.adult ? "🔞 বড়দের জন্য" : "সাবধান!"}</span>
              <small>ইমিগ্রেশন অফিসারের মন্তব্য</small>
              <p data-fit="31" data-fit-h="118">“${esc(roast.text)}” ${roast.icon || ""}</p>
            </div>
            <div class="sp-entry">
              <div class="sp-es" style="--k:var(--teal)"><small>শৈশবে প্রবেশ</small><b>${from}</b></div>
              <div class="sp-es" style="--k:var(--red)"><small>শৈশব থেকে প্রস্থান</small><b>${to}</b></div>
              <div class="sp-es" style="--k:var(--navy)"><small>ঘুরে দেখা জায়গা</small><b>${bn(m.visited)}/${bn(GCP.JOURNEY.length)}</b></div>
            </div>
          </section>
          <div class="sp-spine"></div>
          <section class="sp-pg sp-R">
            <div class="sp-sh"><h3>ভিসা সিল · যে খেলাগুলো খেলেছি</h3><span><b>${bn(m.played)}</b>/${bn(GCP.VISAS.length)}</span></div>
            <div class="sp-visas">${visas.join("")}${broom}</div>
            <div class="sp-sh"><h3>শুল্ক ঘোষণা · সাথে এনেছি</h3><span>✦ = দুর্লভ</span></div>
            <div class="sp-loots">${loot}</div>
            <div class="sp-sh"><h3>বিশেষ সিল · ব্যাজ</h3><span><b>${bn(m.badges.length)}</b>/${bn(GCP.PASSPORT_BADGES.length)}</span></div>
            <div class="sp-badges">${badges}</div>
          </section>
        </div>
        <div class="sp-ribbon"></div>
        <div class="sp-board">
          <div class="sp-bt"><small>BOARDING PASS<i>শৈশবের ফ্লাইট ✈</i></small></div>
          <div class="sp-qr">${qr ? `<img src="${qr}" alt="">` : ""}</div>
          <div class="sp-bt2">
            <h2>${line1}</h2>
            <p>তোমার ছোটবেলায় কী কী লুকিয়ে আছে? একবার ঢুকে দেখো ↓</p>
            <span class="sp-lnk">${site.indexOf(".") > 0
                ? `<span data-fit="19">${esc(site.slice(0, site.indexOf(".")))}</span><span class="sp-lnk2" data-fit="14">${esc(site.slice(site.indexOf(".")))}</span>`
                : `<span data-fit="16">${esc(site)}</span>`}</span>
          </div>
          <div class="sp-bp">
            <div><small>যাত্রী</small><b data-fit="22">${esc(m.nickname.length > 14 ? firstWord(m.nickname) : m.nickname)}</b></div>
            <div><small>যাত্রাপথ</small><b>এখন ✈ শৈশব</b></div>
          </div>
          <div class="sp-gate"><span>গেট</span><b>${m.birthYear ? bn(m.birthYear) : "—"}</b><span>সিট: বাঁদর-${bn(m.banor)}</span></div>
        </div>
        <div class="sp-grade" aria-hidden="true"></div>`;
        fit(stage);
    }

    /* shrink long names until they fit their box */
    function fit(stage) {
        stage.querySelectorAll("[data-fit]").forEach((el) => {
            let size = Number(el.dataset.fit);
            el.style.fontSize = size + "px";
            const box = el.parentElement;
            let guard = 0;
            /* width only: Bengali glyphs always poke above the line box, so height
               is checked only where a box has a fixed height (data-fit-h) */
            const tooBig = () => el.scrollWidth > box.clientWidth + 1 || (el.dataset.fitH && el.scrollHeight > Number(el.dataset.fitH) + size * 0.4);
            while (tooBig() && size > 12 && guard++ < 40) {
                size -= 1;
                el.style.fontSize = size + "px";
            }
        });
    }

    // ======================================
    // 4. EXPORT
    // ======================================

    let fontCSS = null;
    async function toBlob(stage) {
        if (!window.htmlToImage) throw new Error("html-to-image missing");
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        const opts = { width: W, height: H, pixelRatio: 1, cacheBust: false, backgroundColor: "#13261f" };
        stage.classList.add("sp-capturing");
        try {
            if (fontCSS === null) {
                try { fontCSS = await htmlToImage.getFontEmbedCSS(stage); } catch (e) { fontCSS = ""; }
            }
            if (fontCSS) opts.fontEmbedCSS = fontCSS;
            // Safari sometimes leaves images out of the first pass
            if (/iP(hone|ad|od)|Safari/.test(navigator.userAgent) && !/Chrome|Android/.test(navigator.userAgent)) {
                await htmlToImage.toBlob(stage, opts).catch(() => null);
            }
            return await htmlToImage.toBlob(stage, opts);
        } finally {
            stage.classList.remove("sp-capturing");
        }
    }

    return { compute, render, toBlob, encode, decode, W, H };
})();
