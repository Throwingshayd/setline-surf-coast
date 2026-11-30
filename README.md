# Setline

A live Surf Coast forecast that ranks nearby breaks by their best upcoming
conditions.

## Data

- Wind, swell, period and model sea level: [Open-Meteo](https://open-meteo.com/)
- Marine forecasts, tide tables and warnings:
  [Bureau of Meteorology](https://www.bom.gov.au/)

The score weights swell size and direction (35%), local wind (30%), period
(15%), tide trend (10%) and recent wind grooming (10%). Every break has its own
preferred swell, wind, size and tide configuration.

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
