import { useState } from 'react'
import { rangeKeys, rangeError, rangeLabels, type Bounds } from '../search/ranges'
type Props = { value: Bounds; change: (bounds: Bounds) => void }
export function RangeChips({ value, change }: Props) {
  const { year, capital } = rangeLabels(value)
  if (!year && !capital) return null
  return (
    <div className="pills">
      {year && (
        <button aria-label="Remove year range" onClick={() => change({ yearFrom: '', yearTo: '' })}>
          {year} ×
        </button>
      )}
      {capital && (
        <button aria-label="Remove capital range" onClick={() => change({ capitalMin: '', capitalMax: '' })}>
          {capital} ×
        </button>
      )}
    </div>
  )
}
export function RangeFields({ value, change }: Props) {
  const [error, set] = useState<string | null>(null)
  return (
    <form
      className="bounds"
      onSubmit={(event) => {
        event.preventDefault()
        const fields = new FormData(event.currentTarget)
        const next = Object.fromEntries(rangeKeys.map((k) => [k, String(fields.get(k)).trim()]))
        const problem = rangeError(next)
        set(problem)
        if (!problem) change(next)
      }}
    >
      {rangeKeys.map((k, i) => (
        <label key={k}>
          {['From year', 'Through year', 'Min capital (₹)', 'Max capital (₹)'][i]}
          <input inputMode="numeric" id={k} name={k} defaultValue={value[k]} placeholder="Any" />
        </label>
      ))}
      <button className="primary">Apply ranges</button>
      {error && <span role="alert">{error}</span>}
    </form>
  )
}
