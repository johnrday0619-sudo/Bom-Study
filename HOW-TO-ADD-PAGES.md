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
| `{ "v": 8, "t": "…" }` | A numbered verse |
| `{ "p": "…" }` | A paragraph without a verse number |
| `{ "h": "…" }` / `{ "sub": "…" }` | A heading or an italic subheading |
| `{ "c": "…", "dropcap": true }` | Commentary. Lines that start with `- ` become bullet points |
| `{ "sig": ["Name", …] }` | A list of signatures |

Inside text, `**bold**` shows as bold and `[word]` shows as a blue annotation chip. The **[a]** button hides or shows those chips.

## Updating the live site

Drag the whole folder onto Netlify (Deploys, then "drag and drop") again. Notes and highlights saved on your phone are kept.
