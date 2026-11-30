import {
  ArrowUpRight,
  Clock3,
  Droplets,
  ExternalLink,
  MapPin,
  Navigation,
  RefreshCw,
  ShieldAlert,
  Waves,
  Wind,
} from 'lucide-react'
import { useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import {
  fetchSpotForecasts,
  ratingLabel,
  type ForecastPoint,
  type Rating,
  type SpotForecast,
} from './forecast'

type View = 'next-12' | 'tomorrow' | 'three-day'

const VIEW_WINDOWS: Record<View, { label: string }> = {
  'next-12': { label: 'Next 12h' },
  tomorrow: { label: 'Tomorrow' },
  'three-day': { label: '3 day' },
}

const TIME_ZONE = 'Australia/Melbourne'

const formatTime = (time: number) =>
  new Intl.DateTimeFormat('en-AU', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: TIME_ZONE,
  }).format(time)

const formatDayTime = (time: number) =>
  new Intl.DateTimeFormat('en-AU', {
    weekday: 'short',
    hour: 'numeric',
    timeZone: TIME_ZONE,
  }).format(time)

const formatChartTime = (time: number) =>
  new Intl.DateTimeFormat('en-AU', {
    weekday: 'short',
    hour: 'numeric',
    hour12: true,
    timeZone: TIME_ZONE,
  })
    .format(time)
    .replace(':00', '')
    .replace(' am', 'a')
    .replace(' pm', 'p')

const formatChartTimeShort = (time: number) =>
  new Intl.DateTimeFormat('en-AU', {
    hour: 'numeric',
    hour12: true,
    timeZone: TIME_ZONE,
  })
    .format(time)
    .replace(':00', '')
    .replace(' am', 'a')
    .replace(' pm', 'p')

const dateKey = (time: number) =>
  new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    timeZone: TIME_ZONE,
  }).format(time)

const formatUpdatedTime = (time: number) =>
  new Intl.DateTimeFormat('en-AU', {
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
    timeZone: TIME_ZONE,
  }).format(time)

const cardinalDirection = (degrees: number) => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return directions[Math.round(degrees / 45) % directions.length]
}

const bestPoint = (points: ForecastPoint[]) =>
  points.reduce((best, point) => (point.score > best.score ? point : best))

const pointsForView = (forecast: SpotForecast, view: View) => {
  if (view === 'next-12') return forecast.points.slice(0, 12)
  if (view === 'three-day') return forecast.points.slice(0, 72)

  const today = dateKey(Date.now())
  const tomorrowPoint = forecast.points.find((point) => dateKey(point.time) !== today)
  if (!tomorrowPoint) return forecast.points.slice(12, 36)
  const tomorrow = dateKey(tomorrowPoint.time)
  return forecast.points.filter((point) => dateKey(point.time) === tomorrow)
}

const samplePoints = (points: ForecastPoint[], limit = 10) => {
  if (points.length <= limit) return points
  const selectedIndexes = new Set<number>()
  for (let index = 0; index < limit; index += 1) {
    selectedIndexes.add(Math.round((index * (points.length - 1)) / (limit - 1)))
  }
  const primeIndex = points.indexOf(bestPoint(points))
  if (!selectedIndexes.has(primeIndex)) {
    const nearestIndex = [...selectedIndexes].reduce((nearest, index) =>
      Math.abs(index - primeIndex) < Math.abs(nearest - primeIndex)
        ? index
        : nearest,
    )
    selectedIndexes.delete(nearestIndex)
    selectedIndexes.add(primeIndex)
  }
  return [...selectedIndexes]
    .sort((first, second) => first - second)
    .map((index) => points[index])
}

const ratingClass: Record<Rating, string> = {
  epic: 'rating-epic',
  excellent: 'rating-excellent',
  good: 'rating-good',
  fair: 'rating-fair',
  poor: 'rating-poor',
}

const trendLabel: Record<ForecastPoint['tideTrend'], string> = {
  rising: 'Rising',
  falling: 'Falling',
  steady: 'Steady',
}

function LoadingState() {
  return (
    <main id="main-content" className="loading-state" aria-live="polite">
      <div className="loading-wave" aria-hidden="true">
        <Waves size={32} />
      </div>
      <h1>Reading the coast</h1>
      <p>Loading live swell, wind and tide models…</p>
    </main>
  )
}

function App() {
  const [forecasts, setForecasts] = useState<SpotForecast[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [view, setView] = useState<View>('next-12')
  const [error, setError] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)

  const loadForecast = useCallback(async (signal?: AbortSignal) => {
    setIsLoading(true)
    setError(null)
    try {
      const nextForecasts = await fetchSpotForecasts(signal)
      setForecasts(nextForecasts)
    } catch (caughtError) {
      if (caughtError instanceof DOMException && caughtError.name === 'AbortError') return
      setError(
        caughtError instanceof Error
          ? caughtError.message
          : 'The live forecast could not be loaded.',
      )
    } finally {
      if (!signal?.aborted) setIsLoading(false)
    }
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const request = window.setTimeout(() => {
      void loadForecast(controller.signal)
    }, 0)
    return () => {
      window.clearTimeout(request)
      controller.abort()
    }
  }, [loadForecast])

  const rankedForecasts = useMemo(() => {
    return forecasts
      .map((forecast) => {
        const viewPoints = pointsForView(forecast, view)
        return {
          forecast,
          viewPoints,
          viewBest: viewPoints.length > 0 ? bestPoint(viewPoints) : forecast.best,
        }
      })
      .sort((first, second) => second.viewBest.score - first.viewBest.score)
  }, [forecasts, view])

  const selectedRanked =
    rankedForecasts.find(({ forecast }) => forecast.spot.id === selectedId) ??
    rankedForecasts[0]
  const chartPoints = selectedRanked
    ? samplePoints(selectedRanked.viewPoints)
    : []

  if (isLoading && forecasts.length === 0) return <LoadingState />

  return (
    <div className="app-shell">
      <a className="skip-link" href="#main-content">
        Skip to forecast
      </a>

      <header className="site-header">
        <a className="brand" href="/" aria-label="Setline Surf Coast home">
          <span className="brand-mark" aria-hidden="true">
            <Waves size={22} strokeWidth={2.2} />
          </span>
          <span>SETLINE</span>
        </a>
        <div className="header-location">
          <MapPin size={15} aria-hidden="true" />
          <span>Surf Coast, VIC</span>
        </div>
        <div className="live-status">
          <span className="live-dot" aria-hidden="true" />
          Live models
        </div>
      </header>

      <main id="main-content">
        <section className="intro" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">YOUR NEXT WAVE</p>
            <h1 id="page-title">
              Know where to <span>paddle out.</span>
            </h1>
            <p className="intro-copy">
              Surf Coast breaks ranked by swell, wind, period and tide.
            </p>
          </div>
          <div className="view-switcher" aria-label="Forecast period">
            {(Object.keys(VIEW_WINDOWS) as View[]).map((viewKey) => (
              <button
                type="button"
                key={viewKey}
                className={view === viewKey ? 'active' : ''}
                aria-pressed={view === viewKey}
                onClick={() => setView(viewKey)}
              >
                {VIEW_WINDOWS[viewKey].label}
              </button>
            ))}
          </div>
        </section>

        {error ? (
          <section className="error-panel" role="alert">
            <ShieldAlert size={22} aria-hidden="true" />
            <div>
              <strong>Live forecast unavailable</strong>
              <span>{error}</span>
            </div>
            <button type="button" onClick={() => void loadForecast()}>
              <RefreshCw size={15} aria-hidden="true" />
              Retry
            </button>
          </section>
        ) : null}

        {rankedForecasts.length > 0 && selectedRanked ? (
          <>
            <section className="ranking-section" aria-labelledby="ranking-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">CONDITION PRIORITY</p>
                  <h2 id="ranking-title">Best breaks first</h2>
                </div>
                <p>Tap a break for its prime window</p>
              </div>

              <div className="spot-grid">
                {rankedForecasts.map(({ forecast, viewBest }, index) => {
                  const selected = forecast.spot.id === selectedRanked.forecast.spot.id
                  return (
                    <button
                      type="button"
                      key={forecast.spot.id}
                      className={`spot-button ${ratingClass[viewBest.rating]} ${selected ? 'selected' : ''}`}
                      aria-pressed={selected}
                      aria-label={`Rank ${index + 1}: ${forecast.spot.name}, ${ratingLabel(viewBest.rating)}, score ${viewBest.score} out of 100`}
                      onClick={() => setSelectedId(forecast.spot.id)}
                    >
                      <span className="spot-rank">#{index + 1}</span>
                      <span className="spot-rating">{ratingLabel(viewBest.rating)}</span>
                      <span className="spot-score">{viewBest.score}</span>
                      <span className="spot-name">{forecast.spot.name}</span>
                    </button>
                  )
                })}
              </div>
            </section>

            <section
              className={`hero-forecast ${ratingClass[selectedRanked.viewBest.rating]}`}
              aria-labelledby="selected-spot-title"
            >
              <div className="hero-primary">
                <div className="hero-label-row">
                  <span className="condition-badge">
                    {ratingLabel(selectedRanked.viewBest.rating)}
                  </span>
                  <span>Score {selectedRanked.viewBest.score}/100</span>
                </div>
                <h2 id="selected-spot-title">{selectedRanked.forecast.spot.name}</h2>
                <p className="prime-window">
                  <Clock3 size={17} aria-hidden="true" />
                  Prime at{' '}
                  {view === 'next-12'
                    ? formatTime(selectedRanked.viewBest.time)
                    : formatDayTime(selectedRanked.viewBest.time)}
                </p>

                <div className="hero-stats">
                  <div>
                    <span>Wave</span>
                    <strong>{selectedRanked.viewBest.waveFeet.toFixed(1)} ft</strong>
                  </div>
                  <div>
                    <span>Period</span>
                    <strong>{selectedRanked.viewBest.period.toFixed(0)} sec</strong>
                  </div>
                  <div>
                    <span>Wind</span>
                    <strong>
                      {cardinalDirection(selectedRanked.viewBest.windDirection)}{' '}
                      {selectedRanked.viewBest.windKnots.toFixed(0)} kt
                    </strong>
                  </div>
                  <div>
                    <span>Model tide</span>
                    <strong>{trendLabel[selectedRanked.viewBest.tideTrend]}</strong>
                  </div>
                </div>
              </div>

              <div className="timeline-panel">
                <div className="timeline-heading">
                  <div>
                    <span>FORECAST WINDOW</span>
                    <strong>{VIEW_WINDOWS[view].label}</strong>
                  </div>
                  <Navigation size={19} aria-hidden="true" />
                </div>
                <div
                  className="score-chart"
                  role="img"
                  aria-label={`${VIEW_WINDOWS[view].label} condition scores for ${selectedRanked.forecast.spot.name}. Best score ${selectedRanked.viewBest.score} at ${formatDayTime(selectedRanked.viewBest.time)}.`}
                >
                  {chartPoints.map((point) => (
                    <div className="score-column" key={point.time}>
                      <span
                        className={`score-bar ${ratingClass[point.rating]}`}
                        style={{ height: `${Math.max(14, point.score)}%` }}
                        title={`${formatDayTime(point.time)}: ${point.score} out of 100`}
                      />
                      <span data-short-time={formatChartTimeShort(point.time)}>
                        {formatChartTime(point.time)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            <section className="conditions-grid" aria-label="Selected spot details">
              <article>
                <Waves size={20} aria-hidden="true" />
                <span>Swell</span>
                <strong>
                  {selectedRanked.viewBest.swellFeet.toFixed(1)} ft ·{' '}
                  {cardinalDirection(selectedRanked.viewBest.swellDirection)}
                </strong>
              </article>
              <article>
                <Wind size={20} aria-hidden="true" />
                <span>Wind</span>
                <strong>
                  {selectedRanked.viewBest.windKnots.toFixed(0)} kt ·{' '}
                  {cardinalDirection(selectedRanked.viewBest.windDirection)}
                </strong>
              </article>
              <article>
                <Droplets size={20} aria-hidden="true" />
                <span>Sea level model</span>
                <strong>
                  {selectedRanked.viewBest.tideMetres.toFixed(2)} m ·{' '}
                  {trendLabel[selectedRanked.viewBest.tideTrend]}
                </strong>
              </article>
            </section>
          </>
        ) : null}

        <section className="bom-section" aria-labelledby="bom-title">
          <div className="bom-icon" aria-hidden="true">
            <ShieldAlert size={22} />
          </div>
          <div className="bom-copy">
            <p className="eyebrow">AUTHORITATIVE SAFETY SOURCE</p>
            <h2 id="bom-title">Check the Bureau before you go</h2>
          </div>
          <div className="bom-links">
            <a
              href="https://www.bom.gov.au/vic/forecasts/centralcoast.shtml"
              target="_blank"
              rel="noreferrer"
            >
              Marine forecast <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a
              href="https://www.bom.gov.au/australia/tides/"
              target="_blank"
              rel="noreferrer"
            >
              Tide tables <ArrowUpRight size={15} aria-hidden="true" />
            </a>
            <a
              href="https://www.bom.gov.au/weather-and-climate/warnings-and-alerts"
              target="_blank"
              rel="noreferrer"
            >
              Warnings <ExternalLink size={15} aria-hidden="true" />
            </a>
          </div>
        </section>
      </main>

      <footer>
        <div>
          <strong>SETLINE</strong>
          <span>
            Model data: Open-Meteo · Safety information: Bureau of Meteorology
          </span>
        </div>
        {forecasts[0] ? (
          <span>Updated {formatUpdatedTime(forecasts[0].updatedAt)}</span>
        ) : null}
        <p>
          Forecast guidance only. Model tides have limited coastal accuracy and
          are not suitable for navigation.
        </p>
      </footer>
    </div>
  )
}

export default App
