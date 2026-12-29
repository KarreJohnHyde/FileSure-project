import { useCallback, useEffect, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { loadInsights } from '../data/client'
import type { Insights } from '../data/insights'
import type { SearchParams } from '../hooks/useSearchParams'
import { STATUSES } from '../search/types'
import { formatCapital, formatCount, plural } from '../utils/format'
import { FailedToLoad, Loading } from './LoadStates'
import { segments } from './Preferences'

const CHARTS = {
  statuses: 'Status',
  states: 'States',
  years: 'Years',
  capital: 'Capital',
  sharing: 'Names',
} as const
export type Chart = keyof typeof CHARTS
const ORDER = Object.keys(CHARTS) as Chart[]

type Browse = (change: Partial<SearchParams>) => void
type Series = Insights['states']

interface InsightsPageProps {
  browse: Browse
  chart: Chart
  onChart: (chart: Chart) => void
}

/** Where a long status may break on a phone. \u00AD shows a hyphen only if it breaks there. */
const BREAKS: Partial<Record<string, string>> = {
  Amalgamated: 'Amalga\u00ADmated',
  'Under Liquidation': 'Under Liqui\u00ADdation',
}

const percent = (part: number, whole: number) => `${((100 * part) / whole).toFixed(1)}%`

export default function InsightsPage({ browse, chart, onChart }: InsightsPageProps) {
  const [data, setData] = useState<Insights>()
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const request = new AbortController()
    loadInsights(request.signal).then(
      (insights) => {
        if (!request.signal.aborted) setData(insights)
      },
      () => {
        if (!request.signal.aborted) setFailed(true)
      },
    )
    return () => request.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setFailed(false)
    setAttempt((n) => n + 1)
  }, [])

  if (failed) return <FailedToLoad title="The insights did not load" onRetry={retry} />
  if (!data) return <Loading label="Loading insights" />

  const metrics = [
    ['Companies', data.total],
    ['States', data.states.length],
    ['Former names', data.former],
    ['Registered names', data.distinct],
  ] as const

  return (
    <div className="insights enter">
      <div className="insight-heading">
        <div>
          <h1>Dataset insights</h1>
          <p>What is in the list of {formatCount(data.total)} made-up companies.</p>
        </div>
        <button type="button" className="primary" onClick={() => browse({})}>
          Browse companies <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      <dl className="metrics">
        {metrics.map(([title, value]) => (
          <div key={title}>
            <dt>{title}</dt>
            <dd>{formatCount(value)}</dd>
          </div>
        ))}
      </dl>

      <div className="report">
        <ChartTabs chart={chart} onChart={onChart} />
        <div key={chart} className="chart enter" role="tabpanel" id="chart" aria-labelledby={`chart-${chart}`}>
          <ChartPanel chart={chart} data={data} browse={browse} />
        </div>
      </div>

      <StatesByStatus data={data} browse={browse} />

      <aside className="report compare-note">
        <h2>Why a name can return several results</h2>
        <p>
          {formatCount(data.shared)} companies share one of {formatCount(data.groups)} registered names. Compare their
          company numbers, state and incorporation dates before choosing one.
        </p>
      </aside>
    </div>
  )
}

function ChartTabs({ chart, onChart }: Omit<InsightsPageProps, 'browse'>) {
  const at = ORDER.indexOf(chart)

  function onKeyDown(event: KeyboardEvent<HTMLDivElement>) {
    const last = ORDER.length - 1
    const next = {
      ArrowRight: at === last ? 0 : at + 1,
      ArrowLeft: at === 0 ? last : at - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (next === undefined) return
    event.preventDefault()
    onChart(ORDER[next]!)
    event.currentTarget.querySelectorAll<HTMLElement>('[role=tab]')[next]?.focus()
  }

  return (
    <div
      className="segments chart-tabs"
      role="tablist"
      aria-label="Chart"
      style={segments(ORDER.length, at)}
      onKeyDown={onKeyDown}
    >
      {ORDER.map((name) => (
        <button
          key={name}
          type="button"
          role="tab"
          id={`chart-${name}`}
          aria-selected={name === chart}
          aria-controls="chart"
          tabIndex={name === chart ? 0 : -1}
          onClick={() => onChart(name)}
        >
          {CHARTS[name]}
        </button>
      ))}
    </div>
  )
}

function ChartPanel({ chart, data, browse }: { chart: Chart; data: Insights; browse: Browse }) {
  switch (chart) {
    case 'statuses':
      return (
        <>
          <h2>Companies by status</h2>
          <p>Select a row to see those companies.</p>
          <Bars series={data.statuses} total={data.total} onPick={(status) => browse({ status })} />
        </>
      )
    case 'states':
      return (
        <>
          <h2>Companies by registered state</h2>
          <p>Select a row to see those companies.</p>
          <Bars series={data.states} total={data.total} onPick={(state) => browse({ state })} />
        </>
      )
    case 'years':
      return (
        <>
          <h2>Companies by year of incorporation</h2>
          <p>Counted in five-year periods.</p>
          <Columns series={data.years} total={data.total} first="Period" one="company" many="companies" />
        </>
      )
    case 'capital':
      return (
        <>
          <h2>Companies by paid-up capital</h2>
          <p>
            Half of the companies have less than {formatCapital(data.median)}. Paid-up capital is what the owners put
            in. It is not a market value.
          </p>
          <Columns series={data.capital} total={data.total} first="Capital in rupees" one="company" many="companies" />
          <h3>Middle value for each status</h3>
          <dl className="medians">
            {data.medians.map(([status, value]) => (
              <div key={status}>
                <dt>{status}</dt>
                <dd>{formatCapital(value)}</dd>
              </div>
            ))}
          </dl>
        </>
      )
    case 'sharing':
      return (
        <>
          <h2>How many companies use the same name</h2>
          <p>
            {formatCount(data.distinct - data.groups)} of {formatCount(data.distinct)} registered names belong to one
            company. The rest need the company number to tell them apart.
          </p>
          <Columns
            series={data.sharing.map(([n, names]) => [plural(Number(n), 'company', 'companies'), names])}
            total={data.distinct}
            first="Name used by"
            one="name"
            many="names"
          />
        </>
      )
  }
}

interface BarsProps {
  series: Series
  total: number
  onPick: (label: string) => void
}

function Bars({ series, total, onPick }: BarsProps) {
  const most = Math.max(...series.map(([, count]) => count))
  return (
    <ul>
      {series.map(([label, count]) => (
        <li key={label}>
          <button type="button" className="chart-row" onClick={() => onPick(label)}>
            <span>{label}</span>
            <span className="track" aria-hidden="true">
              <span style={{ width: `${(100 * count) / most}%` }} />
            </span>
            <strong>{formatCount(count)}</strong>
            <span>{percent(count, total)}</span>
            <ArrowUpRight size={17} aria-hidden="true" />
          </button>
        </li>
      ))}
    </ul>
  )
}

interface ColumnsProps {
  series: Series
  total: number
  /** Heading of the label column in the table */
  first: string
  one: string
  many: string
}

/** For groups with a natural order. The table says the same without a pointer. */
function Columns({ series, total, first, one, many }: ColumnsProps) {
  const most = Math.max(...series.map(([, count]) => count))
  return (
    <>
      <div className="bars" aria-hidden="true" style={{ '--n': series.length } as CSSProperties}>
        {series.map(([label, count]) => (
          <div key={label} className="bar">
            <div className="bar__plot">
              <span className="bar__count">{formatCount(count)}</span>
              <span className="bar__fill" style={{ height: `${(100 * count) / most}%` }} />
            </div>
            <span className="bar__label">{label}</span>
            <span className="bar__tip">
              <strong>{label}</strong>
              {plural(count, one, many)}, {percent(count, total)}
            </span>
          </div>
        ))}
      </div>
      <details className="as-table">
        <summary>Show as a table</summary>
        <table>
          <thead>
            <tr>
              <th scope="col">{first}</th>
              <th scope="col">{many.replace(/^./, (c) => c.toUpperCase())}</th>
              <th scope="col">Share</th>
            </tr>
          </thead>
          <tbody>
            {series.map(([label, count]) => (
              <tr key={label}>
                <th scope="row">{label}</th>
                <td>{formatCount(count)}</td>
                <td>{percent(count, total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </>
  )
}

function StatesByStatus({ data, browse }: { data: Insights; browse: Browse }) {
  const most = Math.max(...data.cross.map(([, , count]) => count))
  return (
    <section className="report" aria-labelledby="cross-title">
      <h2 id="cross-title">State and status together</h2>
      <p>A stronger colour means more companies. Select a number to see them.</p>
      <table className="cross">
        <thead>
          <tr>
            <th scope="col">State</th>
            {STATUSES.map((status) => (
              <th key={status} scope="col" aria-label={status}>
                {BREAKS[status] ?? status}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.states.map(([state]) => (
            <tr key={state}>
              <th scope="row">{state}</th>
              {data.cross
                .filter(([name]) => name === state)
                .map(([, status, count]) => (
                  <td key={status}>
                    <button
                      type="button"
                      disabled={count === 0}
                      aria-label={`${plural(count, 'company', 'companies')} in ${state}, ${status}`}
                      style={{ '--heat': `${Math.round((45 * count) / most)}%` } as CSSProperties}
                      onClick={() => browse({ state, status })}
                    >
                      {formatCount(count)}
                    </button>
                  </td>
                ))}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
