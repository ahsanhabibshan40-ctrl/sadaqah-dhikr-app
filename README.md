# Sakinah: Dhikr, Dua and daily Hadith

Free, ad-free, offline-first. No login, analytics or external requests. Plain HTML, CSS and JavaScript: no build step.

## Structure

    sakinah/
    ├── index.html             Markup for the three tabs and dialogs
    ├── manifest.webmanifest   Install metadata
    ├── sw.js                  Offline cache (service worker)
    ├── css/styles.css         Themes and layout
    ├── js/
    │   ├── app.js             Boot and bottom navigation
    │   ├── store.js           Shared state, daily rollover, recording
    │   ├── storage.js         localStorage persistence
    │   ├── counter.js         Counter tab and custom dhikr
    │   ├── duas.js            Dua Book, bookmarks, card counters
    │   ├── search.js          Offline search
    │   ├── hadith.js          Daily Hadith tab
    │   ├── share.js           Copy and share formatting
    │   ├── settings.js        Text size, transliteration, vibration, theme
    │   ├── streak.js          Consistency counter
    │   ├── haptics.js         Vibration patterns
    │   ├── time.js            Time windows and day of year
    │   └── ui.js              Toast, confirm, ripple
    ├── data/                  adhkar.json, duas.json (24), hadiths.json (21)
    ├── icons/
    └── tools/validate.py      Dataset checker

## Updating from version 1
Replace the old files with these at the same web address. Counts, custom phrases and theme carry over. Open the app online once or twice to pick up the new version.

## Run on your computer
1. Unzip and open a terminal in the `sakinah` folder.
2. Run `python3 -m http.server 8000` (Windows: `py -m http.server 8000`).
3. Open http://localhost:8000

Opening `index.html` by double-click will not work: browsers block modules and data loading from `file://`.

**Offline test:** load the page once, stop the server, reload. It should still work.

**Time test:** change your device clock and reload.

## Put it on a phone
Offline mode and installing need **HTTPS**, so a plain `http://192.168.x.x` address is only good for previewing the layout.

Upload the folder to any free static host (GitHub Pages, Cloudflare Pages, Netlify). For GitHub Pages: create a repository, upload the *contents* of `sakinah`, then Settings → Pages → Deploy from a branch → `main`, `/ (root)`.

- Android (Chrome): menu → *Install app* or *Add to Home screen*.
- iPhone (Safari): Share → *Add to Home Screen*.

The app itself has no tracking. A host may keep ordinary server logs.

## Behaviour
| | |
|---|---|
| Fajr tab by default | 03:00 to 11:59 |
| Istighfar tab by default | 12:00 to 14:59 |
| Maghrib tab by default | 15:00 to 02:59 |
| Daily counts reset | 03:00 local time, including Dua Book card counts |
| Streak | a day counts after one recitation; one missed day is forgiven; the total never drops |
| Card counters | stop at the recommended count; ↺ restarts, with Undo |
| Search | all categories, or only favorites when that filter is on |
| Hadith changes | midnight local time |
| Reset button | asks first, then offers Undo; lifetime totals are kept |
| −1 button | corrects a mistaken tap (also lowers lifetime) |
| After the target | counting continues into the next round, vibrating at each completion |

These are clock-based, not calculated prayer times. Edit `WINDOWS` in `js/time.js` to change them.

## Limits
- **iPhone has no web vibration.** Taps and completion show visually. Real iOS haptics need a native wrapper (for example Capacitor).
- Data lives in the browser. Clearing site data erases counts and custom phrases. There is no backup or sync.
- Arabic uses the device's font. To bundle one such as Amiri (SIL Open Font Licence), put it in `fonts/`, add the rule below to `styles.css`, add the path to `FILES` in `sw.js` and bump `VERSION`:

      @font-face { font-family: "Amiri"; src: url("../fonts/Amiri-Regular.ttf"); }

## Review before publishing (important)
This is religious text, so please have a person of knowledge proofread **all Arabic, translations, transliterations, references and gradings**.

- English translations were written for this app.
- Each Hadith has an `arabicCheck` value:
  - `compared`: the quoted Arabic was checked against text returned by an online page lookup. That is an automated check, not a scholarly proofread.
  - `partly compared`: only part of the quoted Arabic was checked that way.
  - `review`: the Arabic was written from the AI model's knowledge.
- The links in `hadiths.json` point to sunnah.com. Not every link was opened.
- The Arabic of the adhkar, including the three surahs, was written from the model's knowledge. Check the surahs against a printed mushaf.
- Each dua in `duas.json` has the same `arabicCheck` field. Qur'an verses are marked `review`.
- Some adhkar references (for example Abi Dawud 1516 and at-Tirmidhi 3434) and some gradings were not confirmed online.

## Grow to 365 Hadiths
Append objects to `data/hadiths.json`:

    {
      "id": "b0000",
      "topic": "Patience",
      "narrator": "Name",
      "arabic": "...",
      "english": "...",
      "reference": "Sahih al-Bukhari 0000",
      "url": "https://sunnah.com/bukhari:0000",
      "arabicCheck": "review"
    }

Then run `python3 tools/validate.py` and bump `VERSION` in `sw.js` (for **every** published change, or phones keep the old copy). Users get the update the next time or two they open the app online.

The app shows entry number *(day of year)*, wrapping around when the list is shorter. Adding entries changes which one appears on a given day. Published translations are often copyrighted, so check permission before copying them.

## Manual test checklist
- [ ] 33 taps on SubhanAllah: ring turns gold, longer vibration (Android)
- [ ] Reload: count is still there
- [ ] Reset → Cancel, then Reset → confirm → Undo
- [ ] Add a custom phrase with its own target, then delete it
- [ ] Copy and Share a Hadith
- [ ] Search "anxiety", "sleep", "forgiveness"
- [ ] Bookmark a dua, reload, open Favorites
- [ ] Tap a card counter to completion
- [ ] Use A− / A+ and the transliteration switch
- [ ] Switch theme; rotate the phone
- [ ] Airplane mode after first visit
