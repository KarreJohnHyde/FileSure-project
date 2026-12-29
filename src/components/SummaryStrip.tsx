import type { SearchResponse, SearchRequest } from '../search/types'
export function SummaryStrip({ response, params }: { response: SearchResponse; params: SearchRequest }) {
  const total = response.total ?? response.hits.length
  return (
    <a className="strip" href="#insights">
      <span>
        {params.status || 'Active'} · {params.status ? total : response.facets.statuses.get('Active') || 0}
      </span>
      <span>{params.state || response.facets.states.size + ' states'}</span>
      <strong>Explore results →</strong>
    </a>
  )
}
