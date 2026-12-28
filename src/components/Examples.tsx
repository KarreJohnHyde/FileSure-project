const EXAMPLES = [
  { label: 'Misspelt', query: 'Manthn Logstics' },
  { label: 'Old name', query: 'Everline Foods' },
  { label: 'Shared name', query: 'Kaveriya Trading Pvt Ltd' },
  { label: 'Part of a number', query: '100274' },
]

export function Examples({ onPick }: { onPick: (query: string) => void }) {
  return (
    <ul className="examples" aria-label="Example searches">
      {EXAMPLES.map(({ label, query }) => (
        <li key={query}>
          <button type="button" className="example" onClick={() => onPick(query)}>
            <span className="example__label">{label}</span> {query}
          </button>
        </li>
      ))}
    </ul>
  )
}
