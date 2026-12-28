import { Search, X } from 'lucide-react'
import { useEffect, useRef, type FormEvent, type KeyboardEvent } from 'react'
import { focusFirstRow } from './rowFocus'

interface SearchBoxProps {
  value: string
  onChange: (value: string) => void
}

const canHover = () => window.matchMedia('(hover: hover)').matches

export function SearchBox({ value, onChange }: SearchBoxProps) {
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    // On a phone this would open the keyboard over the page.
    if (canHover()) input.current?.focus({ preventScroll: true })

    const onSlash = (event: globalThis.KeyboardEvent) => {
      const typing = event.target instanceof HTMLElement && event.target.matches('input, select, textarea')
      if (event.key !== '/' || typing || event.ctrlKey || event.metaKey) return
      event.preventDefault()
      input.current?.focus()
      input.current?.select()
    }
    document.addEventListener('keydown', onSlash)
    return () => document.removeEventListener('keydown', onSlash)
  }, [])

  const clear = () => {
    onChange('')
    input.current?.focus()
  }

  // Results are already showing, so Enter only needs to put the phone keyboard away.
  const onSubmit = (event: FormEvent) => {
    event.preventDefault()
    if (!canHover()) input.current?.blur()
  }

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && value !== '') {
      event.preventDefault()
      clear()
    }
    if (event.key === 'ArrowDown' && focusFirstRow()) event.preventDefault()
  }

  return (
    <form className="search" role="search" onSubmit={onSubmit}>
      <div className="search__box">
        <label className="visually-hidden" htmlFor="search">
          Company name, old name or company number
        </label>
        <Search className="search__icon" aria-hidden="true" />
        <input
          ref={input}
          id="search"
          type="text"
          inputMode="search"
          enterKeyHint="search"
          autoComplete="off"
          autoCapitalize="off"
          autoCorrect="off"
          spellCheck={false}
          placeholder="Name, old name or number"
          value={value}
          onChange={(event) => onChange(event.target.value)}
          onKeyDown={onKeyDown}
        />
        {value === '' ? (
          <kbd className="search__key" aria-hidden="true">
            /
          </kbd>
        ) : (
          <button type="button" className="search__clear" onClick={clear}>
            <X aria-hidden="true" />
            <span className="visually-hidden">Clear search</span>
          </button>
        )}
      </div>
    </form>
  )
}
