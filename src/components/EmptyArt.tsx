export type EmptyArtName = 'search' | 'offline'

/** A small drawing for screens with no list. It repeats the message, so screen readers skip it. */
export function EmptyArt({ name }: { name: EmptyArtName }) {
  return (
    <svg className="empty-art" viewBox="0 0 96 72" width="96" height="72" fill="none" aria-hidden="true">
      <rect className="empty-art__sheet" x="10" y="6" width="50" height="60" rx="6" />
      <path className="empty-art__line" d="M20 20h30M20 31h22M20 42h26M20 53h14" />
      {name === 'search' ? (
        <>
          <circle className="empty-art__mark" cx="62" cy="40" r="15" />
          <path className="empty-art__mark" d="m73 51 13 13M57 35l10 10M67 35 57 45" />
        </>
      ) : (
        <>
          <circle className="empty-art__mark" cx="68" cy="42" r="18" />
          <path className="empty-art__mark" d="M60 42h16M68 34v0M68 50v0M56 54l24-24" />
        </>
      )}
    </svg>
  )
}
