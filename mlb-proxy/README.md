# MLB Statcast Proxy

A lightweight CORS proxy that sits between the Claude widget and SportsData.io's MLB API.

## Deploy to Render (free, ~5 min)

1. Push this folder to a GitHub repo (can be private)
2. Go to https://render.com → New → Web Service
3. Connect your GitHub repo
4. Render auto-detects the render.yaml — click **Apply**
5. Under **Environment Variables**, add:
   - Key: `SPORTSDATA_KEY`
   - Value: your SportsData.io API key
6. Click **Create Web Service** — deploy takes ~2 min
7. Copy your Render URL (e.g. `https://mlb-statcast-proxy.onrender.com`)
8. Paste it into the Claude widget's "Proxy URL" field

## Endpoints

| Endpoint | Description |
|---|---|
| `GET /health` | Health check |
| `GET /players/2026` | All 2026 hitter season stats |
| `GET /games/today` | Today's scheduled games |
| `GET /pitcher/:id/2026` | Pitcher season stats by player ID |
| `GET /stadiums` | All stadium dimensions + altitude |

## Local dev

```bash
SPORTSDATA_KEY=your_key_here node server.js
```

Then point the widget at `http://localhost:3000`.
