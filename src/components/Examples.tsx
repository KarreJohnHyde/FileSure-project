import { EXAMPLES } from './examplesList'

/** The first three. All four are explained further down, in Discover. */
export function Examples({ onPick }: { onPick: (query: string) => void }) {
  return (
    <ul className="examples" aria-label="Example searches">
      <li className="try">Try:</li>
      {EXAMPLES.slice(0, 3).map(({ label, query }) => (
        <li key={query}>
          <button type="button" className="example" aria-label={`${label} ${query}`} onClick={() => onPick(query)}>
            {query}
          </button>
        </li>
      ))}
    </ul>
  )
}
