import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Wordmark } from '@/components/brand/wordmark'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card } from '@/components/ui/card'
import { isSupabaseConfigured } from '@/config/env'

export function SignInPage() {
  return (
    <main className="grid min-h-screen bg-ivory lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-olive p-12 text-white lg:flex lg:flex-col">
        <Wordmark inverted />
        <div className="my-auto max-w-lg">
          <p className="editorial-label text-white/55">The craft behind every service</p>
          <h1 className="mt-6 font-display text-6xl leading-[0.95]">A thoughtful home for your menu.</h1>
          <p className="mt-7 max-w-md text-base leading-7 text-white/70">Manage dishes with the same care you use to create them.</p>
        </div>
        <p className="text-xs text-white/45">OPEN KOFKE — Digital menus, thoughtfully crafted.</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden"><Wordmark /></div>
          <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-ink/55 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Back to home
          </Link>
          <p className="editorial-label text-olive">Restaurant workspace</p>
          <h1 className="mt-3 font-display text-5xl">Welcome back.</h1>
          <p className="mt-3 text-sm leading-6 text-ink/55">Authentication is intentionally staged for the next MVP increment.</p>
          <Card className="mt-8 p-6 sm:p-8">
            <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
              <label className="block text-sm font-semibold">
                Work email
                <Input className="mt-2" type="email" name="email" autoComplete="email" placeholder="you@restaurant.com" />
              </label>
              <Button type="submit" className="w-full" disabled>Continue with email</Button>
            </form>
            <p className="mt-5 rounded-xl bg-ivory p-3 text-center text-xs leading-5 text-ink/55">
              {isSupabaseConfigured ? 'Supabase is configured. Connect the auth handler next.' : 'Add Supabase credentials to .env.local before enabling authentication.'}
            </p>
          </Card>
        </div>
      </section>
    </main>
  )
}
