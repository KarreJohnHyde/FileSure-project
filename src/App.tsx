import './explorer.css'
import { hasBounds, rangeError, clearBounds } from './search/ranges'
import { PinnedCompanies, SelectionProvider } from './components/Selection'
import { RangeChips } from './components/RangeFields'
import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Building2, History, MapPin } from 'lucide-react'
import { ApiDirectory } from './components/ApiDirectory'
import { Examples } from './components/Examples'
import { REPOSITORY } from './components/links'
import { FailedToLoad, Loading } from './components/LoadStates'
import { LayoutContext, useLayoutChoice } from './components/Preferences'
import { SearchBox } from './components/SearchBox'
import { SearchResults } from './components/SearchResults'
import { TopBar } from './components/TopBar'
import { apiEnabled } from './data/client'
import type { ParsedCompanies } from './data/validateCompanies'
import { useCompanies } from './hooks/useCompanies'
import { useSearchParams, type SearchParams } from './hooks/useSearchParams'
import { MAX_QUERY_LENGTH } from './search/parseQuery'
import { createRelatedLookup } from './search/related'
import { createSearchEngine } from './search/searchEngine'
import type { Chart } from './components/Insights'

const InsightsPage = lazy(() => import('./components/Insights'))

const onInsights = () => window.location.hash === '#insights'

function goToBrowse() {
  const target = document.getElementById('browse') ?? document.getElementById('results')
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  target?.focus({ preventScroll: true })
  target?.scrollIntoView({ behavior: still ? 'auto' : 'smooth' })
}

export function App() {
  const search = useSearchParams()
  const { params, update, goTo } = search
  const preferences = useLayoutChoice()
  const about = useRef<HTMLDialogElement>(null)
  const [insights, setInsights] = useState(onInsights)
  // Kept here so that Back from a list returns to the chart it came from.
  const [chart, setChart] = useState<Chart>('statuses')

  useEffect(() => {
    const sync = () => setInsights(onInsights())
    const route = () => {
      sync()
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', route)
    // Back from a filtered list to Insights fires popstate without hashchange.
    window.addEventListener('popstate', sync)
    return () => {
      window.removeEventListener('hashchange', route)
      window.removeEventListener('popstate', sync)
    }
  }, [])

  useEffect(() => {
    if (insights) document.getElementById('insights')?.focus({ preventScroll: true })
    document.title = (insights ? 'Dataset insights' : 'Company search') + ' | FileSure'
  }, [insights])

  // Removing a chip or picking an example takes the pressed control away. Without
  // this, the next Tab would start again from the top of the page.
  const answered = useRef(params)
  useEffect(() => {
    if (answered.current === params) return
    answered.current = params
    if (document.activeElement === document.body) {
      document.getElementById('results')?.focus({ preventScroll: true })
    }
  }, [params])

  function browse(target: Partial<SearchParams>) {
    goTo(target)
    setInsights(false)
    window.scrollTo({ top: 0, behavior: 'instant' })
  }

  function home() {
    if (
      insights ||
      hasBounds(params) ||
      params.query ||
      params.state ||
      params.status ||
      params.sort !== 'relevance'
    )
      browse({})
    else window.scrollTo(0, 0)
    requestAnimationFrame(() => document.getElementById('search')?.focus({ preventScroll: true }))
  }

  const typedLength = params.query.trim().length
  const initial = !hasBounds(params) && !params.query && !params.state && !params.status

  return (
    <LayoutContext.Provider value={preferences}>
      <SelectionProvider>
        <a className="skip-link" href={insights ? '#insights' : '#results'}>
          Skip to {insights ? 'insights' : 'results'}
        </a>
        <TopBar insights={insights} home={home} about={about} />

        {insights ? (
          <main className="wrap" id="insights" tabIndex={-1}>
            <Suspense fallback={<Loading label="Loading insights" />}>
              <InsightsPage search={search} browse={browse} chart={chart} onChart={setChart} />
            </Suspense>
          </main>
        ) : (
          <main className="wrap">
            <div className="hero" data-initial={initial}>
              <div className="art" aria-hidden="true" />
              <div className="intro">
                <h1>
                  Find the right company<span>.</span>
                </h1>
                <p>Search by company name, former name or identification number (CIN).</p>
              </div>
              <SearchBox value={params.query} onChange={(query) => update({ query })} />
              {initial && (
                <div className="samples">
                  <Examples onPick={(query) => goTo({ query })} />
                </div>
              )}
              <div className="register-meta">
                <span>
                  <Building2 aria-hidden="true" />
                  600 fictional companies
                </span>
                <span>
                  <MapPin aria-hidden="true" />
                  10 states
                </span>
                <span>
                  <History aria-hidden="true" />
                  90 former names
                </span>
                {initial && (
                  <button type="button" className="link-button" onClick={goToBrowse}>
                    Browse by state or status
                  </button>
                )}
              </div>
            </div>
            <section id="results" className="results" aria-label="Companies" tabIndex={-1}>
              <PinnedCompanies />
              <RangeChips value={params} change={update} />
              {rangeError(params) ? (
                <div role="alert" className="message">
                  <h2>Check the range</h2>
                  <p>{rangeError(params)}</p>
                  <button type="button" className="link-button" onClick={() => update(clearBounds)}>
                    Clear ranges
                  </button>
                </div>
              ) : typedLength > MAX_QUERY_LENGTH ? (
                <div role="alert" className="message">
                  <h2>That is too long to be a company name</h2>
                  <p>You entered {typedLength.toLocaleString('en-US')} characters.</p>
                  <p>Keep your search within {MAX_QUERY_LENGTH} characters.</p>
                  <button
                    type="button"
                    className="link-button"
                    onClick={() => {
                      update({ query: '' })
                      document.getElementById('search')?.focus()
                    }}
                  >
                    Clear search
                  </button>
                </div>
              ) : apiEnabled ? (
                <ApiDirectory search={search} />
              ) : (
                <StaticDirectory search={search} />
              )}
            </section>
          </main>
        )}

        <footer className="foot">
          <div className="wrap">
            <p>
              <strong>Take-home project for FileSure, not an official register.</strong> Every company here is
              made up.
            </p>
            <nav aria-label="Footer">
              <button type="button" onClick={() => about.current?.showModal()}>
                About this project
              </button>
              <a href={`${REPOSITORY}/blob/main/docs/ACCESSIBILITY.md`}>Accessibility</a>
              <a href={REPOSITORY}>Source code</a>
            </nav>
          </div>
        </footer>
      </SelectionProvider>
    </LayoutContext.Provider>
  )
}

function StaticDirectory({ search }: { search: ReturnType<typeof useSearchParams> }) {
  const { state, retry } = useCompanies()
  if (state.status === 'loading') return <Loading />
  if (state.status === 'failed') return <FailedToLoad onRetry={retry} />
  return <Directory data={state.data} search={search} />
}

interface DirectoryProps {
  data: ParsedCompanies
  search: ReturnType<typeof useSearchParams>
}

/** Builds the search index once per loaded list, then answers each change of the search. */
function Directory({ data, search: { params, update, goTo } }: DirectoryProps) {
  const engine = useMemo(() => createSearchEngine(data.companies), [data])
  const findRelated = useMemo(() => createRelatedLookup(data.companies), [data])
  const response = useMemo(() => engine.search(params), [engine, params])

  return (
    <SearchResults
      params={params}
      response={response}
      findRelated={findRelated}
      unreadableRows={data.issues.length}
      onChange={update}
      onGoTo={goTo}
    />
  )
}
