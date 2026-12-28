import type { KeyboardEvent } from 'react'

const rows = () => [...document.querySelectorAll<HTMLElement>('[data-row]')]

export function focusFirstRow(): boolean {
  const [first] = rows()
  first?.focus()
  return first !== undefined
}

/** Up and Down move between companies; Up from the first returns to the search box. */
export function moveBetweenRows(event: KeyboardEvent) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return
  const all = rows()
  const at = all.indexOf(event.target as HTMLElement)
  if (at < 0) return
  event.preventDefault()
  const next = event.key === 'ArrowDown' ? all[at + 1] : (all[at - 1] ?? document.getElementById('search'))
  next?.focus()
}
