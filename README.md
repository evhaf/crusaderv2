# BibleGram — Instagram-style Bible feed

Lightweight static app that displays Bible verses in a vertical, Instagram-like feed. Dark, black-and-white theme.

## Usage

- Open [index.html](index.html) directly in a browser (some browsers block local `fetch` for files).
- Recommended: run a simple local server from the project folder:

```bash
# Python 3
python -m http.server 8000

# Then open http://localhost:8000
```

## Pages

- **[index.html](index.html) — Main app with two tabs:**
  - **Home tab**: Instagram-style scrolling feed of Bible verses (click a verse to jump to Full Bible)
  - **Full Bible tab**: Complete KJV Bible with hierarchical navigation
    - Left sidebar: vertical list of books (clickable)
    - Middle panel: chapters for selected book (clickable)
    - Right panel: verses for selected chapter
- **[account.html](account.html)** — Account page listing Bible study paths

## Files

- [index.html](index.html) — main UI with Home/Full Bible tabs
- [styles.css](styles.css) — dark theme styles
- [app.js](app.js) — handles tab switching, loads data, navigation logic
- [verses.json](verses.json) — sample verses for home feed
- [full_bible.json](full_bible.json) — complete KJV Bible (all 66 books, chapter/verse structure)
- [account.html](account.html) — account/study paths page
- [account.js](account.js) — loads study paths
- [study_paths.json](study_paths.json) — sample study paths
- [fullbible.html](fullbible.html) — **(no longer used; functionality moved to index.html)**

## Features

- ✅ Instagram-style feed with dark theme
- ✅ Two-tab interface (Home & Full Bible)
- ✅ Full Bible sidebar navigation (Books → Chapters → Verses)
- ✅ Click-to-jump from feed to Full Bible
- ✅ Version selector (KJV ready)
- ✅ Study paths page
- ✅ Keyboard shortcuts: `j` / `k` (move between posts on Home tab)

## Next Steps

- Add localStorage for version persistence across sessions
- Add search functionality in Full Bible
- Integrate Bible API for additional translations
