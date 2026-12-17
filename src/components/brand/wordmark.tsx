import { Link } from 'react-router-dom'
import { cn } from '@/lib/cn'

type WordmarkProps = {
  className?: string
  inverted?: boolean
}

export function Wordmark({ className, inverted = false }: WordmarkProps) {
  return (
    <Link
      to="/"
      aria-label="Inicio de Open Kofke"
      className={cn('inline-flex items-center gap-3 font-semibold tracking-[-0.03em]', inverted && 'text-ivory', className)}
    >
      <span className="grid size-8 place-items-center rounded-full border border-current/30 font-display text-lg italic" aria-hidden="true">
        O
      </span>
      <span className="text-[0.92rem] tracking-[0.12em]">OPEN KOFKE</span>
    </Link>
  )
}
