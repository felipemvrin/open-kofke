import { Sparkles } from 'lucide-react'
import { Card } from '@/components/ui/card'

export function ComingSoonPage() {
  return (
    <main className="mx-auto max-w-4xl px-5 py-16 sm:px-8">
      <Card className="p-10 text-center sm:p-16">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-olive/10 text-olive"><Sparkles className="size-5" aria-hidden="true" /></span>
        <h1 className="mt-6 font-display text-4xl">Built in the next increment.</h1>
        <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink/50">The feature route and application shell already exist, keeping navigation stable as domain functionality is added.</p>
      </Card>
    </main>
  )
}
