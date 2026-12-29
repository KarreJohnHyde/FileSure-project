import { LinkedCharts, Distributions } from './LinkedCharts'
import { RangeFields, RangeChips } from './RangeFields'
import { Comparison } from './Selection'
import type { Analysis } from '../data/explore'
import { rangeError, clearBounds, rupees } from '../search/ranges'
import type { useSearchParams } from '../hooks/useSearchParams'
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

const percent = (part: number, whole: number) => `${(whole ? (100 * part) / whole : 0).toFixed(1)}%`

export default function InsightsPage({
  search: { params, select },
  browse,
  chart,
  onChart,
}: InsightsPageProps & { search: ReturnType<typeof useSearchParams> }) {
  const [snapshot, setSnapshot] = useState<{ data: Analysis; filters: SearchParams }>()
  const data = snapshot?.data
  const waiting = snapshot?.filters !== params
  const error = rangeError(params)
  const change = (patch: Partial<SearchParams>) => select({ ...params, ...patch })
  const reset = (
    <button
      className="link-button"
      onClick={() => change({ ...clearBounds, state: '', status: '', query: '', sort: 'relevance' })}
    >
      Reset all
    </button>
  )
  const [attempt, setAttempt] = useState(0)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const request = new AbortController()
    if (error) return
    loadInsights(request.signal, params).then(
      (insights) => {
        if (!request.signal.aborted) {
          setFailed(false)
          setSnapshot({ data: insights, filters: params })
        }
      },
      () => {
        if (!request.signal.aborted) setFailed(true)
      },
    )
    return () => request.abort()
  }, [attempt, params, error])

  const retry = useCallback(() => {
    setFailed(false)
    setAttempt((n) => n + 1)
  }, [])

  if (error)
    return (
      <div role="alert">
        {error} {reset}
      </div>
    )
  if (failed)
    return (
      <>
        <FailedToLoad title="The insights did not load" onRetry={retry} />
        {reset}
      </>
    )
  if (!data) return <Loading label="Loading insights" />

  const metrics = [
    ['Companies', data.total],
    ['States', data.states.length],
    ['Former names', data.former],
    ['Active', data.statuses.find(([s]) => s === 'Active')?.[1] ?? 0],
    ['Median capital', rupees(data.median)],
    ['Years', data.firstYear === data.lastYear ? String(data.firstYear) : data.firstYear + '–' + data.lastYear],
    ['Shared names', data.groups],
    ['Registered names', data.distinct],
  ] as const

  return (
    <div className="insights enter" aria-busy={waiting}>
      <div className="insight-heading">
        <div>
          <h1>Dataset insights</h1>
          <p>Explore fictional companies by registration, status and capital.</p>
        </div>
        <button
          className="link-button"
          onClick={() => {
            const target = document.getElementById('compare-title')
            if (target?.getAttribute('aria-expanded') === 'false') target.click()
            target?.focus()
          }}
        >
          Compare by CIN <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
      <section className="report scope">
        <div className="pills">
          <strong className="scope-count" role="status">
            {waiting ? 'Updating…' : plural(data.total, 'company', 'companies')}
          </strong>
          {reset}
          {params.query && <button onClick={() => change({ query: '' })}>{params.query} ×</button>}
          {params.state && <button onClick={() => change({ state: '' })}>{params.state} ×</button>}
          {params.status && <button onClick={() => change({ status: '' })}>{params.status} ×</button>}
          {data.total > 0 && (
            <button className="primary" disabled={waiting} onClick={() => browse(params)}>
              View matching companies
            </button>
          )}
        </div>
        <RangeFields
          key={JSON.stringify([params.yearFrom, params.yearTo, params.capitalMin, params.capitalMax])}
          value={params}
          change={change}
        />
        <RangeChips value={params} change={change} />
        {!data.total && <h2>No matching companies</h2>}
      </section>
      <div className="pills">
        <label>
          State{' '}
          <select id="state" value={params.state} onChange={(e) => change({ state: e.target.value })}>
            <option value="">All states</option>
            {data.scope.counts.map((r) => (
              <option key={r.name}>{r.name}</option>
            ))}
          </select>
        </label>
        <label>
          Status{' '}
          <select id="status" value={params.status} onChange={(e) => change({ status: e.target.value })}>
            <option value="">All statuses</option>
            {STATUSES.map((v) => (
              <option key={v}>{v}</option>
            ))}
          </select>
        </label>
      </div>
      {data.total > 0 && (
        <>
          <dl className="metrics">
            {metrics.map(([title, value]) => (
              <div key={title}>
                <dt>{title}</dt>
                <dd key={value} className="metric-value">
                  {typeof value === 'string' ? value : formatCount(value)}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
      {data.scope.size > 0 && <LinkedCharts data={data} p={params} change={change} />}
      {data.total > 0 && (
        <>
          <div className="report">
            <ChartTabs chart={chart} onChart={onChart} />
            <div
              key={chart}
              className="chart enter"
              role="tabpanel"
              id="chart"
              aria-labelledby={`chart-${chart}`}
            >
              <ChartPanel chart={chart} data={data} browse={(v) => browse({ ...params, ...v })} />
            </div>
          </div>
        </>
      )}
      {data.scope.size > 0 && <StatesByStatus data={data} params={params} change={change} />}
      {data.total > 0 && <Distributions data={data} p={params} change={change} />}
      <Comparison records={data.records} />

      {data.total > 0 && (
        <aside className="report compare-note">
          <h2>Why a name can return several results</h2>
          <p>
            {formatCount(data.shared)} companies share one of {formatCount(data.groups)} registered names.
            Compare their company numbers, state and incorporation dates before choosing one.
          </p>
        </aside>
      )}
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
            Half of the companies have less than {formatCapital(data.median)}. Paid-up capital is what the
            owners put in. It is not a market value.
          </p>
          <Columns
            series={data.capital}
            total={data.total}
            first="Capital in rupees"
            one="company"
            many="companies"
          />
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
            {formatCount(data.distinct - data.groups)} of {formatCount(data.distinct)} registered names belong
            to one company. The rest need the company number to tell them apart.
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

function StatesByStatus({ data, params, change }: { data: Analysis; params: SearchParams; change: Browse }) {
  const most = Math.max(1, ...data.scope.counts.flatMap((c) => c.values))
  return (
    <section className="report" aria-labelledby="cross-title">
      <h2 id="cross-title">State and status together</h2>
      <p>A stronger colour means more companies. Select a number to filter the register.</p>
      {params.state && params.status && (
        <button className="summary" onClick={() => change({ status: '', state: '' })}>
          {data.total} {params.status.toLowerCase()} companies in {params.state}
        </button>
      )}
      <table className="cross heat">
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
          {data.scope.counts.map(({ name: state, values }) => (
            <tr key={state}>
              <th scope="row">{state}</th>
              {values.map((count, i) => {
                const status = STATUSES[i]!
                const pressed = state === params.state && status === params.status
                return (
                  <td key={status}>
                    <button
                      type="button"
                      disabled={count === 0 && !pressed}
                      title={state + ' · ' + status + ' · ' + count + ' · ' + percent(count, data.scope.size)}
                      aria-pressed={pressed}
                      aria-label={`${plural(count, 'company', 'companies')} in ${state}, ${status}`}
                      style={{ '--heat': `${Math.round((45 * count) / most)}%` } as CSSProperties}
                      onClick={() => change(pressed ? { state: '', status: '' } : { state, status })}
                    >
                      {formatCount(count)}
                    </button>
                  </td>
                )
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
