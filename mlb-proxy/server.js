const express = require('express');
const cors = require('cors');
const fetch = require('node-fetch');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.SPORTSDATA_KEY;

if (!API_KEY) {
  console.error('ERROR: SPORTSDATA_KEY environment variable is not set.');
  process.exit(1);
}

app.use(cors());
app.use(express.json());

const BASE = 'https://api.sportsdata.io/v3/mlb';

async function sd(path) {
  const url = `${BASE}${path}?key=${API_KEY}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`SportsData.io ${res.status}: ${res.statusText}`);
  return res.json();
}

app.get('/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

app.get('/players/:season', async (req, res) => {
  try {
    const data = await sd(`/stats/json/PlayerSeasonStats/${req.params.season}`);
    const hitters = data
      .filter(p => p.PlateAppearances > 30 && p.PositionCategory !== 'P')
      .map(p => ({
        id: p.PlayerID,
        name: `${p.FirstName} ${p.LastName}`,
        team: p.Team || '',
        position: p.Position || '',
        hr: p.HomeRuns || 0,
        pa: p.PlateAppearances || 0,
        ab: p.AtBats || 0,
        slg: +(p.Slugging || 0).toFixed(3),
        avg: +(p.BattingAverage || 0).toFixed(3),
        ops: +(p.OnBasePlusSlugging || 0).toFixed(3),
        isoP: +((p.Slugging || 0) - (p.BattingAverage || 0)).toFixed(3),
      }))
      .sort((a, b) => b.hr - a.hr);
    res.json({ season: req.params.season, count: hitters.length, players: hitters, ts: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/games/today', async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const data = await sd(`/scores/json/GamesByDate/${today}`);
    const games = (data || []).map(g => ({
      id: g.GameID,
      status: g.Status,
      homeTeam: g.HomeTeam,
      awayTeam: g.AwayTeam,
      stadium: g.StadiumID,
      dateTime: g.DateTime,
    }));
    res.json({ date: today, games, ts: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/pitcher/:playerId/:season', async (req, res) => {
  try {
    const data = await sd(`/stats/json/PlayerSeasonStatsByPlayer/${req.params.season}/${req.params.playerId}`);
    if (!data) return res.status(404).json({ error: 'Pitcher not found' });
    res.json({
      id: data.PlayerID,
      name: `${data.FirstName} ${data.LastName}`,
      team: data.Team,
      era: +(data.EarnedRunAverage || 0).toFixed(2),
      whip: +(data.WalksHitsPerInningPitched || 0).toFixed(2),
      hrPer9: +(data.HomeRunsAllowedPer9 || 0).toFixed(2),
      k9: +(data.StrikeoutsPerNineInnings || 0).toFixed(1),
      fip: +(data.FieldingIndependentPitching || 0).toFixed(2),
    });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.get('/stadiums', async (req, res) => {
  try {
    const data = await sd('/scores/json/Stadiums');
    const stadiums = (data || []).map(s => ({
      id: s.StadiumID,
      name: s.Name,
      city: s.City,
      state: s.State,
      capacity: s.Capacity,
      surface: s.Surface,
      leftLine: s.LeftLine,
      leftCenter: s.LeftCenter,
      center: s.Center,
      rightCenter: s.RightCenter,
      rightLine: s.RightLine,
      altitude: s.Altitude || 0,
    }));
    res.json({ stadiums, ts: new Date().toISOString() });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

app.listen(PORT, () => console.log(`MLB proxy running on port ${PORT}`));
