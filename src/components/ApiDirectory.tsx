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
  const [response, setResponse] = useState<SearchResponse>()
  const [page, setPage] = useState(1)
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const request = new AbortController()
    const timer = setTimeout(
      async () => {
        try {
          const next = await searchPage(params, page, request.signal)
          if (!request.signal.aborted) {
            setResponse((previous) =>
              previous && page > 1 ? { ...next, hits: [...previous.hits, ...next.hits] } : next,
            )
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

  if (!response && failed)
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
        unreadableRows={0}
        onChange={update}
        onGoTo={goTo}
        onMore={() => setPage(page + 1)}
        fetching={response.hits.length < page * PAGE_SIZE && response.hits.length < (response.total ?? 0)}
      />
      {failed && <FailedToLoad onRetry={retry} />}
    </>
  )
}
