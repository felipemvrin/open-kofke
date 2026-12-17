import { Download, ExternalLink, QrCode } from 'lucide-react'
import QRCode from 'qrcode'
import { useEffect, useState } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

export function QrPanel({ restaurantSlug, published }: { restaurantSlug: string; published: boolean }) {
  const [svg, setSvg] = useState('')
  const publicUrl = `${window.location.origin}/r/${restaurantSlug}?source=qr`

  useEffect(() => {
    void QRCode.toString(publicUrl, {
      type: 'svg',
      margin: 1,
      color: { dark: '#1d211d', light: '#fbfaf7' },
      width: 320,
    }).then(setSvg)
  }, [publicUrl])

  function downloadSvg() {
    const blob = new Blob([svg], { type: 'image/svg+xml' })
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `${restaurantSlug}-open-kofke-qr.svg`
    anchor.click()
    window.setTimeout(() => URL.revokeObjectURL(url), 0)
  }

  return (
    <Card className="p-5">
      <div className="flex items-center justify-between"><p className="editorial-label text-olive">Compartir</p><QrCode className="size-4 text-olive" aria-hidden="true" /></div>
      {svg ? <div className="mt-5 overflow-hidden rounded-2xl bg-white p-3" dangerouslySetInnerHTML={{ __html: svg }} /> : <div className="mt-5 aspect-square animate-pulse rounded-2xl bg-ink/5" />}
      <p className="mt-4 break-all text-xs leading-5 text-ink/45">{publicUrl}</p>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <Button variant="secondary" size="sm" disabled={!svg} onClick={downloadSvg}><Download className="size-4" aria-hidden="true" /> SVG</Button>
        <a href={publicUrl} target="_blank" rel="noreferrer" className="inline-flex h-9 items-center justify-center gap-2 rounded-full border border-ink/15 text-sm font-semibold"><ExternalLink className="size-4" aria-hidden="true" /> Abrir</a>
      </div>
      {!published && <p className="mt-4 rounded-xl bg-ivory p-3 text-xs leading-5 text-ink/50">El enlace estará activo públicamente cuando publiques la carta.</p>}
    </Card>
  )
}
