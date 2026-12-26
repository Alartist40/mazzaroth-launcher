# EGW Commentaries

The EGW comments from the Seventh-day Adventist Bible Commentary, vols. 1–7 and
7A.

**Integrated (2026-12-17):** the source EPUBs are in
`resources/catalogs/egw-commentaries/epub/` (8 files, matching `epub_file` in
`index.json`), and the JSON corpus is in `content/egw-commentaries/` with its
index at `resources/catalogs/egw-commentaries/index.json`. The app links the
commentary drawer and Vol. 7A appendices to their EPUBs.

- `epub/` — 8 source EPUBs (served under `/resources/catalogs/egw-commentaries/epub/`)
- `json/` — canonical JSON in `mazzaroth/content/egw-commentaries/`
- `index.json` — volume list, counts, source links (also copied to `resources/catalogs/egw-commentaries/index.json`)

Source: <https://whiteestate.org/books/egw-books/books/> (SDA Bible Commentary).

Structure: `structure[]` = Bible books; each section = a Bible chapter
(`Chapter 1`, …) or appendix part. Chapters without an EGW comment are simply
absent.

Regenerate from `documentation/data/` (the script writes `json/` and
`index.json` back into this folder; compare against the Mazzaroth copies and do
not re-commit duplicates):

```bash
python3 tools/egw_extras_to_json.py --corpus commentaries
```

License: personal use only. See `../EGW_DEVOTIONALS_COMMENTARIES.md`.
