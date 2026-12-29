import { useEffect, useRef, useState } from 'react'

const GLIDE_MS = 850

// Scrolling for the landing page: `count` full-screen slides pinned in `stage`,
// followed by normal content.
// - Sets --p on the stage (0 = first slide, 1.5 = halfway from the second to the
//   third), which the CSS uses to fade slides in step with the scroll.
// - One wheel notch or trackpad swipe glides one slide. Touch and keyboard use
//   the browser's own scroll snapping.
export function useSlideScroll(count: number) {
  const stage = useRef<HTMLDivElement>(null)
  const glide = useRef<(index: number) => void>(() => {})
  const [active, setActive] = useState(0)

  useEffect(() => {
    const root = document.documentElement
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
    const slideHeight = () => stage.current?.offsetHeight || window.innerHeight
    let frame = 0

    function update() {
      const position = window.scrollY / slideHeight()
      const p = Math.min(position, count - 1)
      stage.current?.style.setProperty('--p', String(reduced.matches ? Math.round(p) : p))
      setActive(Math.min(Math.round(position), count))
    }

    function stop() {
      cancelAnimationFrame(frame)
      frame = 0
      root.style.scrollSnapType = ''
    }

    glide.current = (index) => {
      stop()
      const from = window.scrollY
      const to = Math.max(0, Math.min(index, count)) * slideHeight()
      if (reduced.matches) {
        window.scrollTo(0, to)
        return
      }
      root.style.scrollSnapType = 'none' // snapping would fight the animation
      let start: number | undefined
      const step = (now: number) => {
        start ??= now
        const t = Math.min((now - start) / GLIDE_MS, 1)
        window.scrollTo(0, from + (to - from) * (0.5 - Math.cos(Math.PI * t) / 2))
        if (t < 1) frame = requestAnimationFrame(step)
        else stop()
      }
      frame = requestAnimationFrame(step)
    }

    let lastTime = 0
    let lastSize = 0
    let lastDirection = 0
    let coasting = false // still receiving the swipe that moved the last slide

    function onWheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return
      const size = Math.abs(event.deltaY) * (event.deltaMode === 1 ? 40 : 1)
      const direction = Math.sign(event.deltaY)
      // Trackpads keep sending shrinking events after a swipe. A pause, a change
      // of direction or a full-strength event means a new one.
      if (
        event.timeStamp - lastTime > 150 ||
        direction !== lastDirection ||
        (size >= 50 && size >= lastSize)
      ) {
        coasting = false
      }
      lastTime = event.timeStamp
      lastSize = size
      lastDirection = direction

      const height = slideHeight()
      const past = window.scrollY - count * height // how far into the content below
      const inContent = past > 2 || (past > -2 && direction > 0)
      if (inContent && !frame && !coasting) return // scroll normally

      event.preventDefault()
      if (frame || coasting || !direction) return
      coasting = true
      glide.current(Math.round(window.scrollY / height) + direction)
    }

    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    window.addEventListener('wheel', onWheel, { passive: false })
    window.addEventListener('touchstart', stop, { passive: true })
    window.addEventListener('keydown', stop)
    return () => {
      stop()
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      window.removeEventListener('wheel', onWheel)
      window.removeEventListener('touchstart', stop)
      window.removeEventListener('keydown', stop)
    }
  }, [count])

  return { stage, active, goTo: (index: number) => glide.current(index) }
}
