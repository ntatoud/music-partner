#!/usr/bin/env bash
set -euo pipefail

origin="https://app.${CLOUDFLARE_WORKERS_SUBDOMAIN:?}.workers.dev"
fetch() {
  local status
  status=$(curl --silent --show-error --max-time 10 --proto '=https' \
    --output "$response" --write-out '%{http_code}:%{redirect_url}' "$origin$1") || return 1
  [[ "$status" == "$2" ]]
}

response=$(mktemp)
trap 'rm -f "$response"' EXIT
for attempt in {1..6}; do
  if fetch / "307:$origin/login" &&
    fetch /login 200: && grep -q 'Se connecter avec Google' "$response" &&
    fetch /api/health 200: && grep -qx 'ok' "$response"; then
    echo "$origin requires Google sign-in and can query D1."
    exit 0
  fi
  echo "Production check $attempt failed for $origin" >&2
  sleep 5
done
exit 1
