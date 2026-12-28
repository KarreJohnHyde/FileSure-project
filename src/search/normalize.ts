/** Different ways of writing the same word. Applied to the register and to searches alike. */
const SAME_WORD = new Map([
  ['pvt', 'private'],
  ['prvt', 'private'],
  ['pte', 'private'],
  ['ltd', 'limited'],
  ['lmtd', 'limited'],
  ['agri', 'agro'],
  ['trader', 'trading'],
  ['traders', 'trading'],
])

/** Words that say nothing about which company is meant. */
const FILLER = new Set(['the', 'and', 'of', 'co', 'company', 'cin', 'name'])

/** Lower-case Latin letters and digits, single-spaced. Everything else becomes a space. */
export function normalizeText(text: string): string {
  return text
    .normalize('NFKD')
    .replace(/[\p{M}'’]/gu, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

/** "M/s Manthan Logistics (P) Ltd." becomes manthan, logistics, private, limited. */
export function toWords(text: string): string[] {
  const words = normalizeText(text.replace(/\bm\/s\b/gi, ' ')).split(' ')
  return words
    .map((word, i) => {
      const beforeLimited = /^(ltd|limited)$/.test(words[i + 1] ?? '')
      return word === 'p' && beforeLimited ? 'private' : (SAME_WORD.get(word) ?? word)
    })
    .filter((word) => word !== '' && !FILLER.has(word))
}
