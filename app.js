/* Book of Mormon – Annotated Study Edition reader
 * All scripture text lives in /data/<book-id>.json (see HOW-TO-ADD-PAGES.md).
 * Highlights & notes are stored on the device (localStorage).
 */
(() => {
  "use strict";

  // ---------- Book list (canonical order & chapter counts) ----------
  const BOOKS = [
    { id: "front",           name: "Title Page & Introduction", full: "Book of Mormon", front: true },
    { id: "1-nephi",         name: "1 Nephi", full: "The First Book of Nephi",          chapters: 22 },
    { id: "2-nephi",         name: "2 Nephi", full: "The Second Book of Nephi",          chapters: 33 },
    { id: "jacob",           name: "Jacob", full: "The Book of Jacob",            chapters: 7 },
    { id: "enos",            name: "Enos", full: "The Book of Enos",             chapters: 1 },
    { id: "jarom",           name: "Jarom", full: "The Book of Jarom",            chapters: 1 },
    { id: "omni",            name: "Omni", full: "The Book of Omni",             chapters: 1 },
    { id: "words-of-mormon", name: "Words of Mormon", full: "The Words of Mormon",  chapters: 1 },
    { id: "mosiah",          name: "Mosiah", full: "The Book of Mosiah",           chapters: 29 },
    { id: "alma",            name: "Alma", full: "The Book of Alma",             chapters: 63 },
    { id: "helaman",         name: "Helaman", full: "The Book of Helaman",          chapters: 16 },
    { id: "3-nephi",         name: "3 Nephi", full: "Third Nephi",          chapters: 30 },
    { id: "4-nephi",         name: "4 Nephi", full: "Fourth Nephi",          chapters: 1 },
    { id: "mormon",          name: "Mormon", full: "The Book of Mormon",           chapters: 9 },
    { id: "ether",           name: "Ether", full: "The Book of Ether",            chapters: 15 },
    { id: "moroni",          name: "Moroni", full: "The Book of Moroni",           chapters: 10 },
  ];
  const bookById = Object.fromEntries(BOOKS.map(b => [b.id, b]));

  // ---------- State ----------
  const data = {};               // bookId -> { chapters: [...] }
  let current = null;            // { book, num }
  let openBookInToc = null;
  let activeKey = null;          // verse key for the action sheet
  let selColor = "";

  const $ = s => document.querySelector(s);
  const reader = $("#reader");
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { localStorage.setItem(k, JSON.stringify(v)); },
  };
  let marks = store.get("bom-marks", {});   // "book/num/key" -> { c, n, t }

  // ---------- Data loading ----------
  async function loadBook(id) {
    if (data[id]) return data[id];
    try {
      const res = await fetch(`data/${id}.json`, { cache: "no-cache" });
      if (!res.ok) throw new Error(res.status);
      data[id] = await res.json();
    } catch (e) {
      data[id] = { chapters: [] };
    }
    data[id].chapters = data[id].chapters || [];
    return data[id];
  }
  const loadAll = () => Promise.all(BOOKS.map(b => loadBook(b.id)));

  function getChapter(bookId, num) {
    const d = data[bookId];
    return d && d.chapters.find(c => String(c.num) === String(num));
  }
  const hasContent = ch => ch && Array.isArray(ch.content) && ch.content.length > 0;

  // Every chapter/section slot in reading order, whether or not it has content yet.
  function slots(bookId) {
    const b = bookById[bookId];
    if (b.front) return (data.front?.chapters || []).map(c => String(c.num));
    return Array.from({ length: b.chapters }, (_, i) => String(i + 1));
  }
  function allSlots() {
    return BOOKS.flatMap(b => slots(b.id).map(num => ({ book: b.id, num })));
  }
  function label(bookId, num) {
    const b = bookById[bookId];
    if (b.front) return getChapter(bookId, num)?.title || "Introduction";
    return `${b.name} ${num}`;
  }

  // ---------- Text formatting ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  function inline(s) {
    return esc(s)
      .replace(/\*\*\*(.+?)\*\*\*/g, "<strong><em>$1</em></strong>")
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/(^|[^*])\*(?!\s)(.+?)\*/g, "$1<em>$2</em>")
      .replace(/\[([^\]]+)\]/g, '<span class="annot">[$1]</span>');
  }
  function block(s) {   // commentary: "## " heading, "1. " numbered list, "- " bullets, one paragraph per line
    const out = []; let list = [], kind = "";
    const flush = () => {
      if (list.length) out.push(`<${kind}>` + list.map(li => `<li>${inline(li)}</li>`).join("") + `</${kind}>`);
      list = []; kind = "";
    };
    String(s).split("\n").forEach(line => {
      const num = line.match(/^\s*(\d+)\.\s+(.*)$/), bul = line.match(/^\s*-\s+(.*)$/);
      if (num) { if (kind !== "ol") flush(); kind = "ol"; list.push(num[2]); }
      else if (bul) { if (kind !== "ul") flush(); kind = "ul"; list.push(bul[1]); }
      else {
        flush();
        if (/^##\s+/.test(line)) out.push(`<h3>${inline(line.replace(/^##\s+/, ""))}</h3>`);
        else if (line.trim()) out.push(`<p>${inline(line)}</p>`);
      }
    });
    flush();
    return out.join("");
  }
  const plain = s => String(s).replace(/\*\*|\*/g, "").replace(/\s*\[[^\]]+\]/g, "").replace(/^##\s+/gm, "");
  const itemText = it => it.t ?? it.p ?? it.c ?? it.n ?? it.q ?? it.box ?? it.h ?? "";

  // Stable keys for tappable items: verses use their number (a repeated verse gets "-2", "-3"),
  // un-numbered paragraphs use a short fingerprint of their text so keys survive later insertions.
  function hash(str) { let h = 5381; for (const ch of str) h = (h * 33 + ch.codePointAt(0)) >>> 0; return h.toString(36); }
  function keysFor(ch) {
    if (ch._keys) return ch._keys;
    const seen = {};
    return (ch._keys = ch.content.map(it => {
      let base;
      if (it.v != null) base = "v" + it.v;
      else if (it.p != null) base = "p" + hash(it.p);
      else return null;
      seen[base] = (seen[base] || 0) + 1;
      return seen[base] > 1 ? `${base}-${seen[base]}` : base;
    }));
  }

  // ---------- Rendering ----------
  function render(bookId, num, target) {
    const book = bookById[bookId];
    const ch = getChapter(bookId, num);
    current = { book: bookId, num: String(num) };
    store.set("bom-last", current);

    $("#chapterTitle").textContent = book.front ? (ch?.short || ch?.title || "Introduction") : `${book.name} ${num}`;
    document.title = `${label(bookId, num)} · Book of Mormon Study`;
    updateNav();

    if (!hasContent(ch)) {
      $("#pageBadge").hidden = true;
      reader.innerHTML = `
        <div class="card locked">
          <div class="big">📷</div>
          <h2>${esc(label(bookId, num))}</h2>
          <p>This ${book.front ? "section" : "chapter"} hasn't been added yet.<br>
          Send photos of these pages to unlock it!</p>
        </div>`;
      window.scrollTo(0, 0);
      return;
    }

    let html = "";
    if (!store.get("bom-tip-dismissed", false)) {
      html += `<div class="banner"><span>💡</span><span><b>Tip:</b> Tap any verse to highlight it or add your own personal note. Use <b>Chapters</b> to jump anywhere.</span><button id="dismissTip" aria-label="Dismiss">✕</button></div>`;
    }
    const pages = ch.pages || ch.content.filter(i => i.page != null).map(i => i.page);
    const verses = ch.content.filter(i => i.v != null).map(i => +i.v);
    const right = ch.headRight || (verses.length ? `Chapter ${num} (Verses ${Math.min(...verses)}–${Math.max(...verses)})` : (pages.length ? (pages.length > 1 ? `Pages ${pages[0]}–${pages[pages.length - 1]}` : `Page ${pages[0]}`) : ""));
    html += `<article class="card"><div class="card-head"><span>${esc(ch.headLeft || (book.full || book.name))}</span><span>${esc(right)}</span></div><div class="scripture">`;

    const keys = keysFor(ch);
    ch.content.forEach((it, idx) => {
      const id = `i${idx}`;
      if (it.page != null) {
        html += `<div class="page-marker" id="page-${esc(it.page)}" data-page="${esc(pageLabel(it))}">${esc(pageLabel(it))}</div>`;
      } else if (it.h != null) {
        html += `<h2 id="${id}">${inline(it.h)}</h2>`;
      } else if (it.sub != null) {
        html += `<div class="sub" id="${id}">${inline(it.sub)}</div>`;
      } else if (it.sig) {
        html += `<div class="signatures${it.sig.length <= 3 ? " single" : ""}" id="${id}">${it.sig.map(n => `<div>${esc(n)}</div>`).join("")}</div>`;
      } else if (it.banner != null) {
        const [first, ...rest] = String(it.banner).split("\n");
        html += `<div class="title-banner" id="${id}">${it.pre ? `<div class="tb-pre">${esc(it.pre)}</div>` : ""}` +
          `<div class="tb-title">${[first, ...rest].map((line, i) => `<div class="${i === rest.length ? "tb-main" : "tb-mid"}"><span class="tb-init">${esc(line[0])}</span>${esc(line.slice(1))}</div>`).join("")}</div></div>`;
      } else if (it.c != null) {
        html += `<div class="commentary${it.dropcap ? " dropcap" : ""}" id="${id}">${block(it.c)}</div>`;
      } else if (it.q != null) {
        html += `<blockquote class="scripture-quote" id="${id}">${it.ref ? `<div class="sq-ref">${esc(it.ref)}</div>` : ""}${block(it.q)}</blockquote>`;
      } else if (it.n != null) {
        html += `<div class="teaching-note" id="${id}">${block(it.n)}</div>`;
      } else if (it.box != null) {
        html += `<div class="sidebar-box${it.dropcap ? " dropcap" : ""}" id="${id}">${it.ornament ? '<div class="ornament" aria-hidden="true">❧ ❦ ☙</div>' : ""}${block(it.box)}</div>`;
      } else if (it.img) {
        html += `<img class="page-img" id="${id}" src="${esc(it.img)}" alt="${esc(it.alt || "")}" loading="lazy">`;
      } else if (it.v != null || it.p != null) {
        const key = keys[idx];
        const m = marks[markId(key)] || {};
        html += `<div class="verse${it.p != null ? " para" : ""}${m.c ? " hl-" + m.c : ""}" id="${key}" data-key="${key}" data-idx="${idx}">` +
          (it.v != null ? `<span class="vnum">${esc(it.v)}</span>` : "") + inline(it.t ?? it.p) +
          (m.n ? `<div class="user-note">${esc(m.n)}</div>` : "") + `</div>`;
      }
    });
    html += `</div></article>`;
    reader.innerHTML = html;

    const tip = $("#dismissTip");
    if (tip) tip.onclick = () => { store.set("bom-tip-dismissed", true); tip.parentElement.remove(); };

    setupPageBadge(pages);

    // scroll to a target (verse, item or page)
    requestAnimationFrame(() => {
      let el = null;
      // targets: "v8" = verse 8, "i12" = item 12, "p199" = page 199
      if (target) el = document.getElementById(target) || (/^p\d+$/.test(target) && document.getElementById("page-" + target.slice(1)));
      if (el) {
        el.scrollIntoView({ block: el.classList.contains("page-marker") ? "start" : "center" });
        if (el.classList.contains("verse")) { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); }
      } else window.scrollTo(0, 0);
    });
  }

  // The printed book comes in volumes, and each volume starts again at page 1.
  // A page marker in volume 2 or 3 carries "vol"; volume 1 has none.
  const volOf = it => +(it.vol || 1);
  const pageLabel = it => (volOf(it) > 1 ? `Vol. ${volOf(it)} · Page ${it.page}` : `Page ${it.page}`);

  let pageObserver;
  function setupPageBadge(pages) {
    const badge = $("#pageBadge");
    if (pageObserver) pageObserver.disconnect();
    if (!pages.length) { badge.hidden = true; return; }
    badge.hidden = false;
    const markersFirst = () => reader.querySelector(".page-marker")?.dataset.page || `Page ${pages[0]}`;
    badge.textContent = markersFirst();
    const update = () => {
      const top = $(".topbar").getBoundingClientRect().bottom + 40;
      let p = markersFirst();
      reader.querySelectorAll(".page-marker").forEach(m => { if (m.getBoundingClientRect().top < top) p = m.dataset.page; });
      badge.textContent = p;
    };
    window.onscroll = update;
    update();
  }

  // ---------- Navigation ----------
  function updateNav() {
    const list = allSlots();
    const i = list.findIndex(s => s.book === current.book && s.num === current.num);
    $("#prevBtn").disabled = i <= 0;
    $("#nextBtn").disabled = i < 0 || i >= list.length - 1;
  }
  function step(dir) {
    const list = allSlots();
    const i = list.findIndex(s => s.book === current?.book && s.num === current?.num);
    const s = list[i + dir];
    if (s) location.hash = `#/${s.book}/${s.num}`;
  }

  function route() {
    const parts = location.hash.replace(/^#\/?/, "").split("/").map(decodeURIComponent);
    if (parts[0] && bookById[parts[0]]) {
      const num = parts[1] || slots(parts[0])[0] || "1";
      render(parts[0], num, parts[2]);
    } else {
      const last = store.get("bom-last", null);
      if (last && bookById[last.book]) { location.replace(`#/${last.book}/${last.num}`); return; }
      const first = allSlots().find(s => hasContent(getChapter(s.book, s.num)));
      if (first) location.replace(`#/${first.book}/${first.num}`);
      else reader.innerHTML = `<div class="card locked"><div class="big">📖</div><h2>Welcome</h2><p>No pages added yet.</p></div>`;
    }
    closeAll();
  }

  // ---------- Table of contents ----------
  function buildToc() {
    const total = BOOKS.reduce((n, b) => n + data[b.id].chapters.filter(hasContent).length, 0);
    const pages = new Set();
    BOOKS.forEach(b => data[b.id].chapters.forEach(c => (c.content || []).forEach(i => i.page != null && pages.add(volOf(i) + "-" + i.page))));
    $("#progressText").textContent = `${pages.size} page${pages.size === 1 ? "" : "s"} added · ${total} section${total === 1 ? "" : "s"}`;

    $("#tocList").innerHTML = BOOKS.map(b => {
      const d = data[b.id];
      const avail = d.chapters.filter(hasContent).length;
      const isCur = current?.book === b.id;
      const count = b.front ? (d.chapters.length ? `${d.chapters.length} sections` : "i–xii")
                            : `${b.chapters} chapter${b.chapters > 1 ? "s" : ""}${isCur && !b.front ? ` (Ch. ${current.num})` : ""}`;
      let inner = "";
      if (openBookInToc === b.id) {
        if (b.front) {
          inner = `<div class="section-list">${d.chapters.map(c => {
            const cls = [hasContent(c) ? "avail" : "", isCur && current.num === String(c.num) ? "here" : ""].join(" ");
            return `<a class="${cls}" href="#/front/${encodeURIComponent(c.num)}">${esc(c.title)}</a>`;
          }).join("") || `<span style="color:var(--muted);font-size:14px">Nothing added yet.</span>`}</div>`;
        } else {
          inner = `<div class="chapter-grid">${slots(b.id).map(n => {
            const cls = [hasContent(getChapter(b.id, n)) ? "avail" : "", isCur && current.num === n ? "here" : ""].join(" ");
            return `<a class="${cls}" href="#/${b.id}/${n}">${n}</a>`;
          }).join("")}</div>`;
        }
      }
      return `<button class="book-row${isCur ? " current" : ""}" data-book="${b.id}">
          <span>${esc(b.name)}${avail ? '<span class="dot" title="Has pages"></span>' : ""}</span>
          <span class="count">${count}</span></button>${inner}`;
    }).join("");
  }
  function openToc() {
    openBookInToc = current?.book || null;
    buildToc();
    $("#drawer").classList.add("open");
    $("#drawer").setAttribute("aria-hidden", "false");
    $("#scrim").hidden = false;
    const cur = $("#tocList .book-row.current");
    if (cur) cur.scrollIntoView({ block: "center" });
  }

  function closeAll() {
    $("#drawer").classList.remove("open");
    $("#drawer").setAttribute("aria-hidden", "true");
    $("#sheet").classList.remove("open");
    $("#notesPanel").classList.remove("open");
    $("#scrim").hidden = true;
    $("#searchResults").hidden = true;
  }

  // ---------- Highlights & notes ----------
  const markId = key => `${current.book}/${current.num}/${key}`;
  function verseText(bookId, num, key) {
    const ch = getChapter(bookId, num);
    if (!ch) return "";
    const idx = keysFor(ch).indexOf(key);
    const it = ch.content[idx];
    return it ? plain(it.t ?? it.p ?? "") : "";
  }
  function refFor(bookId, num, key) {
    return key.startsWith("v") ? `${label(bookId, num)}:${key.slice(1).split("-")[0]}` : label(bookId, num);
  }

  function openSheet(key) {
    activeKey = key;
    const m = marks[markId(key)] || {};
    selColor = m.c || "";
    $("#sheetRef").textContent = refFor(current.book, current.num, key);
    $("#noteInput").value = m.n || "";
    document.querySelectorAll("#swatches button").forEach(b => b.classList.toggle("sel", b.dataset.c === selColor && !!selColor));
    $("#sheet").classList.add("open");
    $("#scrim").hidden = false;
  }
  function saveMark(c, n) {
    const id = markId(activeKey);
    if (!c && !n) delete marks[id];
    else marks[id] = { c, n, t: Date.now() };
    store.set("bom-marks", marks);
    const el = reader.querySelector(`[data-key="${activeKey}"]`);
    if (el) {
      el.className = "verse" + (c ? " hl-" + c : "");
      el.querySelector(".user-note")?.remove();
      if (n) el.insertAdjacentHTML("beforeend", `<div class="user-note">${esc(n)}</div>`);
    }
  }

  function openNotes() {
    const entries = Object.entries(marks).sort((a, b) => (b[1].t || 0) - (a[1].t || 0));
    $("#notesList").innerHTML = entries.length ? entries.map(([id, m]) => {
      const [bk, num, key] = id.split("/");
      if (!bookById[bk]) return "";
      const target = key;
      return `<a class="note-item" href="#/${bk}/${encodeURIComponent(num)}/${target}">
        <div class="ref">${m.c ? `<span class="chip" style="background:var(--hl-${m.c})"></span>` : ""}${esc(refFor(bk, num, key))}</div>
        <div class="txt">${esc(verseText(bk, num, key))}</div>
        ${m.n ? `<div class="mine">${esc(m.n)}</div>` : ""}</a>`;
    }).join("") : `<p style="color:var(--muted)">No notes or highlights yet. Tap any verse to add one.</p>`;
    $("#notesPanel").classList.add("open");
    $("#scrim").hidden = false;
  }

  // ---------- Search ----------
  let searchTimer;
  function search(q) {
    const box = $("#searchResults");
    q = q.trim();
    if (q.length < 2) { box.hidden = true; return; }
    const needle = q.toLowerCase();
    const hits = [];
    const mark = s => esc(s).replace(new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "ig"), m => `<mark>${m}</mark>`);
    const snippet = s => {
      const i = s.toLowerCase().indexOf(needle);
      const start = Math.max(0, i - 50);
      return (start ? "…" : "") + s.slice(start, i + q.length + 80) + (i + q.length + 80 < s.length ? "…" : "");
    };
    // current chapter first, then everything else
    const order = allSlots().sort((a, b) => (b.book === current?.book && b.num === current?.num) - (a.book === current?.book && a.num === current?.num));
    for (const s of order) {
      const ch = getChapter(s.book, s.num);
      if (!hasContent(ch)) continue;
      const keys = keysFor(ch);
      ch.content.forEach((it, idx) => {
        const txt = plain(itemText(it));
        if (txt && txt.toLowerCase().includes(needle) && hits.length < 60) {
          const key = keys[idx] || "i" + idx;
          hits.push({ href: `#/${s.book}/${encodeURIComponent(s.num)}/${key}`, ref: it.v != null ? `${label(s.book, s.num)}:${it.v}` : label(s.book, s.num), txt: snippet(txt) });
        }
      });
    }
    for (const [id, m] of Object.entries(marks)) {
      if (m.n && m.n.toLowerCase().includes(needle)) {
        const [bk, num, key] = id.split("/");
        hits.unshift({ href: `#/${bk}/${encodeURIComponent(num)}/${key}`, ref: "📝 Note · " + refFor(bk, num, key), txt: snippet(m.n) });
      }
    }
    box.innerHTML = hits.length ? hits.map(h => `<a href="${h.href}"><b class="ref">${esc(h.ref)}</b>${mark(h.txt)}</a>`).join("")
                                : `<div class="empty">No matches for “${esc(q)}” in the pages added so far.</div>`;
    box.hidden = false;
  }

  // ---------- Go to page ----------
  function goToPage() {
    const n = prompt("Go to page number:\n(For volume 2 or 3 you can also type 2-15)");
    if (!n || !n.trim()) return;
    const m = n.trim().match(/^(?:(\d+)\s*[-–:.\/ ]\s*)?(\d+)$/);
    if (!m) { toast("Please type a page number, like 15 or 2-15"); return; }
    let vol = m[1] ? +m[1] : null;
    const want = m[2], pg = +want;
    const hits = [];
    for (const s of allSlots()) {
      for (const it of getChapter(s.book, s.num)?.content || []) {
        if (it.page != null && String(it.page) === want && (vol == null || volOf(it) === vol)) hits.push({ ...s, vol: volOf(it) });
      }
    }
    const vols = [...new Set(hits.map(h => h.vol))];
    if (vol == null && vols.length > 1) {
      const a = prompt(`Page ${want} is in volume ${vols.join(" and volume ")}. Which volume?`, String(vols[vols.length - 1]));
      if (!a) return;
      vol = +a;
    }
    const hit = hits.find(h => vol == null || h.vol === vol);
    if (hit) { location.hash = `#/${hit.book}/${encodeURIComponent(hit.num)}/p${want}`; return; }
    // picture-only pages (no text) aren't stored: jump to the closest earlier page that is
    let best = null;
    for (const s of allSlots()) {
      for (const it of getChapter(s.book, s.num)?.content || []) {
        if (vol != null && volOf(it) !== vol) continue;
        if (it.page != null && +it.page < pg && pg - it.page <= 2 && (!best || +it.page > best.page)) best = { ...s, page: +it.page };
      }
    }
    if (best) { location.hash = `#/${best.book}/${encodeURIComponent(best.num)}/p${best.page}`; toast(`Page ${want} is a picture page`); return; }
    toast(`Page ${want} hasn't been added yet — send a photo of it!`);
  }

  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg; t.hidden = false;
    clearTimeout(toast._t);
    toast._t = setTimeout(() => (t.hidden = true), 2600);
  }

  // ---------- Theme & annotations ----------
  function setTheme(t) {
    document.body.classList.remove("theme-light", "theme-sepia", "theme-dark");
    document.body.classList.add("theme-" + t);
    document.querySelectorAll(".theme-switch button").forEach(b => b.classList.toggle("active", b.dataset.theme === t));
    document.querySelector('meta[name="theme-color"]').content = { light: "#ffffff", sepia: "#f8eed8", dark: "#1a1d24" }[t];
    store.set("bom-theme", t);
  }
  function setAnnot(on) {
    document.body.classList.toggle("hide-annot", !on);
    $("#annotBtn").setAttribute("aria-pressed", String(on));
    store.set("bom-annot", on);
  }

  // ---------- Events ----------
  $("#menuBtn").onclick = openToc;
  $("#tocBtn").onclick = openToc;
  $("#closeDrawer").onclick = closeAll;
  $("#scrim").onclick = closeAll;
  $("#prevBtn").onclick = () => step(-1);
  $("#nextBtn").onclick = () => step(1);
  $("#notesBtn").onclick = openNotes;
  $("#closeNotes").onclick = closeAll;
  $("#goPageBtn").onclick = goToPage;
  $("#annotBtn").onclick = () => setAnnot(document.body.classList.contains("hide-annot"));
  document.querySelectorAll(".theme-switch button").forEach(b => (b.onclick = () => setTheme(b.dataset.theme)));

  $("#tocList").addEventListener("click", e => {
    const row = e.target.closest(".book-row");
    if (!row) return;
    openBookInToc = openBookInToc === row.dataset.book ? null : row.dataset.book;
    buildToc();
    $(`#tocList .book-row[data-book="${row.dataset.book}"]`)?.scrollIntoView({ block: "start" });
  });

  reader.addEventListener("click", e => {
    const v = e.target.closest(".verse");
    if (v) openSheet(v.dataset.key);
  });
  $("#swatches").addEventListener("click", e => {
    const b = e.target.closest("button");
    if (!b) return;
    selColor = b.dataset.c;
    document.querySelectorAll("#swatches button").forEach(x => x.classList.toggle("sel", x === b && !!selColor));
    saveMark(selColor, $("#noteInput").value.trim());
  });
  $("#saveNoteBtn").onclick = () => { saveMark(selColor, $("#noteInput").value.trim()); closeAll(); toast("Saved"); };
  $("#copyBtn").onclick = async () => {
    const txt = `${verseText(current.book, current.num, activeKey)} — ${refFor(current.book, current.num, activeKey)}`;
    try { await navigator.clipboard.writeText(txt); toast("Copied"); } catch { toast("Couldn't copy on this device"); }
  };

  $("#searchInput").addEventListener("input", e => { clearTimeout(searchTimer); searchTimer = setTimeout(() => search(e.target.value), 150); });
  $("#searchInput").addEventListener("focus", e => search(e.target.value));
  document.addEventListener("click", e => { if (!e.target.closest(".search-wrap")) $("#searchResults").hidden = true; });
  $("#searchResults").addEventListener("click", () => { $("#searchResults").hidden = true; $("#searchInput").blur(); });

  $("#exportBtn").onclick = () => {
    const blob = new Blob([JSON.stringify(marks, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `bom-notes-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
  };
  $("#importInput").onchange = async e => {
    const f = e.target.files[0];
    if (!f) return;
    try {
      const incoming = JSON.parse(await f.text());
      marks = { ...marks, ...incoming };
      store.set("bom-marks", marks);
      toast(`Restored ${Object.keys(incoming).length} notes/highlights`);
      route();
    } catch { toast("That file isn't a valid notes backup"); }
  };

  // swipe left/right to change chapter
  let sx = 0, sy = 0;
  reader.addEventListener("touchstart", e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  reader.addEventListener("touchend", e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 90 && Math.abs(dx) > Math.abs(dy) * 2) step(dx < 0 ? 1 : -1);
  }, { passive: true });

  window.addEventListener("hashchange", route);

  // ---------- Start ----------
  setTheme(store.get("bom-theme", "light"));
  setAnnot(store.get("bom-annot", true));
  let lastLoad = Date.now();
  loadAll().then(route);

  // When the app comes back to the screen, quietly check for newly added pages.
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible" || Date.now() - lastLoad < 30000) return;
    lastLoad = Date.now();
    const before = JSON.stringify(BOOKS.map(b => data[b.id]?.chapters.map(c => [c.num, (c.content || []).length])));
    const fresh = {};
    await Promise.all(BOOKS.map(async b => {
      try {
        const res = await fetch(`data/${b.id}.json`, { cache: "no-cache" });
        if (res.ok) fresh[b.id] = await res.json();
      } catch (e) { /* offline: keep what we have */ }
    }));
    Object.entries(fresh).forEach(([id, d]) => { d.chapters = d.chapters || []; data[id] = d; });
    const after = JSON.stringify(BOOKS.map(b => data[b.id]?.chapters.map(c => [c.num, (c.content || []).length])));
    if (before !== after) {
      const y = window.scrollY;
      route();
      window.scrollTo(0, y);
      toast("New pages added ✨");
    }
  });

  if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
    navigator.serviceWorker.register("sw.js").catch(() => {});
  }
})();
