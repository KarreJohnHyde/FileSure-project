import { useEffect, useRef, type RefObject } from 'react'
import { ChartColumn, CircleHelp, Menu, Search, X } from 'lucide-react'
import { HowItWorks } from './HowItWorks'
import { REPOSITORY } from './links'
import { ThemeSwitch } from './Preferences'

interface TopBarProps {
  insights: boolean
  home: () => void
  about: RefObject<HTMLDialogElement | null>
}

export function TopBar({ insights, home, about }: TopBarProps) {
  const menu = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    // The page behind an open dialog changes on Back, and the phone menu has no place on a wide screen.
    const closeAll = () => {
      menu.current?.close()
      about.current?.close()
    }
    const wide = window.matchMedia('(min-width: 44.01rem)')
    const onWidth = () => menu.current?.close()
    window.addEventListener('popstate', closeAll)
    wide.addEventListener('change', onWidth)
    return () => {
      window.removeEventListener('popstate', closeAll)
      wide.removeEventListener('change', onWidth)
    }
  }, [about])

  const links = (
    <>
      <a
        href="./"
        aria-current={insights ? undefined : 'page'}
        onClick={(event) => {
          event.preventDefault()
          menu.current?.close()
          home()
        }}
      >
        <Search aria-hidden="true" />
        Company search
      </a>
      <a href="#insights" aria-current={insights ? 'page' : undefined} onClick={() => menu.current?.close()}>
        <ChartColumn aria-hidden="true" />
        Insights
      </a>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={() => {
          menu.current?.close()
          about.current?.showModal()
        }}
      >
        <CircleHelp aria-hidden="true" />
        About
      </button>
    </>
  )

  return (
    <header className="mast">
      <div className="wrap mast-inner">
        <a
          className="wordmark"
          href="./"
          aria-label="FileSure home"
          onClick={(event) => {
            event.preventDefault()
            home()
          }}
        >
          <svg viewBox="0 0 40 40" width="36" height="36" aria-hidden="true">
            <rect width="40" height="40" rx="11" fill="#5545d6" />
            <path d="M10 11h21l-5 5H10zm0 9h13l-5 5h-8zm0 9h6l-6 6z" fill="white" />
            <path
              d="m21 27 3 3 7-8"
              stroke="#fff"
              strokeWidth="2.7"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="none"
            />
          </svg>
          FileSure
        </a>
        <nav className="desktop-nav" aria-label="Main">
          {links}
        </nav>
        <div className="mast-actions">
          <span className="fiction">
            <span aria-hidden="true" />
            Demo dataset
          </span>
          <ThemeSwitch />
          <button
            type="button"
            className="icon menu-opener"
            onClick={() => menu.current?.showModal()}
            aria-label="Navigation menu"
            aria-haspopup="dialog"
          >
            <Menu size={21} aria-hidden="true" />
          </button>
        </div>
      </div>

      <dialog
        ref={menu}
        aria-labelledby="menu-title"
        className="sheet"
        onClick={(event) => event.target === menu.current && menu.current.close()}
      >
        <div className="sheet-body">
          <div className="sheet-heading">
            <h2 id="menu-title">Navigation</h2>
            <button type="button" className="icon" aria-label="Close menu" onClick={() => menu.current?.close()}>
              <X aria-hidden="true" />
            </button>
          </div>
          <nav aria-label="Mobile">{links}</nav>
        </div>
      </dialog>

      <dialog
        ref={about}
        aria-labelledby="about-title"
        className="about"
        onClick={(event) => event.target === about.current && about.current.close()}
      >
        <div className="sheet-body">
          <div className="sheet-heading">
            <h2 id="about-title">About this project</h2>
            <button type="button" className="icon" aria-label="Close about" onClick={() => about.current?.close()}>
              <X aria-hidden="true" />
            </button>
          </div>
          <p>
            A company search built as a take-home project for FileSure. All 600 companies are made up. Nothing here
            comes from the MCA or any other official register.
          </p>
          <HowItWorks />
          <h3>Make sure it is the right company</h3>
          <p>
            Several companies can share a name. Compare the full 21-character company number (CIN). A number that is
            only close is marked as a suggestion, never as a match.
          </p>
          <h3>Keyboard</h3>
          <dl className="keys">
            <div>
              <dt>
                <kbd>/</kbd>
              </dt>
              <dd>Go to the search box</dd>
            </div>
            <div>
              <dt>
                <kbd>↓</kbd> <kbd>↑</kbd>
              </dt>
              <dd>Move between companies</dd>
            </div>
            <div>
              <dt>
                <kbd>Enter</kbd>
              </dt>
              <dd>Open or close a company</dd>
            </div>
            <div>
              <dt>
                <kbd>Esc</kbd>
              </dt>
              <dd>Clear the search, or close what is open</dd>
            </div>
          </dl>
          <h3>Display</h3>
          <p>
            Dark mode follows your device until you choose with the switch. Movement stops if your device asks for
            reduced motion.
          </p>
          <div className="sheet-footer">
            <a href={REPOSITORY}>Source code</a>
            <button type="button" className="primary" onClick={() => about.current?.close()}>
              Got it
            </button>
          </div>
        </div>
      </dialog>
    </header>
  )
}
