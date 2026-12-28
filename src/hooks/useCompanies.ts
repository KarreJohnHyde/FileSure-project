import { useCallback, useEffect, useState } from 'react'
import { loadCompanies } from '../data/loadCompanies'
import type { ParsedCompanies } from '../data/validateCompanies'

export type CompaniesState =
  | { status: 'loading' }
  | { status: 'failed' }
  | { status: 'ready'; data: ParsedCompanies }

export function useCompanies() {
  const [state, setState] = useState<CompaniesState>({ status: 'loading' })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const request = new AbortController()
    loadCompanies(request.signal).then(
      (data) => {
        for (const { line, problem } of data.issues) console.warn(`companies.csv line ${line}: ${problem}`)
        setState({ status: 'ready', data })
      },
      (error: unknown) => {
        if (request.signal.aborted) return
        console.error(error)
        setState({ status: 'failed' })
      },
    )
    return () => request.abort()
  }, [attempt])

  const retry = useCallback(() => {
    setState({ status: 'loading' })
    setAttempt((n) => n + 1)
  }, [])

  return { state, retry }
}
