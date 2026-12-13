# ✦ Golden Childhood Passport

**Every childhood has a story.**

An interactive Bengali web experience. You spend one day back in a Bangladeshi childhood of the 90s, 2000s or 2010s, from the morning school bell to the load-shedding night. You touch the things you had, play the games you played, and leave with a **Childhood Passport** to download and share.

🔗 **Live:** [goldenchildhood.github.io](https://goldenchildhood.github.io)

![Childhood Passport preview](docs/preview.webp)

---

## How it works

| Step | Page | What happens |
|---|---|---|
| 1. Welcome | `index.html` | Painted memories crossfade behind the title, a midnight "ghost radio" plays on the first touch, then a door to childhood and a short passport application (nickname, birth year, hometown) |
| 2. A day in childhood | `quiz.html` | 12 painted places from morning to night, with a tracker at the top to go back to any place you have visited. In each one you touch the memories that were yours (132 in all, no questions), then play that place's game |
| 3. The passport | `passport.html` | The passport opens on a two-page spread, stamps land one by one, and you can download it as a wide 1310×1110 image (the open book with the boarding pass beside it) or send a link |

## What's inside

- **132 memories in 12 places.** School, tiffin, the pond, the courtyard playhouse, the almirah, the street, the neighbourhood field, TV and radio, Abbu's phone, the cyber cafe, the load-shedding night, family.
- **20 games, plus Ammu's broom.** কলম খেলা, খাতায় ক্রিকেট, টিফিন বাঁচাও, লাটিম, ঘুড়ি, মার্বেল, দাঁড়িয়াবান্ধা, কানামাছি, সাতচাড়া, মোরগ লড়াই, ঢিলের ব্যাঙলাফ, বেব্লেড, রান্নাবাটি, ফেরিওয়ালাকে ধরো, বায়োস্কোপ, অ্যান্টেনা ঘোরাও, Snake, Arcade মারামারি, রাজা-মন্ত্রী-চোর-পুলিশ, দুপুরে পালাও. The field games run against the sunset; when the sun goes down, Ammu comes with the broom.
- **Small moments inside the places.**
  - The lights go out as you reach the load-shedding night.
  - The cyber cafe's hourly meter runs while you browse, then you get the bill.
  - The memory-card shopkeeper winks: "১X, ২X না ৩X?" This joke is never shown to anyone under 18, based on their birth year.
  - Touching an old field game plays a short picture of how it was played.
- **The passport spread.**
  - Left page: your childhood character, a mix of four characters, the বাঁদরামি meter, an immigration officer's roast, and entry stamps.
  - Right page: visa stamps for each game played, the 9 treasures you chose to bring back, and 15 badges, two of them secret.
  - Bottom: a boarding pass with a QR code that leads back to the site.
- **Era-aware.** Memories are matched to the years when *you* were 5–14, so a 90s kid and a 2010s kid are treated fairly.
- **Opt-in grown-up jokes.** A 🔞 switch on the passport adds cheeky roasts. It only appears for visitors who are 18 or older.
- **Share without a backend.** A friend link carries the whole passport in the URL hash (`passport.html#s=…`).
- **Private by design.** Everything stays in the visitor's browser (localStorage): name, photo and answers never leave it.
- **Visitor counts.** [GoatCounter](https://www.goatcounter.com) (no cookies) counts page views and a few buttons: journey start, journey finish, image download, video download, share, and "make my own" from a friend's link. The friend link's `#s=…` part is never sent. Counting is off on localhost. See `js/modules/analytics.js`.

## Art and sound

- **Illustrations:** made for this project (backgrounds, 128 memory stickers (the 4 newest memories show their emoji), characters, welcome pictures). Everything in the arcade game is drawn in code. No characters or art from existing games, shows or brands are used.
- **Sound:**
  - Recorded effects are CC0 recordings from Freesound; the list is in [`docs/sound-credits.md`](docs/sound-credits.md).
  - Everything else is synthesised in code with the Web Audio API.
  - The welcome radio is our own sound in the style of the old late-night ghost shows. It uses no real jingle, voice or recording.
- **Fonts:** Hind Siliguri, Baloo Da 2, Noto Serif Bengali, Atma, Cinzel and VT323 are self-hosted from Fontsource (SIL Open Font License), so the downloaded image keeps its Bangla type.

## Tech stack

- HTML5, CSS3, vanilla JavaScript (no framework, no build step)
- Canvas for the games, Web Audio API for sound
- [html-to-image](https://github.com/bubkoo/html-to-image) (MIT) to export the passport spread
- [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator) (MIT) for QR codes
- Hosted on GitHub Pages

## Project structure

```
index.html · quiz.html · passport.html
css/
  welcome.css    welcome page
  day.css        the day: places, stickers, every game, scene extras
  spread.css     the passport spread and its page
  fonts.css      self-hosted fonts
js/
  config.js      site URL used in QR codes and share links
  data/
    memories.js      the 12 places, 132 memories, each place's games
    art.js           which painting goes where
    passport-data.js characters, roasts, visas, badges
  modules/
    day.js           the day engine (arrive → touch memories → game → next)
    scene-extras.js  load-shedding, cyber cafe meter, memory-card shop, old-game pictures
    field.js         the evening field (7 games + Ammu's broom)
    games*.js        the other games (school, street, home…)
    sound.js         recorded + synthesised sound
    spread.js        computes and draws the passport, exports the image
    passport.js      the passport page
    welcome.js       the welcome page
  vendor/        html-to-image, qrcode
assets/
  images/        scenes, stickers, hero pictures, characters, guide
  sounds/        CC0 recordings (mp3)
  fonts/         woff2 files
docs/            image prompts, sound list and credits, preview
```

## Run locally

No install needed. Serve the folder with any static server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000`. Opening the file directly with `file://` will not work, because `js/app.js` is an ES module and sounds are fetched.

VS Code's **Live Server** extension works too.

When you change a CSS or JS file, bump its `?v=` number in the HTML so visitors' browsers load the new copy.

## Author

**Md Nafijul Islam** · [GitHub](https://github.com/mdnafijulislam)
