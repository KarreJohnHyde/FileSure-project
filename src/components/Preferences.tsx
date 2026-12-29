import {createContext, useContext, useState} from 'react'
import {LayoutGrid, List, Moon, Sun} from 'lucide-react'

function preference(key:string) {
  try { return localStorage.getItem('directory:'+key) } catch { return null }
}
function save(key:string,value:string) {
  try {localStorage.setItem('directory:'+key,value)} catch { /* Session state remains usable in private mode. */ }
}

export type Layout='list'|'grid'
export const LayoutContext=createContext<{layout:Layout;setLayout:(value:Layout)=>void}>({layout:'list',setLayout:()=>{}})
export function useLayoutChoice(){
 const [layout,change]=useState<Layout>(()=>preference('layout')==='grid'?'grid':'list')
 return {layout,setLayout:(mode:Layout)=>{change(mode);save('layout',mode)}}
}

export function ViewSwitch(){
 const {layout,setLayout}=useContext(LayoutContext)
 return <div className="layout-switch" role="group" aria-label="Results layout">
 {(['list','grid'] as const).map(view=>{
   const Icon=view==='list'?List:LayoutGrid
   const label=view==='list'?'List view':'Grid view'
   return <button key={view} type="button" title={label} aria-label={label} aria-pressed={view===layout}
     onClick={()=>setLayout(view)}><Icon size={18} aria-hidden="true"/></button>
 })}
 </div>
}

export function ThemeSwitch(){
 const [dark,setDark]=useState(()=>document.documentElement.dataset.theme==='dark')
 const Icon=dark?Sun:Moon
 return <button className="icon theme-switch" role="switch" aria-checked={dark} aria-label="Dark mode"
  title={dark?'Switch to light mode':'Switch to dark mode'} type="button"
  onClick={()=>{
   const next=dark?'light':'dark'
   document.documentElement.dataset.theme=next
   setDark(!dark)
   save('theme',next)
  }}><Icon aria-hidden="true" size={19}/></button>
}
