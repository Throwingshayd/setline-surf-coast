export type Rating = 'epic' | 'excellent' | 'good' | 'fair' | 'poor'
export type BreakType = 'reef' | 'point' | 'beach'
export type SpotArea = 'barwon' | 'torquay' | 'bells' | 'anglesea' | 'cathedral'
export type ScoreBreakdown = {
  swellAngle: number
  breakingSize: number
  wind: number
  period: number
  tide: number
  grooming: number
}

export type SpotConfig = {
  id: string
  name: string
  area: SpotArea
  latitude: number
  longitude: number
  swellDirection: number
  swellWindow: number
  offshoreDirection: number
  idealMinFeet: number
  idealMaxFeet: number
  idealPeriodMin: number
  exposure: number
  breakType: BreakType
  tidePreference: 'incoming' | 'outgoing' | 'either'
  caution?: string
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
  breakdown: ScoreBreakdown
  insights: string[]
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

type ForecastResponses = [MarineResponse, WeatherResponse]

export const SPOTS: SpotConfig[] = [
  {
    id: 'winkipop',
    name: 'Winkipop',
    area: 'bells',
    latitude: -38.371,
    longitude: 144.283,
    swellDirection: 220,
    swellWindow: 68,
    offshoreDirection: 330,
    idealMinFeet: 4,
    idealMaxFeet: 8,
    idealPeriodMin: 11,
    exposure: 1.15,
    breakType: 'reef',
    tidePreference: 'incoming',
  },
  {
    id: 'bells',
    name: 'Bells Beach',
    area: 'bells',
    latitude: -38.369,
    longitude: 144.281,
    swellDirection: 222,
    swellWindow: 74,
    offshoreDirection: 330,
    idealMinFeet: 3,
    idealMaxFeet: 8,
    idealPeriodMin: 10,
    exposure: 1.08,
    breakType: 'reef',
    tidePreference: 'incoming',
  },
  {
    id: 'jan-juc',
    name: 'Jan Juc',
    area: 'bells',
    latitude: -38.349,
    longitude: 144.304,
    swellDirection: 205,
    swellWindow: 86,
    offshoreDirection: 340,
    idealMinFeet: 2,
    idealMaxFeet: 6,
    idealPeriodMin: 9,
    exposure: 0.92,
    breakType: 'beach',
    tidePreference: 'incoming',
  },
  {
    id: 'torquay-point',
    name: 'Torquay Point',
    area: 'torquay',
    latitude: -38.339,
    longitude: 144.32,
    swellDirection: 195,
    swellWindow: 72,
    offshoreDirection: 330,
    idealMinFeet: 1.5,
    idealMaxFeet: 4,
    idealPeriodMin: 9,
    exposure: 0.66,
    breakType: 'point',
    tidePreference: 'incoming',
  },
  {
    id: 'point-impossible',
    name: 'Point Impossible',
    area: 'torquay',
    latitude: -38.304,
    longitude: 144.374,
    swellDirection: 180,
    swellWindow: 64,
    offshoreDirection: 300,
    idealMinFeet: 1.5,
    idealMaxFeet: 4,
    idealPeriodMin: 9,
    exposure: 0.58,
    breakType: 'reef',
    tidePreference: 'outgoing',
  },
  {
    id: 'bancoora',
    name: 'Bancoora Reef',
    area: 'barwon',
    latitude: -38.295,
    longitude: 144.399,
    swellDirection: 215,
    swellWindow: 68,
    offshoreDirection: 340,
    idealMinFeet: 3,
    idealMaxFeet: 10,
    idealPeriodMin: 11,
    exposure: 1.05,
    breakType: 'reef',
    tidePreference: 'outgoing',
    caution: 'Experienced surfers: shallow reef and a long paddle.',
  },
  {
    id: '13th-signposts',
    name: '13th · Signposts',
    area: 'barwon',
    latitude: -38.2854,
    longitude: 144.4616,
    swellDirection: 210,
    swellWindow: 92,
    offshoreDirection: 5,
    idealMinFeet: 2,
    idealMaxFeet: 7,
    idealPeriodMin: 9,
    exposure: 1,
    breakType: 'beach',
    tidePreference: 'either',
    caution: 'Open beach: shifting banks and strong rips.',
  },
  {
    id: '13th-cylinders',
    name: '13th · Cylinders',
    area: 'barwon',
    latitude: -38.2854,
    longitude: 144.4616,
    swellDirection: 220,
    swellWindow: 82,
    offshoreDirection: 35,
    idealMinFeet: 2,
    idealMaxFeet: 6,
    idealPeriodMin: 9,
    exposure: 0.96,
    breakType: 'beach',
    tidePreference: 'either',
    caution: 'Open beach: shifting banks and strong rips.',
  },
  {
    id: '13th-beacon',
    name: '13th · The Beacon',
    area: 'barwon',
    latitude: -38.2854,
    longitude: 144.4616,
    swellDirection: 200,
    swellWindow: 78,
    offshoreDirection: 20,
    idealMinFeet: 3,
    idealMaxFeet: 8,
    idealPeriodMin: 10,
    exposure: 1.08,
    breakType: 'beach',
    tidePreference: 'either',
    caution: 'Open beach: shifting banks, rocks and strong rips.',
  },
  {
    id: '13th-hole',
    name: '13th · The Hole',
    area: 'barwon',
    latitude: -38.2854,
    longitude: 144.4616,
    swellDirection: 200,
    swellWindow: 64,
    offshoreDirection: 15,
    idealMinFeet: 3,
    idealMaxFeet: 8,
    idealPeriodMin: 10,
    exposure: 0.94,
    breakType: 'reef',
    tidePreference: 'incoming',
    caution: 'Experienced surfers: shallow reef and strong rips.',
  },
  {
    id: 'suck-rock',
    name: 'Suck Rock',
    area: 'barwon',
    latitude: -38.285,
    longitude: 144.497,
    swellDirection: 195,
    swellWindow: 104,
    offshoreDirection: 5,
    idealMinFeet: 1,
    idealMaxFeet: 5,
    idealPeriodMin: 9,
    exposure: 0.62,
    breakType: 'reef',
    tidePreference: 'incoming',
    caution: 'Experts only: high-tide ledge over sharp reef beside strong river currents.',
  },
  {
    id: 'sparrows',
    name: 'Sparrows',
    area: 'torquay',
    latitude: -38.32,
    longitude: 144.36,
    swellDirection: 195,
    swellWindow: 84,
    offshoreDirection: 320,
    idealMinFeet: 2,
    idealMaxFeet: 6,
    idealPeriodMin: 9,
    exposure: 0.76,
    breakType: 'beach',
    tidePreference: 'either',
  },
  {
    id: 'the-gap',
    name: 'The Gap',
    area: 'torquay',
    latitude: -38.32,
    longitude: 144.36,
    swellDirection: 200,
    swellWindow: 82,
    offshoreDirection: 325,
    idealMinFeet: 2,
    idealMaxFeet: 6,
    idealPeriodMin: 9,
    exposure: 0.78,
    breakType: 'beach',
    tidePreference: 'either',
  },
  {
    id: 'fishos',
    name: 'Fishos',
    area: 'torquay',
    latitude: -38.34,
    longitude: 144.32,
    swellDirection: 195,
    swellWindow: 76,
    offshoreDirection: 300,
    idealMinFeet: 1.5,
    idealMaxFeet: 5,
    idealPeriodMin: 9,
    exposure: 0.68,
    breakType: 'reef',
    tidePreference: 'incoming',
  },
  {
    id: 'steps',
    name: 'Steps · Boobs',
    area: 'bells',
    latitude: -38.356,
    longitude: 144.297,
    swellDirection: 205,
    swellWindow: 74,
    offshoreDirection: 320,
    idealMinFeet: 2,
    idealMaxFeet: 6,
    idealPeriodMin: 9,
    exposure: 0.8,
    breakType: 'reef',
    tidePreference: 'incoming',
  },
  {
    id: 'cosy-corner',
    name: 'Cosy Corner',
    area: 'torquay',
    latitude: -38.34,
    longitude: 144.32,
    swellDirection: 190,
    swellWindow: 96,
    offshoreDirection: 280,
    idealMinFeet: 1,
    idealMaxFeet: 4,
    idealPeriodMin: 8,
    exposure: 0.55,
    breakType: 'beach',
    tidePreference: 'incoming',
  },
  {
    id: 'torquay-front',
    name: 'Torquay Front Beach',
    area: 'torquay',
    latitude: -38.34,
    longitude: 144.32,
    swellDirection: 180,
    swellWindow: 100,
    offshoreDirection: 300,
    idealMinFeet: 1,
    idealMaxFeet: 3,
    idealPeriodMin: 8,
    exposure: 0.46,
    breakType: 'beach',
    tidePreference: 'incoming',
  },
  {
    id: 'bird-rock',
    name: 'Bird Rock',
    area: 'bells',
    latitude: -38.354,
    longitude: 144.303,
    swellDirection: 225,
    swellWindow: 66,
    offshoreDirection: 330,
    idealMinFeet: 3,
    idealMaxFeet: 8,
    idealPeriodMin: 10,
    exposure: 1,
    breakType: 'reef',
    tidePreference: 'incoming',
    caution: 'Advanced reef break: rocks, ledges and difficult access.',
  },
  {
    id: 'jarosite',
    name: 'Jarosite Reef',
    area: 'bells',
    latitude: -38.354,
    longitude: 144.303,
    swellDirection: 225,
    swellWindow: 62,
    offshoreDirection: 330,
    idealMinFeet: 4,
    idealMaxFeet: 10,
    idealPeriodMin: 11,
    exposure: 1.06,
    breakType: 'reef',
    tidePreference: 'outgoing',
    caution: 'Experts only: exposed reef, heavy water and difficult access.',
  },
  {
    id: 'odonoghues',
    name: "O'Donoghues",
    area: 'bells',
    latitude: -38.37,
    longitude: 144.281,
    swellDirection: 225,
    swellWindow: 66,
    offshoreDirection: 330,
    idealMinFeet: 4,
    idealMaxFeet: 10,
    idealPeriodMin: 11,
    exposure: 1.12,
    breakType: 'reef',
    tidePreference: 'either',
    caution: 'Advanced reef break: powerful surf and exposed rock.',
  },
  {
    id: 'centreside',
    name: 'Centreside',
    area: 'bells',
    latitude: -38.37,
    longitude: 144.281,
    swellDirection: 222,
    swellWindow: 68,
    offshoreDirection: 330,
    idealMinFeet: 4,
    idealMaxFeet: 10,
    idealPeriodMin: 11,
    exposure: 1.08,
    breakType: 'reef',
    tidePreference: 'either',
  },
  {
    id: 'bells-rincon',
    name: 'Bells · Rincon',
    area: 'bells',
    latitude: -38.37,
    longitude: 144.281,
    swellDirection: 220,
    swellWindow: 72,
    offshoreDirection: 330,
    idealMinFeet: 3,
    idealMaxFeet: 10,
    idealPeriodMin: 10,
    exposure: 1.02,
    breakType: 'reef',
    tidePreference: 'either',
  },
  {
    id: 'bells-bowl',
    name: 'Bells · The Bowl',
    area: 'bells',
    latitude: -38.37,
    longitude: 144.281,
    swellDirection: 220,
    swellWindow: 68,
    offshoreDirection: 330,
    idealMinFeet: 4,
    idealMaxFeet: 12,
    idealPeriodMin: 11,
    exposure: 1.08,
    breakType: 'reef',
    tidePreference: 'incoming',
  },
  {
    id: 'southside',
    name: 'Southside',
    area: 'bells',
    latitude: -38.37,
    longitude: 144.281,
    swellDirection: 210,
    swellWindow: 74,
    offshoreDirection: 20,
    idealMinFeet: 3,
    idealMaxFeet: 9,
    idealPeriodMin: 10,
    exposure: 0.98,
    breakType: 'reef',
    tidePreference: 'incoming',
  },
  {
    id: 'point-addis',
    name: 'Point Addis',
    area: 'anglesea',
    latitude: -38.394,
    longitude: 144.254,
    swellDirection: 220,
    swellWindow: 76,
    offshoreDirection: 330,
    idealMinFeet: 3,
    idealMaxFeet: 10,
    idealPeriodMin: 11,
    exposure: 0.82,
    breakType: 'reef',
    tidePreference: 'outgoing',
    caution: 'Experienced surfers: reef, cliff access and strong currents.',
  },
  {
    id: 'inside-addis',
    name: 'Inside Addis',
    area: 'anglesea',
    latitude: -38.394,
    longitude: 144.254,
    swellDirection: 215,
    swellWindow: 82,
    offshoreDirection: 330,
    idealMinFeet: 2,
    idealMaxFeet: 7,
    idealPeriodMin: 10,
    exposure: 0.7,
    breakType: 'reef',
    tidePreference: 'incoming',
    caution: 'Reef break with cliff access and strong currents.',
  },
  {
    id: 'guvvos',
    name: 'Guvvos',
    area: 'anglesea',
    latitude: -38.414,
    longitude: 144.2,
    swellDirection: 215,
    swellWindow: 82,
    offshoreDirection: 5,
    idealMinFeet: 3,
    idealMaxFeet: 9,
    idealPeriodMin: 10,
    exposure: 1.02,
    breakType: 'beach',
    tidePreference: 'either',
  },
  {
    id: 'anglesea',
    name: 'Anglesea',
    area: 'anglesea',
    latitude: -38.414,
    longitude: 144.185,
    swellDirection: 200,
    swellWindow: 92,
    offshoreDirection: 20,
    idealMinFeet: 1,
    idealMaxFeet: 5,
    idealPeriodMin: 9,
    exposure: 0.68,
    breakType: 'beach',
    tidePreference: 'incoming',
  },
  {
    id: 'point-roadknight',
    name: 'Point Roadknight',
    area: 'anglesea',
    latitude: -38.414,
    longitude: 144.185,
    swellDirection: 175,
    swellWindow: 112,
    offshoreDirection: 315,
    idealMinFeet: 1,
    idealMaxFeet: 3,
    idealPeriodMin: 8,
    exposure: 0.44,
    breakType: 'point',
    tidePreference: 'incoming',
  },
  {
    id: 'urquharts',
    name: 'Urquharts Bluff',
    area: 'anglesea',
    latitude: -38.436,
    longitude: 144.131,
    swellDirection: 210,
    swellWindow: 88,
    offshoreDirection: 345,
    idealMinFeet: 2,
    idealMaxFeet: 7,
    idealPeriodMin: 9,
    exposure: 0.9,
    breakType: 'beach',
    tidePreference: 'either',
    caution: 'Open beach: shifting banks, rocks and strong rips.',
  },
  {
    id: 'hut-gully',
    name: 'Hut Gully',
    area: 'anglesea',
    latitude: -38.46,
    longitude: 144.08,
    swellDirection: 220,
    swellWindow: 72,
    offshoreDirection: 340,
    idealMinFeet: 3,
    idealMaxFeet: 9,
    idealPeriodMin: 10,
    exposure: 1,
    breakType: 'reef',
    tidePreference: 'incoming',
  },
  {
    id: 'fairhaven',
    name: 'Fairhaven',
    area: 'anglesea',
    latitude: -38.46,
    longitude: 144.08,
    swellDirection: 205,
    swellWindow: 90,
    offshoreDirection: 5,
    idealMinFeet: 3,
    idealMaxFeet: 10,
    idealPeriodMin: 10,
    exposure: 1.08,
    breakType: 'beach',
    tidePreference: 'either',
    caution: 'Exposed beach: powerful surf and strong permanent rips.',
  },
  {
    id: 'moggs-creek',
    name: 'Moggs Creek',
    area: 'cathedral',
    latitude: -38.47,
    longitude: 144.06,
    swellDirection: 210,
    swellWindow: 86,
    offshoreDirection: 350,
    idealMinFeet: 3,
    idealMaxFeet: 9,
    idealPeriodMin: 10,
    exposure: 0.96,
    breakType: 'beach',
    tidePreference: 'either',
  },
  {
    id: 'boundary-road',
    name: 'Boundary Road',
    area: 'cathedral',
    latitude: -38.47,
    longitude: 144.06,
    swellDirection: 210,
    swellWindow: 82,
    offshoreDirection: 350,
    idealMinFeet: 3,
    idealMaxFeet: 9,
    idealPeriodMin: 10,
    exposure: 1,
    breakType: 'beach',
    tidePreference: 'either',
  },
  {
    id: 'cathedral-rock',
    name: 'Cathedral Rock',
    area: 'cathedral',
    latitude: -38.48,
    longitude: 144.035,
    swellDirection: 215,
    swellWindow: 66,
    offshoreDirection: 320,
    idealMinFeet: 4,
    idealMaxFeet: 12,
    idealPeriodMin: 11,
    exposure: 1.06,
    breakType: 'reef',
    tidePreference: 'outgoing',
    caution: 'Advanced reef break: heavy surf, rocks and difficult access.',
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
  const centre = (minimum + maximum) / 2
  const halfRange = (maximum - minimum) / 2
  if (value >= minimum && value <= maximum) {
    return 1 - (Math.abs(value - centre) / halfRange) * 0.18
  }
  if (value < minimum) return 0.82 * clamp(value / minimum)
  return 0.82 * clamp(1 - (value - maximum) / maximum)
}

const swellAngleQuality = (
  direction: number,
  idealDirection: number,
  swellWindow: number,
) => {
  const distance = directionDistance(direction, idealDirection)
  const standardDeviation = swellWindow / 2
  return Math.exp(-0.5 * (distance / standardDeviation) ** 2)
}

const windQuality = (
  direction: number,
  speed: number,
  offshoreDirection: number,
) => {
  if (speed < 3) return 0.9
  const distance = directionDistance(direction, offshoreDirection)
  const directionScore =
    distance <= 25
      ? 1
      : distance <= 65
        ? 1 - ((distance - 25) / 40) * 0.3
        : distance <= 110
          ? 0.7 - ((distance - 65) / 45) * 0.6
          : 0.05
  const speedScore =
    speed <= 13 ? 1 : speed <= 18 ? 0.82 : speed <= 25 ? 0.42 : 0.14
  return directionScore * speedScore
}

const cardinalDirection = (degrees: number) => {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW']
  return directions[Math.round(degrees / 45) % directions.length]
}

const scoreValue = (quality: number) => Math.round(clamp(quality) * 100)

const buildInsights = ({
  spot,
  period,
  swellDirection,
  swellAngleScore,
  windDirection,
  windSpeed,
  tideTrend,
}: {
  spot: SpotConfig
  period: number
  swellDirection: number
  swellAngleScore: number
  windDirection: number
  windSpeed: number
  tideTrend: ForecastPoint['tideTrend']
}) => {
  const swellAngle =
    swellAngleScore >= 0.8
      ? 'direct'
      : swellAngleScore >= 0.45
        ? 'angled'
        : 'partly shadowed'
  const periodEffect =
    period >= spot.idealPeriodMin + 3
      ? 'powerful sets, longer lulls and wider clean-up sets'
      : period >= spot.idealPeriodMin
        ? 'organised walls with fairly consistent push'
        : period >= spot.idealPeriodMin - 1.5
          ? 'moderate push with some less organised sets'
        : 'closer, less organised sets with less drive'
  const windDistance = directionDistance(windDirection, spot.offshoreDirection)
  const windEffect =
    windSpeed < 3
      ? 'Light wind may leave glassy faces.'
      : windDistance <= 45
        ? 'Offshore wind should groom the lines and hold faces open.'
        : windDistance <= 95
          ? 'Cross-offshore wind should keep some shape with light texture.'
          : 'Onshore wind is likely to add chop and soften the face.'
  const tideEffect =
    tideTrend === 'steady'
      ? 'A steady tide should keep the break character fairly stable.'
      : spot.breakType === 'beach'
        ? tideTrend === 'rising'
          ? 'The rising tide may add push but narrow the best sandbank window.'
          : 'The falling tide may make the banks faster and more defined.'
        : tideTrend === 'rising'
          ? 'More water should soften the ledge and make sections more forgiving.'
          : 'Less water may sharpen the take-off and speed up the sections.'

  return [
    `${cardinalDirection(swellDirection)} swell is ${swellAngle}: expect ${periodEffect}.`,
    windEffect,
    tideEffect,
  ]
}

export const ratingForScore = (score: number): Rating => {
  if (score >= 94) return 'epic'
  if (score >= 82) return 'excellent'
  if (score >= 68) return 'good'
  if (score >= 52) return 'fair'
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

  const swellFeet = swellHeight * 3.28084
  const swellAngleScore = swellAngleQuality(
    swellDirection,
    spot.swellDirection,
    spot.swellWindow,
  )
  const waveFeet =
    waveHeight *
    3.28084 *
    spot.exposure *
    (0.68 + swellAngleScore * 0.32)
  const breakingSizeScore = rangeScore(
    waveFeet,
    spot.idealMinFeet,
    spot.idealMaxFeet,
  )
  const localWindScore = windQuality(
    windDirection,
    windSpeed,
    spot.offshoreDirection,
  )
  const periodScore =
    period <= spot.idealPeriodMin
      ? clamp((period - 6) / (spot.idealPeriodMin - 6)) * 0.75
      : clamp(0.75 + ((period - spot.idealPeriodMin) / 4) * 0.25)

  const nextTide =
    marine.hourly.sea_level_height_msl[marineIndex + 1] ?? tide
  const tideDelta = nextTide - tide
  const tideTrend =
    tideDelta > 0.015 ? 'rising' : tideDelta < -0.015 ? 'falling' : 'steady'
  const preferredTrend =
    spot.tidePreference === 'incoming'
      ? 'rising'
      : spot.tidePreference === 'outgoing'
        ? 'falling'
        : 'either'
  const tideScore =
    preferredTrend === 'either'
      ? tideTrend === 'steady'
        ? 0.72
        : 0.84
      : tideTrend === preferredTrend
        ? 1
        : tideTrend === 'steady'
          ? 0.76
          : 0.48

  const groomingStart = Math.max(0, weatherIndex - 8)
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
  const groomingWeight = groomingValues.reduce(
    (total, _, index) => total + index + 1,
    0,
  )
  const groomingScore =
    groomingWeight > 0
      ? groomingValues.reduce(
          (total, value, index) => total + value * (index + 1),
          0,
        ) / groomingWeight
      : 0.5

  const breakdown: ScoreBreakdown = {
    swellAngle: scoreValue(swellAngleScore),
    breakingSize: scoreValue(breakingSizeScore),
    wind: scoreValue(localWindScore),
    period: scoreValue(periodScore),
    tide: scoreValue(tideScore),
    grooming: scoreValue(groomingScore),
  }
  const rawScore =
    swellAngleScore * 20 +
    breakingSizeScore * 20 +
    localWindScore * 25 +
    periodScore * 15 +
    tideScore * 10 +
    groomingScore * 10
  const penalty =
    (waveFeet > spot.idealMaxFeet * 1.35
      ? Math.min(15, (waveFeet / spot.idealMaxFeet - 1.35) * 18)
      : 0) +
    (windSpeed > 25 ? 8 : 0) +
    (period < 7 ? 8 : 0) +
    (swellAngleScore < 0.2 ? 6 : 0)
  const score = Math.round(clamp(rawScore - penalty, 0, 100))
  const insights = buildInsights({
    spot,
    period,
    swellDirection,
    swellAngleScore,
    windDirection,
    windSpeed,
    tideTrend,
  })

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
    breakdown,
    insights,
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
  responseCache: Map<string, Promise<ForecastResponses>>,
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

  const cacheKey = `${spot.latitude},${spot.longitude}`
  let responsePromise = responseCache.get(cacheKey)
  if (!responsePromise) {
    responsePromise = Promise.all([
      fetchJson<MarineResponse>(marineUrl, signal),
      fetchJson<WeatherResponse>(weatherUrl, signal),
    ])
    responseCache.set(cacheKey, responsePromise)
  }
  const [marine, weather] = await responsePromise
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
  const responseCache = new Map<string, Promise<ForecastResponses>>()
  const forecasts = await Promise.all(
    SPOTS.map((spot) => fetchSpotForecast(spot, responseCache, signal)),
  )
  return forecasts.sort((first, second) => second.best.score - first.best.score)
}
