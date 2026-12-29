import type { SearchParams } from '../hooks/useSearchParams'
import type { SearchResponse } from '../search/types'
import { formatCount } from '../utils/format'

/** "2 active companies in Telangana match “Manthan Logistics”" */
export function describeResults(response: SearchResponse, params: SearchParams): string {
  const total = response.total ?? response.hits.length
  if (total === 0) return 'No companies to show'

  const typed = params.query.trim()
  const everything = response.outcome === 'browse' && !params.state && !params.status
  if (everything) return `All ${formatCount(total)} companies`

  // A near miss is not a match, and the count must not claim it is.
  if (response.hits[0]!.group === 'near_number') return 'No exact match'

  const status = params.status ? `${params.status.toLowerCase()} ` : ''
  const noun = total === 1 ? 'company' : 'companies'
  const place = params.state ? ` in ${params.state}` : ''
  const searched = response.correctedQuery ?? typed
  const shown = searched.length > 60 ? `${searched.slice(0, 60)}…` : searched
  const query = shown ? ` ${total === 1 ? 'matches' : 'match'} “${shown}”` : ''
  return `${formatCount(total)} ${status}${noun}${place}${query}`
}
