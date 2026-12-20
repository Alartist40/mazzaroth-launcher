# Mazzaroth — Public FAQ, System Requirements & Architecture Guide

> **A sovereign, offline-first knowledge, Scripture, cartography, astronomy, and learning suite.**
> Built in **Rust (Axum + SQLite FTS5)** with a **TypeScript / React / Three.js** web interface.
> Zero cloud dependency. Zero telemetry. Free & open-source core.

---

## 1. Quick Specs (Verified on Disk)

| Metric | Value | Notes |
| --- | --- | --- |
| **Core Binary (`mazzaroth`)** | **~15 MB** | Single compiled Rust binary (`target/release/mazzaroth`) |
| **Compiled Web UI (`web/dist/`)** | **~3.1 MB** | Served locally by `mazzaroth` — no separate web server needed |
| **Main SQLite FTS5 Vault (`data/mazzaroth.db`)** | **777 MB** | **776 documents · 88,764 full-text chunks** (public-only ingest: 752 docs) |
| **Nebula 3D Galaxy Graph** | **23,733+ nodes** | SQLite docs + structured Herbal, Kampo, Terra Silvae, Japan Flora & GC Youth catalogs |
| **Full Local `resources/` Pack** | **~2.4 GB** | Optional modular offline packs (PDFs, EPUBs, hymnals, plant photos, diagrams) |
| **Offline Vector Maps (`maps/`)** | **~1.8 GB** | `world.pmtiles` (~3.2 MB) + optional street packs (e.g. `japan.pmtiles` ~1.59 GB) |
| **Total Disk (Full Offline)** | **~5.0 GB** | Core app alone without optional packs is **< 25 MB** |
| **RAM (Minimal / `--low-ram` SBC)** | **2 GB** | Tuned SQLite PRAGMAs + no LLM required (FTS5 search runs in < 50 ms) |
| **RAM (Recommended / Standard)** | **4–8 GB** | Smooth 3D Galaxy, 3D Tabernacle, 3D Satellite terrain |
| **RAM (With Local AI `.gguf`)** | **8–16 GB** | Depends on model size (e.g. 1.7B–4B quantized `.gguf` via `llama-server`) |

---

## 2. SBC / ARM64 Support & Download Website

- **Is Mazzaroth light enough for an SBC (Raspberry Pi 4/5, Orange Pi, etc.)?**
  **Yes.** The Rust backend + SQLite FTS5 vault runs cleanly in `--low-ram` mode on **2 GB SBCs**. Only optional local AI models and heavy 3D terrain rendering benefit from more RAM/GPU.
- **Do we have an ARM64 (`aarch64`) AppImage?**
  **Yes — the build pipeline exists** in `packaging/build-appimage.sh aarch64` and `.github/workflows/release.yml` (which builds both `x86_64` and `aarch64` AppImages + Windows `.exe` + SHA-256 `manifest.json`).
- **Why doesn't the Aegis website show an ARM64 button?**
  `aegis/index.html` only auto-switches the Linux button to `Mazzaroth-aarch64.AppImage` when your browser reports `arm64`/`aarch64` in its user-agent. Anyone visiting from an x86 desktop only sees `AppImage • x86_64`.
  - **Fix:** Add an explicit **`Linux ARM64 (SBC)`** button/option directly in `aegis/index.html` pointing to `Mazzaroth-aarch64.AppImage` so Raspberry Pi users can download it from any computer.
- **How to build an ARM64 AppImage manually (if needed):**
  ```bash
  ./packaging/build-appimage.sh aarch64
  ```
  Or push a release tag (`git tag v0.1.0 && git push origin v0.1.0`) to trigger GitHub Actions automatically.

---

## 3. Recommended GitHub Repository Structure (3-Repo Model)

Consolidating scattered app repos into **3 clean repositories** is the right move:

1. **`mazzaroth-launcher` (This repo)** — Rust backend (`crates/core`, `crates/server`, `crates/cli`), `packaging/`, CI/release workflows, `manifest.json`, and core shell/installer.
2. **`mazzaroth-apps`** — All 9 consolidated UI pillars (`ui/` → `web/dist/`) in one monorepo so shared themes, languages (`EN/JA/ES/FR/PT`), types, and cross-app deep links never drift out of sync.
3. **`mazzaroth-data`** — Versioned public-domain / open-licensed content packs (`content/offgrid/`, `resources/terra-silvae/`, `resources/hymnals/`, `resources/gcyouth/`, `resources/pdf/`, `maps/`) with SHA-256 manifests and **zero personal-use-only files**.

*(Benefit: single source of truth, lighter downloads, independent data pack updates without rebuilding the Rust binary, and clean licensing boundaries.)*

---

## 4. What Each of the 9 Sovereign Pillars Does

| # | Pillar | Status | What It Does |
| --- | --- | --- | --- |
| **1** | **Nebula** | Core (+ `Trial` Wiki/Library) | 3D Galaxy/Neuron Vault (`23,733+` nodes across 10 folders incl. Herbal & Japan Flora), 5-Room Librarian AI, Discover News, Drop-to-Wiki, and Athenaeum 2-page wooden bookshelf + PDF reader. |
| **2** | **Terra** | Core (+ `Trial` Silvae/Ledger) | Offline/Online/Bible Cartography (`Orbis` PMTiles globe & street packs), Satellite 3D Story Trail Player (10 Biblical & heritage journeys with DEM elevation & Scripture jump), `Silvae` Botany Atlas (305 species / 846 photos + Kampo), and `Ledger` household pantry & seed calendar. |
| **3** | **Sanctuary** | Core (+ `Trial` Cadence) | Interactive wooden bookshelves for the **66-Book Bible** (+ Strong's Lexicon, 21 EGW Devotionals / 7,699 readings, 8 EGW Commentaries / 574 sections, 3D Tabernacle), **122 EGW Books** + PDFs, and **Cadence Hymnal** (10 hymnals / 5,397 hymns + Rust OMR + 14-voice audio). |
| **4** | **Spectra** | `Trial` | Bible Cross-Reference Chord, Prophecy Time-Wheel, Kinship Genealogy, 14-Era Chronicle Timeline, and Reactive SQLite/Python Data Science Workstation (5 verified live SQL presets + `.CSV` export). |
| **5** | **Academy** | `Trial` | `01 · Learn` (12 JYM/Tiro Pathfinder courses / 36 lessons + 151 Official GC Youth PDFs + 1:1 knot diagrams, Pyxis 30-Day Python, Loom `.mzpack` studio, Helios 24h Off-Grid Solar) & `02 · Evaluation` (10 Quiz/Flashcard decks + 100% offline SQLite deck synthesis). |
| **6** | **Studio** | `Trial` | Procedural 3D Creation Studio (Nephron/Sculta `/api/cad/generate` + 6 offline recipes, `.OBJ`/`.PNG` export), Sprite-Sheet Cropper, and Lyra Offline Voice Cloning & STT. |
| **7** | **Pharos** | `Trial` | `01 · Chronos` AES-256-GCM Encrypted Field Journal + Off-Grid Triage Lookup, `02 · Hermes` 2-Way Morse (`650Hz`) & Reticulum/LoRa Bridge, and `03 · Ops & Waypoints` (72h Readiness SOP + live Terra Orbis GPS sync). |
| **8** | **Orion** | `Trial` | **6 Biblical Hero Classes** (`Prophet`, `Crusader`, `Samaritan`, `Berean Scribe`, `Shepherd`, `Pathfinder`), 4-Column Habitica RPG Board (`Habits`, `Dailies`, `Boss Quests`, `Gold Market & Stables`), Battle Crossword, Speed Reader, Speak to Beat, Verse Scramble, Card Binder & **8-Game Arcade**. |
| **9** | **Caelum** | Core | Unified Astronomy Hub: 2D/3D Full-Sphere Celestial Dome, Keplerian Planetary Orrery, 8-Planet Vector Atlas, Solar/Lunar Eclipse Time-Scrubber, Messier/Meteor catalogs & Red Night-Vision Mode. |

Plus an opt-in, tier-gated **Community Open-Source Vault** (`ArtCraft`, `God's Eye View`, `Kiwix`, `Organic Maps`, `Stellarium Web`, `Podman`, `qBittorrent`).

---

## 5. Unique Features

- **Strict Provenance & Integrity:** Every ingested document requires `source`, `publisher`, `license`, and `retrieved_date`. Personal-use-only packs are isolated and gitignored.
- **3 Family Access Tiers (`Kid` / `Casual` / `Pro`):** Kids get a daylight Cream UI with a strict Zero-AI guardrail (no LLM prompts, no technical tools), protected by a Parent PIN (`mazzaroth reset-pin`).
- **Offline-First + Graceful Online Upgrade:** Full-text search, Scripture, books, astronomy, 3D Tabernacle, knot diagrams, quizzes, and PMTiles maps work with zero internet. Online satellite imagery, DEM elevation caching, and place search enhance Terra when connected and automatically cache for offline reuse.
- **Adaptive 3D Biblical Story Trails:** Deep close-up satellite dives (`z16.0` for city-scale stops like Nehemiah's Wall) with curved paths, narration, and 1-click Scripture → Sanctuary links.
- **5 Languages & 4 Universal Themes:** `EN`, `JA`, `ES`, `FR`, `PT` and `Cream`, `Night`, `Terracotta`, `Amethyst` carried across the entire suite.

---

## 6. Frequently Asked Questions

### How big is the database? Is it just a small RAG system?
**No.** It is a full offline knowledge library and multi-app suite: **777 MB SQLite FTS5 database** (`776` documents, `88,764` searchable chunks) plus **~2.4 GB** of structured catalogs, PDFs, EPUBs, hymnals, and plant photos, and **~1.8 GB** of offline vector maps — surfacing **23,733+ interactive nodes** in Nebula's 3D Galaxy.

### Is the data corrupted or purely secular?
- **Data Integrity:** All ingested documents pass schema + provenance validation and SQLite `PRAGMA integrity_check` (`OK`).
- **Content Scope:** It is **faith-based AND practically broad** — uniting Scripture (66-book Bible, Strong's, 122 EGW books, 21 devotionals, 8 commentaries, 5,397 hymns, 151 official youth manuals) with verified public-domain/open-licensed survival, medical, herbal/Kampo, botany, astronomy, coding, and cartography references.

### Can we build a mobile version (Android / iOS)?
**Yes — two realistic paths:**
1. **LAN / PWA (Available Today):** Run `mazzaroth serve` on a home PC/Raspberry Pi and open its local URL on any phone/tablet browser over Wi-Fi.
2. **Native Mobile App (Future):** Wrap the existing React UI (`web/dist/`) with **Tauri Mobile** or **Capacitor** compiling `crates/core` for ARM64 Android/iOS with SQLite bundled locally.

### Is it truly free?
**Yes.** The core Mazzaroth engine and public-domain / open-licensed packs are free with no subscriptions, ads, or paywalls. Third-party assets retain their original open licenses (`public-domain`, `CC0`, `CC BY`, `CC BY-SA`, `PDL 1.0`, `ODbL`).

### Does it have external dependencies? Does it really work offline?
- **No cloud dependencies.** The release binary is a self-contained Rust server serving the compiled static UI locally (`127.0.0.1:8080`).
- **No Ollama required.** Local AI (`llama-server` + `.gguf`) is optional — if no AI model is installed, Mazzaroth automatically falls back to fast SQLite FTS5 search and offline quiz synthesis.
