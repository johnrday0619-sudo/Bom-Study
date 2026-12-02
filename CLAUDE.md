# Book of Mormon Annotated Study Edition – reader app

The owner photographs pages of a printed study edition, about 1200 pages, and sends them in batches. Each batch gets typed into this site **word for word**. The site is published from the `main` branch with **GitHub Pages** at https://johnrday0619-sudo.github.io/Bom-Study/ and installed as an app on the owner's phone. (It used to be on Netlify at https://bom-study.netlify.app, which was paused when its free credits ran out. Keep putting `[skip netlify]` in every commit message so Netlify never spends credits if it comes back. GitHub Pages republishes on every push to `main` at no cost, so no separate “publish” commit is needed anymore.)

## Workflow for each batch of photos
1. Type every word exactly as printed: spelling, punctuation, curly quotes (“ ” ’), bold, and italics. **Exception (owner's request, Dec 2026):** fix the book's own misspellings and obvious mistakes (doubled periods, wrong or missing letters, mismatched quote marks, unclosed parentheses) automatically, and list every fix in your reply. Leave old or British spellings inside quotes (e.g. “harbours”) and scripture wording alone.
2. Where the photo cuts a word off at the spine, fill it in from context. Verse text can come from the standard Book of Mormon text. Afterwards, tell the owner which words were filled in.
3. Skip picture-only pages. The owner asked not to include them (pages 8 and 13 so far).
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
- Done: pages 2–7 (front matter: the Witnesses) and pages 9–151 (pages 8, 13 and 148 are pictures and were skipped): 1 Nephi 1–18 complete, 1 Nephi 19:1–24 added, plus the page 151 notes on Isaiah's “manner of prophesying.”
- **Next: page 152.** Page 151 ends partway through the last EXAMPLE in the long note about Isaiah, which runs onto page 152. That part wasn't added yet. Start the next batch by adding it under the existing `{"page": 151}` marker, as a new `n` item after the note that's already there (it starts with "One last suggestion…"), then continue from page 152:

> ## EXAMPLE:
> **“And they thirsted not; he led them through the deserts; he caused the waters to flow out of the rock for them; he clave the rock also and the waters gushed out”** (1 Nephi 20:21). While the Lord literally led the children of Israel through the wilderness and literally caused water to flow out of the rock to quench their thirst and save their lives, there is much symbolic meaning also. For instance, He leads us through the wilderness of sin and
