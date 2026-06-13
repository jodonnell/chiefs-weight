import { useMemo, useState } from 'react'
import weightCsv from '../weight.csv?raw'
import './App.css'

type WeightEntry = {
  date: string
  weight: number
}

const dayMs = 24 * 60 * 60 * 1000

function parseCsvLine(line: string) {
  const cells: string[] = []
  let current = ''
  let inQuotes = false

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index]
    const nextChar = line[index + 1]

    if (char === '"' && nextChar === '"') {
      current += '"'
      index += 1
      continue
    }

    if (char === '"') {
      inQuotes = !inQuotes
      continue
    }

    if (char === ',' && !inQuotes) {
      cells.push(current)
      current = ''
      continue
    }

    current += char
  }

  cells.push(current)
  return cells
}

function parseWeightEntries(csv: string): WeightEntry[] {
  return csv
    .trim()
    .split(/\r?\n/)
    .slice(1)
    .map((line) => {
      const [dateTime, weight] = parseCsvLine(line)
      return {
        date: dateTime.slice(0, 10),
        weight: Number(weight),
      }
    })
    .filter((entry) => entry.date && Number.isFinite(entry.weight))
}

function averageByDay(entries: WeightEntry[]) {
  const totals = new Map<string, { weight: number; count: number }>()

  for (const entry of entries) {
    const existing = totals.get(entry.date) ?? { weight: 0, count: 0 }
    totals.set(entry.date, {
      weight: existing.weight + entry.weight,
      count: existing.count + 1,
    })
  }

  return [...totals.entries()]
    .map(([date, total]) => ({
      date,
      weight: total.weight / total.count,
    }))
    .sort((left, right) => left.date.localeCompare(right.date))
}

function dateToDayIndex(date: string) {
  return Date.parse(`${date}T00:00:00Z`) / dayMs
}

function createWeightPrediction(entries: WeightEntry[]) {
  const dailyEntries = averageByDay(entries)
  const exactWeights = new Map(dailyEntries.map((entry) => [entry.date, entry.weight]))
  const firstDate = dailyEntries[0]?.date ?? ''
  const latestDate = dailyEntries[dailyEntries.length - 1]?.date ?? ''

  const firstDay = dateToDayIndex(firstDate)
  const points = dailyEntries.map((entry) => ({
    x: dateToDayIndex(entry.date) - firstDay,
    y: entry.weight,
  }))

  const xMean = points.reduce((sum, point) => sum + point.x, 0) / points.length
  const yMean = points.reduce((sum, point) => sum + point.y, 0) / points.length

  const numerator = points.reduce((sum, point) => sum + (point.x - xMean) * (point.y - yMean), 0)
  const denominator = points.reduce((sum, point) => sum + (point.x - xMean) ** 2, 0)
  const slope = denominator === 0 ? 0 : numerator / denominator
  const intercept = yMean - slope * xMean

  return {
    firstDate,
    latestDate,
    recordedDays: dailyEntries.length,
    predict(date: string) {
      const exactWeight = exactWeights.get(date)

      if (exactWeight !== undefined) {
        return {
          weight: exactWeight,
          isRecorded: true,
        }
      }

      return {
        weight: intercept + slope * (dateToDayIndex(date) - firstDay),
        isRecorded: false,
      }
    },
  }
}

function formatWeight(weight: number) {
  return `${weight.toFixed(1)} lb`
}

function getTodayDate() {
  const today = new Date()
  const year = today.getFullYear()
  const month = String(today.getMonth() + 1).padStart(2, '0')
  const day = String(today.getDate()).padStart(2, '0')

  return `${year}-${month}-${day}`
}

const entries = parseWeightEntries(weightCsv)
const prediction = createWeightPrediction(entries)

function App() {
  const [selectedDate, setSelectedDate] = useState(getTodayDate)

  const result = useMemo(() => prediction.predict(selectedDate), [selectedDate])

  return (
    <main className="app">
      <section className="predictor">
        <div className="intro">
          <p className="eyebrow">Chief's weight predictor</p>
          <h1>Pick a day. Get a weight.</h1>
          <p className="summary">
            Built from {prediction.recordedDays.toLocaleString()} weigh-in days between{' '}
            <time dateTime={prediction.firstDate}>{prediction.firstDate}</time> and{' '}
            <time dateTime={prediction.latestDate}>{prediction.latestDate}</time>.
          </p>
        </div>

        <form className="control-panel">
          <label htmlFor="weight-date">Date</label>
          <input
            id="weight-date"
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
          />
        </form>

        <section className="result" aria-live="polite">
          <p>{result.isRecorded ? 'Recorded weight' : 'Predicted weight'}</p>
          <strong>{formatWeight(result.weight)}</strong>
          <span>
            for <time dateTime={selectedDate}>{selectedDate}</time>
          </span>
        </section>
      </section>
    </main>
  )
}

export default App
