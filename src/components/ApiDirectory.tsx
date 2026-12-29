import { useEffect, useState } from 'react'
import { PAGE_SIZE } from '../data/contracts'
import { RejectedRequest, searchPage } from '../data/client'
import type { useSearchParams } from '../hooks/useSearchParams'
import type { SearchResponse } from '../search/types'
import { FailedToLoad, Loading, UnknownFilter } from './LoadStates'
import { SearchResults } from './SearchResults'

type Search = ReturnType<typeof useSearchParams>
type Failure = 'unavailable' | 'rejected'

export function ApiDirectory({ search }: { search: Search }) {
  const { params, update, goTo } = search
  // Keep filter controls mounted while a new selection loads. Only the option
  // counts may come from the previous response. Never show its companies.
  const [loaded, setLoaded] = useState<{ params: Search['params']; response: SearchResponse }>()
  const response = loaded?.response
  const [current, setCurrent] = useState(params)
  const [page, setPage] = useState(1)
  const [failure, setFailure] = useState<Failure>()
  const [attempt, setAttempt] = useState(0)

  if (current !== params) {
    setCurrent(params)
    setPage(1)
    setFailure(undefined)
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
        } catch (error) {
          if (!request.signal.aborted) setFailure(error instanceof RejectedRequest ? 'rejected' : 'unavailable')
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
    setFailure(undefined)
    setAttempt((n) => n + 1)
  }

  const pending = loaded?.params !== params
  if (pending && failure) {
    return (
      <div role="alert">
        {failure === 'rejected' ? <UnknownFilter /> : <FailedToLoad onRetry={retry} />}
        <button type="button" className="link-button" onClick={() => goTo({})}>
          Reset search and filters
        </button>
      </div>
    )
  }
  if (!response) return <Loading />

  const arriving = response.hits.length < Math.min(page * PAGE_SIZE, response.total ?? 0)
  function more() {
    if (failure) retry()
    else if (!arriving) setPage(page + 1)
  }

  return (
    <SearchResults
      params={params}
      response={response}
      pending={pending}
      unreadableRows={0}
      onChange={update}
      onGoTo={goTo}
      onMore={more}
      moreFailed={failure !== undefined}
    />
  )
}
