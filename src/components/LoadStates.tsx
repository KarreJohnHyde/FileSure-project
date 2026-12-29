import { useEffect } from 'react'
import { Message } from './Message'

export function Loading({ label = 'Loading companies' }: { label?: string }) {
  return (
    <div className="loading" role="status" aria-live="polite" aria-busy="true">
      <span className="visually-hidden">{label}</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="loading__row" aria-hidden="true">
          <span />
          <span />
        </div>
      ))}
    </div>
  )
}

interface FailedToLoadProps {
  title?: string
  onRetry: () => void
}

export function FailedToLoad({ title = 'The company list did not load', onRetry }: FailedToLoadProps) {
  // Nobody should have to press a button to learn that the connection is back.
  useEffect(() => {
    window.addEventListener('online', onRetry)
    return () => window.removeEventListener('online', onRetry)
  }, [onRetry])

  return (
    <Message title={title} art="offline">
      <p>
        {navigator.onLine
          ? 'The directory may be temporarily unavailable. Try again in a moment.'
          : 'You are offline. This will load by itself when the connection is back.'}
      </p>
      <div className="message__actions">
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    </Message>
  )
}

/** A bookmarked or hand-edited address can name a state or status the list does not have. */
export function UnknownFilter() {
  return (
    <Message title="This list has no such filter" art="search">
      <p>The address asks for a state or status that is not on the list. Reset it, then choose from the menus.</p>
    </Message>
  )
}
