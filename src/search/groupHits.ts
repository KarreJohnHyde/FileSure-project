import type { HitGroup, LegalForm, SearchHit } from './types.js'

export interface HitSection {
  group: HitGroup
  /** Set when companies with this name exist in more than one legal form */
  legalForm: LegalForm | null
  hits: SearchHit[]
}

function gatherBy<K>(hits: readonly SearchHit[], keyOf: (hit: SearchHit) => K): Map<K, SearchHit[]> {
  const gathered = new Map<K, SearchHit[]>()
  for (const hit of hits) {
    const same = gathered.get(keyOf(hit))
    if (same) same.push(hit)
    else gathered.set(keyOf(hit), [hit])
  }
  return gathered
}

/**
 * Splits results into the sections the page puts headings on. Each section appears
 * once, where its best hit ranks. "X Limited" and "X Private Limited" are different
 * names, so they are never counted together.
 */
export function groupHits(hits: readonly SearchHit[]): HitSection[] {
  return [...gatherBy(hits, (h) => h.group)].flatMap(([group, members]): HitSection[] => {
    const isName = group === 'name' || group === 'former_name'
    const forms = gatherBy(members, (h) => (isName ? h.legalForm : null))
    if (forms.size === 1) return [{ group, legalForm: null, hits: members }]
    return [...forms].map(([legalForm, sameForm]) => ({ group, legalForm, hits: sameForm }))
  })
}
