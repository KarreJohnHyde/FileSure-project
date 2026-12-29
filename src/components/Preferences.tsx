import { createContext, useContext, useEffect, useState, type CSSProperties } from 'react'
import { LayoutGrid, List, Moon, Sun } from 'lucide-react'

function preference(key: string) {
  try {
    return localStorage.getItem('directory:' + key)
  } catch {
    return null
  }
}

function save(key: string, value: string) {
  try {
    localStorage.setItem('directory:' + key, value)
  } catch {
    /* Session state remains usable in private mode. */
  }
}

export type Layout = 'list' | 'grid'

export const LayoutContext = createContext<{ layout: Layout; setLayout: (value: Layout) => void }>({
  layout: 'list',
  setLayout: () => {},
})

export function useLayoutChoice() {
  const [layout, change] = useState<Layout>(() => (preference('layout') === 'grid' ? 'grid' : 'list'))
  return {
    layout,
    setLayout: (mode: Layout) => {
      change(mode)
      save('layout', mode)
    },
  }
}

const VIEWS = [
  { view: 'list', label: 'List view', Icon: List },
  { view: 'grid', label: 'Grid view', Icon: LayoutGrid },
] as const

/** `--n` options, the chosen one at `--at`. The stylesheet slides the marker between them. */
export const segments = (n: number, at: number) => ({ '--n': n, '--at': at }) as CSSProperties

export function ViewSwitch() {
  const { layout, setLayout } = useContext(LayoutContext)
  return (
    <div
      className="segments layout-switch"
      role="group"
      aria-label="Results layout"
      style={segments(VIEWS.length, VIEWS.findIndex(({ view }) => view === layout))}
    >
      {VIEWS.map(({ view, label, Icon }) => (
        <button
          key={view}
          type="button"
          aria-label={label}
          data-tip={label}
          aria-pressed={view === layout}
          onClick={() => setLayout(view)}
        >
          <Icon size={18} aria-hidden="true" />
        </button>
      ))}
    </div>
  )
}

type Theme = 'light' | 'dark'

export function ThemeSwitch() {
  // public/appearance.js has already chosen one, before the first paint.
  const [theme, setTheme] = useState<Theme>(() =>
    document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light',
  )
  const dark = theme === 'dark'
  const Icon = dark ? Moon : Sun

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#141629' : '#ffffff')
  }, [theme, dark])

  // Keeps two open tabs the same.
  useEffect(() => {
    const onStorage = ({ key, newValue }: StorageEvent) => {
      if (key === 'directory:theme' && (newValue === 'dark' || newValue === 'light')) setTheme(newValue)
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])

  return (
    <button
      type="button"
      className="theme-switch"
      role="switch"
      aria-checked={dark}
      aria-label="Dark mode"
      data-tip={dark ? 'Use light mode' : 'Use dark mode'}
      onClick={() => {
        const next = dark ? 'light' : 'dark'
        setTheme(next)
        save('theme', next)
      }}
    >
      <span className="theme-switch__track">
        <span className="theme-switch__thumb">
          <Icon aria-hidden="true" />
        </span>
      </span>
    </button>
  )
}
