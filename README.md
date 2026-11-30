# Setline

A live Surf Coast forecast that ranks nearby breaks by their best upcoming
conditions.

## Data

- Wind, swell, period and model sea level: [Open-Meteo](https://open-meteo.com/)
- Marine forecasts, tide tables and warnings:
  [Bureau of Meteorology](https://www.bom.gov.au/)

The score separately weights local wind (25%), swell angle (20%), estimated
breaking size (20%), period (15%), tide trend (10%) and recent wind grooming
(10%). It also penalises oversized surf, very strong wind, weak period and
heavily shadowed swell. Every break has its own preferred swell, wind, size,
period and tide configuration.

Model tide data has limited coastal accuracy. BOM remains the authoritative
source for warnings, marine forecasts and published tide tables. This app is
not suitable for navigation or water-safety decisions.

## Development

```bash
npm install
npm run dev
```

Quality checks:

```bash
npm run lint
npm run build
```
