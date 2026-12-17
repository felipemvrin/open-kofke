import { useEffect } from 'react'

type PageMetadata = {
  title: string
  description: string
  imageUrl?: string | null
  path?: string
  noindex?: boolean
}

function setMeta(property: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[property="${property}"]`)
  if (!element) {
    element = document.createElement('meta')
    element.setAttribute('property', property)
    document.head.append(element)
  }
  element.content = content
}

export function usePageMetadata({ title, description, imageUrl, path, noindex = false }: PageMetadata) {
  useEffect(() => {
    const previousTitle = document.title
    const previousRobots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')?.content
    const fullTitle = `${title} · OPEN KOFKE`
    const canonicalUrl = `${window.location.origin}${path ?? window.location.pathname}`
    document.title = fullTitle

    let descriptionElement = document.head.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!descriptionElement) {
      descriptionElement = document.createElement('meta')
      descriptionElement.name = 'description'
      document.head.append(descriptionElement)
    }
    descriptionElement.content = description

    let robots = document.head.querySelector<HTMLMetaElement>('meta[name="robots"]')
    if (!robots) {
      robots = document.createElement('meta')
      robots.name = 'robots'
      document.head.append(robots)
    }
    robots.content = noindex ? 'noindex,nofollow' : 'index,follow'

    let canonical = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]')
    if (!canonical) {
      canonical = document.createElement('link')
      canonical.rel = 'canonical'
      document.head.append(canonical)
    }
    canonical.href = canonicalUrl

    setMeta('og:title', fullTitle)
    setMeta('og:description', description)
    setMeta('og:type', 'restaurant.menu')
    setMeta('og:url', canonicalUrl)
    if (imageUrl) setMeta('og:image', imageUrl)
    else document.head.querySelector('meta[property="og:image"]')?.remove()

    return () => {
      document.title = previousTitle
      if (previousRobots !== undefined && robots) robots.content = previousRobots
      else robots.remove()
      document.head.querySelector('meta[property="og:image"]')?.remove()
    }
  }, [description, imageUrl, noindex, path, title])
}
