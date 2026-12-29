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

import { lazy, Suspense, useEffect, useState } from 'react'
import { TopBar } from './components/TopBar'
import { LayoutContext, useLayoutChoice } from './components/Preferences'
import { Building2, MapPin, History } from 'lucide-react'
const InsightsPage=lazy(()=>import('./components/Insights'))

export function App() {
  const search=useSearchParams()
  const {params,update,goTo}=search
  const preferences=useLayoutChoice()
  const [insights,setInsights]=useState(()=>location.hash==='#insights')
  useEffect(()=>{
    const sync=()=>setInsights(location.hash==='#insights')
    function route(){
      sync()
      window.scrollTo(0,0)
    }
    window.addEventListener('hashchange',route)
    // Back from a filtered list to Insights fires popstate without hashchange.
    window.addEventListener('popstate',sync)
    return ()=>{
      window.removeEventListener('hashchange',route)
      window.removeEventListener('popstate',sync)
    }
  },[])
  useEffect(()=>{
    if(insights){
      document.getElementById('insights')?.focus({preventScroll:true})
    }
    document.title=(insights?'Dataset insights':'Company search')+' | FileSure'
  },[insights])
  function browse(target:Parameters<typeof goTo>[0]){
    goTo(target)
    setInsights(false)
    window.scrollTo({top:0,behavior:'instant'})
  }
  function home(){
    if(insights || params.query || params.state || params.status || params.sort!=='relevance')browse({})
    else window.scrollTo(0,0)
    requestAnimationFrame(()=>document.getElementById('search')?.focus({preventScroll:true}))
  }
  const typedLength = params.query.trim().length
  const initial = !params.query && !params.state && !params.status
  return (
    <LayoutContext.Provider value={preferences}>
    <a className="skip-link" href={insights?'#insights':'#results'}>Skip to {insights?'insights':'results'}</a>
    <TopBar insights={insights} home={home}/>
    {insights ? (
      <main className="wrap" id="insights" tabIndex={-1}>
        <Suspense fallback={<Loading/>}><InsightsPage browse={browse}/></Suspense>
      </main>
    ) : (
    <main className="wrap">
      <div className="hero" data-initial={initial}>
        <div className="art" aria-hidden="true"/>
        <div className="intro">
          <h1>Find the right company<span>.</span></h1>
          <p>Search by company name, former name or identification number (CIN).</p>
        </div>
        <SearchBox value={params.query} onChange={(query) => update({ query })} />
        {initial && <div className="samples"><Examples onPick={(query) => goTo({ query })} /></div>}
        <div className="register-meta">
          <span><Building2/>600 companies</span><span><MapPin/>10 states</span><span><History/>90 former names</span>
        </div>
      </div>
      <section id="results" className="results" aria-label="Companies" tabIndex={-1}>
          {typedLength > MAX_QUERY_LENGTH ? (
            <div role="alert" className="message">
              <h2>That is too long to be a company name</h2>
              <p>You entered {typedLength.toLocaleString('en-US')} characters.</p>
              <p>Keep your search within {MAX_QUERY_LENGTH} characters.</p>
              <button type="button" className="link-button" onClick={() => {update({ query: '' });document.getElementById('search')?.focus()}}>
                Clear search
              </button>
            </div>
          ) : apiEnabled ? (
            <ApiDirectory key={params.query} search={search} />
          ) : (
            <StaticDirectory search={search} />
          )}
        </section>
    </main>)}
    <footer className="foot">
        <div className="wrap">
          Take-home project for FileSure, not an official register. Every company here is made up.{' '}
          <a href="https://github.com/KarreJohnHyde/FileSure-project">Source code</a>
        </div>
      </footer>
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
