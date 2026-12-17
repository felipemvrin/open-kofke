import { ArrowLeft, Check, Mail } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { Wordmark } from '@/components/brand/wordmark'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import { useAuth } from '@/features/auth/use-auth'

function getRedirectPath(value: unknown) {
  if (typeof value !== 'string') return '/app'

  try {
    const url = new URL(value, window.location.origin)
    return url.origin === window.location.origin && (url.pathname === '/app' || url.pathname.startsWith('/app/'))
      ? `${url.pathname}${url.search}${url.hash}`
      : '/app'
  } catch {
    return '/app'
  }
}

export function SignInPage() {
  const { user, isConfigured, isLoading, signInWithEmail } = useAuth()
  const location = useLocation()
  const requestedPath = (location.state as { from?: unknown } | null)?.from
  const redirectPath = getRedirectPath(requestedPath)
  const [email, setEmail] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isSent, setIsSent] = useState(false)
  const [error, setError] = useState<string | null>(null)

  if (user) return <Navigate to={redirectPath} replace />

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setError(null)
    setIsSending(true)

    try {
      await signInWithEmail(email.trim(), redirectPath)
      setIsSent(true)
    } catch {
      setError('No pudimos enviar el enlace. Revisa el correo e inténtalo nuevamente.')
    } finally {
      setIsSending(false)
    }
  }

  return (
    <main className="grid min-h-screen bg-ivory lg:grid-cols-[1.05fr_0.95fr]">
      <section className="relative hidden overflow-hidden bg-olive p-12 text-white lg:flex lg:flex-col">
        <Wordmark inverted />
        <div className="my-auto max-w-lg">
          <p className="editorial-label text-white/55">Tu restaurante, más cerca</p>
          <h1 className="mt-6 font-display text-6xl leading-[0.95]">Crea, ordena y publica tu carta.</h1>
          <p className="mt-7 max-w-md text-base leading-7 text-white/70">Un acceso simple. Sin contraseñas que recordar.</p>
        </div>
        <p className="text-xs text-white/45">OPEN KOFKE — Cartas digitales creadas con intención.</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden"><Wordmark /></div>
          <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-ink/55 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Volver al inicio
          </Link>
          <p className="editorial-label text-olive">Acceso al restaurante</p>
          <h1 className="mt-3 font-display text-5xl">Tu mesa está lista.</h1>
          <p className="mt-3 text-sm leading-6 text-ink/55">Te enviaremos un enlace seguro para entrar.</p>
          <Card className="mt-8 p-6 sm:p-8">
            {isSent ? (
              <div role="status" className="text-center">
                <span className="mx-auto grid size-12 place-items-center rounded-full bg-olive/10 text-olive"><Check className="size-5" aria-hidden="true" /></span>
                <h2 className="mt-5 font-display text-3xl">Revisa tu correo</h2>
                <p className="mt-3 text-sm leading-6 text-ink/55">Enviamos el enlace a <strong className="text-ink">{email}</strong>.</p>
                <Button variant="ghost" className="mt-5" onClick={() => setIsSent(false)}>Usar otro correo</Button>
              </div>
            ) : (
              <form className="space-y-5" onSubmit={handleSubmit}>
                <label className="block text-sm font-semibold" htmlFor="email">
                  Correo de trabajo
                  <Input id="email" className="mt-2" type="email" name="email" autoComplete="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="tu@restaurante.cl" required />
                </label>
                {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}
                <Button type="submit" className="w-full" disabled={!isConfigured || isLoading || isSending}>
                  <Mail className="size-4" aria-hidden="true" /> {isSending ? 'Enviando enlace…' : 'Continuar con correo'}
                </Button>
              </form>
            )}
            {!isConfigured && (
              <p className="mt-5 rounded-xl bg-ivory p-3 text-center text-xs leading-5 text-ink/55">
                Agrega las credenciales públicas de Supabase a `.env.local` para habilitar el acceso.
              </p>
            )}
          </Card>
        </div>
      </section>
    </main>
  )
}
