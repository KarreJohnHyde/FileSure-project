import type { ReactNode } from 'react'

/** Shown in place of the list whenever there is no list to show. */
export function Message({ title, children }: { title: ReactNode; children: ReactNode }) {
  return (
    <div className="message">
      <h2>{title}</h2>
      {children}
    </div>
  )
}
