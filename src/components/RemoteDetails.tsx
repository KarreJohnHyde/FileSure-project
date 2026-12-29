import { useEffect, useState } from 'react'
import { getCompany } from '../data/client'
import type { Detail } from '../data/contracts'
import type { SearchParams } from '../hooks/useSearchParams'
import { CompanyDetails } from './CompanyDetails'

interface Props {
  cin: string
  onGoTo: (target: Partial<SearchParams>) => void
}

export function RemoteDetails({ cin, onGoTo }: Props) {
  const [data, setData] = useState<Detail>()
  const [failed, setFailed] = useState(false)
  const [attempt, setAttempt] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    getCompany(cin, controller.signal).then(
      (detail) => {
        if (!controller.signal.aborted) setData(detail)
      },
      () => {
        if (!controller.signal.aborted) setFailed(true)
      },
    )
    return () => controller.abort()
  }, [cin, attempt])

  if (data) return <CompanyDetails {...data} onGoTo={onGoTo} />
  if (!failed) return <p role="status">Loading company details…</p>
  return (
    <p role="alert">
      Company details are unavailable.{' '}
      <button
        type="button"
        className="link-button"
        onClick={() => {
          setFailed(false)
          setAttempt((n) => n + 1)
        }}
      >
        Retry details
      </button>
    </p>
  )
}
