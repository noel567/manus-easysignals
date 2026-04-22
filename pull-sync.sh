#!/usr/bin/env bash
# pull-sync.sh — Manus Auto-Deploy Script
# Wird alle 15 Min via Cron ausgeführt (analog zu easysignals-openclaw-sync)
# Cron: */15 * * * * /opt/manus/pull-sync.sh >> /tmp/manus-sync.log 2>&1

set -euo pipefail

REPO_DIR="/opt/manus"
SERVICE="manus.service"

cd "$REPO_DIR"

BEFORE=$(git rev-parse HEAD)
git fetch origin
git pull --ff-only origin main
AFTER=$(git rev-parse HEAD)

if [ "$BEFORE" != "$AFTER" ]; then
  echo "[$(date -Iseconds)] [manus-sync] New commits detected: $BEFORE → $AFTER"
  echo "[$(date -Iseconds)] [manus-sync] Restarting $SERVICE..."
  systemctl daemon-reload
  systemctl restart "$SERVICE"
  echo "[$(date -Iseconds)] [manus-sync] Done."
else
  echo "[$(date -Iseconds)] [manus-sync] Already up to date ($AFTER)"
fi
