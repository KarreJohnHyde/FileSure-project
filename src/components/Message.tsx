import type { ReactNode } from 'react'
import { EmptyArt, type EmptyArtName } from './EmptyArt'

interface MessageProps {
  title: ReactNode
  art?: EmptyArtName
  children: ReactNode
}

/** Shown in place of the list whenever there is no list to show. */
export function Message({ title, art = 'search', children }: MessageProps) {
  return (
    <div className="message">
      <EmptyArt name={art} />
      <h2>{title}</h2>
      {children}
    </div>
  )
}
