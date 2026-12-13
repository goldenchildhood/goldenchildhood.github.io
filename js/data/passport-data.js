/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   PASSPORT DATA — characters, games (visas),
   badges, roast lines and the 🔞 jokes
========================================== */

window.GCP = window.GCP || {};

(function () {
    const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);

    /* one childhood character per place (CH-01…12 are their paintings) */
    GCP.CHARACTERS = {
        "school-life":              { name: "পেছনের বেঞ্চের ওস্তাদ", icon: "🪑", art: 1,  color: "#22386b", line: "স্যার বোর্ডে লিখতে শুরু করলেই শুরু হতো আসল ক্লাস।" },
        "food-tiffin":              { name: "টিফিন চোর",              icon: "🍱", art: 2,  color: "#d07a1e", line: "নিজের টিফিন বাঁচিয়ে অন্যেরটা খাওয়াই ছিল আসল কৌশল।" },
        "games-sports":             { name: "এলাকার ক্যাপ্টেন",         icon: "🏏", art: 3,  color: "#c23b22", line: "ব্যাট যার, প্রথম ব্যাটিং তার।" },
        "village-nature":           { name: "পুকুর-গাছের দস্যি",        icon: "🌳", art: 4,  color: "#2f7a4a", line: "কার গাছে কখন আম পাকে, সব মুখস্থ।" },
        "fashion-lifestyle":        { name: "গুপ্তধনের মালিক",          icon: "🧰", art: 5,  color: "#8a3b6a", line: "টিনের কৌটায় লুকানো ছিল সাত রাজার ধন।" },
        "playhouse":                { name: "খেলাঘরের রাঁধুনি",         icon: "🍳", art: 6,  color: "#c8562e", line: "বালির ভাত আর পাতার তরকারিতে পুরো এলাকা দাওয়াত।" },
        "city-transport":           { name: "এলাকা চষে বেড়ানো শিশু",    icon: "🛺", art: 7,  color: "#8a6a2f", line: "রিকশার পেছনে ঝুলে পুরো এলাকা মুখস্থ।" },
        "music-entertainment":      { name: "টিভির পোকা",              icon: "📺", art: 8,  color: "#4b3d8f", line: "রিমোট যার হাতে, ঘর তার দখলে।" },
        "communication-technology": { name: "মিসড কল মাস্টার",          icon: "📱", art: 9,  color: "#1f6b6b", line: "এক টাকাও খরচ না করে সারাদিন যোগাযোগ।" },
        "internet-digital-life":    { name: "সাইবার ক্যাফের হ্যাকার",    icon: "💻", art: 10, color: "#2f55a8", line: "ঘণ্টায় ২০ টাকা, কিন্তু দুনিয়া হাতের মুঠোয়।" },
        "electricity-nightlife":    { name: "হারিকেনের কবি",            icon: "🏮", art: 11, color: "#b8860b", line: "কারেন্ট গেলেই শুরু হতো আসল গল্প।" },
        "family-festivals":         { name: "নানুবাড়ির আদরের",          icon: "👵", art: 12, color: "#a83a5a", line: "নানুবাড়ি গেলে নিয়মকানুন সব ছুটি।" }
    };

    /* the immigration officer's remark, by top character */
    GCP.ROASTS = {
        "school-life": "রেজাল্ট কার্ডে আব্বুর সই করানো ছিল তার সবচেয়ে কঠিন পরীক্ষা।",
        "food-tiffin": "নিজের টিফিন বাক্স খোলা অবস্থায় কেউ কোনোদিন দেখেনি।",
        "games-sports": "আউট হলেই বলত, ‘ওটা ট্রায়াল বল ছিল!’",
        "village-nature": "পাশের বাড়ির আমগাছ এখনো তার নাম শুনলে কাঁপে।",
        "fashion-lifestyle": "আলমারির চাবি হারালে পুরো বাসা তাকেই খুঁজত।",
        "playhouse": "তার রান্না খেয়ে কেউ কোনোদিন অসুস্থ হয়নি, কারণ কেউ খায়নি।",
        "city-transport": "বাসা থেকে বের হতো ‘পাঁচ মিনিটের জন্য’, ফিরত সন্ধ্যায়।",
        "music-entertainment": "‘অনুষ্ঠান সম্প্রচারে বিঘ্ন’ দেখেও টিভির সামনে বসে থাকত।",
        "communication-technology": "এক মিসড কল মানে ‘নিচে আয়’, দুইটা মানে ‘আসছি’।",
        "internet-digital-life": "‘হোমওয়ার্কের জন্য’ সাইবার ক্যাফে ঢুকত, বের হতো Vice City শেষ করে।",
        "electricity-nightlife": "কারেন্ট আসলে সবাই খুশি হতো, সে ছাড়া।",
        "family-festivals": "নানুবাড়িতে তার কোনো অপরাধের বিচার হতো না।"
    };
    GCP.ROAST_BROOM = "সন্ধ্যা কখন হয়, সেটা জানত শুধু আম্মুর ঝাড়ু।";
    GCP.ROAST_LEGEND = "এলাকার সব আন্টির কাছে এই নামটা খুব চেনা।";

    /* 🔞 grown-up jokes: only when the switch is on, never for under-18s. Nothing explicit. */
    GCP.ADULT_ROASTS = [
        "মেমোরি কার্ডে গান ভরতে গেলে দোকানদার চোখ টিপে জিজ্ঞেস করত, ‘৩X লাগবে নাকি?’",
        "সাইবার ক্যাফের কেবিনে পর্দা কেন থাকত, সেটা এখন বোঝে।",
        "রাত বারোটার পর ‘FM-এ গান শুনছি’ বলত, আসলে কী শুনত, সেটা শুধু সে-ই জানে।",
        "ফোনের গ্যালারিতে ‘পড়াশোনা’ নামে একটা folder ছিল, যেটায় পড়াশোনার কিছু ছিল না।"
    ];

    /* বাঁদরামি bands */
    GCP.BANOR_BANDS = [
        { min: 86, title: "বাঁদরামির কিংবদন্তি", icon: "🔥" },
        { min: 61, title: "এলাকার নামকরা বাঁদর", icon: "🐒" },
        { min: 31, title: "মাঝে মাঝে বাঁদরামি", icon: "🙃" },
        { min: 0, title: "লক্ষ্মী বাচ্চা", icon: "😇" }
    ];

    /* the 20 game visas (+ Ammu's broom). built: the game exists in the day so far */
    const s = (unit) => (v) => `${bn(v)} ${unit}`;
    GCP.VISAS = [
        { id: "kolom", title: "কলম খেলা", icon: "🖊️", fmt: s("জয়"), built: true },
        { id: "khataCricket", title: "খাতায় ক্রিকেট", icon: "📒", fmt: s("রান"), built: true },
        { id: "tiffin", title: "টিফিন বাঁচাও", icon: "🍱", fmt: s("পয়েন্ট"), built: true },
        { id: "latim", title: "লাটিম", icon: "🪀", fmt: s("সেকেন্ড"), built: true },
        { id: "ghuri", title: "ঘুড়ি", icon: "🪁", fmt: s("ফুট"), built: true },
        { id: "marble", title: "মার্বেল", icon: "🔮", fmt: (v) => `${bn(v)}টা গর্তে`, built: true },
        { id: "dariabanda", title: "দাঁড়িয়াবান্ধা", icon: "🏃", fmt: s("দাগ পার"), built: true },
        { id: "kanamachi", title: "কানামাছি", icon: "🙈", fmt: (v) => `${bn(v)} জন ধরেছি`, built: true },
        { id: "satchara", title: "সাতচাড়া", icon: "🪨", fmt: (v) => `${bn(v)}/৭ সাজিয়েছি`, built: true },
        { id: "morog", title: "মোরগ লড়াই", icon: "🦵", fmt: s("জয়"), built: true },
        { id: "dhil", title: "ঢিলের ব্যাঙলাফ", icon: "🌊", fmt: s("লাফ"), built: true },
        { id: "beyblade", title: "বেব্লেড", icon: "🌀", fmt: s("জয়"), built: true },
        { id: "rannabati", title: "রান্নাবাটি", icon: "🍳", fmt: (v) => `${bn(v)} জনকে খাওয়ালাম`, built: true },
        { id: "feriwala", title: "ফেরিওয়ালা", icon: "🍭", fmt: (v) => `${bn(v)} জনকে ধরেছি`, built: true },
        { id: "bioscope", title: "বায়োস্কোপ", icon: "🎞️", fmt: (v) => `${bn(v)}টা ছবি`, built: true },
        { id: "antenna", title: "অ্যান্টেনা", icon: "📡", fmt: (v) => `${bn(v)}টা চ্যানেল ধরেছি`, built: true },
        { id: "snake", title: "Snake", icon: "🐍", fmt: (v) => `score ${bn(v)}`, built: true },
        { id: "arcade", title: "Arcade মারামারি", icon: "🕹️", fmt: (v) => (v >= 9 ? "বস কুপোকাত!" : `${bn(Math.floor(v / 3))}টা স্টেজ পার`), built: true },
        { id: "rajaMantri", title: "রাজা-মন্ত্রী-চোর", icon: "👑", fmt: (v) => `চোর ধরেছি ${bn(v)}`, built: true },
        { id: "dupur", title: "দুপুরে পালাও", icon: "😴", fmt: (v) => (v ? "পালিয়েছি!" : "ধরা খেয়েছি 😴"), built: true }
    ];
    GCP.VISA_ART = { latim: "G03", ghuri: "G04", marble: "G03", dariabanda: "G02", kanamachi: "x-kanamachi", satchara: "G12", morog: "G15", beyblade: "L11", snake: "T01", rajaMantri: "E09", kolom: "S08", bioscope: "C10", antenna: "M03", arcade: "I13" };

    /* 15 badges; the last two stay "?" until earned */
    const pct = (m, place) => m.placePct[place] || 0;
    const yes = (m, ...ids) => ids.every((id) => m.yes.has(id));
    const count = (m, ids) => ids.filter((id) => m.yes.has(id)).length;
    GCP.PASSPORT_BADGES = [
        { id: "shirker", name: "ক্লাসের ফাঁকিবাজ", icon: "🪑", test: (m) => count(m, ["S01", "S08", "S13", "S16"]) >= 2 },
        { id: "mechanic", name: "টিভি ঠিক করার মিস্ত্রি", icon: "📡", test: (m) => yes(m, "M03") || m.played("antenna") },
        { id: "cassette", name: "ক্যাসেট-সিডির যুগের মানুষ", icon: "📼", test: (m) => yes(m, "M04", "M05") },
        { id: "button", name: "বাটন ফোনের ওস্তাদ", icon: "📱", test: (m) => pct(m, "communication-technology") >= 60 || (m.games.snake && m.games.snake.medal === "🥇") },
        { id: "loadshedding", name: "লোডশেডিং বিশেষজ্ঞ", icon: "🕯️", test: (m) => pct(m, "electricity-nightlife") >= 70 },
        { id: "village", name: "গ্রামে বড় হওয়া শিশু", icon: "🌾", test: (m) => pct(m, "village-nature") >= 70 },
        { id: "collector", name: "জিনিস জমানোর পাগল", icon: "🧸", test: (m) => pct(m, "fashion-lifestyle") >= 70 },
        { id: "cyber", name: "সাইবার ক্যাফের নিয়মিত খদ্দের", icon: "💻", test: (m) => yes(m, "I02") && pct(m, "internet-digital-life") >= 50 },
        { id: "gamer", name: "ভিডিও গেমের পোকা", icon: "🎮", test: (m) => count(m, ["G07", "I12", "I13", "I14", "I15", "T08"]) >= 3 },
        { id: "pure90", name: "খাঁটি ৯০-এর শিশু", icon: "📻", test: (m) => m.birthYear >= 1983 && m.birthYear <= 1993 },
        { id: "twoEras", name: "৯০ আর ২০০০ দুই যুগ দেখা শিশু", icon: "🌗", test: (m) => m.birthYear >= 1994 && m.birthYear <= 2001 },
        { id: "phoneGen", name: "বাটন ফোন থেকে স্মার্টফোনে আসা প্রজন্ম", icon: "📶", test: (m) => yes(m, "T01", "I16") },
        { id: "knownFace", name: "এলাকার সবার চেনা মুখ", icon: "🎈", test: (m) => pct(m, "games-sports") >= 70 },
        { id: "allGames", name: "পুরো শৈশব খেলে এসেছি", icon: "🏆", secret: true, test: (m) => m.builtCount > 0 && m.builtPlayed >= m.builtCount },
        { id: "golden", name: "আসল সোনালি শৈশব", icon: "👑", secret: true, test: (m) => m.memoryPct >= 85 }
    ];

    /* colour themes for the passport: the visitor picks one before saving the picture */
    GCP.PASSPORT_THEMES = [
        { id: "red",   name: "লাল মলাট",       sw: ["#7a1d1d", "#1f6b6b"], cov: ["#8a2320", "#4e1210"], desk: ["#2a6964", "#0a201e"] },
        { id: "green", name: "সবুজ পাসপোর্ট",   sw: ["#1d4a32", "#5a3a22"], cov: ["#2a6444", "#123222"], desk: ["#6b4529", "#1e120a"] },
        { id: "blue",  name: "নীল ডায়েরি",      sw: ["#22366a", "#8a4a2a"], cov: ["#2e4886", "#141f44"], desk: ["#a5583a", "#391a0e"] },
        { id: "sepia", name: "পুরোনো ফটো",      sw: ["#5a3a22", "#d9c08a"], cov: ["#6a4a2c", "#2c1c0e"], desk: ["#4a3a2a", "#120d08"] },
        { id: "night", name: "লোডশেডিংয়ের রাত", sw: ["#14182a", "#f0a340"], cov: ["#7a1d1d", "#2c0808"], desk: ["#1e2438", "#05070e"] }
    ];
    GCP.INKS = ["#22386b", "#c23b22", "#1f6b6b", "#b8860b", "#7a1d1d"];      // old print inks: navy, vermilion, bottle teal, mustard, maroon
})();
