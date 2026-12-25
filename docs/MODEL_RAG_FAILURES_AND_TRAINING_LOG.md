# Mazzaroth Local Model & RAG Failure Log (Training Reference)

> **Purpose:** Collect real failures, routing bugs, and retrieval gaps found during live testing against `mazzaroth.db` (`776` docs / `88,764` FTS5 chunks) so future fine-tuning and backend RAG improvements fix the exact root causes.

---

## 1. Confirmed Failures & Root Causes (Live Audit — 2026-12-22)

| # | Query Type | Observed Failure | Root Cause | Training / Backend Fix |
| --- | --- | --- | --- | --- |
| **1** | **Greek / Hebrew Verse Explanation** (`"Explain John 1:1 in Greek and what each word means in English"`) | Model refused ("not in its capability") **and** the coordinator dispatched **`@pathfinder`** instead of the Scripture/Theology specialist. | 1. Router keyword matching missed Greek/Hebrew study intent.<br>2. Strong's lexicon (`resources/catalogs/strongs-lexicon.json`, **8,674 entries**) is **not** injected into `/api/ask` context! | Port Paraclea's **`strongs.rs`** pre-RAG lookup: detect `G####`/`H####` or Greek/Hebrew terms + verse refs and inject exact Strong's lemma/transliteration/definition directly into the prompt before calling the LLM. |
| **2** | **Citation / Verbatim Verse Accuracy** | Small local models (1.7B–3B) paraphrase or swap words in Bible verses, or refuse when exact wording isn't in top-k BM25 chunks. | No post-generation citation verifier against canonical SQLite Scripture tables. | Port Paraclea's **`quote_guard.rs`**: regex-extract `Book Ch:V` citations in responses, compare against canonical local Scripture text, and auto-correct or flag divergence. |
| **3** | **Long Chapter Context Exhaustion** | Asking broad questions over EGW books (e.g. *The Great Controversy*) floods 2k–4k context windows with raw chunks, causing slow/looping replies. | No hierarchical compressor between BM25 retrieval and LLM prompt assembly. | Port Paraclea's **`compressor.rs`** + Dendrite AutoHarness budget: cap injected context strictly by token budget and prioritize exact-section snippets + TSK cross-references. |
| **4** | **Slow / Hanging `/api/ask` on Unresponsive LLM** | Requests stream `dispatch` events (`Chief Librarian`) and then stall waiting on local LLM generation (`> 20s` timeout on multi-step queries). | Multi-worker `@consult` chain fires sequentially without a hard per-hop timeout / instant FTS5 fallback. | Add strict per-hop timeout (`8–12s`) and stream verified FTS5 citations immediately so the user always sees grounded passages in `< 100 ms`. |
| **5** | **Japanese FTS5 Recall Gap** | Exact Japanese queries (e.g. `詩篇23篇`) miss partial word/kanji matches. | Current SQLite FTS5 tokenizer doesn't use trigram/Lindera/character n-grams for CJK. | Enable a `trigram` FTS5 auxiliary index or CJK bigram tokenizer for `language = 'ja'`. |
| **6** | **Structured Pack Blindness** | `/api/ask` primarily queries SQLite `chunks_fts`, missing structured JSON data in `resources/terra-silvae/plants.json`, `KampoDB`, and `strongs-lexicon.json`. | JSON packs are projected into Nebula Galaxy (`/api/galaxy`) but not yet wired as fast structured tools in `/api/ask`. | Add deterministic zero-LLM tool lookups inside `/api/ask` for Strong's (`G`/`H`), Terra Silvae plants, and Kampo formulas. |

---

## 2. What to Train Into the Next Mazzaroth RAG Model (Ecliptic / Fine-Tune Dataset)

1. **Original-Language Interlinear Pairs:** Generate ~2,000 instruction examples mapping `Greek/Hebrew word + Strong's ID + verse context → literal meaning + theological nuance + English cross-ref` (grounded strictly in `strongs-lexicon.json`).
2. **Router Classification Examples:** Train the model (or Rust pre-router) to emit deterministic JSON tags: `{"route": "scripture|strongs|egw|herbal|medical|survival|pathfinder|astronomy|out_of_scope"}`.
3. **Strict Citation Format:** Enforce `[Doc Title · Ch X · Ref]` inline citations on every factual claim so `quote_guard.rs` can verify automatically.
4. **Honest Refusal Calibration:** Keep the model's refusal behavior for **truly out-of-scope** queries (live stock prices, weather today, unindexed copyrighted books), while eliminating false refusals when the answer **is** in Strong's or `mazzaroth.db`.
5. **Herbal / Medical Safety Separation:** Always emit `SAFE / CAUTION / TOXIC LOOKALIKE` warnings (e.g. Yarrow vs. Poison Hemlock) and separate historical herbal lore (King's 1898 / Kampo) from modern emergency triage (TCCC / FM 4-25.11).

---

## 3. High-Impact Backend Lessons Ported From `Alartist40/paraclea`

| Paraclea Module | What Makes It Strong | How It Upgrades Mazzaroth |
| --- | --- | --- |
| **`crates/paraclea-core/src/strongs.rs`** | `OnceLock<HashMap>` in-memory Strong's lexicon cache with zero-latency Hebrew/Greek lookup. | Fixes Sanctuary's Greek/Hebrew refusal immediately — even with a tiny 1.7B model! |
| **`crates/paraclea-core/src/quote_guard.rs`** | Regex citation extractor + verbatim canonical verification + divergence ratio. | Eliminates hallucinated/misquoted Bible verses in `/api/ask`. |
| **`crates/paraclea-core/src/crossref.rs`** | 340K TSK Scripture cross-reference graph. | Lets Sanctuary AI + Nebula Galaxy jump directly between linked passages. |
| **`crates/paraclea-core/src/needle.rs`** | Byte-level `JsonGrammarMask` deterministic tool grammar + in-process semantic embeddings. | Guarantees tiny local models never output broken JSON tool calls. |
| **`crates/paraclea-core/src/compressor.rs`** | Hierarchical context compression before prompt assembly. | Stops EGW chapter bloat from overflowing 2k–4k token context windows on SBCs. |
