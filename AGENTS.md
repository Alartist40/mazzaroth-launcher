# AGENTS.md — Mazzaroth Project Conventions & Permissions

## 1. Project Overview

Mazzaroth is a sovereign, local-first cognitive memory daemon, MCP server, and **9-pillar modular knowledge, cartography & celestial suite** (plus an opt-in open-source Community Vault) built in Rust (Axum + SQLite FTS5) with a TypeScript + React + Canvas/Three.js frontend (`ui/` → `web/dist/`).

### Repository Architecture

- `crates/`: Rust workspace — `core` (SQLite FTS5 persistence, `--low-ram` SBC PRAGMA tuning, config, notes, provenance, PMTiles reader, closed-form offline astrometry engine `sky.rs`, scripture/constellation loaders), `server` (Hardened Axum HTTP API with Gzip compression, `nosniff`/`SAMEORIGIN`/CSP headers & 20 MB body cap: `/api/status`, `/api/galaxy` [23,733+ nodes incl. Terra Silvae, Kampo, Japan Flora & GC Youth], `/api/search`, `/api/read`, `/api/tree`, `/api/sky`, `/api/ask`, `/api/cad/generate`, `/api/maps`, `/api/maps/tile/{source}/{z}/{x}/{y}` [incl. `dem` Terrarium elevation cache], `/api/maps/fetch`, `DELETE /api/maps/{file}`, `/api/habits`, `/api/bible/state`, `/api/datascience/stats`, `/api/datascience/sql`, `/api/academy/*`, `/api/tts`, `/api/stt`, `/api/lora/*`, `/api/storage`, `/api/storage/clean`, `/api/mzpacks`, `/api/community/*`, `/api/doctor/report`, `/api/updates/*`), `cli` (`mazzaroth` binary: `serve [--low-ram]`, `ingest`, `doctor [--report]`, `reindex`, `export`, `import`, `reset-pin`, `maps fetch/list` — auto-opens browser on `serve` unless `--no-open`).
- `ui/`: TypeScript + React + Tailwind v4 frontend (`ui/src/workspaces/` & `ui/src/components/`, compiled into `web/dist/` with dedicated `vendor-three` Rollup chunking) consolidated into **9 Sovereign Pillars**:
  1. `nebula` (**Nebula**): 3D Galaxy/Neuron Vault (`23,733+` nodes across 10 folders incl. `herbal` & `flora-japan`, Black Hole mode, Story trails), Claude-Office 5-Room Librarian AI (with WebP-compressed `craft_teacher.webp` & `master_guide.webp` 4-frame sprite agents), Bento Discover News, Drop-to-Wiki (`Trial`), **Athenaeum** 2-page balanced Bookshelf + Local PDF Reader, and **Curated Web Directory** (`06 · Web Directory`).
  2. `astrolabe` (**Terra**): `01 · Orbis` (PMTiles Globe + street packs, **Satellite 3D Story Trail Player** with 10 narrated Biblical/heritage journeys, `/api/maps/tile/dem/` 3D terrain, 1-click Scripture → Sanctuary jump, right-click photo/note pins synced with Pharos, GPX/GeoJSON, Naismith bearing/time), `02 · Silvae Atlas` (`Trial`, 305 species / 846 regional photos + Kampo lookup), and `03 · Ledger Pantry` (`Trial`, household autonomy, 12-month seed calendar & Orbis trip rations).
  3. `vesper` (**Sanctuary**): Interactive Wooden Bookshelf for **66-Book Bible** + Strong's Lexicon + **21 EGW Daily Devotionals (7,699 readings)** + **8 EGW Bible Commentaries (574 sections)** + Printable Study Sheets + **Sculpted 3D Tabernacle (6 sacred vessels + fire pillar) & Daniel 2 Statue**, **122 EGW Books** + linked PDFs, and **Cadence Hymnal** (`Trial`, 10 hymnals / 5,397 hymns + Rust OMR + 14-voice audio).
  4. `spectra` (**Spectra**, `Trial`): Bible Cross-Reference Chord, Prophecy Time-Wheel, **3D Daniel 2 Statue**, Expanded Kinship Genealogy, 20-Era Chronos Timeline & Hardened Read-Only SQLite/Python Workstation (`PRAGMA query_only`, 5 verified live SQL presets + `.CSV` export).
  5. `solstice` (**Academy**, `Trial`): `01 · Learn` (**12 JYM/Tiro Pathfinder Courses / 36 lessons** + 151 Official GC Youth PDFs + 1:1 knot diagrams, **Pyxis** 30-Day Python, **Loom** `.mzpack` studio, **Helios** 24h Off-Grid Solar, and **Curated Web Directory**) and `02 · Evaluation` (**SourceBook Studio**: SM-2 Flashcards, Quizzes, FTS5 Passage & Claim Inspector, SVG Mind Map, 2-Host Offline Audio Overview & Sortable CSV Comparison Table).
  6. `nova` (**Studio**, `Trial`): Procedural 3D Creation Studio (Nephron/Sculta `/api/cad/generate` + 6 offline recipes + **3D Tabernacle & Daniel 2 Statue** inspector, `.OBJ`/`.PNG` export), Sprite-Sheet Cropper, and **Lyra** Offline Voice Cloning & Handy STT.
  7. `field` (**Pharos**, `Trial`): `01 · Chronos` AES-256-GCM Encrypted Field Journal + Off-Grid Triage Lookup, `02 · Hermes` 2-Way Morse (`650Hz`) & Reticulum/LoRa Bridge, and `03 · Ops & Waypoints` (72h Readiness SOP + live synced Terra Orbis GPS waypoints).
  8. `orion` (**Orion**, `Trial`): **6 Biblical RPG Classes** (`Prophet` Caster, `Crusader` Tank, `Samaritan` Healer, `Berean` Scholar, `Shepherd` Ranger, `Pathfinder` Scout), **Minimised 5-Tab Habitica RPG Board** (28 Grand Market items + parent coupons, 18 Boss & Expedition Missions, Stables & 28D Streaks), **Biblical Picture Games** (*Spot the Difference* & *Seek & Find Hidden Objects*), Battle Crossword, Speed Reader, Speak to Beat, Verse Scramble, Card Binder, and **8-Game Arcade**.
  9. `almanac` (**Caelum**): Unified Astronomy Hub — 2D/3D Full-Sphere Celestial Dome, Keplerian Planetary Orrery & 8-Planet Vector Atlas, Solar/Lunar Eclipse Time-Scrubber, Messier/Lunar/Meteor catalogs & Red Night-Vision Mode.
- `web/`: Production compiled bundle (`web/dist/`), vendored offline assets (`vendor/`), and complete 256-range Klokantech Noto Sans CJK glyph PBFs (`fonts/Noto Sans Regular/`).
- `resources/`: App logos, 5 launcher backgrounds (`resources/backgrounds/`), compressed book covers, knot diagrams (`resources/educational/`), lazy-loaded catalogs (`resources/catalogs/`), plus local offline packs (`resources/terra-silvae/`, `resources/hymnals/`, `resources/gcyouth/`, `resources/pdf/`, `resources/offgrid/`).
- `data/`: Live database `data/mazzaroth.db` (776 docs / 88,764 FTS5 chunks), `data/models/` (`.gguf` for auto-started `llama-server`), `data/bin/`, `data/updates/`, `data/community/` (gitignored).
- `maps/`: Offline vector tiles served at `/maps/{filename}` (`world.pmtiles` + street packs, gitignored).
- `content/`: Seed & ingested corpus JSON (`content/pd-demo/`, `content/egw/`, `content/ja/`, `content/offgrid/`) consumed by `mazzaroth ingest`.
- `packaging/` & `.github/workflows/`: Automated Linux AppImage (`x86_64`, `aarch64`), Windows `.exe`, and SHA-256 `manifest.json` release pipeline.
- `tools/`: Sync (`tools/sync-app-repos.sh`), cover optimizer (`tools/optimize-covers.sh`), & ingestion utility scripts.
- `docs/`: Reference docs — `SCHEMA.md`, `SOURCING.md`, `OFFGRID_KNOWLEDGE_SOURCES.md`, `RESOURCE_GUIDE.md`, `MISSING_RESOURCES_PLACEHOLDERS.md`, `MODEL_RAG_FAILURES_AND_TRAINING_LOG.md`, `AUDIT.md`, `ECLIPTIC_1.7B_MODEL_CARD.md`, `MAZZAROTH_MODEL_TRAINING_SPEC.md`, `contract-probes.txt`.
- Root harness: `PLAN.md`, `GATES.md`, `IMPLEMENT.md`, `README.md`, `AGENTS.md`, `manifest.json`, `install.sh`.

## 2. Tool Permissions & Rules

### Allowed (Auto)
- Reading, searching, analyzing all files in `crates/`, `web/`, `docs/`, `content/`, `tools/`, `galaxy/data/`, `constellation/data/`.
- Running cargo commands (`cargo check`, `cargo test`, `cargo build`).
- Updating documentation and gate ledgers (`PLAN.md`, `GATES.md`, `IMPLEMENT.md`, `docs/AUDIT.md`, `README.md`).

### Restricted / Ask First
- Destructive operations (`rm -rf`, force resets, schema deletions).
- Modifying core database schema without backward-compatible migrations.
- Adding heavy external runtime dependencies when stdlib/minimal code suffices.

### Not Allowed
- Reintroducing native desktop GUI crates (`eframe`, `egui`, `glow`, `winit`). The architecture is strictly committed to the single unified web visualizer surface.
- Adding unrequested abstractions, speculative framework bloat, or complex build tooling.

## 3. Engineering Disciplines & Verification

- **Harness Engineering**: `PLAN.md`, `GATES.md`, `IMPLEMENT.md` must be kept live throughout tasks.
- **Completion Gates**: Verify every outcome against executable `CHECK:` commands and real `EXPECT:` tokens before checking boxes.
- **Ladder of Minimal Code**: YAGNI → Reuse existing pattern → Stdlib → Native feature → Minimal code.
- **Asset Optimization Rule (>90% Smaller)**: Whenever new room backgrounds, sprites, or illustrations are added (PNG or SVG-wrapped base64 rasters), **always compress them to WebP** (`magick <in> -resize 1600x1600> -quality 82 <out>.webp`, keeping transparency for sprites) and wire the `.webp` path in code — never commit raw 5–7 MB PNGs or SVG-wrapped raster blobs into git.
- **Escalation Rule**: If blocked outside permitted scope or facing architectural ambiguity, stop and describe the blocker clearly.
