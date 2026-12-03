# Adding pages

Each book's text is stored in its own file in `data/`, for example `data/alma.json`.

A chapter looks like this:

```json
{ "chapters": [
  { "num": 4, "content": [
      { "page": 199 },
      { "h": "Chapter 4" },
      { "v": 8, "t": "For they saw and beheld [saw] with great sorrow that **the people of the church began to be lifted up in the pride of their eyes**…" },
      { "c": "Commentary text from the book (shown in red)." }
  ]}
]}
```

| Item | Meaning |
|---|---|
| `{ "page": 199 }` | A printed page break. Powers the "Page ###" badge and the **Pg #** jump |
| `{ "page": 12, "vol": 2 }` | A page break in volume 2 (or 3) of the printed set. Each volume starts again at page 1; the app shows "Vol. 2 · Page 12" and **Pg #** asks which volume when a number is in more than one (or accepts `2-12`). Volume 1 markers have no `vol`. |
| `{ "v": 8, "t": "…" }` | A numbered verse |
| `{ "p": "…" }` | A paragraph without a verse number |
| `{ "h": "…" }` / `{ "sub": "…" }` | A heading or an italic subheading |
| `{ "c": "…", "dropcap": true }` | Red commentary (chapter introductions) |
| `{ "n": "…" }` | Smaller gray teaching notes between verses |
| `{ "box": "…", "ornament": true }` | Shaded side box |
| `{ "q": "…", "ref": "Jeremiah 9:2–3" }` | A quoted scripture passage inside the notes |
| `{ "banner": "Nephi", "pre": "The First Book of" }` | Book title |
| `{ "sig": ["Name", …] }` | A list of signatures |

In `c`, `n` and `box` text, each new line starts a paragraph, lines starting with `1. ` make a numbered list, lines starting with `- ` make bullets, and `## ` makes a small heading.

A verse that is printed twice in a chapter (like 1 Nephi 1:6–16) can simply be listed twice. Highlights for each copy are kept separately.

Picture-only pages are skipped. A paragraph that runs across two pages goes on the page where it starts.

Inside text, `**bold**` shows as bold, `*italic*` as italic, `***both***` as bold italic and `[word]` shows as a blue annotation chip. The **[a]** button hides or shows those chips.

## Updating the live site

Netlify rebuilds the site automatically whenever new pages are saved to GitHub. Notes and highlights saved on your phone are kept.
