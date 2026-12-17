import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { buttonVariants } from '@/components/ui/button-variants'

export function NotFoundPage() {
  return (
    <main className="grid min-h-screen place-items-center bg-ivory px-5 text-center">
      <div>
        <p className="editorial-label text-olive">404 · Off the menu</p>
        <h1 className="mt-4 font-display text-7xl">This table is empty.</h1>
        <p className="mx-auto mt-5 max-w-md text-sm leading-6 text-ink/55">The page you requested does not exist or is no longer available.</p>
        <Link to="/" className={buttonVariants({ className: 'mt-8' })}><ArrowLeft className="size-4" aria-hidden="true" /> Return home</Link>
      </div>
    </main>
  )
}
