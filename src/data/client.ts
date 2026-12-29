import type { SearchParams } from '../hooks/useSearchParams'
import type { SearchResponse } from '../search/types'
import type { Detail, SearchPage } from './contracts'

export const apiEnabled = import.meta.env.MODE === 'api' || import.meta.env.VITE_DIRECTORY === 'api'

/** The service understood the request and refused it, so trying again cannot help. */
export class RejectedRequest extends Error {}

async function get<T>(url: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(url, { signal: AbortSignal.any([signal, AbortSignal.timeout(30000)]) })
  if (response.status === 400) throw new RejectedRequest()
  if (!response.ok) throw new Error('Request failed')
  const body:unknown = await response.json()
  if (!body || typeof body !== 'object') throw new Error('Invalid response')
  return body as T
}

export async function getCompany(cin: string, signal: AbortSignal) {
  const detail = await get<Detail>('/api/companies/' + encodeURIComponent(cin), signal)
  if(detail?.company?.companyNumber!==cin || !detail.related || Object.keys(detail.related).length!==3 ||
     !Object.values(detail.related).every(group=>Array.isArray(group)&&group.every(validCompany)))throw new Error('Invalid company details')
  return detail
}

export async function searchPage(
  params: SearchParams,
  page: number,
  signal: AbortSignal,
): Promise<SearchResponse> {
  const { query, state, status, sort } = params
  const input = new URLSearchParams({ q: query.trim(), state, status, sort, page: String(page) })
  const result = await get<SearchPage>('/api/companies/search?' + input, signal)
  verifyPage(result,page)
  return {
    ...result,
    facets: { states: new Map(result.facets.states), statuses: new Map(result.facets.statuses) },
    hits: result.hits.map((hit) => ({ ...hit, matchedWords: new Set(hit.matchedWords) })),
  }
}

import type { Company } from '../search/types'
import { STATUSES } from '../search/types'
import type { Insights } from './insights'
import { PAGE_SIZE } from './contracts'

function validCompany(c:Company) {
 return !!c && typeof c.name==='string' && !!c.name && /^[A-Z0-9]{21}$/.test(c.companyNumber)
  && typeof c.state==='string' && STATUSES.includes(c.status) && typeof c.incorporated==='string'
  && (c.formerName===null || typeof c.formerName==='string') && Number.isSafeInteger(c.paidUpCapital)
}

function counts(value:unknown) {
 return Array.isArray(value) && value.every(pair=>Array.isArray(pair)&&pair.length===2&&typeof pair[0]==='string' && Number.isSafeInteger(pair[1]) && pair[1]>=0)
}

function verifyPage(data:SearchPage,page:number){
 if(!Array.isArray(data.hits) || data.page!==page || data.pageSize!==PAGE_SIZE || !Number.isInteger(data.total)
   || data.total<0 || data.total>600 || typeof data.outcome!=='string'
   || !counts(data.facets?.states)|| !counts(data.facets?.statuses)
   || data.hits.length !== Math.min(PAGE_SIZE,Math.max(0,data.total-(page-1)*PAGE_SIZE))
   || !Array.isArray(data.suggestions)
   || !data.hits.every(h=>validCompany(h?.company) && Array.isArray(h.matchedWords)))throw new Error('Invalid directory response')
}

export async function loadInsights(signal:AbortSignal):Promise<Insights>{
 if(!apiEnabled){
  const [{loadCompanies},{summarize}]=await Promise.all([import('./loadCompanies'),import('./insights')])
  const {companies,issues}=await loadCompanies(signal)
  if(issues.length || companies.length!==600)throw new Error('Incomplete register')
  return summarize(companies)
 }
 const data=await get<Insights>('/api/insights',signal)
 const sum=(series:readonly (readonly unknown[])[])=>series.reduce((n,row)=>n+Number(row.at(-1)),0)
 if(data.total!==600||!Number.isFinite(data.median)||![data.shared,data.distinct,data.groups,data.former].every(Number.isSafeInteger) ||
 ![data.states,data.years,data.statuses,data.capital].every(series=>counts(series)&&sum(series)===data.total) ||
 !counts(data.sharing) || sum(data.sharing)!==data.distinct ||
 !Array.isArray(data.cross) || sum(data.cross)!==data.total ||
 !Array.isArray(data.medians) || !data.medians.every(([status,value])=>typeof status==='string'&&Number.isFinite(value)))throw new Error('Invalid summary')
 return data
}
