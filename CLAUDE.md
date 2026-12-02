# Book of Mormon Annotated Study Edition – reader app

The owner photographs pages of a printed study edition, about 1200 pages, and sends them in batches. Each batch gets typed into this site **word for word**. The site is published from the `main` branch with **GitHub Pages** at https://johnrday0619-sudo.github.io/Bom-Study/ and installed as an app on the owner's phone. (It used to be on Netlify at https://bom-study.netlify.app, which was paused when its free credits ran out. Keep putting `[skip netlify]` in every commit message so Netlify never spends credits if it comes back. GitHub Pages republishes on every push to `main` at no cost, so no separate “publish” commit is needed anymore.)

## Workflow for each batch of photos
1. Type every word exactly as printed: spelling, punctuation, curly quotes (“ ” ’), bold, and italics. **Exception (owner's request, Dec 2026):** fix the book's own misspellings and obvious mistakes (doubled periods, wrong or missing letters, mismatched quote marks, unclosed parentheses) automatically, and list every fix in your reply. Leave old or British spellings inside quotes (e.g. “harbours”) and scripture wording alone.
2. Where the photo cuts a word off at the spine, fill it in from context. Verse text can come from the standard Book of Mormon text. Afterwards, tell the owner which words were filled in.
3. Skip picture-only pages. The owner asked not to include them (pages 8, 13, 148, 172, 191, 192, 234, 357, 358, 364 and 375 so far).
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
- Done: pages 2–7 (front matter: the Witnesses), pages 9–171 (1 Nephi 1–22, the whole book), and pages 173–363 in `data/2-nephi.json` (all of 2 Nephi), and pages 365–407 in `data/jacob.json` (Jacob 1–4, Jacob 5 with notes, and the repeated plain Jacob 5:1–35 that starts on page 403). Pages 8, 13, 148, 172, 191, 192, 234, 357, 358, 364 and 375 are pictures and were skipped.
- Owner's request: in 2 Nephi 2 the green note from page 183 (“Just a doctrinal comment, based on verse 3…”) sits right after verse 3, and the true/false quiz and answer key come after it, as plain notes, not a shaded box.
- **Next: page 408.** Page 407 ends partway through Jacob 5:36 of the second, plain printing of Jacob 5 (“JACOB 5:1–77 (REPEATED, FOR TEACHING PURPOSES)”, an `h` item inside chapter 5; its verses are listed a second time and bold marks what the Holy Ghost might point out about Heavenly Father). Continue with verse 36. The owner already sent screenshots of pages 408–439 (rest of Jacob, Enos, Jarom, Omni, start of Words of Mormon; page 426 is a picture).
- Photos can also be screenshots of video frames (two pages per shot); they read fine when cropped and zoomed.
