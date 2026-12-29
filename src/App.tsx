import { FileCheck2 } from 'lucide-react'
import { ApiDirectory } from './components/ApiDirectory'
import { apiEnabled } from './data/client'
import { MAX_QUERY_LENGTH } from './search/parseQuery'
import { useMemo } from 'react'
import { Examples } from './components/Examples'
import { FailedToLoad, Loading } from './components/LoadStates'
import { SearchBox } from './components/SearchBox'
import { SearchResults } from './components/SearchResults'
import type { ParsedCompanies } from './data/validateCompanies'
import { useCompanies } from './hooks/useCompanies'
import { useSearchParams } from './hooks/useSearchParams'
import { createRelatedLookup } from './search/related'
import { createSearchEngine } from './search/searchEngine'

export function App() {
  const search = useSearchParams()
  const { params, update, goTo } = search

  return (
    <>
      <a className="skip-link" href="#results">
        Skip to results
      </a>
      <header className="top">
        <div className="wrap top__inner">
          <span className="top__brand">
            <FileCheck2 aria-hidden="true" />
            FileSure
          </span>
          <span className="top__note">Fictional companies for this demo</span>
        </div>
      </header>

      <main className="wrap">
        <div className="intro">
          <h1>Find the right company</h1>
          <p>Search by current or former name, or enter a company number.</p>
        </div>
        <SearchBox value={params.query} onChange={(query) => update({ query })} />
        {params.query === '' && !params.state && !params.status && (
          <Examples onPick={(query) => goTo({ query })} />
        )}
        <section id="results" className="results" aria-label="Companies" tabIndex={-1}>
          {apiEnabled && params.query.length > MAX_QUERY_LENGTH ? (
            <div role="alert" className="message">
              <h2>Shorten your search</h2>
              <p>Enter up to {MAX_QUERY_LENGTH} characters.</p>
              <button type="button" className="link-button" onClick={() => update({ query: '' })}>
                Clear search
              </button>
            </div>
          ) : apiEnabled ? (
            <ApiDirectory key={JSON.stringify(params)} search={search} />
          ) : (
            <StaticDirectory search={search} />
          )}
        </section>
      </main>

      <footer className="foot">
        <div className="wrap">
          Take-home project for FileSure, not an official register. Every company here is made up.{' '}
          <a href="https://github.com/KarreJohnHyde/FileSure-project">Source code</a>
        </div>
      </footer>
    </>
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
