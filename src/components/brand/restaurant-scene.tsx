import { motion, useReducedMotion } from 'motion/react'

export function RestaurantScene() {
  const reduceMotion = useReducedMotion()
  const loop = reduceMotion ? undefined : { duration: 2.8, repeat: Number.POSITIVE_INFINITY, ease: 'easeInOut' as const }

  return (
    <div className="relative mx-auto aspect-[4/3] w-full max-w-lg" role="img" aria-label="Animación de una campana de servicio con aromas y estrellas">
      <div className="absolute inset-5 rotate-3 rounded-[2.5rem] bg-clay/20" />
      <div className="absolute inset-0 overflow-hidden rounded-[2.5rem] border border-ink/10 bg-paper shadow-card">
        <svg viewBox="0 0 600 450" className="h-full w-full" aria-hidden="true">
          <circle cx="300" cy="235" r="148" fill="#737b4a" opacity="0.09" />
          <path d="M0 390 C145 340 205 425 350 375 C470 335 530 380 600 355 L600 450 L0 450 Z" fill="#737b4a" />

          <motion.g animate={reduceMotion ? undefined : { y: [-8, 8, -8], rotate: [-1, 1, -1] }} transition={loop} style={{ transformOrigin: '300px 260px' }}>
            <ellipse cx="300" cy="338" rx="150" ry="24" fill="#1d211d" opacity="0.18" />
            <path d="M205 300 C212 225 250 188 300 188 C350 188 388 225 395 300 Z" fill="#f5f1e8" stroke="#1d211d" strokeWidth="8" />
            <path d="M180 300 H420" stroke="#1d211d" strokeWidth="10" strokeLinecap="round" />
            <path d="M155 320 H445" stroke="#f5f1e8" strokeWidth="13" strokeLinecap="round" />
            <path d="M280 188 C280 168 294 154 300 154 C306 154 320 168 320 188" fill="#1d211d" />
            <circle cx="300" cy="153" r="10" fill="#b98263" />
          </motion.g>

          <motion.path d="M260 170 C235 140 275 125 255 90" fill="none" stroke="#737b4a" strokeWidth="8" strokeLinecap="round" animate={reduceMotion ? undefined : { pathLength: [0.35, 1, 0.35], opacity: [0.25, 1, 0.25], y: [8, -8, 8] }} transition={{ ...loop, duration: 3.2 }} />
          <motion.path d="M305 170 C280 135 322 120 300 75" fill="none" stroke="#b98263" strokeWidth="8" strokeLinecap="round" animate={reduceMotion ? undefined : { pathLength: [0.35, 1, 0.35], opacity: [0.25, 1, 0.25], y: [10, -6, 10] }} transition={{ ...loop, duration: 2.7, delay: 0.2 }} />
          <motion.path d="M350 170 C330 143 365 125 345 98" fill="none" stroke="#737b4a" strokeWidth="8" strokeLinecap="round" animate={reduceMotion ? undefined : { pathLength: [0.35, 1, 0.35], opacity: [0.25, 1, 0.25], y: [6, -10, 6] }} transition={{ ...loop, duration: 3, delay: 0.35 }} />

          <motion.g animate={reduceMotion ? undefined : { scale: [0.8, 1.12, 0.8], rotate: [0, 18, 0] }} transition={{ ...loop, duration: 2.4 }} style={{ transformOrigin: '155px 155px' }}>
            <path d="M155 130 L161 146 L178 152 L161 158 L155 175 L149 158 L132 152 L149 146 Z" fill="#b98263" />
          </motion.g>
          <motion.g animate={reduceMotion ? undefined : { scale: [1.1, 0.75, 1.1], rotate: [0, -20, 0] }} transition={{ ...loop, duration: 2.6, delay: 0.3 }} style={{ transformOrigin: '450px 185px' }}>
            <path d="M450 165 L455 178 L468 183 L455 188 L450 201 L445 188 L432 183 L445 178 Z" fill="#737b4a" />
          </motion.g>
        </svg>
        <div className="absolute bottom-6 left-6 rounded-full bg-ink px-4 py-2 text-xs font-bold uppercase tracking-[0.14em] text-white">
          Listo para servir
        </div>
      </div>
    </div>
  )
}
