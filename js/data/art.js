/* ==========================================
   GOLDEN CHILDHOOD PASSPORT
   ART — the painted illustrations
   ------------------------------------------
   Scenes, stickers, characters and welcome
   images, all webp. Anything without a picture
   falls back to its emoji.
========================================== */

window.GCP = window.GCP || {};

(function () {
    const IMG = "assets/images/";
    const V = "?v=1";

    /* one painted background per place */
    GCP.SCENE_BACKGROUNDS = {
        "school-life": IMG + "scenes/school-life.webp" + V,
        "food-tiffin": IMG + "scenes/food-tiffin.webp" + V,
        "village-nature": IMG + "scenes/village-nature.webp" + V,
        "playhouse": IMG + "scenes/playhouse.webp" + V,
        "fashion-lifestyle": IMG + "scenes/fashion-lifestyle.webp" + V,
        "city-transport": IMG + "scenes/city-transport.webp" + V,
        "games-sports": IMG + "scenes/games-sports.webp" + V,
        "music-entertainment": IMG + "scenes/music-entertainment.webp" + V,
        "communication-technology": IMG + "scenes/communication-technology.webp" + V,
        "internet-digital-life": IMG + "scenes/internet-digital-life.webp" + V,
        "electricity-nightlife": IMG + "scenes/electricity-nightlife.webp" + V,
        "family-festivals": IMG + "scenes/family-festivals.webp" + V
    };

    /* memories that have a painted sticker */
    const STICKERS = [
        "SP02", "SP07",
        "S03", "S05", "S06", "S07", "S08", "S09", "S10", "S11", "S12", "S13", "S14", "S15", "S16", "S01",
        "F03", "F04", "F08", "F09", "F10", "F11", "F12", "G08", "G02", "G09", "G10", "G11", "G12", "G03",
        "G04", "G05", "G06", "G13", "G14", "G15", "V01", "V03", "V04", "V05", "V08", "V09", "V10", "V11",
        "V12", "L02", "L03", "L06", "L08", "L09", "L10", "L11", "L12", "L13", "L14", "L15", "P01", "P02",
        "P03", "P04", "P05", "C02", "C08", "C09", "SP01", "C10", "M01", "M02", "M03", "M04", "M05", "M06",
        "M07", "FA04", "M08", "M09", "M10", "M11", "M12", "M13", "M14", "M15", "M16", "M17", "T01", "T02",
        "T03", "T04", "T06", "T07", "I03", "T08", "T09", "T10", "SP03", "T11", "I08", "I09", "I07", "I10",
        "I11", "I12", "I13", "G07", "I14", "I15", "I01", "I04", "I05", "I16", "I17", "I02", "E08", "E01",
        "E02", "E03", "E05", "E07", "E09", "E10", "E11", "E12", "E13", "FA02", "FA05", "FA08", "FA09", "F02",
    ];
    GCP.STICKER_ART = {};
    STICKERS.forEach((id) => { GCP.STICKER_ART[id] = IMG + "stickers/" + id + ".webp" + V; });

    /* evening-field game tiles */
    const FIELD = { latim: "G03", ghuri: "G04", marble: "G03", dariabanda: "G02", kanamachi: "x-kanamachi", satchara: "G12", morog: "G15" };
    GCP.FIELD_ART = {};
    Object.keys(FIELD).forEach((g) => { GCP.FIELD_ART[g] = IMG + "stickers/" + FIELD[g] + ".webp" + V; });

    /* the twelve characters (CH-01…12), in the order of the image prompts */
    GCP.CHARACTER_ART = Array.from({ length: 12 }, (_, i) => IMG + "characters/ch-" + String(i + 1).padStart(2, "0") + ".webp" + V);

    /* the little travel companion (the user's nephew, painted) */
    GCP.GUIDE = {
        hello: IMG + "guide/kid-01.webp" + V,
        places: {
            "fashion-lifestyle": { src: IMG + "guide/kid-02.webp" + V, cls: "soft" },
            "electricity-nightlife": { src: IMG + "guide/kid-03.webp" + V, cls: "photo" }
        }
    };

    /* welcome page pictures, in the order they are shown */
    const HERO_ORDER = [1, 5, 7, 12, 3, 6, 8, 4, 10, 2, 9, 11];
    GCP.HERO_ART = HERO_ORDER.map((n) => IMG + "hero/hero-" + String(n).padStart(2, "0") + ".webp" + V);
    /* where the faces are (x%, y%), so a narrow phone screen keeps them */
    const FOCUS = { 1: [64, 50], 2: [68, 50], 3: [68, 40], 4: [60, 50], 5: [72, 50], 6: [84, 50],
        7: [80, 18], 8: [55, 55], 9: [66, 55], 10: [90, 50], 11: [86, 50], 12: [72, 50] };
    GCP.HERO_FOCUS = HERO_ORDER.map((n) => FOCUS[n]);

    /* icon markup for a memory: the painted sticker, or the emoji */
    GCP.memoryIcon = function (m, cls) {
        const src = m && GCP.STICKER_ART[m.id];
        const c = "ic" + (cls ? " " + cls : "");
        if (src) return `<img class="${c} art" src="${src}" alt="" loading="lazy" decoding="async" draggable="false">`;
        return `<span class="${c}">${m ? m.icon : ""}</span>`;
    };

    /* warm the browser cache for a place before it is shown */
    GCP.preloadPlace = function (placeId) {
        const urls = [GCP.SCENE_BACKGROUNDS[placeId]];
        if (GCP.memoriesOf) GCP.memoriesOf(placeId).forEach((m) => urls.push(GCP.STICKER_ART[m.id]));
        urls.filter(Boolean).forEach((u) => { const i = new Image(); i.decoding = "async"; i.src = u; });
    };
})();
