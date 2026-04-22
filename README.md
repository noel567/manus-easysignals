# Manus — EasySignals Integration

Manus AI Agent, deployed auf der EasySignals VPS als persistenter Service.

## Stack

- **Runtime:** Node.js (kein Build-Schritt, kein Framework)
- **Port:** 8000
- **Deployment:** `/opt/manus` via Systemd + Auto-Pull Cron
- **VPS:** `72.62.35.65` (srv1564777)

## Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/` | Dashboard (HTML) |
| GET | `/health` | Health check (JSON) |
| GET | `/status` | System status (JSON) |

## Deployment

### Initiales Setup (einmalig, durch Jarvis)

```bash
git clone https://github.com/noel567/manus-easysignals.git /opt/manus
cd /opt/manus
bash deploy.sh
```

### Auto-Deploy (danach automatisch)

Cron läuft alle 15 Min:
```
*/15 * * * * /opt/manus/pull-sync.sh >> /tmp/manus-sync.log 2>&1
```

Workflow: **Local Build → `git push` → VPS zieht automatisch → Service restart**

### Manueller Restart

```bash
systemctl restart manus.service
journalctl -u manus.service -f
```

## Lokale Entwicklung

```bash
npm run dev
# → http://localhost:8000
```

## Struktur

```
manus-easysignals/
├── server.js        # Hauptserver (Node.js HTTP)
├── package.json
├── manus.service    # Systemd Service Definition
├── pull-sync.sh     # Auto-Pull Script (Cron)
├── deploy.sh        # Initiales Setup Script
└── README.md
```
