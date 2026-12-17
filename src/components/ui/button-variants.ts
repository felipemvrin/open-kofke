import { cva } from 'class-variance-authority'

export const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full text-sm font-semibold tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-olive disabled:pointer-events-none disabled:opacity-45 [&_svg]:size-4',
  {
    variants: {
      variant: {
        primary: 'bg-ink text-ivory hover:bg-ink/88',
        secondary: 'border border-ink/15 bg-transparent text-ink hover:bg-ink/5',
        olive: 'bg-olive text-white hover:bg-olive-dark',
        ghost: 'text-ink hover:bg-ink/6',
      },
      size: {
        sm: 'h-9 px-4',
        md: 'h-11 px-6',
        lg: 'h-13 px-7 text-[0.9375rem]',
        icon: 'size-10 p-0',
      },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
)
