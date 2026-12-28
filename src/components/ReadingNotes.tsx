import type { SearchResponse } from '../search/types'

/** Says plainly whenever the search did something other than match what was typed. */
export function ReadingNotes({ response, typed }: { response: SearchResponse; typed: string }) {
  const { correctedQuery, ignoredWords, partial, hits, readAsNumber } = response
  if (hits[0]!.group === 'near_number') {
    return (
      <p className="note note--warn">
        No company has the number <strong className="note__number">{readAsNumber}</strong>. The closest one is
        below, with the difference marked. Check it before you rely on it.
      </p>
    )
  }
  return (
    <>
      {correctedQuery && (
        <p className="note">
          You typed “{typed}”. This is the closest spelling on the list.
        </p>
      )}
      {ignoredWords.length > 0 && (
        <p className="note">
          No company name has {ignoredWords.map((w) => `“${w}”`).join(' or ')}, so that was left out.
        </p>
      )}
      {partial && <p className="note">No company has all of these words. These are the closest.</p>}
    </>
  )
}
