import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export function Badge({ className, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full border border-olive/25 bg-olive/7 px-3 py-1 text-[0.68rem] font-bold uppercase tracking-[0.16em] text-olive-dark',
        className,
      )}
      {...props}
    />
  )
}
