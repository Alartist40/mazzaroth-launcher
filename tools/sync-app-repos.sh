#!/usr/bin/env bash
# Syncs all 9 unified Mazzaroth v0.0.1 pillar modules into Alartist40/mazzaroth-apps.
# Usage: ./tools/sync-app-repos.sh [--push]
set -euo pipefail

PUSH=false
for arg in "$@"; do
  [ "$arg" = "--push" ] && PUSH=true
done

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
STAGE="/tmp/mazzaroth-apps-sync"
URL="https://github.com/Alartist40/mazzaroth-apps.git"

rm -rf "$STAGE"
git clone --depth 1 "$URL" "$STAGE" 2>/dev/null || {
  mkdir -p "$STAGE"
  git -C "$STAGE" init -b main
  git -C "$STAGE" remote add origin "$URL"
}

# Sync shared UI foundation + all 9 individual downloadable pillar packages
rm -rf "$STAGE/shared" "$STAGE/apps"
mkdir -p "$STAGE/shared" "$STAGE/apps"

cp -r "$ROOT/ui/src/components" "$ROOT/ui/src/context" "$ROOT/ui/src/hooks" "$ROOT/ui/src/utils" "$ROOT/ui/src/data" "$ROOT/ui/src/workers" "$ROOT/ui/src/models3d" "$STAGE/shared/"
cp "$ROOT/ui/src/api.ts" "$ROOT/ui/src/types.ts" "$STAGE/shared/"
cp "$ROOT/manifest.json" "$STAGE/manifest.json"

PILLARS=(
  "nebula|Nebula|NebulaWorkspace.tsx|DatabaseWorkspace.tsx LibrarianWorkspace.tsx ResearchWorkspace.tsx LibraryWorkspace.tsx ResourceDirectoryWorkspace.tsx"
  "astrolabe|Terra|AstrolabeWorkspace.tsx|MapsWorkspace.tsx BotanyWorkspace.tsx LedgerWorkspace.tsx"
  "vesper|Sanctuary|VesperWorkspace.tsx|BibleWorkspace.tsx EgwWorkspace.tsx CadenceWorkspace.tsx"
  "spectra|Spectra|DatascienceWorkspace.tsx|SpectraWorkstation.tsx"
  "solstice|Academy|SolsticeWorkspace.tsx|AcademyWorkspace.tsx JymWorkspace.tsx PythonWorkspace.tsx LoomWorkspace.tsx HeliosWorkspace.tsx ResourceDirectoryWorkspace.tsx"
  "nova|Studio|NovaWorkspace.tsx|LyraWorkspace.tsx"
  "field|Pharos|FieldSuiteWorkspace.tsx|"
  "orion|Orion|GamesWorkspace.tsx|HabitsWorkspace.tsx"
  "almanac|Caelum|AstronomyAlmanacWorkspace.tsx|ConstellationsWorkspace.tsx"
)

for entry in "${PILLARS[@]}"; do
  IFS='|' read -r id name main_ws extras <<< "$entry"
  APP_DIR="$STAGE/apps/$id"
  mkdir -p "$APP_DIR/src"
  [ -f "$ROOT/ui/src/workspaces/$main_ws" ] && cp "$ROOT/ui/src/workspaces/$main_ws" "$APP_DIR/src/"
  for ex in $extras; do
    [ -f "$ROOT/ui/src/workspaces/$ex" ] && cp "$ROOT/ui/src/workspaces/$ex" "$APP_DIR/src/"
  done
  cat > "$APP_DIR/module.json" <<EOF
{
  "id": "$id",
  "name": "$name",
  "version": "0.0.1",
  "launcher_repo": "https://github.com/Alartist40/mazzaroth-launcher",
  "apps_repo": "https://github.com/Alartist40/mazzaroth-apps",
  "data_repo": "https://github.com/Alartist40/mazzaroth-data",
  "entry": "src/$main_ws",
  "updated": "$(date -u +%Y-%m-%d)"
}
EOF
done

cat > "$STAGE/README.md" <<'EOF'
# Mazzaroth Apps (`v0.0.1`)

Modular workspace source packages for all **9 Sovereign Mazzaroth Pillars**, individually installable and updatable by [`mazzaroth-launcher`](https://github.com/Alartist40/mazzaroth-launcher) (`v0.0.1`) and backed by [`mazzaroth-data`](https://github.com/Alartist40/mazzaroth-data):

1. `apps/nebula` — **Nebula** (3D Galaxy Vault, Animated 5-Room Librarian AI, Discover, Drop-to-Wiki, 2-Page Athenaeum, Curated Web Directory)
2. `apps/astrolabe` — **Terra** (Orbis PMTiles + 3D Satellite Story Trails, Silvae Botany Atlas, Ledger Pantry)
3. `apps/vesper` — **Sanctuary** (66-Book Bible Shelf + Strong's + Devotionals/Commentaries, Sculpted 3D Tabernacle & Daniel 2 Statue, 122 EGW Books, Cadence Hymnal)
4. `apps/spectra` — **Spectra** (Cross-Reference Chord, Prophecy Wheel, 3D Daniel 2 Statue, 20-Era Timeline, Hardened Read-Only SQLite Lab)
5. `apps/solstice` — **Academy** (12 Pathfinder/Tiro Courses, Pyxis 30-Day Python, Loom, Helios Solar, Curated Web Directory, SourceBook Evaluation Studio)
6. `apps/nova` — **Studio** (Nova 3D CAD Synthesizer, 3D Tabernacle/Statue Mesh Inspector, Sprite Cropper, Lyra Offline Voice Studio)
7. `apps/field` — **Pharos** (Chronos AES-256-GCM Journal + Triage, Hermes 650Hz Morse & LoRa, 72h Ops & Synced Terra Waypoints)
8. `apps/orion` — **Orion** (Minimised 6-Class Biblical Habitica RPG, 28-Item Market, 18 Missions, Spot the Difference & Seek & Find Picture Games, 8-Game Arcade)
9. `apps/almanac` — **Caelum** (2D/3D Celestial Dome, Keplerian Orrery, 8-Planet Atlas, Eclipse Scrubber & Red Night-Vision)
EOF

git -C "$STAGE" add -A
if ! git -C "$STAGE" diff --cached --quiet; then
  git -C "$STAGE" commit -m "release(apps): sync all 9 Mazzaroth v0.0.1 pillars, 3D Tabernacle/Statue, SourceBook, Web Directory & Orion Picture Games"
  if [ "$PUSH" = true ]; then
    git -C "$STAGE" push -u origin HEAD
    echo "✓ Pushed mazzaroth-apps v0.0.1 -> $URL"
  else
    echo "✓ Staged mazzaroth-apps v0.0.1 at $STAGE"
  fi
else
  echo "• mazzaroth-apps already up to date"
fi
