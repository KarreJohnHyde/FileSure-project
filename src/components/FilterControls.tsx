import { clearBounds, hasBounds } from '../search/ranges'
import { useState, useRef, useEffect } from 'react'
import { SlidersHorizontal, X, MapPin, CircleDot, ArrowDownUp } from 'lucide-react'
import type { SearchParams } from '../hooks/useSearchParams'
import { ViewSwitch } from './Preferences'
import type { ReactNode } from 'react'

function narrow() {
  return matchMedia('(max-width: 40rem)').matches
}
interface ControlsProps {
  canClear: boolean
  params: SearchParams
  apply: (change: Partial<SearchParams>) => void
  children: (values: SearchParams, change: ControlsProps['apply'], mobile: boolean) => ReactNode
}

export function FilterControls({ params, apply, children, canClear }: ControlsProps) {
  const [mobile, setMobile] = useState(narrow)
  const dialog = useRef<HTMLDialogElement>(null)
  const [changes, setChanges] = useState<Partial<SearchParams>>({})
  const [expanded, setExpanded] = useState(false)
  const sortName = params.sort === 'name' ? 'A–Z' : params.sort === 'newest' ? 'Newest' : 'Oldest'
  const count = Number(Boolean(params.state)) + Number(Boolean(params.status))
  useEffect(() => {
    const width = matchMedia('(max-width: 40rem)')
    const sheet = dialog.current
    function resize() {
      sheet?.close()
      setExpanded(false)
      setMobile(width.matches)
    }
    const close = () => sheet?.close()
    width.addEventListener('change', resize)
    window.addEventListener('popstate', close)
    return () => {
      width.removeEventListener('change', resize)
      window.removeEventListener('popstate', close)
    }
  }, [])
  const controls = (
    <div className="filters">
      {children(
        mobile && expanded ? { ...params, ...changes } : params,
        mobile ? (change) => setChanges((c) => ({ ...c, ...change })) : apply,
        mobile,
      )}
      {!mobile && <ViewSwitch />}
    </div>
  )
  return (
    <>
      {mobile ? (
        <div className="phone-actions">
          <button
            type="button"
            className="open-filters"
            aria-haspopup="dialog"
            aria-expanded={expanded}
            onClick={() => {
              setChanges({})
              dialog.current?.showModal()
              setExpanded(true)
            }}
          >
            <SlidersHorizontal size={17} /> Filters &amp; sort {count > 0 && <span>({count})</span>}
          </button>
          <ViewSwitch />
          <dialog
            ref={dialog}
            className="sheet filter-sheet"
            aria-labelledby="filter-title"
            onClose={() => setExpanded(false)}
            onClick={(e) => {
              if (e.target === dialog.current) dialog.current.close()
            }}
          >
            <div className="sheet-body">
              <div className="sheet-heading">
                <h2 id="filter-title">Filters &amp; sort</h2>
                <button
                  type="button"
                  className="icon"
                  aria-label="Close filters"
                  onClick={() => dialog.current?.close()}
                >
                  <X />
                </button>
              </div>
              {controls}
              <div className="sheet-footer">
                <button
                  className="link-button"
                  type="button"
                  onClick={() => setChanges({ ...clearBounds, state: '', status: '', sort: 'relevance' })}
                >
                  Reset
                </button>
                <button
                  className="primary"
                  type="button"
                  onClick={() => {
                    dialog.current?.close()
                    apply(changes)
                  }}
                >
                  Apply filters
                </button>
              </div>
            </div>
          </dialog>
        </div>
      ) : (
        controls
      )}
      {(hasBounds(params) || params.state || params.status || params.sort !== 'relevance') && (
        <div className="chips" role="group" aria-label="Current filters">
          {params.state && (
            <button
              type="button"
              aria-label={params.state + ': remove state filter'}
              onClick={() => apply({ state: '' })}
            >
              <MapPin />
              {params.state}
              <X />
            </button>
          )}
          {params.status && (
            <button
              type="button"
              aria-label={params.status + ': remove status filter'}
              onClick={() => apply({ status: '' })}
            >
              <CircleDot />
              {params.status}
              <X />
            </button>
          )}
          {params.sort !== 'relevance' && (
            <button
              type="button"
              aria-label={sortName + ': reset sort'}
              onClick={() => apply({ sort: 'relevance' })}
            >
              <ArrowDownUp />
              {sortName}
              <X />
            </button>
          )}

          {mobile && count > 0 && canClear && (
            <button
              type="button"
              className="link-button"
              onClick={() => apply({ state: '', status: '', ...clearBounds })}
            >
              Clear filters
            </button>
          )}
        </div>
      )}
    </>
  )
}
