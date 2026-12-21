#!/usr/bin/env bash
set -euo pipefail

origin="https://music-partner.${CLOUDFLARE_WORKERS_SUBDOMAIN:?}.workers.dev"
fetch() {
  local status
  status=$(curl --silent --show-error --max-time 10 --proto '=https' \
    --output "$response" --write-out '%{http_code}' "$origin$1") || return 1
  [[ "$status" == 200 ]]
}

response=$(mktemp)
trap 'rm -f "$response"' EXIT
for attempt in {1..6}; do
  if fetch / && grep -q 'Mes morceaux' "$response" &&
    fetch /api/health && grep -qx 'ok' "$response"; then
    echo "$origin serves the library and can query D1."
    exit 0
  fi
  echo "Production check $attempt failed for $origin" >&2
  sleep 5
done
exit 1
