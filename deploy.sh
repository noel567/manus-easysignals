#!/usr/bin/env bash
# deploy.sh — Initiales Setup-Script für Jarvis
# Einmalig ausführen auf der VPS: bash /tmp/deploy.sh
# Danach läuft Auto-Pull via Cron alle 15 Min

set -euo pipefail

REPO_URL="https://github.com/noel567/manus-easysignals.git"
INSTALL_DIR="/opt/manus"
SERVICE_NAME="manus"
PORT=8000

echo "[deploy] === Manus VPS Setup ==="
echo "[deploy] Repo:    $REPO_URL"
echo "[deploy] Dir:     $INSTALL_DIR"
echo "[deploy] Port:    $PORT"
echo ""

# 1. Repo klonen oder updaten
if [ -d "$INSTALL_DIR/.git" ]; then
  echo "[deploy] Updating existing repo..."
  cd "$INSTALL_DIR"
  git pull --ff-only origin main
else
  echo "[deploy] Cloning repo..."
  git clone "$REPO_URL" "$INSTALL_DIR"
  cd "$INSTALL_DIR"
fi

# 2. Berechtigungen setzen
chmod +x pull-sync.sh

# 3. Systemd Service installieren
echo "[deploy] Installing systemd service..."
cp manus.service /etc/systemd/system/manus.service
systemctl daemon-reload
systemctl enable manus.service
systemctl restart manus.service

# 4. Cron einrichten (alle 15 Min)
echo "[deploy] Setting up cron job..."
CRON_LINE="*/15 * * * * /opt/manus/pull-sync.sh >> /tmp/manus-sync.log 2>&1"
(crontab -l 2>/dev/null | grep -v "manus/pull-sync"; echo "$CRON_LINE") | crontab -

# 5. Status prüfen
sleep 2
echo ""
echo "[deploy] === Status ==="
systemctl status manus.service --no-pager -l
echo ""
echo "[deploy] === Port Check ==="
ss -tlnp | grep ":$PORT" || echo "Port $PORT not yet listening (service may still be starting)"
echo ""
echo "[deploy] === Done ==="
echo "[deploy] Manus läuft auf http://72.62.35.65:$PORT"
echo "[deploy] Auto-Pull: alle 15 Min via Cron"
echo "[deploy] Logs: journalctl -u manus.service -f"
