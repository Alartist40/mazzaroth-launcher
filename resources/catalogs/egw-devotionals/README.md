# EGW Devotionals

21 Ellen G. White daily devotionals, extracted from the official EPUBs (one,
*Jesus, Name Above All Names*, from the online reader).

**Integrated (2026-12-17):** the source EPUBs are in
`resources/catalogs/egw-devotionals/epub/` (20 files, matching `epub_file` in
`index.json`), and the JSON corpus is in `content/egw-devotionals/` with its
index at `resources/catalogs/egw-devotionals/index.json`. The app links each
devotional to its EPUB from the reader.

- `epub/` — 20 source EPUBs (served under `/resources/catalogs/egw-devotionals/epub/`)
- `json/` — canonical JSON in `mazzaroth/content/egw-devotionals/`
- `index.json` — book list, counts, source links (also copied to `resources/catalogs/egw-devotionals/index.json`)

Source: <https://whiteestate.org/books/egw-books/devotionals/>

Structure: `structure[]` = months (`January` … `December`) plus `Introduction`;
each section = one daily reading, with the date in the title.

Regenerate from `documentation/data/` (the script writes `json/` and
`index.json` back into this folder; compare against the Mazzaroth copies and do
not re-commit duplicates):

```bash
python3 tools/egw_extras_to_json.py --corpus devotionals
```

License: personal use only. See `../EGW_DEVOTIONALS_COMMENTARIES.md`.
