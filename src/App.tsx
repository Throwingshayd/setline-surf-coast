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
import { Fragment, useCallback, useEffect, useMemo, useState } from 'react'
import './App.css'
import {
  fetchSpotForecasts,
  ratingLabel,
  type ForecastPoint,
  type Rating,
  type ScoreBreakdown,
  type SpotArea,
  type SpotForecast,
} from './forecast'

type View = 'next-12' | 'tomorrow' | 'three-day'
type AreaFilter = 'all' | SpotArea

const VIEW_WINDOWS: Record<View, { label: string }> = {
  'next-12': { label: 'Next 12h' },
  tomorrow: { label: 'Tomorrow' },
  'three-day': { label: '3 day' },
}

const AREA_FILTERS: Array<{ value: AreaFilter; label: string }> = [
  { value: 'all', label: 'All coast' },
  { value: 'barwon', label: 'Barwon + 13th' },
  { value: 'torquay', label: 'Torquay' },
  { value: 'bells', label: 'Bells + Jan Juc' },
  { value: 'anglesea', label: 'Addis → Fairhaven' },
  { value: 'cathedral', label: 'Moggs → Cathedral' },
]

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

const SCORE_COMPONENTS: Array<{
  key: keyof ScoreBreakdown
  label: string
  weight: string
}> = [
  { key: 'wind', label: 'Wind', weight: '25%' },
  { key: 'swellAngle', label: 'Swell angle', weight: '20%' },
  { key: 'breakingSize', label: 'Breaking size', weight: '20%' },
  { key: 'period', label: 'Period', weight: '15%' },
  { key: 'tide', label: 'Tide trend', weight: '10%' },
  { key: 'grooming', label: 'Grooming', weight: '10%' },
]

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

type RankedForecast = {
  forecast: SpotForecast
  viewPoints: ForecastPoint[]
  viewBest: ForecastPoint
}

function ForecastDetail({
  ranked,
  view,
}: {
  ranked: RankedForecast
  view: View
}) {
  const chartPoints = samplePoints(ranked.viewPoints)
  const hourlyPoints =
    view === 'three-day'
      ? ranked.viewPoints.filter((_, index) => index % 3 === 0)
      : ranked.viewPoints
  const detailId = `forecast-${ranked.forecast.spot.id}`

  return (
    <div className="spot-detail-wrap" id={detailId}>
      <section
        className={`hero-forecast ${ratingClass[ranked.viewBest.rating]}`}
        aria-labelledby={`${detailId}-title`}
      >
        <div className="hero-primary">
          <div className="hero-label-row">
            <span className="condition-badge">
              {ratingLabel(ranked.viewBest.rating)}
            </span>
            <span>Score {ranked.viewBest.score}/100</span>
          </div>
          <h2 id={`${detailId}-title`}>{ranked.forecast.spot.name}</h2>
          <p className="prime-window">
            <Clock3 size={17} aria-hidden="true" />
            Prime at{' '}
            {view === 'next-12'
              ? formatTime(ranked.viewBest.time)
              : formatDayTime(ranked.viewBest.time)}
          </p>

          <div className="hero-stats">
            <div>
              <span>Wave</span>
              <strong>{ranked.viewBest.waveFeet.toFixed(1)} ft</strong>
            </div>
            <div>
              <span>Period</span>
              <strong>{ranked.viewBest.period.toFixed(0)} sec</strong>
            </div>
            <div>
              <span>Wind</span>
              <strong>
                {cardinalDirection(ranked.viewBest.windDirection)}{' '}
                {ranked.viewBest.windKnots.toFixed(0)} kt
              </strong>
            </div>
            <div>
              <span>Model tide</span>
              <strong>{trendLabel[ranked.viewBest.tideTrend]}</strong>
            </div>
          </div>
        </div>

        <div className="timeline-panel">
          <div className="timeline-heading">
            <div>
              <span>CONDITION TREND</span>
              <strong>{VIEW_WINDOWS[view].label}</strong>
            </div>
            <Navigation size={19} aria-hidden="true" />
          </div>
          <div
            className="score-chart"
            role="img"
            aria-label={`${VIEW_WINDOWS[view].label} condition scores for ${ranked.forecast.spot.name}. Best score ${ranked.viewBest.score} at ${formatDayTime(ranked.viewBest.time)}.`}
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

      <section className="conditions-grid" aria-label="Prime condition details">
        <article>
          <Waves size={20} aria-hidden="true" />
          <span>Swell</span>
          <strong>
            {ranked.viewBest.swellFeet.toFixed(1)} ft ·{' '}
            {cardinalDirection(ranked.viewBest.swellDirection)}
          </strong>
        </article>
        <article>
          <Wind size={20} aria-hidden="true" />
          <span>Wind</span>
          <strong>
            {ranked.viewBest.windKnots.toFixed(0)} kt ·{' '}
            {cardinalDirection(ranked.viewBest.windDirection)}
          </strong>
        </article>
        <article>
          <Droplets size={20} aria-hidden="true" />
          <span>Sea level model</span>
          <strong>
            {ranked.viewBest.tideMetres.toFixed(2)} m ·{' '}
            {trendLabel[ranked.viewBest.tideTrend]}
          </strong>
        </article>
      </section>

      <section
        className={`decision-grid ${ratingClass[ranked.viewBest.rating]}`}
        aria-label="Advanced surf score"
      >
        <div className="score-explainer">
          <div className="decision-heading">
            <div>
              <p className="eyebrow">SETLINE SCORE V2</p>
              <h3>Why it ranks here</h3>
            </div>
            <span>Spot-tuned</span>
          </div>
          <div className="component-list">
            {SCORE_COMPONENTS.map((component) => {
              const value = ranked.viewBest.breakdown[component.key]
              return (
                <div className="component-row" key={component.key}>
                  <span>{component.label}</span>
                  <div
                    className="component-track"
                    role="progressbar"
                    aria-label={`${component.label}, ${value} out of 100, weighted ${component.weight}`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={value}
                  >
                    <span style={{ width: `${value}%` }} />
                  </div>
                  <strong>{value}</strong>
                  <small>{component.weight}</small>
                </div>
              )
            })}
          </div>
        </div>

        <div className="wave-read">
          <div className="decision-heading">
            <div>
              <p className="eyebrow">WAVE READ</p>
              <h3>What it should do</h3>
            </div>
            <Waves size={20} aria-hidden="true" />
          </div>
          <ul>
            {ranked.viewBest.insights.map((insight) => (
              <li key={insight}>{insight}</li>
            ))}
          </ul>
          {ranked.forecast.spot.caution ? (
            <div className="spot-caution" role="note">
              <ShieldAlert size={15} aria-hidden="true" />
              <span>{ranked.forecast.spot.caution}</span>
            </div>
          ) : null}
          <p>Model guidance, not an observed surf report.</p>
        </div>
      </section>

      <section className="hourly-section" aria-labelledby={`${detailId}-hours`}>
        <div className="hourly-heading">
          <div>
            <p className="eyebrow">HOUR BY HOUR</p>
            <h3 id={`${detailId}-hours`}>
              {view === 'three-day' ? 'Every three hours' : 'Every hour'}
            </h3>
          </div>
          <span>Swipe to explore</span>
        </div>
        <div
          className="hourly-rail"
          role="region"
          tabIndex={0}
          aria-label={`${ranked.forecast.spot.name} hourly forecast`}
        >
          {hourlyPoints.map((point) => (
            <article
              className={`hour-card ${ratingClass[point.rating]} ${point.time === ranked.viewBest.time ? 'prime' : ''}`}
              key={point.time}
              aria-label={`${formatDayTime(point.time)}, score ${point.score}, wave ${point.waveFeet.toFixed(1)} feet, period ${point.period.toFixed(0)} seconds, wind ${cardinalDirection(point.windDirection)} ${point.windKnots.toFixed(0)} knots, tide ${trendLabel[point.tideTrend]}`}
            >
              <div className="hour-card-top">
                <time dateTime={new Date(point.time).toISOString()}>
                  {view === 'next-12'
                    ? formatTime(point.time)
                    : formatDayTime(point.time)}
                </time>
                <strong>{point.score}</strong>
              </div>
              <div className="hour-wave">
                <strong>{point.waveFeet.toFixed(1)}′</strong>
                <span>{ratingLabel(point.rating)}</span>
              </div>
              <dl>
                <div>
                  <dt>Period</dt>
                  <dd>{point.period.toFixed(0)}s</dd>
                </div>
                <div>
                  <dt>Wind</dt>
                  <dd>
                    {cardinalDirection(point.windDirection)}{' '}
                    {point.windKnots.toFixed(0)}kt
                  </dd>
                </div>
                <div>
                  <dt>Tide</dt>
                  <dd>{trendLabel[point.tideTrend]}</dd>
                </div>
              </dl>
            </article>
          ))}
        </div>
      </section>
    </div>
  )
}

function App() {
  const [forecasts, setForecasts] = useState<SpotForecast[]>([])
  const [selectedId, setSelectedId] = useState('')
  const [view, setView] = useState<View>('next-12')
  const [areaFilter, setAreaFilter] = useState<AreaFilter>('all')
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

  const visibleForecasts = useMemo(
    () =>
      areaFilter === 'all'
        ? rankedForecasts
        : rankedForecasts.filter(
            ({ forecast }) => forecast.spot.area === areaFilter,
          ),
    [areaFilter, rankedForecasts],
  )

  const selectedRanked =
    visibleForecasts.find(({ forecast }) => forecast.spot.id === selectedId) ??
    visibleForecasts[0]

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

        {visibleForecasts.length > 0 && selectedRanked ? (
          <>
            <section className="ranking-section" aria-labelledby="ranking-title">
              <div className="section-heading">
                <div>
                  <p className="eyebrow">CONDITION PRIORITY</p>
                  <h2 id="ranking-title">Best breaks first</h2>
                </div>
                <p>Tap a break for its prime window</p>
              </div>

              <div className="area-filters" aria-label="Filter breaks by coast area">
                {AREA_FILTERS.map((filter) => (
                  <button
                    type="button"
                    key={filter.value}
                    className={areaFilter === filter.value ? 'active' : ''}
                    aria-pressed={areaFilter === filter.value}
                    onClick={() => setAreaFilter(filter.value)}
                  >
                    {filter.label}
                  </button>
                ))}
              </div>

              <div className="spot-grid">
                {visibleForecasts.map((ranked, index) => {
                  const { forecast, viewBest } = ranked
                  const selected =
                    forecast.spot.id === selectedRanked.forecast.spot.id
                  const detailId = `forecast-${forecast.spot.id}`
                  return (
                    <Fragment key={forecast.spot.id}>
                      <button
                        type="button"
                        className={`spot-button ${ratingClass[viewBest.rating]} ${selected ? 'selected' : ''}`}
                        aria-expanded={selected}
                        aria-controls={selected ? detailId : undefined}
                        aria-label={`Rank ${index + 1}: ${forecast.spot.name}, ${ratingLabel(viewBest.rating)}, score ${viewBest.score} out of 100`}
                        onClick={() => setSelectedId(forecast.spot.id)}
                      >
                        <span className="spot-rank">#{index + 1}</span>
                        <span className="spot-rating">
                          {ratingLabel(viewBest.rating)}
                        </span>
                        <span className="spot-score">{viewBest.score}</span>
                        <span className="spot-name">{forecast.spot.name}</span>
                      </button>
                      {selected ? (
                        <ForecastDetail ranked={ranked} view={view} />
                      ) : null}
                    </Fragment>
                  )
                })}
              </div>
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
          are not suitable for navigation. Nearby breaks can share one offshore
          model cell.
        </p>
      </footer>
    </div>
  )
}

export default App
