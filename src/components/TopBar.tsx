import { useRef } from 'react'
import { ChartColumn, CircleHelp, Menu, Search, X } from 'lucide-react'
import { ThemeSwitch } from './Preferences'

export function TopBar({insights, home}:{insights:boolean;home:()=>void}){
 const about=useRef<HTMLDialogElement>(null)
 const menu=useRef<HTMLDialogElement>(null)
 const links=<>
   <a href="#search" aria-current={insights?undefined:'page'} onClick={e=>{e.preventDefault();menu.current?.close();home()}}><Search/>Company search</a>
   <a href="#insights" aria-current={insights?'page':undefined} onClick={()=>menu.current?.close()}><ChartColumn/>Insights</a>
   <button type="button" onClick={()=>{ menu.current?.close();about.current?.showModal() }}><CircleHelp/>About</button>
 </>
 return <header className="mast">
  <div className="wrap mast-inner">
    <a className="wordmark" href="./" aria-label="FileSure home" onClick={e=>{e.preventDefault();home()}}>
      <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"><rect width="40" height="40" rx="11" fill="#5545d6"/><path d="M10 11h21l-5 5H10zm0 9h13l-5 5h-8zm0 9h6l-6 6z" fill="white"/><path d="m21 27 3 3 7-8" stroke="#fff" strokeWidth="2.7" strokeLinecap="round" strokeLinejoin="round" fill="none"/></svg>
      FileSure
    </a>
    <nav className="desktop-nav" aria-label="Main">{links}</nav>
    <div className="mast-actions">
      <span className="fiction"><span aria-hidden="true"/>Demo dataset</span>
      <ThemeSwitch/>
      <button type="button" className="icon menu-opener" onClick={()=>menu.current?.showModal()} aria-label="Navigation menu" aria-haspopup="dialog"><Menu size={21}/></button>
    </div>
  </div>
  <dialog ref={menu} aria-labelledby="menu-title" className="sheet" onClick={e=>{if(e.target===menu.current)menu.current?.close()}}>
   <div className="sheet-body"><div className="sheet-heading"><h2 id="menu-title">Navigation</h2><button className="icon" aria-label="Close menu" onClick={()=>menu.current?.close()}><X/></button></div>
   <nav aria-label="Mobile">{links}</nav></div>
  </dialog>
  <dialog ref={about} aria-labelledby="about-title" className="about" onClick={e=>{if(e.target===about.current)about.current?.close()}}>
    <div className="sheet-body">
    <div className="sheet-heading"><h2 id="about-title">About FileSure</h2><button className="icon" aria-label="Close about" onClick={()=>about.current?.close()}><X/></button></div>
    <p>This company search assessment uses fictional records. The names, statuses and capital amounts are for practice only.</p>
    <h3>Identify a company</h3>
    <p>More than one company can share the same name. Check the full 21-character company identification number (CIN). A close number is a suggestion.</p>
    <h3>Keyboard shortcuts</h3>
    <p>Press / to search, ↓ and ↑ to move through names, Enter to open details and Escape to clear the search box.</p>
    <button className="primary" onClick={()=>about.current?.close()}>Got it</button>
    </div>
  </dialog>
 </header>
}
