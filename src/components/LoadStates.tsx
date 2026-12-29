import { Message } from './Message'

export function Loading() {
  return (
    <div className="loading" role="status" aria-live="polite" aria-busy="true">
      <span className="visually-hidden">Loading companies</span>
      {Array.from({ length: 6 }, (_, i) => (
        <div key={i} className="loading__row" aria-hidden="true">
          <span />
          <span />
        </div>
      ))}
    </div>
  )
}

export function FailedToLoad({ onRetry }: { onRetry: () => void }) {
  return (
    <Message title="The company list did not load">
      <p>
        {navigator.onLine
          ? 'The directory may be temporarily unavailable. Try again in a moment.'
          : 'You are offline. Reconnect to the internet, then try again.'}
      </p>
      <div className="message__actions">
        <button type="button" className="button" onClick={onRetry}>
          Try again
        </button>
      </div>
    </Message>
  )
}
