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
- Done: pages 2–7 (front matter: the Witnesses) and pages 9–119: 1 Nephi 1–15 complete, 1 Nephi 16:1–29 added.
- **Next: page 120.** Page 119 ends with Moses 5:5–6 (quoted under the note after 1 Nephi 16:29), then a note that runs onto page 120. That note wasn't added yet. Start the next batch by adding it under the existing `{"page": 119}` marker, after the Moses quote, then continue from page 120:

> Watch, now, as the angel teaches Adam and gives him much additional knowledge and light as a result of his faithful obedience. We will continue to

The rest of Moses 5:7–11 comes on page 120. Add it as more `q` items without a `ref` (the heading “Pearl of Great Price: Moses 5:5–11” is already on the first part).
