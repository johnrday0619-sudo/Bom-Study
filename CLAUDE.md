# Book of Mormon Annotated Study Edition – reader app

The owner photographs pages of a printed study edition, about 1200 pages, and sends them in batches. Each batch gets typed into this site **word for word**. The site is published from the `main` branch to Netlify at https://bom-study.netlify.app and installed as an app on the owner's phone.

## Workflow for each batch of photos
1. Type every word exactly as printed: spelling, punctuation, curly quotes (“ ” ’), bold, italics, and the book's own typos (for example "the work.." on page 6).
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
- Done: pages 2–7 (front matter: the Witnesses) and pages 9–87: 1 Nephi 1–12 complete, 1 Nephi 13:1–18 added.
- **Next: page 88.** Page 87 ends partway through a note after 1 Nephi 13:18. It wasn't added yet, so start the next batch by adding this note (under the existing `{"page": 87}` marker, after verse 18), then continue it from page 88:

> There are numerous accounts of the power of God exercised in behalf of George Washington and his soldiers. Time and time again, his ragged and struggling fighters were saved against all odds. In a fascinating article in the October 1987 *Ensign* entitled “Delivered by the Power of God,” Jonathan A. Dibble gives examples of this power. One excerpt from this article follows:
>
> “The British soon withdrew from Boston and sailed toward New York. Washington, anticipating this move, marched on New York. There, several events led to another miraculous rescue of the American soldiers. Washington split his command and landed most of his troops on Long Island’s Brooklyn Heights. He had only ten thousand troops to guard a fifteen-mile front, while General Howe embarked approximately fifteen thousand British and Hessian soldiers at Gravesend Bay, Long Island. He left four thousand soldiers behind on Staten Island as reinforcements.... The British, by sailing up the East River, could land troops behind Washington and surround his army. The prospect for the Americans was serious. If Washington were to lose ten thousand men at the outset of the war, the Declaration of Independence would most likely not gain the public support to fuel the fires of freedom.
>
> “However, once again the elements intervened. On 26 August 1776, Howe’s reinforcements (the British) were delayed by a strong northeast wind and an ebbing tide that ‘compelled the fleet to drop down the bay and come to
