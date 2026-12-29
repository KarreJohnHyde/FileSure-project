import { useEffect, useState } from 'react'
import { PAGE_SIZE } from '../data/contracts'
import { searchPage } from '../data/client'
import type { useSearchParams } from '../hooks/useSearchParams'
import type { SearchResponse } from '../search/types'
import { FailedToLoad, Loading } from './LoadStates'
import { SearchResults } from './SearchResults'

type Search = ReturnType<typeof useSearchParams>

export function ApiDirectory({ search }: { search: Search }) {
  const { params, update, goTo } = search
  // Keep filter controls mounted while a new selection loads. Only the option
  // counts may come from the previous response. Never show its companies.
  const [loaded, setLoaded] = useState<{ params: Search['params']; response: SearchResponse }>()
  const response = loaded?.response
  const [current, setCurrent] = useState(params)
  const [page, setPage] = useState(1)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  if (current !== params) {
    setCurrent(params)
    setPage(1)
    setFailed(false)
  }

  useEffect(() => {
    const request = new AbortController()
    const timer = setTimeout(
      async () => {
        try {
          const next = await searchPage(params, page, request.signal)
          if (!request.signal.aborted) {
            setLoaded((previous) => ({
              params,
              response:
                previous?.params === params && page > 1
                  ? { ...next, hits: [...previous.response.hits, ...next.hits] }
                  : next,
            }))
          }
        } catch {
          if (!request.signal.aborted) setFailed(true)
        }
      },
      page === 1 ? 100 : 0,
    )
    return () => {
      clearTimeout(timer)
      request.abort()
    }
  }, [params, page, attempt])

  function retry() {
    setFailed(false)
    setAttempt((n) => n + 1)
  }

  if (loaded?.params !== params && failed)
    return (
      <div role="alert">
        <FailedToLoad onRetry={retry} />
        <button type="button" className="link-button" onClick={() => goTo({})}>
          Reset search and filters
        </button>
      </div>
    )
  if (!response) return <Loading />
  return (
    <>
      <SearchResults
        params={params}
        response={response}
        pending={loaded?.params !== params}
        unreadableRows={0}
        onChange={update}
        onGoTo={goTo}
        onMore={() => setPage(page + 1)}
        fetching={failed || response.hits.length < page * PAGE_SIZE && response.hits.length < (response.total ?? 0)}
      />
      {failed && <FailedToLoad onRetry={retry} />}
    </>
  )
}
