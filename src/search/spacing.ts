import type { Vocabulary } from './vocabulary.js'

/** "blue peak" is Bluepeak: join neighbours that only make sense together. */
function joinSplitWords(words: readonly string[], vocabulary: Vocabulary): string[] {
  const result: string[] = []
  for (let i = 0; i < words.length; i++) {
    const [a, b] = [words[i]!, words[i + 1]]
    if (b !== undefined && !vocabulary.has(a) && !vocabulary.has(b)) {
      const joined = a + b
      const [best] = vocabulary.lookup(joined)
      const sameLength = best && Math.abs(best.term.length - joined.length) <= 1
      if (best && (best.kind !== 'spelling' || sameLength) && joined.length >= 5) {
        result.push(joined)
        i++
        continue
      }
    }
    result.push(a)
  }
  return result
}

/** "manthanlogistics" is two words: cut wherever both sides are recognised. */
function splitRunTogether(word: string, vocabulary: Vocabulary): string[] {
  if (word.length < 8 || vocabulary.lookup(word).some((m) => m.kind !== 'spelling')) return [word]
  for (let cut = word.length - 3; cut >= 3; cut--) {
    const [left, right] = [word.slice(0, cut), word.slice(cut)]
    if (vocabulary.has(left)) {
      const rest = splitRunTogether(right, vocabulary)
      if (rest.every((part) => vocabulary.lookup(part).length > 0)) return [left, ...rest]
    }
    if (vocabulary.has(right) && left.length >= 5 && vocabulary.lookup(left).length > 0) return [left, right]
  }
  return [word]
}

export function repairSpacing(words: readonly string[], vocabulary: Vocabulary): string[] {
  return joinSplitWords(words, vocabulary).flatMap((word) => splitRunTogether(word, vocabulary))
}
