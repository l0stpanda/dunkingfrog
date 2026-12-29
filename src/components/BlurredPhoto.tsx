import { useEffect, useRef } from 'react'

// Draws a blurred copy of a photo once. A CSS blur would be redone on every
// frame while slides fade, which makes scrolling stutter.
export default function BlurredPhoto({ src, className }: { src?: string; className: string }) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (!src) return
    let current = true
    const image = new Image()
    image.src = src
    image
      .decode()
      .then(() => {
        const canvas = ref.current
        if (!current || !canvas) return
        // Shrink to a few pixels, then double the size until it is smooth.
        let from: CanvasImageSource = image
        let width = 20
        let height = Math.max(1, Math.round((width * image.height) / image.width))
        for (let i = 0; i < 6; i++) {
          const to = i === 5 ? canvas : document.createElement('canvas')
          to.width = width
          to.height = height
          const context = to.getContext('2d')
          if (!context) return
          context.imageSmoothingQuality = 'high'
          context.drawImage(from, 0, 0, width, height)
          from = to
          width *= 2
          height *= 2
        }
      })
      .catch(() => {}) // no photo: the dark background shows instead
    return () => {
      current = false
    }
  }, [src])

  return <canvas ref={ref} aria-hidden className={`object-cover ${className}`} />
}
