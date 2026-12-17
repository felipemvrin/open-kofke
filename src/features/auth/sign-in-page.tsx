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
          <p className="editorial-label text-white/55">El oficio detrás de cada servicio</p>
          <h1 className="mt-6 font-display text-6xl leading-[0.95]">Un hogar pensado para tu carta.</h1>
          <p className="mt-7 max-w-md text-base leading-7 text-white/70">Gestiona tus platos con el mismo cuidado con que los creas.</p>
        </div>
        <p className="text-xs text-white/45">OPEN KOFKE — Cartas digitales creadas con intención.</p>
      </section>
      <section className="flex min-h-screen items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 lg:hidden"><Wordmark /></div>
          <Link to="/" className="mb-10 inline-flex items-center gap-2 text-sm font-medium text-ink/55 hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden="true" /> Volver al inicio
          </Link>
          <p className="editorial-label text-olive">Espacio del restaurante</p>
          <h1 className="mt-3 font-display text-5xl">Qué bueno verte.</h1>
          <p className="mt-3 text-sm leading-6 text-ink/55">La autenticación está planificada para la siguiente etapa del MVP.</p>
          <Card className="mt-8 p-6 sm:p-8">
            <form className="space-y-5" onSubmit={(event) => event.preventDefault()}>
              <label className="block text-sm font-semibold">
                Correo de trabajo
                <Input className="mt-2" type="email" name="email" autoComplete="email" placeholder="tu@restaurante.cl" />
              </label>
              <Button type="submit" className="w-full" disabled>Continuar con correo</Button>
            </form>
            <p className="mt-5 rounded-xl bg-ivory p-3 text-center text-xs leading-5 text-ink/55">
              {isSupabaseConfigured ? 'Supabase está configurado. Conecta el flujo de autenticación en la siguiente etapa.' : 'Agrega las credenciales de Supabase a .env.local antes de habilitar la autenticación.'}
            </p>
          </Card>
        </div>
      </section>
    </main>
  )
}
