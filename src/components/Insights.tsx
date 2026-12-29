import { useEffect, useState } from 'react'
import { ArrowRight, ArrowUpRight } from 'lucide-react'
import { loadInsights } from '../data/client'
import type { Insights } from '../data/insights'
import type { SearchParams } from '../hooks/useSearchParams'
import { Loading, FailedToLoad } from './LoadStates'

type Props = { browse: (change:Partial<SearchParams>)=>void }
const tabs = { statuses:'Status',states:'States',years:'Incorporation',capital:'Capital' }
type Tab = keyof typeof tabs
const descriptions = {
  statuses: 'Companies by current status',
  states: 'Companies by registered state',
  years: 'Companies by incorporation decade',
  capital: 'Paid-up capital by range',
}
const number = new Intl.NumberFormat('en-IN')
export default function InsightsPage({browse}:Props) {
  const [data, setData] = useState<Insights>()
  const [attempt, setAttempt] = useState(0)
  const [failed,setFailed]=useState(false)
  const [tab,setTab]=useState<Tab>('statuses')
  useEffect(()=>{
    const req=new AbortController()
    loadInsights(req.signal).then(
      d=>{if(!req.signal.aborted)setData(d)},
      ()=>{if(!req.signal.aborted)setFailed(true)},
    )
    return ()=>req.abort()
  },[attempt])
  if(failed) return <FailedToLoad onRetry={()=>{setFailed(false);setAttempt(n=>n+1)}}/>
  if(!data) return <Loading/>
  const metrics=[
    ['Companies',data.total],['States',data.states.length],['Former names',data.former],['Registered names',data.distinct],
  ]
  return <div className="insights enter">
    <div className="insight-heading">
      <div><h1>Dataset insights</h1><p>All {data.total} fictional companies in the assessment register.</p></div>
      <button className="primary" onClick={()=>browse({})}>Browse companies <ArrowRight size={17}/></button>
    </div>
    <dl className="metrics">{metrics.map(([title,value])=><div key={title}><dt>{title}</dt><dd>{value}</dd></div>)}</dl>
    <div className="report">
      <div className="chart-options" role="group" aria-label="Chart">
        {(Object.keys(tabs) as Tab[]).map(k=><button type="button" key={k} aria-pressed={tab===k} onClick={()=>setTab(k)}>{tabs[k]}</button>)}
      </div>
      <div key={tab} className="chart enter">
        <h2>{descriptions[tab]}</h2>
        <p>{tab==='states'||tab==='statuses'?'Select a row to browse the matching companies.':tab==='capital'?'Median paid-up capital: ₹'+number.format(data.median)+'. All amounts in Indian rupees.':'Grouped by the decade in the incorporation date.'}</p>
        <ul>{data[tab].map(([name,count])=>{
          const percentage=100*count/data.total
          const label=name+' · '+count+' companies, '+percentage.toFixed(1)+'%'
          const body=<><span>{name}</span><span className="track" aria-hidden="true"><span style={{width:percentage+'%'}}/></span><strong>{count}</strong><span>{percentage.toFixed(1)}%</span></>
          return <li key={name}>
            {tab==='statuses'||tab==='states'?<button type="button" className="chart-row" title={label} onClick={()=>browse(tab==='states'?{state:name}:{status:name})}>{body}<ArrowUpRight size={17} aria-hidden="true"/></button>:<div className="chart-row" title={label}>{body}</div>}
          </li>
        })}</ul>
      </div>
    </div>
    <aside className="report compare-note"><h2>Why a name can return several results</h2>
    <p>{data.shared} companies share one of {data.groups} registered names. Compare their company numbers, state and incorporation dates before choosing one.</p></aside>
  </div>
}
