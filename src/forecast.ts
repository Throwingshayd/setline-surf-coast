export type Rating = 'epic' | 'excellent' | 'good' | 'fair' | 'poor'

export type SpotConfig = {
  id: string
  name: string
  latitude: number
  longitude: number
  swellDirection: number
  offshoreDirection: number
  idealMinFeet: number
  idealMaxFeet: number
  exposure: number
  tidePreference: 'incoming' | 'outgoing'
}

export type ForecastPoint = {
  time: number
  score: number
  rating: Rating
  waveFeet: number
  swellFeet: number
  swellDirection: number
  period: number
  windKnots: number
  windDirection: number
  tideMetres: number
  tideTrend: 'rising' | 'falling' | 'steady'
}

export type SpotForecast = {
  spot: SpotConfig
  points: ForecastPoint[]
  best: ForecastPoint
  updatedAt: number
}

type MarineResponse = {
  generationtime_ms: number
  hourly: {
    time: number[]
    wave_height: Array<number | null>
    swell_wave_height: Array<number | null>
    swell_wave_direction: Array<number | null>
    swell_wave_period: Array<number | null>
    sea_level_height_msl: Array<number | null>
  }
}

type WeatherResponse = {
  hourly: {
    time: number[]
    wind_speed_10m: Array<number | null>
    wind_direction_10m: Array<number | null>
  }
}

export const SPOTS: SpotConfig[] = [
  {
    id: 'winkipop',
    name: 'Winkipop',
    latitude: -38.371,
    longitude: 144.283,
    swellDirection: 220,
    offshoreDirection: 330,
    idealMinFeet: 4,
    idealMaxFeet: 8,
    exposure: 1.15,
    tidePreference: 'incoming',
  },
  {
    id: 'bells',
    name: 'Bells Beach',
    latitude: -38.369,
    longitude: 144.281,
    swellDirection: 222,
    offshoreDirection: 330,
    idealMinFeet: 3,
    idealMaxFeet: 8,
    exposure: 1.08,
    tidePreference: 'incoming',
  },
  {
    id: 'jan-juc',
    name: 'Jan Juc',
    latitude: -38.349,
    longitude: 144.304,
    swellDirection: 205,
    offshoreDirection: 340,
    idealMinFeet: 2,
    idealMaxFeet: 6,
    exposure: 0.92,
    tidePreference: 'incoming',
  },
  {
    id: 'torquay-point',
    name: 'Torquay Point',
    latitude: -38.339,
    longitude: 144.32,
    swellDirection: 195,
    offshoreDirection: 330,
    idealMinFeet: 1.5,
    idealMaxFeet: 4,
    exposure: 0.66,
    tidePreference: 'incoming',
  },
  {
    id: 'point-impossible',
    name: 'Point Impossible',
    latitude: -38.304,
    longitude: 144.374,
    swellDirection: 180,
    offshoreDirection: 300,
    idealMinFeet: 1.5,
    idealMaxFeet: 4,
    exposure: 0.58,
    tidePreference: 'outgoing',
  },
]

const MARINE_VARIABLES = [
  'wave_height',
  'swell_wave_height',
  'swell_wave_direction',
  'swell_wave_period',
  'sea_level_height_msl',
].join(',')

const WEATHER_VARIABLES = ['wind_speed_10m', 'wind_direction_10m'].join(',')

const clamp = (value: number, min = 0, max = 1) =>
  Math.min(max, Math.max(min, value))

const directionDistance = (first: number, second: number) => {
  const difference = Math.abs(first - second) % 360
  return Math.min(difference, 360 - difference)
}

const rangeScore = (value: number, minimum: number, maximum: number) => {
  if (value >= minimum && value <= maximum) return 1
  if (value < minimum) return clamp(value / minimum)
  return clamp(1 - (value - maximum) / maximum)
}

const windQuality = (
  direction: number,
  speed: number,
  offshoreDirection: number,
) => {
  const directionScore = clamp(1 - directionDistance(direction, offshoreDirection) / 100)
  const speedScore =
    speed <= 3 ? 0.75 : speed <= 14 ? 1 : speed <= 22 ? 0.62 : 0.2
  return directionScore * speedScore
}

export const ratingForScore = (score: number): Rating => {
  if (score >= 90) return 'epic'
  if (score >= 78) return 'excellent'
  if (score >= 65) return 'good'
  if (score >= 50) return 'fair'
  return 'poor'
}

export const ratingLabel = (rating: Rating) => {
  const labels: Record<Rating, string> = {
    epic: 'Must surf',
    excellent: 'Excellent',
    good: 'Good',
    fair: 'Fair',
    poor: 'Poor',
  }
  return labels[rating]
}

const buildPoint = (
  spot: SpotConfig,
  marine: MarineResponse,
  weather: WeatherResponse,
  marineIndex: number,
  weatherIndex: number,
): ForecastPoint | null => {
  const waveHeight = marine.hourly.wave_height[marineIndex]
  const swellHeight = marine.hourly.swell_wave_height[marineIndex]
  const swellDirection = marine.hourly.swell_wave_direction[marineIndex]
  const period = marine.hourly.swell_wave_period[marineIndex]
  const tide = marine.hourly.sea_level_height_msl[marineIndex]
  const windSpeed = weather.hourly.wind_speed_10m[weatherIndex]
  const windDirection = weather.hourly.wind_direction_10m[weatherIndex]

  if (
    waveHeight === null ||
    swellHeight === null ||
    swellDirection === null ||
    period === null ||
    tide === null ||
    windSpeed === null ||
    windDirection === null
  ) {
    return null
  }

  const waveFeet = waveHeight * 3.28084 * spot.exposure
  const swellFeet = swellHeight * 3.28084
  const swellAngleScore = clamp(
    1 - directionDistance(swellDirection, spot.swellDirection) / 95,
  )
  const swellScore =
    rangeScore(waveFeet, spot.idealMinFeet, spot.idealMaxFeet) *
    (0.45 + swellAngleScore * 0.55)
  const localWindScore = windQuality(
    windDirection,
    windSpeed,
    spot.offshoreDirection,
  )
  const periodScore = clamp((period - 7) / 9)

  const nextTide =
    marine.hourly.sea_level_height_msl[marineIndex + 1] ?? tide
  const tideDelta = nextTide - tide
  const tideTrend =
    tideDelta > 0.015 ? 'rising' : tideDelta < -0.015 ? 'falling' : 'steady'
  const preferredTrend =
    spot.tidePreference === 'incoming' ? 'rising' : 'falling'
  const tideScore = tideTrend === preferredTrend ? 1 : tideTrend === 'steady' ? 0.7 : 0.4

  const groomingStart = Math.max(0, weatherIndex - 6)
  const groomingValues = weather.hourly.time
    .slice(groomingStart, weatherIndex)
    .map((_, offset) => {
      const index = groomingStart + offset
      const speed = weather.hourly.wind_speed_10m[index]
      const direction = weather.hourly.wind_direction_10m[index]
      return speed === null || direction === null
        ? 0.5
        : windQuality(direction, speed, spot.offshoreDirection)
    })
  const groomingScore =
    groomingValues.length > 0
      ? groomingValues.reduce((total, value) => total + value, 0) /
        groomingValues.length
      : 0.5

  const score = Math.round(
    100 *
      (swellScore * 0.35 +
        localWindScore * 0.3 +
        periodScore * 0.15 +
        tideScore * 0.1 +
        groomingScore * 0.1),
  )

  return {
    time: marine.hourly.time[marineIndex] * 1000,
    score,
    rating: ratingForScore(score),
    waveFeet,
    swellFeet,
    swellDirection,
    period,
    windKnots: windSpeed,
    windDirection,
    tideMetres: tide,
    tideTrend,
  }
}

const fetchJson = async <T>(url: URL, signal?: AbortSignal): Promise<T> => {
  const response = await fetch(url, { signal })
  if (!response.ok) {
    throw new Error(`Forecast provider returned ${response.status}`)
  }
  return response.json() as Promise<T>
}

const fetchSpotForecast = async (
  spot: SpotConfig,
  signal?: AbortSignal,
): Promise<SpotForecast> => {
  const sharedParameters = {
    latitude: String(spot.latitude),
    longitude: String(spot.longitude),
    timeformat: 'unixtime',
    forecast_hours: '72',
    past_hours: '12',
  }
  const marineUrl = new URL('https://marine-api.open-meteo.com/v1/marine')
  const weatherUrl = new URL('https://api.open-meteo.com/v1/forecast')

  Object.entries(sharedParameters).forEach(([key, value]) => {
    marineUrl.searchParams.set(key, value)
    weatherUrl.searchParams.set(key, value)
  })
  marineUrl.searchParams.set('hourly', MARINE_VARIABLES)
  marineUrl.searchParams.set('cell_selection', 'sea')
  weatherUrl.searchParams.set('hourly', WEATHER_VARIABLES)
  weatherUrl.searchParams.set('wind_speed_unit', 'kn')

  const [marine, weather] = await Promise.all([
    fetchJson<MarineResponse>(marineUrl, signal),
    fetchJson<WeatherResponse>(weatherUrl, signal),
  ])
  const weatherIndexByTime = new Map(
    weather.hourly.time.map((time, index) => [time, index]),
  )
  const nowSeconds = Date.now() / 1000
  const points = marine.hourly.time
    .map((time, marineIndex) => {
      const weatherIndex = weatherIndexByTime.get(time)
      if (time < nowSeconds - 1800 || weatherIndex === undefined) return null
      return buildPoint(spot, marine, weather, marineIndex, weatherIndex)
    })
    .filter((point): point is ForecastPoint => point !== null)
    .slice(0, 72)

  if (points.length === 0) {
    throw new Error(`No forecast points returned for ${spot.name}`)
  }

  const best = points
    .slice(0, 24)
    .reduce((currentBest, point) =>
      point.score > currentBest.score ? point : currentBest,
    )

  return {
    spot,
    points,
    best,
    updatedAt: Date.now(),
  }
}

export const fetchSpotForecasts = async (signal?: AbortSignal) => {
  const forecasts = await Promise.all(
    SPOTS.map((spot) => fetchSpotForecast(spot, signal)),
  )
  return forecasts.sort((first, second) => second.best.score - first.best.score)
}
