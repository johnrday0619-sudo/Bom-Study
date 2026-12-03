# Book of Mormon Annotated Study Edition – reader app

The owner photographs pages of a printed study edition, about 1200 pages, and sends them in batches. Each batch gets typed into this site **word for word**. The site is published from the `main` branch with **GitHub Pages** at https://johnrday0619-sudo.github.io/Bom-Study/ and installed as an app on the owner's phone. (It used to be on Netlify at https://bom-study.netlify.app, which was paused when its free credits ran out. Keep putting `[skip netlify]` in every commit message so Netlify never spends credits if it comes back. GitHub Pages republishes on every push to `main` at no cost, so no separate “publish” commit is needed anymore.)

## Workflow for each batch of photos
1. Type every word exactly as printed: spelling, punctuation, curly quotes (“ ” ’), bold, and italics. **Exception (owner's request, Dec 2026):** fix the book's own misspellings and obvious mistakes (doubled periods, wrong or missing letters, mismatched quote marks, unclosed parentheses) automatically, and list every fix in your reply. Leave old or British spellings inside quotes (e.g. “harbours”) and scripture wording alone.
2. Where the photo cuts a word off at the spine, fill it in from context. Verse text can come from the standard Book of Mormon text. Afterwards, tell the owner which words were filled in.
3. Skip picture-only pages. The owner asked not to include them (pages 8, 13, 148, 172, 191, 192, 234, 357, 358, 364, 375, 426, 443 and 447 so far).
4. Keep the clean app style. The owner does not want the book's gold banners or brown boxes copied.
5. Check that the JSON loads and the chapter renders, then commit and push to `main` with **`[skip netlify]` in the commit message**. Each Netlify production deploy costs 15 of the free plan's 300 monthly credits (about 20 deploys a month), and when the credits run out the site is paused until the next cycle, so pushes must not deploy on their own.
6. Publish to the live app only once per photo session, or when the owner asks, by pushing an empty commit without the tag (`git commit --allow-empty -m "Publish new pages"`). Never push a separate commit just for notes or tooling without `[skip netlify]`.
7. Write replies in plain, friendly language. The owner is not a programmer.

## Where the text lives
- `data/<book>.json`, one file per book. The item types are described in `HOW-TO-ADD-PAGES.md`.
- A paragraph that runs across two pages goes after the marker for the page where it starts.
- A verse printed twice (like 1 Nephi 1:6–16) is simply listed twice. The app gives each copy its own highlight key.
- Don't hold a verse in two places. If its bracket note continues onto a page not yet photographed, leave the whole verse for the next batch.

## Progress
- Done: the whole front section in `data/front.json`: Title Page and Introduction (marked page 1), the Witnesses (pages 2–7), Testimony of Joseph Smith and Brief Explanation (marked page 8; the owner photographed these from a regular Book of Mormon and asked that they just get a page number that fits the app), pages 9–171 (1 Nephi 1–22, the whole book), and pages 173–363 in `data/2-nephi.json` (all of 2 Nephi), pages 365–421 in `data/jacob.json` (all of Jacob; chapter 5 holds the allegory with notes, then a second plain printing of 5:1–77 after an `h` “JACOB 5:1–77 (REPEATED, FOR TEACHING PURPOSES)”), pages 422–428 in `data/enos.json`, 429–432 in `data/jarom.json`, 433–438 in `data/omni.json`, and pages 439–446 in `data/words-of-mormon.json` (all of Words of Mormon, then the brown “big picture” pages 444–446 as plain notes at the end). Pages 8, 13, 148, 172, 191, 192, 234, 357, 358, 364, 375, 426, 443 and 447 are pictures and were skipped.
- Owner's request: in 2 Nephi 2 the green note from page 183 (“Just a doctrinal comment, based on verse 3…”) sits right after verse 3, and the true/false quiz and answer key come after it, as plain notes, not a shaded box.
- **Volume 1 ended at page 447.** The printed edition comes in 3 volumes and each starts again at page 1. Every page marker from volume 2 on carries the volume: `{"page": 1, "vol": 2}`. Volume 1 markers have no `vol`. Picture pages to skip are counted per volume (the list above is volume 1).
- Volume 2 so far: `data/mosiah.json` pages 2–176 = all of Mosiah; `data/alma.json` pages 179–289 = Alma 1:1–17:10 (page 276, a dark question-and-answer box after Alma 14:11, is not typed yet; owner asked to resend a clearer photo) (page 179 holds the Book of Alma banner and intro inside chapter 1). Alma 5 is printed twice: first with green check-yourself questions as bold `n` notes, then after an `h` “ALMA 5 (REPEATED, WITH ADDITIONAL NOTES)” (page 211) a second time with bracket notes. Page 1 has no text (owner confirmed). Volume 2 picture/blank pages skipped: 1, 21, 39, 48, 177, 178.
- Mosiah 1 holds the “key verses” section (pages 7–14): quoted verses from Mosiah 2–5 as `n` notes with a `## Mosiah 2:16–18 (…)` heading line, NOT `v` items, so Mosiah 1’s verse order stays 1–18.
- **Next: volume 2, page 290** (Alma 17:11 onward; verse 11 starts at the bottom of page 289 and was left for the next batch). Owner sends ~6–8 photos per batch now; save/push after every 2–3 photos.
- Photos can also be screenshots of video frames (two pages per shot); they read fine when cropped and zoomed.
