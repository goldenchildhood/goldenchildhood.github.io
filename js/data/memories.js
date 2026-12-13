/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   MEMORIES v3 — "ছুঁয়ে দাও, প্রশ্ন নেই"
   ------------------------------------------
   12 places of one childhood day, 132
   memories. Each memory is a sticker the
   player touches if it was part of their
   childhood. Then the place's game.

   This file REPLACES the old question data:
   it rebuilds window.GCP_QUESTIONS,
   GCP.JOURNEY and GCP.QUESTION_ERAS so the
   scoring, badges and passport keep working.

   eras: "90" = 80s/90s kids, "00" = 2000s,
         "10" = 2010s. Missing = every era.
   thing: a physical object → can go in the
          treasure box (গুপ্তধন)
   rare:  shown with ✦ in the treasure box
   naughty: counts toward বাঁদরামি মিটার
========================================== */

window.GCP = window.GCP || {};

(function () {

    const E90 = ["80", "90"];
    const E9000 = ["80", "90", "00"];
    const E00 = ["00"];
    const E0010 = ["00", "10"];
    const E10 = ["10"];

    /* ---------- the 12 places, in the order of the day ---------- */
    const PLACES = [
        {
            id: "school-life", phase: "morning", theme: "blackboard", ambience: "classroom",
            place: "স্কুল ও ক্লাসরুম", icon: "🔔", stampColor: "#3f5b4a",
            bg: ["#d9e6d2", "#9fb59a"], scenery: ["🪟", "🧑‍🏫", "🪑"],
            entry: { sound: "schoolBell", line: "ঢং ঢং ঢং… ক্লাস শুরু!", sub: "বেঞ্চে বসো। তোমার ক্লাসে কী কী হতো, ছুঁয়ে দাও।" },
            games: ["kolom", "khataCricket"]
        },
        {
            id: "food-tiffin", phase: "morning", theme: "tiffin", ambience: "schoolGate",
            place: "টিফিন ও দোকান", icon: "🍱", stampColor: "#9b5a2e",
            bg: ["#f7e2b8", "#e3b779"], scenery: ["🏪", "🛒"],
            entry: { sound: "tiffinOpen", line: "টিফিনের ঘণ্টা!", sub: "স্কুলগেটের দোকানে কী কী খেতে? যা খেয়েছ ছুঁয়ে দাও।" },
            games: ["tiffin"]
        },
        {
            id: "village-nature", phase: "noon", theme: "pond", ambience: "pond",
            place: "পুকুর, গাছ ও প্রকৃতি", icon: "🌳", stampColor: "#4e6449",
            bg: ["#cfe6cf", "#7fae86"], scenery: ["🌴", "🌾", "🪷"],
            entry: { sound: "splash", line: "ঝপাং! দুপুরের পুকুরঘাট।", sub: "আম্মু জানার আগে কী কী করতে? ছুঁয়ে দাও।" },
            games: ["dhil"]
        },
        {
            id: "playhouse", phase: "noon", theme: "courtyard", ambience: "pond",
            place: "উঠানের খেলাঘর", icon: "🏡", stampColor: "#a0603a",
            bg: ["#f3dcc0", "#d7a57c"], scenery: ["🌳", "🧺"],
            entry: { sound: "leaves", line: "দুপুরে উঠানের ছায়ায় খেলাঘর।", sub: "কোন খেলাগুলো খেলতে? ছুঁয়ে দাও।" },
            games: ["rannabati"]
        },
        {
            id: "fashion-lifestyle", phase: "afternoon", theme: "almirah", ambience: "fanRoom",
            place: "আলমারির খেলনা ও সংগ্রহ", icon: "🧸", stampColor: "#7d4a6a",
            bg: ["#eadcf0", "#b79bc4"], scenery: ["🗄️", "🛏️"],
            entry: { sound: "almirah", line: "ক্যাঁচ… আলমারির দরজা খুললো।", sub: "তোমার কী কী ছিল? যেগুলো ছিল ছুঁয়ে দাও।" },
            games: ["beyblade"], treasure: true
        },
        {
            id: "city-transport", phase: "afternoon", theme: "rickshaw", ambience: "street",
            place: "এলাকার রাস্তা", icon: "🛣️", stampColor: "#8a5a2b",
            bg: ["#f2d6ae", "#c99a63"], scenery: ["🏘️", "🌳"],
            entry: { sound: "hawkerBell", line: "টুং টুং… ফেরিওয়ালা এসেছে!", sub: "এলাকার রাস্তায় কী কী দেখতে? ছুঁয়ে দাও।" },
            games: ["feriwala", "bioscope"]
        },
        {
            id: "games-sports", phase: "afternoon", theme: "field", ambience: "kidsField",
            place: "এলাকার মাঠ", icon: "🪁", stampColor: "#b95d4c",
            bg: ["#f6cf98", "#c98a56"], scenery: ["🌳", "🏠"],
            entry: { sound: "whistle", line: "বিকেল! সোজা মাঠে।", sub: "কোন কোন খেলা খেলতে? সন্ধ্যার আগেই ছুঁয়ে দাও।" },
            games: ["fieldEvening"]
        },
        {
            id: "music-entertainment", phase: "evening", theme: "television", ambience: "tvRoom",
            place: "টিভি ও রেডিও", icon: "📺", stampColor: "#4a3f6e",
            bg: ["#d6cbe6", "#8c7bb0"], scenery: ["🛋️", "🕰️"],
            entry: { sound: "tvStatic", line: "ঝিরঝির… টিভিটা চালু হলো।", sub: "কী কী দেখতে আর শুনতে? ছুঁয়ে দাও।" },
            games: ["antenna"]
        },
        {
            id: "communication-technology", phase: "evening", theme: "nokia", ambience: "fanRoom",
            place: "আব্বুর মোবাইল", icon: "📱", stampColor: "#2f5d6b",
            bg: ["#cfe3e6", "#7fa9b2"], scenery: ["🪔", "📒"],
            entry: { sound: "nokiaRing", line: "আব্বুর ফোনটা টেবিলে পড়ে আছে…", sub: "ফোন দিয়ে কী কী করতে? ছুঁয়ে দাও।" },
            games: ["snake"]
        },
        {
            id: "internet-digital-life", phase: "evening", theme: "crt", ambience: "cyberCafe",
            place: "সাইবার ক্যাফে ও গেমের দোকান", icon: "🖥️", stampColor: "#3c5a8a",
            bg: ["#cdd8ee", "#7e93c2"], scenery: ["🪑", "🔌"],
            entry: { sound: "dialup", line: "ঘণ্টায় ২০ টাকা, মিটার চালু!", sub: "নেটে আর গেমে কী কী করতে? ছুঁয়ে দাও।" },
            games: ["arcade"]
        },
        {
            id: "electricity-nightlife", phase: "night", theme: "lantern", ambience: "nightCrickets",
            place: "লোডশেডিংয়ের রাত", icon: "🏮", stampColor: "#6b4a1f",
            bg: ["#2a2440", "#141024"], scenery: ["🌙", "⭐"], dark: true,
            entry: { sound: "fanCut", line: "টুক! কারেন্ট গেছে!", sub: "\"কারেন্ট গেছে!\" — অন্ধকারে কী কী করতে? ছুঁয়ে দাও।" },
            games: ["rajaMantri"]
        },
        {
            id: "family-festivals", phase: "night", theme: "eidcard", ambience: "lateNight",
            place: "পরিবার ও নানুবাড়ি", icon: "👵", stampColor: "#8b3a4a",
            bg: ["#3a2c3f", "#1c1622"], scenery: ["🌙", "🏡"], dark: true,
            entry: { sound: "chime", line: "রাতে দাদির পাশে গল্পের আসর।", sub: "পরিবারের কোন স্মৃতিগুলো তোমার? ছুঁয়ে দাও।" },
            games: ["dupur"]
        }
    ];

    /* ---------- the memories ---------- */
    // [id, place, icon, label, eras, flags]
    const M = [
        // ১. স্কুল ও ক্লাসরুম
        ["S03", "school-life", "🏅", "খেলাধুলা আর অনুষ্ঠান", null, {}],
        ["S05", "school-life", "🖋️", "ফাউন্টেন পেন আর হাতের লেখা", E9000, { thing: 1, rare: 1 }],
        ["S06", "school-life", "📚", "লাইব্রেরির বই", null, { thing: 1 }],
        ["S07", "school-life", "📰", "দেয়াল পত্রিকা", null, {}],
        ["S08", "school-life", "🖊️", "কলম খেলা", E0010, { naughty: 1 }],
        ["S09", "school-life", "❌", "কাটাকুটি", null, {}],
        ["S10", "school-life", "📒", "খাতায় ক্রিকেট", E00, {}],
        ["S11", "school-life", "🪶", "বইয়ে ময়ূরের পালক", E9000, { thing: 1, rare: 1 }],
        ["S12", "school-life", "📔", "Slam book", E00, { thing: 1 }],
        ["S13", "school-life", "📝", "পেছনের বেঞ্চে চিরকুট", null, { naughty: 1 }],
        ["S14", "school-life", "🧽", "সুগন্ধি রাবার আর পেন্সিল বক্স", E00, { thing: 1 }],
        ["S15", "school-life", "🪧", "স্লেট-পেন্সিল আর চক", E90, { thing: 1 }],
        ["S16", "school-life", "🙉", "কানে ধরে দাঁড়ানো", null, { naughty: 1 }],
        ["S17", "school-life", "🎋", "স্যারের বেতের বাড়ি", E9000, { naughty: 1 }],
        ["S18", "school-life", "✍️", "রেজাল্ট কার্ডে নকল সাইন", null, { naughty: 1, rare: 1 }],

        // ২. টিফিন ও দোকান
        ["S01", "food-tiffin", "🍱", "অন্যের টিফিন খাওয়া", null, { naughty: 1 }],
        ["F03", "food-tiffin", "🥭", "লবণ-মরিচে আম-আমড়া", null, {}],
        ["F04", "food-tiffin", "🍧", "আইসক্রিম আর বরফের ললি", null, {}],
        ["F08", "food-tiffin", "🍟", "চিপসের প্যাকেটে খেলনা", E00, { thing: 1 }],
        ["F09", "food-tiffin", "🍬", "চুইংগামের স্টিকার-ট্যাটু", E9000, { thing: 1 }],
        ["F10", "food-tiffin", "🍭", "হাওয়াই মিঠাই", null, {}],
        ["F11", "food-tiffin", "🍫", "এক টাকার চকলেট, কদমা", E9000, {}],
        ["F12", "food-tiffin", "♻️", "ভাঙারির কাছে খাতা বেচা", E9000, { naughty: 1 }],

        // ৩. পুকুর, গাছ ও প্রকৃতি
        ["V01", "village-nature", "🐟", "কাদায় মাছ ধরা", null, {}],
        ["V03", "village-nature", "🌳", "গাছে উঠে ফল পাড়া", null, { naughty: 1 }],
        ["V04", "village-nature", "🏊", "পুকুরে সাঁতার", null, {}],
        ["V05", "village-nature", "✨", "জোনাকি ধরা", null, {}],
        ["V08", "village-nature", "⛵", "কাগজের নৌকা", null, {}],
        ["V09", "village-nature", "🍌", "কলাগাছের ভেলা", E9000, {}],
        ["V10", "village-nature", "🦋", "ফড়িং-প্রজাপতি ধরা", null, {}],
        ["V11", "village-nature", "🪃", "গুলতি", E9000, { naughty: 1, thing: 1 }],
        ["V12", "village-nature", "🐐", "পোষা প্রাণী", null, {}],

        // ৪. উঠানের খেলাঘর
        ["P01", "playhouse", "💒", "জামাই-বউ খেলা", null, {}],
        ["P02", "playhouse", "🪆", "পুতুল খেলা আর পুতুলের বিয়ে", E9000, { thing: 1 }],
        ["P03", "playhouse", "🍲", "রান্নাবাটি-চড়ুইভাতি", null, {}],
        ["P04", "playhouse", "🍃", "পাতার টাকায় কেনাবেচা, জুয়া", null, {}],
        ["P05", "playhouse", "👩‍🏫", "টিচার-টিচার খেলা", null, {}],

        // ৫. আলমারির খেলনা ও সংগ্রহ
        ["L02", "fashion-lifestyle", "✈️", "নিজে খেলনা বানানো", null, { thing: 1 }],
        ["L03", "fashion-lifestyle", "🪙", "কয়েন-ডাকটিকিট জমানো", null, { thing: 1 }],
        ["L06", "fashion-lifestyle", "📦", "গুপ্তধনের বাক্স", null, { thing: 1 }],
        ["L08", "fashion-lifestyle", "🐖", "মাটির ব্যাংক", null, { thing: 1 }],
        ["L09", "fashion-lifestyle", "🃏", "WWE আর ক্রিকেটারের কার্ড", E00, { thing: 1, rare: 1 }],
        ["L10", "fashion-lifestyle", "🥏", "ট্যাজো", E00, { thing: 1 }],
        ["L11", "fashion-lifestyle", "🌀", "বেব্লেড", E0010, { thing: 1, rare: 1 }],
        ["L12", "fashion-lifestyle", "🔫", "ক্যাপ ফাটানো বন্দুক", null, { thing: 1, rare: 1 }],
        ["L13", "fashion-lifestyle", "🚗", "রিমোটের গাড়ি", E0010, { thing: 1, rare: 1 }],
        ["L14", "fashion-lifestyle", "🎗️", "ফ্রেন্ডশিপ ব্যান্ড", E00, { thing: 1 }],
        ["L15", "fashion-lifestyle", "🏷️", "আলমারিতে স্টিকার লাগানো", null, { naughty: 1 }],

        // ৬. এলাকার রাস্তা
        ["C02", "city-transport", "⛴️", "নৌকা, লঞ্চ, ফেরি", null, {}],
        ["C08", "city-transport", "🚐", "স্কুল ভ্যান", E0010, {}],
        ["C09", "city-transport", "🚲", "বাবার সাইকেলের সামনে বসা", null, {}],
        ["SP01", "city-transport", "🔔", "ফেরিওয়ালার ডাকে দৌড়", null, {}],
        ["C10", "city-transport", "🎞️", "বানরখেলা আর বায়োস্কোপ", E9000, {}],
        ["C11", "city-transport", "🏫", "ছুটির পর গার্লস স্কুলের সামনে দিয়ে ফেরা", null, { naughty: 1 }],
        ["C12", "city-transport", "🎒", "স্কুলের নাম করে বন্ধুদের সাথে ঘোরা", null, { naughty: 1 }],

        // ৭. এলাকার মাঠ
        ["G08", "games-sports", "🙈", "লুকোচুরি, কানামাছি", null, {}],
        ["G02", "games-sports", "🏃", "গোল্লাছুট, দাঁড়িয়াবান্ধা", E9000, {}],
        ["G09", "games-sports", "🧊", "ছোঁয়াছুঁয়ি, বরফ-পানি", null, {}],
        ["G10", "games-sports", "🔢", "এক্কাদোক্কা", null, {}],
        ["G11", "games-sports", "🧣", "ইচিং বিচিং, রুমাল চুরি", E9000, {}],
        ["G12", "games-sports", "🪨", "সাতচাড়া", E9000, {}],
        ["G03", "games-sports", "🔮", "মার্বেল, লাটিম, ডাংগুলি", null, { thing: 1 }],
        ["G04", "games-sports", "🪁", "ঘুড়ি ওড়ানো", null, { thing: 1 }],
        ["G05", "games-sports", "🏏", "ক্রিকেট, ফুটবল", null, { thing: 1 }],
        ["G06", "games-sports", "🚴", "সাইকেল চালানো", null, { thing: 1 }],
        ["G13", "games-sports", "🪢", "দড়িলাফ", null, {}],
        ["G14", "games-sports", "🛞", "চাকা চালানো", E90, {}],
        ["G15", "games-sports", "🦵", "মোরগ লড়াই", E90, {}],
        ["SP02", "games-sports", "🌆", "সন্ধ্যার পরে বাসায় ফেরা", null, { naughty: 1 }],
        ["SP07", "games-sports", "🤫", "বন্ধুদের গোপন আড্ডা", null, { naughty: 1 }],

        // ৮. টিভি ও রেডিও
        ["M01", "music-entertainment", "🧞", "আলিফ লায়লা, সিন্দাবাদ", ["90", "00"], {}],
        ["M02", "music-entertainment", "👻", "রাত জেগে Bhoot FM", E10, {}],
        ["M03", "music-entertainment", "📡", "অ্যান্টেনা ঘোরানো", E9000, {}],
        ["M04", "music-entertainment", "📼", "ক্যাসেট প্লেয়ার", E9000, { thing: 1 }],
        ["M05", "music-entertainment", "💿", "VCD / DVD", ["90", "00", "10"], { thing: 1 }],
        ["M06", "music-entertainment", "📺", "কার্টুনের জন্য অপেক্ষা", null, {}],
        ["M07", "music-entertainment", "📻", "রেডিওতে গান আর ধারাভাষ্য", E9000, { thing: 1 }],
        ["FA04", "music-entertainment", "👨‍👩‍👧", "সবাই মিলে এক টিভিতে", ["80", "90", "00", "10"], {}],
        ["M08", "music-entertainment", "🦜", "মীনা কার্টুন", ["90", "00"], {}],
        ["M09", "music-entertainment", "🎤", "ইত্যাদি", null, {}],
        ["M10", "music-entertainment", "🎬", "শুক্রবারের বাংলা সিনেমা", E9000, {}],
        ["M11", "music-entertainment", "🕗", "রাত ৮টার খবরের পরের অপেক্ষা", E90, {}],
        ["M12", "music-entertainment", "🧸", "সিসিমপুর", E0010, {}],
        ["M13", "music-entertainment", "🐱", "হিন্দিতে ডোরেমন, মটু-পাতলু", E10, {}],
        ["M14", "music-entertainment", "🛰️", "বাসায় ডিশ লাইন", E00, {}],
        ["M15", "music-entertainment", "🤜", "রিমোট নিয়ে ঝগড়া", E0010, { naughty: 1 }],
        ["M16", "music-entertainment", "🎵", "বিজ্ঞাপনের গান মুখস্থ", null, {}],
        ["M17", "music-entertainment", "🚩", "বিশ্বকাপে ছাদে পতাকা", null, {}],

        // ৯. আব্বুর মোবাইল
        ["T01", "communication-technology", "📱", "বাটন ফোন", E0010, { thing: 1 }],
        ["T02", "communication-technology", "✉️", "SMS পাঠানো", E0010, {}],
        ["T03", "communication-technology", "🎫", "Flexiload আর স্ক্র্যাচ কার্ড", E0010, {}],
        ["T04", "communication-technology", "📞", "Missed call দিয়ে সংকেত", E0010, { naughty: 1 }],
        ["T06", "communication-technology", "🎶", "রিংটোন-ওয়ালপেপার বদলানো", E0010, {}],
        ["T07", "communication-technology", "🔵", "Bluetooth-এ গান পাঠানো", E0010, {}],
        ["I03", "communication-technology", "👾", "ফোনে Java গেম", E0010, {}],
        ["T08", "communication-technology", "🧱", "ব্রিক গেম", E00, { thing: 1, rare: 1 }],
        ["T09", "communication-technology", "☎️", "ল্যান্ডফোন আর ফোনের দোকান", E9000, {}],
        ["T10", "communication-technology", "💾", "দোকানে মেমোরি কার্ডে গান ভরানো", E0010, {}],
        ["SP03", "communication-technology", "📮", "হাতে লেখা চিঠি", E9000, {}],
        ["T11", "communication-technology", "📷", "স্টুডিওতে ছবি তোলা", E9000, { thing: 1, rare: 1 }],

        // ১০. সাইবার ক্যাফে ও গেমের দোকান
        ["I02", "internet-digital-life", "🖥️", "সাইবার ক্যাফেতে যাওয়া", E00, {}],
        ["I08", "internet-digital-life", "📧", "প্রথম email খোলা", E00, {}],
        ["I09", "internet-digital-life", "💬", "chat room-এ \"asl plz\"", E00, { naughty: 1 }],
        ["I07", "internet-digital-life", "💭", "Messenger আর Facebook chat", E0010, {}],
        ["I10", "internet-digital-life", "🎂", "মিথ্যা জন্মসালে Facebook", E0010, { naughty: 1 }],
        ["I11", "internet-digital-life", "⬇️", "গান-ভিডিও download", E0010, {}],
        ["I12", "internet-digital-life", "🕹️", "Browser-এ ফ্ল্যাশ গেম", E00, {}],
        ["I13", "internet-digital-life", "👊", "মোস্তফা গেম", ["90", "00"], {}],
        ["G07", "internet-digital-life", "🎮", "Gaming Box", E0010, {}],
        ["I14", "internet-digital-life", "🏎️", "Vice City, Counter Strike", E00, {}],
        ["I15", "internet-digital-life", "📟", "টিভিতে ভিডিও গেমের ক্যাসেট", ["90", "00"], { thing: 1, rare: 1 }],
        ["I01", "internet-digital-life", "💣", "Minesweeper, Solitaire", E0010, {}],
        ["I04", "internet-digital-life", "📀", "CD-তে গেম", E0010, {}],
        ["I05", "internet-digital-life", "🎨", "MS Paint-এ আঁকা", E0010, {}],
        ["I16", "internet-digital-life", "🏃‍♂️", "Subway Surfers, Temple Run", E10, {}],
        ["I17", "internet-digital-life", "👩‍💻", "লকডাউনের অনলাইন ক্লাস", E10, {}],

        // ১১. লোডশেডিংয়ের রাত
        ["E08", "electricity-nightlife", "🏃", "কারেন্ট গেলেই বাইরে দৌড়", null, { naughty: 1 }],
        ["E01", "electricity-nightlife", "🏮", "হারিকেনের আলোয় পড়া", ["80", "90", "00", "10"], { thing: 1 }],
        ["E02", "electricity-nightlife", "🪭", "হাতপাখা", null, { thing: 1 }],
        ["E03", "electricity-nightlife", "🌌", "ছাদে আকাশ দেখা আর গল্প", null, {}],
        ["E05", "electricity-nightlife", "🤚", "দেয়ালে হাতের ছায়া", null, {}],
        ["E07", "electricity-nightlife", "📖", "মশারিতে টর্চ জ্বেলে বই", null, {}],
        ["E09", "electricity-nightlife", "👑", "রাজা-মন্ত্রী-চোর-পুলিশ", E9000, {}],
        ["E10", "electricity-nightlife", "🏦", "বিজনেস খেলা", E9000, { thing: 1 }],
        ["E11", "electricity-nightlife", "🌸", "নাম-দেশ-ফুল-ফল", null, {}],
        ["E12", "electricity-nightlife", "👀", "ভূতের গল্পে ভয় দেখানো", null, { naughty: 1 }],
        ["E13", "electricity-nightlife", "🔦", "চার্জার লাইট, IPS", E0010, { thing: 1 }],

        // ১২. পরিবার ও নানুবাড়ি
        ["FA02", "family-festivals", "👵", "দাদি-নানির কাছে গল্প", null, {}],
        ["FA05", "family-festivals", "🏡", "ছুটিতে নানুবাড়ি", null, {}],
        ["FA08", "family-festivals", "😴", "দুপুরে ঘুম ফাঁকি দিয়ে পালানো", null, { naughty: 1 }],
        ["FA09", "family-festivals", "🛍️", "বাবা অফিস থেকে কী আনবে", null, {}],
        ["F02", "family-festivals", "🥮", "শীতের ভোরে পিঠা আর খেজুরের রস", null, {}]
    ];

    const OPTIONS = [
        { value: "yes", label: "আমার শৈশবে ছিল", score: 4 },
        { value: "no", label: "ছিল না", score: 0 }
    ];

    const memories = M.map(([id, place, icon, label, eras, flags]) => ({
        id, place, icon, label, eras: eras || null,
        thing: Boolean(flags.thing), rare: Boolean(flags.rare), naughty: Boolean(flags.naughty)
    }));

    GCP.MEMORIES = memories;
    GCP.MEMORY = {};
    memories.forEach((m) => { GCP.MEMORY[m.id] = m; });

    /* ---------- rebuild the old data the rest of the site reads ---------- */
    window.GCP_QUESTIONS = memories.map((m) => ({
        id: m.id,
        categoryId: m.place,
        question: m.label,
        helperText: "",
        answerType: "single",
        options: OPTIONS
    }));

    GCP.QUESTION_ERAS = {};
    GCP.QUESTION_STICKERS = GCP.QUESTION_STICKERS || {};
    memories.forEach((m) => {
        if (m.eras) GCP.QUESTION_ERAS[m.id] = m.eras;
        GCP.QUESTION_STICKERS[m.id] = m.icon;
    });

    GCP.JOURNEY = PLACES.map((p) => ({
        ...p,
        games: p.games || [],
        core: memories.filter((m) => m.place === p.id).map((m) => m.id)
    }));

    GCP.memoriesOf = (placeId) => memories.filter((m) => m.place === placeId);

})();
