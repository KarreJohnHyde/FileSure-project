import { createContext, useContext, useState, type ReactNode } from 'react'
import type { Company } from '../search/types'
import { rupees } from '../search/ranges'
import { choose } from '../data/explore'
const Selection = createContext<{ items: Company[]; toggle: (c: Company) => void }>({
  items: [],
  toggle: () => {},
})
export function SelectionProvider({ children }: { children: ReactNode }) {
  const [items, set] = useState<Company[]>([])
  function toggle(c: Company) {
    set((prev) =>
      prev.some((i) => i.companyNumber === c.companyNumber)
        ? prev.filter((i) => i.companyNumber !== c.companyNumber)
        : choose(
            [...prev, c],
            [...prev, c].map((i) => i.companyNumber),
          ),
    )
  }
  return <Selection.Provider value={{ items, toggle }}>{children}</Selection.Provider>
}
export function CompareToggle({ company }: { company: Company }) {
  const { items, toggle } = useContext(Selection)
  const active = items.some((c) => c.companyNumber === company.companyNumber)
  return (
    <button
      type="button"
      className="pin"
      aria-label={'Compare ' + company.companyNumber}
      aria-pressed={active}
      disabled={!active && items.length >= 4}
      onClick={() => toggle(company)}
    >
      {active ? '✓ Pinned' : '+ Compare'}
    </button>
  )
}
export function Comparison({ records }: { records: readonly Company[] }) {
  const { items, toggle } = useContext(Selection)
  const [open, set] = useState(false)
  const available = records.filter((c) => !items.some((i) => c.companyNumber === i.companyNumber))
  return (
    <section className="report comparison">
      <button className="primary" id="compare-title" aria-expanded={open} onClick={() => set(!open)}>
        Compare companies
      </button>
      {open && (
        <>
          <p>Pin two to four companies by CIN. Pins stay when filters change.</p>
          <label>
            Company in current results
            <select
              id="compare-cin"
              value=""
              disabled={items.length >= 4}
              onChange={(e) => {
                const c = available.find((i) => i.companyNumber === e.target.value)
                if (c) toggle(c)
              }}
            >
              <option value="">{items.length === 4 ? 'Four pinned' : 'Choose a CIN'}</option>
              {available.map((c) => (
                <option key={c.companyNumber} value={c.companyNumber}>
                  {c.name} · {c.companyNumber}
                </option>
              ))}
            </select>
          </label>
        </>
      )}
      {(open || items.length > 0) && (
        <div className="pills">
          {items.map((c) => (
            <button key={c.companyNumber} aria-label={'Remove ' + c.companyNumber} onClick={() => toggle(c)}>
              {c.companyNumber} ×
            </button>
          ))}
        </div>
      )}
      {open && items.length >= 2 && (
        <div className="scroll-table" role="region" aria-label="Company comparison" tabIndex={0}>
          <table>
            <thead>
              <tr>
                <th>Company</th>
                {items.map((c) => (
                  <th key={c.companyNumber}>
                    {c.name}
                    <br />
                    {c.companyNumber}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(['state', 'status', 'incorporated', 'formerName', 'paidUpCapital'] as const).map((k, i) => (
                <tr key={k}>
                  <th>{['State', 'Status', 'Incorporated', 'Former name', 'Paid-up capital'][i]}</th>
                  {items.map((c) => (
                    <td key={c.companyNumber}>
                      {k === 'paidUpCapital' ? (
                        <>
                          {rupees(c.paidUpCapital)}
                          <span
                            className="rail"
                            style={{
                              width:
                                (100 * c.paidUpCapital) / Math.max(1, ...items.map((r) => r.paidUpCapital)) +
                                '%',
                            }}
                          />
                        </>
                      ) : (
                        c[k] || '—'
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

export function PinnedCompanies() {
  const { items, toggle } = useContext(Selection)
  if (!items.length) return null
  return (
    <aside className="pills" aria-label="Pinned companies">
      <a href="#insights">Compare in Insights ({items.length}/4)</a>
      {items.map((c) => (
        <button
          type="button"
          key={c.companyNumber}
          onClick={() => toggle(c)}
          aria-label={'Unpin ' + c.companyNumber}
        >
          {c.companyNumber} ×
        </button>
      ))}
    </aside>
  )
}
