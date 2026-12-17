import { ArrowRight, Check, Layers3, MenuSquare, QrCode, Sparkles } from 'lucide-react'
import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'
import { Wordmark } from '@/components/brand/wordmark'
import { Badge } from '@/components/ui/badge'
import { buttonVariants } from '@/components/ui/button-variants'
import { Card } from '@/components/ui/card'
import { cn } from '@/lib/cn'

const currentYear = new Date().getFullYear()

const benefits = [
  {
    icon: MenuSquare,
    title: 'Menus with intention',
    description: 'Present every dish through a focused editorial experience, designed around discovery rather than administration.',
  },
  {
    icon: Layers3,
    title: 'Simple to manage',
    description: 'Create categories, update dishes, and control availability without technical knowledge or operational friction.',
  },
  {
    icon: Sparkles,
    title: 'Distinctly yours',
    description: 'Express your restaurant through flexible typography, color, imagery, and a visual system that scales with your brand.',
  },
]

const sampleDishes = [
  { name: 'Charred beetroot', note: 'Labneh, walnut, dill oil', price: '$12.500' },
  { name: 'Market fish', note: 'Fennel, preserved lemon, herb broth', price: '$18.900' },
  { name: 'Wild mushroom risotto', note: 'Aged cheese, thyme, olive crumb', price: '$16.500' },
]

export function LandingPage() {
  const reduceMotion = useReducedMotion()
  const reveal = reduceMotion ? {} : { initial: { opacity: 0, y: 18 }, animate: { opacity: 1, y: 0 } }

  return (
    <main id="main-content">
      <section className="relative overflow-hidden px-5 pb-16 pt-16 sm:px-8 sm:pt-24 lg:px-12 lg:pb-24">
        <div className="pointer-events-none absolute -right-20 top-12 size-72 rounded-full border border-olive/15 sm:size-[30rem]" aria-hidden="true" />
        <div className="mx-auto grid max-w-7xl items-center gap-16 lg:grid-cols-[1.05fr_0.95fr]">
          <motion.div {...reveal} transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}>
            <Badge>Digital menus, thoughtfully crafted</Badge>
            <h1 className="text-balance mt-8 max-w-3xl font-display text-6xl leading-[0.88] tracking-[-0.035em] sm:text-7xl lg:text-[6.25rem]">
              A better way to present your <span className="italic text-olive-dark">menu.</span>
            </h1>
            <p className="mt-8 max-w-xl text-base leading-8 text-ink/58 sm:text-lg">
              OPEN KOFKE gives restaurants a considered digital home—simple to manage, beautiful to share, and built to grow.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/app" className={buttonVariants({ size: 'lg' })}>Create your workspace <ArrowRight className="size-4" aria-hidden="true" /></Link>
              <a href="#experience" className={cn(buttonVariants({ variant: 'secondary', size: 'lg' }))}>Explore the experience</a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-xs font-medium text-ink/45">
              {['Mobile-first', 'Independent menus', 'Premium by design'].map((item) => (
                <span key={item} className="inline-flex items-center gap-2"><Check className="size-3.5 text-olive" aria-hidden="true" /> {item}</span>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={reduceMotion ? false : { opacity: 0, scale: 0.96, rotate: 2 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            transition={{ duration: 0.8, delay: 0.12, ease: [0.22, 1, 0.36, 1] }}
            className="relative mx-auto w-full max-w-lg lg:max-w-none"
          >
            <div className="absolute -left-5 top-16 hidden rounded-2xl bg-clay px-5 py-4 text-white shadow-card sm:block">
              <QrCode className="size-5" aria-hidden="true" />
              <p className="mt-2 text-[0.62rem] font-bold uppercase tracking-[0.18em]">Scan & discover</p>
            </div>
            <Card className="overflow-hidden bg-paper p-3 shadow-card">
              <div className="rounded-[1rem] bg-ink text-ivory">
                <div className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                  <span className="font-display text-2xl">Oliva</span>
                  <span className="editorial-label text-white/45">Dinner · Winter</span>
                </div>
                <div className="px-7 pb-8 pt-9 sm:px-10">
                  <p className="editorial-label text-white/40">From the kitchen</p>
                  <h2 className="mt-4 font-display text-5xl leading-none sm:text-6xl">A season at the table.</h2>
                  <div className="mt-10 divide-y divide-white/10">
                    {sampleDishes.map((dish) => (
                      <div key={dish.name} className="grid grid-cols-[1fr_auto] gap-3 py-5">
                        <div>
                          <h3 className="font-display text-2xl">{dish.name}</h3>
                          <p className="mt-1 text-[0.68rem] leading-5 text-white/45">{dish.note}</p>
                        </div>
                        <span className="pt-1 text-[0.67rem] font-semibold tracking-wide text-white/65">{dish.price}</span>
                      </div>
                    ))}
                  </div>
                  <p className="mt-8 text-center text-[0.58rem] font-bold uppercase tracking-[0.2em] text-white/30">Please let us know about any allergies</p>
                </div>
              </div>
            </Card>
          </motion.div>
        </div>
      </section>

      <section id="experience" className="border-y border-ink/10 bg-paper px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto max-w-7xl">
          <div className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr] lg:items-end">
            <p className="editorial-label text-olive">The OPEN KOFKE experience</p>
            <h2 className="text-balance font-display text-5xl leading-[0.98] sm:text-6xl">Operational clarity. Editorial character. One considered platform.</h2>
          </div>
          <div className="mt-16 grid gap-4 md:grid-cols-3">
            {benefits.map(({ icon: Icon, title, description }, index) => (
              <Card key={title} className="p-7 sm:p-8">
                <div className="flex items-center justify-between">
                  <Icon className="size-5 text-olive" aria-hidden="true" />
                  <span className="font-display text-xl italic text-ink/25">0{index + 1}</span>
                </div>
                <h3 className="mt-12 font-display text-3xl">{title}</h3>
                <p className="mt-3 text-sm leading-7 text-ink/52">{description}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      <section id="workflow" className="px-5 py-20 sm:px-8 lg:px-12 lg:py-28">
        <div className="mx-auto grid max-w-7xl gap-16 lg:grid-cols-2 lg:items-center">
          <div className="relative min-h-[32rem] overflow-hidden rounded-[2rem] bg-olive p-8 text-white sm:p-12">
            <p className="editorial-label text-white/45">A workflow that stays out of the way</p>
            <div className="absolute inset-x-8 bottom-10 top-28 rounded-3xl bg-ivory p-6 text-ink sm:inset-x-12">
              <div className="flex items-center gap-2 border-b border-ink/10 pb-5">
                <span className="size-2 rounded-full bg-clay" /><span className="size-2 rounded-full bg-olive/50" /><span className="size-2 rounded-full bg-ink/10" />
              </div>
              <div className="mt-8 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-ink/10 p-5"><p className="text-xs font-bold uppercase tracking-[0.12em] text-ink/35">Menu</p><p className="mt-5 font-display text-3xl">Dinner</p><p className="mt-2 text-xs text-ink/45">12 categories · 48 dishes</p></div>
                <div className="rounded-2xl border border-ink/10 p-5"><p className="text-xs font-bold uppercase tracking-[0.12em] text-ink/35">Status</p><p className="mt-5 inline-flex rounded-full bg-olive/10 px-3 py-1 text-xs font-semibold text-olive-dark">Published</p><p className="mt-4 text-xs leading-5 text-ink/45">Last updated 4 minutes ago</p></div>
              </div>
            </div>
          </div>
          <div>
            <p className="editorial-label text-olive">For the people behind the menu</p>
            <h2 className="text-balance mt-6 font-display text-5xl leading-[0.98] sm:text-6xl">From first dish to final detail.</h2>
            <p className="mt-7 max-w-lg text-base leading-8 text-ink/58">The management experience is designed for restaurant owners and teams—not software operators. Every screen keeps the next useful action clear.</p>
            <ol className="mt-10 space-y-5">
              {['Shape your restaurant identity', 'Build and organize your menus', 'Publish, preview, and share instantly'].map((step, index) => (
                <li key={step} className="flex items-center gap-5 border-b border-ink/10 pb-5">
                  <span className="font-display text-2xl italic text-olive">0{index + 1}</span>
                  <span className="text-sm font-semibold">{step}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-ink px-5 py-20 text-ivory sm:px-8 lg:px-12 lg:py-24">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-10 lg:flex-row lg:items-end">
          <div>
            <p className="editorial-label text-ivory/45">Begin with the foundation</p>
            <h2 className="mt-5 max-w-3xl font-display text-5xl leading-none sm:text-7xl">Make every menu feel like your restaurant.</h2>
          </div>
          <Link to="/app" className={cn(buttonVariants({ variant: 'olive', size: 'lg' }), 'shrink-0')}>Open your workspace <ArrowRight className="size-4" aria-hidden="true" /></Link>
        </div>
      </section>
      <footer className="bg-ink px-5 py-8 text-ivory sm:px-8 lg:px-12">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 border-t border-white/10 pt-8 sm:flex-row sm:items-center">
          <Wordmark inverted />
          <p className="text-xs text-white/35">© {currentYear} OPEN KOFKE. Thoughtfully made.</p>
        </div>
      </footer>
    </main>
  )
}
