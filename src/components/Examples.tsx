const EXAMPLES = [
  { label: 'Misspelt', query: 'Manthn Logstics' },
  { label: 'Old name', query: 'Everline Foods' },
  { label: 'Shared name', query: 'Kaveriya Trading Pvt Ltd' },
  { label: 'Part of a number', query: '100274' },
]

export function Examples({ onPick }: { onPick: (query: string) => void }) {
  return (
    <ul className="examples" aria-label="Example searches">
      <li className="try">Try:</li>
      {EXAMPLES.slice(0, 3).map(({ label, query }) => (
        <li key={query}>
          <button type="button" className="example" aria-label={label+" "+query} onClick={() => onPick(query)} title={label+" search: "+query}>
            {query}
          </button>
        </li>
      ))}
    </ul>
  )
}
