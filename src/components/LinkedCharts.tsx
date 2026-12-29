import { useState } from 'react'
import { PieChart, Pie, Cell } from 'recharts'
import { percent, type Analysis } from '../data/explore'
import { rupees } from '../search/ranges'
import type { SearchParams } from '../hooks/useSearchParams'
import { STATUSES } from '../search/types'
type Props = { data: Analysis; p: SearchParams; change: (v: Partial<SearchParams>) => void }
const colors = ['#137664', '#925106', '#bb3958', '#6559ca']
export function LinkedCharts({ data, p, change }: Props) {
  const [hovered, setHovered] = useState('')
  const [share, setShare] = useState(false)
  const [stack, setStack] = useState(false)
  const [alpha, setAlpha] = useState(false)
  const scope = data.scope
  const selected = scope.counts.find((c) => c.name === p.state)
  const totals = scope.totals.map((t, i) => ({ ...t, count: selected ? selected.values[i]! : t.count }))
  const size = selected?.total ?? scope.size
  const counts =
    stack || !p.status
      ? scope.counts
      : scope.counts
          .map((c) => ({ ...c, total: c.values[STATUSES.findIndex((s) => s === p.status)] ?? 0 }))
          .sort((a, b) => b.total - a.total)
  const denominator =
    stack || !p.status ? scope.size : (scope.totals.find((t) => t.label === p.status)?.count ?? 0)
  const rows = alpha ? [...counts].sort((a, b) => a.name.localeCompare(b.name)) : counts
  const top = Math.max(1, ...counts.map((c) => c.total))
  return (
    <section className="report coordinated">
      <h2>Filter by status and state</h2>
      <p>
        Status shares use {p.state || 'all states'}. State bars show{' '}
        {stack ? 'all statuses' : p.status || 'all statuses'}. Select again to clear.
      </p>
      <div className="pills">
        <button aria-pressed={share} onClick={() => setShare(!share)}>
          Percentages
        </button>
        <button aria-pressed={alpha} onClick={() => setAlpha(!alpha)}>
          A–Z
        </button>
        <button aria-pressed={stack} onClick={() => setStack(!stack)}>
          Stack by status
        </button>
      </div>
      <div className="channels">
        <div>
          <div className="wheel" role="group" aria-label="Status distribution">
            <PieChart width={176} height={176} accessibilityLayer={false}>
              <Pie
                rootTabIndex={-1}
                onMouseEnter={(_, i) => setHovered(totals[i]?.label || '')}
                onMouseLeave={() => setHovered('')}
                data={totals}
                dataKey="count"
                nameKey="label"
                innerRadius={60}
                outerRadius={83}
                isAnimationActive={false}
              >
                {totals.map(({ label }, i) => (
                  <Cell
                    key={label}
                    fill={colors[i]!}
                    opacity={!p.status || p.status === label ? 1 : 0.28}
                    onClick={() => change({ status: p.status === label ? '' : label })}
                  />
                ))}
              </Pie>
            </PieChart>
            <b>{size}</b>
          </div>
          {totals.map(({ label, count }, i) => (
            <button
              key={label}
              className="ring-key"
              data-hovered={hovered === label}
              data-slice=""
              aria-pressed={label === p.status}
              disabled={!count && p.status !== label}
              onClick={() => change({ status: p.status === label ? '' : label })}
            >
              <i style={{ background: colors[i] }} />
              {label}
              <b>{share ? percent(count, size) : count}</b>
              <span className="viz-tip">
                {label} · {count} · {percent(count, size)}
              </span>
            </button>
          ))}
        </div>
        <div>
          {rows.map(({ name, total, values }) => (
            <div key={name}>
              <button
                data-region=""
                aria-pressed={p.state === name}
                disabled={!total && p.state !== name}
                onClick={() => change({ state: name === p.state ? '' : name })}
              >
                {name}
                <span
                  className="track"
                  style={{ width: (100 * total) / (stack && share ? Math.max(total, 1) : top) + '%' }}
                >
                  {stack
                    ? values.map((n, i) => (
                        <i key={i} style={{ width: percent(n, total), background: colors[i] }} />
                      ))
                    : null}
                </span>
                <b>{share ? percent(total, denominator) : total}</b>
                <span className="viz-tip">
                  {name} · {total} · {percent(total, denominator)}
                  {stack && values.map((n, i) => ' · ' + STATUSES[i] + ' ' + n)}
                </span>
              </button>
              {stack && (
                <div className="segments-list">
                  {values.map((n, i) => {
                    const status = STATUSES[i]!
                    const picked = p.state === name && p.status === status
                    return (
                      <button
                        key={status}
                        aria-label={name + ' ' + status + ' · ' + n}
                        title={name + ' · ' + status + ' · ' + n}
                        disabled={!n}
                        aria-pressed={picked}
                        onClick={() => change(picked ? { state: '', status: '' } : { state: name, status })}
                      >
                        <i style={{ background: colors[i] }} />
                        {share ? percent(n, total) : n}
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
      <details>
        <summary>State and status percentages</summary>
        <div className="scroll-table" tabIndex={0} role="region" aria-label="Distribution tables">
          <table>
            <caption>Statuses in {p.state || 'all states'}</caption>
            <thead>
              <tr>
                <th>Status</th>
                <th>Count</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {totals.map(({ label, count }) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{count}</td>
                  <td>{percent(count, size)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <table>
            <caption>States · {stack ? 'all statuses' : p.status || 'all statuses'}</caption>
            <thead>
              <tr>
                <th>State</th>
                <th>Count</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ name, total }) => (
                <tr key={name}>
                  <th scope="row">{name}</th>
                  <td>{total}</td>
                  <td>{percent(total, denominator)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </section>
  )
}
export function Distributions({ data, p, change }: Props) {
  const max = Math.max(1, ...data.annual.map((r) => r[1]))
  return (
    <section className="report distribution">
      <h2>Incorporations by year</h2>
      <p>Choose a year to narrow the results. These counts include every status.</p>
      <div className="timeline">
        {data.annual.map(([year, n]) => (
          <button
            key={year}
            aria-pressed={p.yearFrom === String(year) && p.yearTo === String(year)}
            onClick={() =>
              change(
                p.yearFrom === String(year) && p.yearTo === String(year)
                  ? { yearFrom: '', yearTo: '' }
                  : { yearFrom: String(year), yearTo: String(year) },
              )
            }
            aria-label={year + ', ' + n + ' companies'}
          >
            <span style={{ height: (100 * n) / max + '%' }} />
            <span className="viz-tip">
              {year} · {n} · {percent(n, data.total)}
            </span>
          </button>
        ))}
      </div>
      <div className="ends">
        <span>{data.firstYear}</span>
        <span>{data.lastYear}</span>
      </div>
      <details>
        <summary>Annual counts</summary>
        <div className="pills">
          {data.annual.map(([year, count]) => (
            <button key={year} onClick={() => change({ yearFrom: String(year), yearTo: String(year) })}>
              {year} · {count}
            </button>
          ))}
        </div>
      </details>
      <h2>Paid-up capital (INR)</h2>
      <p>
        {data.total} companies · {rupees(data.min!)} to {rupees(data.max!)}
      </p>
      <p>
        Median {rupees(data.median)} · Mean {rupees(data.mean!)} · Middle 50% {rupees(data.q1!)}–
        {rupees(data.q3!)}
      </p>
      <details>
        <summary>Exact amounts in rupees</summary>
        <p>
          {data.records
            .map((c) => c.paidUpCapital)
            .sort((a, b) => a - b)
            .map((n) => n.toLocaleString('en-IN'))
            .join(' · ')}
        </p>
      </details>{' '}
      {data.bands.map(({ label, count, filter }) => (
        <button
          key={label}
          className="band-pick"
          disabled={!count}
          aria-pressed={p.capitalMin === filter.capitalMin && p.capitalMax === filter.capitalMax}
          onClick={() =>
            change(
              p.capitalMin === filter.capitalMin && p.capitalMax === filter.capitalMax
                ? { capitalMin: '', capitalMax: '' }
                : filter,
            )
          }
        >
          {label}
          <span className="viz-tip">
            {label} · {count} · {percent(count, data.total)}
          </span>
          <span className="track" style={{ width: percent(count, data.total) }} />
          <b>
            {count} · {percent(count, data.total)}
          </b>
        </button>
      ))}
    </section>
  )
}
