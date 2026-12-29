import { clearBounds } from '../search/ranges'
import type { SearchParams } from '../hooks/useSearchParams'
import type { SearchResponse } from '../search/types'
import { formatCount, plural } from '../utils/format'
import { Message } from './Message'

interface NoResultsProps {
  params: SearchParams
  response: SearchResponse
  onChange: (change: Partial<SearchParams>) => void
  onGoTo: (target: Partial<SearchParams>) => void
}

const COMPANY_NUMBER_LENGTH = 21
const shorten = (text: string) => (text.length > 60 ? `${text.slice(0, 60)}…` : text)

export function NoResults({ params, response, onChange, onGoTo }: NoResultsProps) {
  const typed = params.query.trim()
  const browseAll = (
    <button type="button" className="button button--quiet" onClick={() => onGoTo({})}>
      Browse all companies
    </button>
  )

  switch (response.outcome) {
    case 'hidden_by_filters':
      return <HiddenByFilters params={params} response={response} onChange={onChange} />

    case 'too_long':
      return (
        <Message title="That is too long to be a company name">
          <p>
            You entered {formatCount(typed.length)} characters. Keep only the company name, or paste its
            21-character number.
          </p>
          <div className="message__actions">
            <button type="button" className="button" onClick={() => onGoTo({})}>
              Clear search
            </button>
          </div>
        </Message>
      )

    case 'too_generic':
      return (
        <Message title="Add a word from the company’s own name">
          <p>
            “{shorten(typed)}” is part of nearly every name. The first word works best, such as Manthan or
            Kaveriya.
          </p>
          <div className="message__actions">{browseAll}</div>
        </Message>
      )

    case 'unsearchable':
      return (
        <Message title="Use English letters or numbers">
          <p>
            Company names on this list are written in English letters, so “{shorten(typed)}” cannot be matched.
          </p>
          <div className="message__actions">{browseAll}</div>
        </Message>
      )

    default:
      return response.readAsNumber ? (
        <Message title={`No company has the number “${shorten(typed)}”`}>
          <ul>
            {response.readAsNumber.length !== COMPANY_NUMBER_LENGTH && (
              <li>
                A full number has {COMPANY_NUMBER_LENGTH} characters. You entered {response.readAsNumber.length}
                .
              </li>
            )}
            <li>Check for swapped digits, or the letter O typed for a zero.</li>
            <li>Search by the company’s name instead.</li>
          </ul>
          <div className="message__actions">{browseAll}</div>
        </Message>
      ) : (
        <Message title={`No company matches “${shorten(typed)}”`}>
          {response.suggestions.length > 0 && (
            <div className="message__suggestions">
              <p>Part of your search does match:</p>
              {response.suggestions.map(({ query, count }) => (
                <button key={query} type="button" className="example" onClick={() => onGoTo({ query })}>
                  {query} <span className="example__label">{plural(count, 'company', 'companies')}</span>
                </button>
              ))}
            </div>
          )}
          <ul>
            <li>Check the first word of the name. It matters most.</li>
            <li>Try a name the company used before.</li>
            <li>Paste the 21-character company number if you have it.</li>
          </ul>
          <div className="message__actions">{browseAll}</div>
        </Message>
      )
  }
}

function HiddenByFilters({ params, response, onChange }: Omit<NoResultsProps, 'onGoTo'>) {
  const typed = params.query.trim()
  const status = params.status ? `${params.status.toLowerCase()} ` : ''
  const place = params.state ? ` in ${params.state}` : ''
  const states = params.state ? [...response.facets.states].sort() : []
  const statuses = params.status ? [...response.facets.statuses].sort() : []

  return (
    <Message
      title={
        typed ? `No ${status}company${place} matches “${shorten(typed)}”` : `No ${status}companies${place}`
      }
    >
      <p>{plural(response.unfilteredTotal, 'company matches', 'companies match')} without the filters.</p>
      {states.length + statuses.length > 0 && (
        <div className="message__suggestions">
          <p>Change a filter to see them:</p>
          {states.map(([state, count]) => (
            <button key={state} type="button" className="example" onClick={() => onChange({ state })}>
              {state} <span className="example__label">{formatCount(count)}</span>
            </button>
          ))}
          {statuses.map(([value, count]) => (
            <button key={value} type="button" className="example" onClick={() => onChange({ status: value })}>
              {value} <span className="example__label">{formatCount(count)}</span>
            </button>
          ))}
        </div>
      )}
      <div className="message__actions">
        <button
          type="button"
          className="button"
          onClick={() => onChange({ state: '', status: '', ...clearBounds })}
        >
          Clear filters
        </button>
      </div>
    </Message>
  )
}
