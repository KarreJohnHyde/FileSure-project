import { Check, Copy, Link } from 'lucide-react'
import { useEffect, useState } from 'react'

interface CopyButtonProps {
  text: string
  label: string
  /** Shows the label beside the icon */
  visibleLabel?: boolean
}

export function CopyButton({ text, label, visibleLabel = false }: CopyButtonProps) {
  const [result, setResult] = useState<'idle' | 'copied' | 'failed'>('idle')

  useEffect(() => {
    if (result === 'idle') return
    const timer = setTimeout(() => setResult('idle'), 2500)
    return () => clearTimeout(timer)
  }, [result])

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(text)
      setResult('copied')
    } catch {
      setResult('failed')
    }
  }

  const Icon = result === 'copied' ? Check : visibleLabel ? Link : Copy
  return (
    <span className="copy">
      <button type="button" className={visibleLabel ? 'link-button' : 'copy__button'} onClick={copy}>
        <Icon aria-hidden="true" />
        <span className={visibleLabel ? undefined : 'visually-hidden'}>{label}</span>
      </button>
      <span className="copy__result" role="status">
        {result === 'copied' && 'Copied'}
        {result === 'failed' && 'Could not copy. Select it instead.'}
      </span>
    </span>
  )
}
