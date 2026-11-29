#!/usr/bin/env bash
set -euo pipefail
# Run manually from the adventure repository root; never invoked by build.
ref=${1:?Usage: bash scripts/import-library.sh SOURCE_COMMIT_SHA}
[[ "$ref" =~ ^[0-9a-f]{40}$ ]] || { echo 'Use a full commit SHA'; exit 1; }
root=$(pwd)
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
git clone --no-checkout https://github.com/j-brontos/nemcina-hrou.git "$tmp/source"
git -C "$tmp/source" checkout --detach "$ref"
for p in assets/images audio js/data; do test -d "$tmp/source/$p"; done
mkdir -p "$root/public/library/images" "$root/public/library/audio" "$root/public/library/source-data"
cp -a "$tmp/source/assets/images/." "$root/public/library/images/"
cp -a "$tmp/source/audio/." "$root/public/library/audio/"
cp -a "$tmp/source/js/data/." "$root/public/library/source-data/"
cp "$tmp/source/js/data/expandedVocabulary.js" "$tmp/source/js/data/imageManifest.js" "$root/public/library/"
printf '%s\n' "$ref" > "$root/public/library/source-commit.txt"
echo 'Snapshot copied. Review files and commit them explicitly.'
