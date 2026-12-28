/**
 * Optimal string alignment distance: insertions, deletions, substitutions and
 * swaps of neighbouring letters each cost 1. Unlike full Damerau-Levenshtein,
 * a swapped pair is never edited again afterwards.
 */
function lastRow(a: string, b: string): number[] {
  let beforePrevious: number[] = []
  let previous = Array.from({ length: b.length + 1 }, (_, j) => j)
  for (let i = 1; i <= a.length; i++) {
    const current = [i]
    for (let j = 1; j <= b.length; j++) {
      const substitution = previous[j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1)
      let best = Math.min(previous[j]! + 1, current[j - 1]! + 1, substitution)
      const swapped = i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]
      if (swapped) best = Math.min(best, beforePrevious[j - 2]! + 1)
      current.push(best)
    }
    beforePrevious = previous
    previous = current
  }
  return previous
}

export function editDistance(a: string, b: string): number {
  return lastRow(a, b)[b.length]!
}

/** Distance from `typed` to the closest beginning of `word`, for words still being typed. */
export function prefixDistance(typed: string, word: string): number {
  return Math.min(...lastRow(typed, word))
}
