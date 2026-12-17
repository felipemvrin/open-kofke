import type { HTMLAttributes } from 'react'
import { cn } from '@/lib/cn'

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn('rounded-[1.4rem] border border-ink/10 bg-white/55 shadow-card backdrop-blur-sm', className)}
      {...props}
    />
  )
}
