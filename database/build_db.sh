#!/usr/bin/env bash
# Builds the project SQLite database from the Kaggle CSV.
#
#   ./database/build_db.sh                      # dataset/IMDb movies.csv -> database/sqlite/imdb_movies.db
#   ./database/build_db.sh --dev                # dev sample -> database/sqlite/kinora_dev.db
#   ./database/build_db.sh <csv> <output.db>    # custom paths
#
# The output file is rebuilt from scratch, so any accounts and lists stored in it are lost.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
SQL="$ROOT/database/sql"

LABEL=""
if [[ "${1:-}" == "--dev" ]]; then
  LABEL="Dev sample"
  CSV="$ROOT/database/dev/sample_movies.csv"
  OUT="$ROOT/database/sqlite/kinora_dev.db"
else
  CSV="${1:-$ROOT/dataset/IMDb movies.csv}"
  # Kaggle's download unpacks into dataset/archive/; accept that layout too.
  if [[ -z "${1:-}" && ! -f "$CSV" && -f "$ROOT/dataset/archive/IMDb movies.csv" ]]; then
    CSV="$ROOT/dataset/archive/IMDb movies.csv"
  fi
  OUT="${2:-$ROOT/database/sqlite/imdb_movies.db}"
fi

if [[ ! -f "$CSV" ]]; then
  echo "CSV not found: $CSV" >&2
  echo "Download 'IMDb movies.csv' from Kaggle (see documentation/References.md) into dataset/." >&2
  exit 1
fi

mkdir -p "$(dirname "$OUT")"
TMP="$OUT.building"
rm -f "$TMP"

echo "Building $OUT from $CSV"
sqlite3 "$TMP" <<SQL
.bail on
.read '$SQL/01_raw_data.sql'
.import --csv --skip 1 '$CSV' raw_data
.read '$SQL/02_schema.sql'
.read '$SQL/03_transform.sql'
.read '$SQL/04_indexes_views.sql'
.read '$SQL/05_search.sql'
.read '$SQL/06_app_tables.sql'
INSERT OR REPLACE INTO app_meta (key, value) SELECT 'dataset_label', nullif('$LABEL', '');
PRAGMA journal_mode = WAL;
ANALYZE;
SQL

mv -f "$TMP" "$OUT"
rm -f "$TMP-wal" "$TMP-shm"

sqlite3 "$OUT" <<'SQL'
.mode column
SELECT 'raw_data' AS tbl, count(*) AS rows FROM raw_data
UNION ALL SELECT 'movie', count(*) FROM movie
UNION ALL SELECT 'person', count(*) FROM person
UNION ALL SELECT 'genre', count(*) FROM genre
UNION ALL SELECT 'country', count(*) FROM country
UNION ALL SELECT 'language', count(*) FROM language
UNION ALL SELECT 'production_company', count(*) FROM production_company
UNION ALL SELECT 'movie_person_role', count(*) FROM movie_person_role;
PRAGMA foreign_key_check;
SQL
echo "Done."
