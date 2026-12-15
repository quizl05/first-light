import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { useMediaQuery } from './useMediaQuery.ts'
import { usePrefersReducedMotion } from './usePrefersReducedMotion.ts'

export type TiltOptions = {
  /** Largest rotation, in degrees, at the element's edges. */
  max?: number
  /** How far a `data-depth="1"` layer travels at the edges, in px; other depths scale it. */
  travel?: number
  /** Extra switch on top of the device check, e.g. only the active slide. */
  enabled?: boolean
}

/** Perspective of the tilt, in px (design/Menu card — tilt state + layers). */
const PERSPECTIVE = 900
const FOLLOW = { duration: 0.6, ease: 'power3.out' }
const GLARE = { duration: 0.35, ease: 'power3.out' }

const clamp = gsap.utils.clamp(-1, 1)

/** Tilt runs only with a fine, hovering pointer and motion allowed. */
export function useTiltAllowed() {
  const fine = useMediaQuery('(hover: hover) and (pointer: fine)')
  const reduced = usePrefersReducedMotion()
  return fine && !reduced
}

/**
 * Cursor-driven tilt. The element leans toward the pointer (up to `max` degrees, quickTo, 0.6s
 * power3.out) and eases back flat when the pointer leaves.
 *
 * - Children with `data-depth="n"` translate by the cursor offset × n × `travel`, so layers
 *   separate (nearer layers travel further).
 * - A child with `data-glare` follows the cursor (centred on it) and fades in while hovering;
 *   the element's own overflow clipping keeps it inside.
 * - Transforms only; `will-change` is set while hovering and cleared once settled.
 * - The hit area is the element's flat box, tracked on window pointermove, so a receding edge
 *   can't drop the hover and flicker. Scrolling under a still cursor re-measures it.
 * - Touch, coarse pointers and reduced motion: nothing is attached; the element stays flat.
 *
 * The perspective is in the element's own transform (perspective(900px)), equal to a perspective
 * on a parent centred on it, but independent of how large the parent is.
 */
export function useTilt<T extends HTMLElement>({ max = 8, travel = 22, enabled = true }: TiltOptions = {}) {
  const ref = useRef<T>(null)
  const on = useTiltAllowed() && enabled

  useEffect(() => {
    const el = ref.current
    if (!on || !el) return

    gsap.set(el, { transformPerspective: PERSPECTIVE })
    const rotX = gsap.quickTo(el, 'rotationX', FOLLOW)
    const rotY = gsap.quickTo(el, 'rotationY', FOLLOW)
    const layers = Array.from(el.querySelectorAll<HTMLElement>('[data-depth]'), (node) => ({
      node,
      depth: Number(node.dataset.depth) || 0,
      x: gsap.quickTo(node, 'x', FOLLOW),
      y: gsap.quickTo(node, 'y', FOLLOW),
    }))
    const glare = el.querySelector<HTMLElement>('[data-glare]')
    if (glare) gsap.set(glare, { xPercent: -50, yPercent: -50 })
    const glareX = glare ? gsap.quickTo(glare, 'x', GLARE) : null
    const glareY = glare ? gsap.quickTo(glare, 'y', GLARE) : null
    const moving = [el, ...layers.map((l) => l.node), ...(glare ? [glare] : [])]

    // The flat box: the tilted bounding box keeps its centre, offsetWidth/Height keep the size.
    type Box = { left: number; top: number; width: number; height: number }
    const measure = (): Box => {
      const r = el.getBoundingClientRect()
      const width = el.offsetWidth
      const height = el.offsetHeight
      return { left: r.left + r.width / 2 - width / 2, top: r.top + r.height / 2 - height / 2, width, height }
    }

    let box: Box | null = null
    let px = 0
    let py = 0
    let settle: gsap.core.Tween | null = null

    const inside = (b: Box) => px >= b.left && px <= b.left + b.width && py >= b.top && py <= b.top + b.height

    const apply = (b: Box) => {
      const nx = clamp(((px - b.left) / b.width) * 2 - 1)
      const ny = clamp(((py - b.top) / b.height) * 2 - 1)
      // Face turns toward the cursor: that side recedes.
      rotY(nx * max)
      rotX(-ny * max)
      for (const l of layers) {
        l.x(nx * l.depth * travel)
        l.y(ny * l.depth * travel)
      }
      glareX?.(px - b.left)
      glareY?.(py - b.top)
    }

    const update = () => {
      if (!box) return
      if (inside(box)) apply(box)
      else leave()
    }
    const onMove = (e: PointerEvent) => {
      px = e.clientX
      py = e.clientY
      update()
    }
    const onScroll = () => {
      if (!box) return
      box = measure()
      update()
    }
    // The pointer left the window.
    const onOut = (e: PointerEvent) => {
      if (!e.relatedTarget) leave()
    }

    function enter(e: PointerEvent) {
      if (box || e.pointerType === 'touch') return
      settle?.kill()
      box = measure()
      px = e.clientX
      py = e.clientY
      gsap.set(moving, { willChange: 'transform' })
      if (glare) gsap.to(glare, { opacity: 1, duration: 0.4, ease: 'power1.out', overwrite: 'auto' })
      window.addEventListener('pointermove', onMove, { passive: true })
      window.addEventListener('scroll', onScroll, { passive: true })
      document.addEventListener('pointerout', onOut)
      apply(box)
    }

    function leave() {
      if (!box) return
      box = null
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('scroll', onScroll)
      document.removeEventListener('pointerout', onOut)
      rotX(0)
      rotY(0)
      for (const l of layers) {
        l.x(0)
        l.y(0)
      }
      if (glare) gsap.to(glare, { opacity: 0, duration: 0.5, ease: 'power1.out', overwrite: 'auto' })
      settle = gsap.delayedCall(FOLLOW.duration, () => gsap.set(moving, { willChange: 'auto' }))
    }

    el.addEventListener('pointerenter', enter)
    return () => {
      el.removeEventListener('pointerenter', enter)
      // Turned off mid-hover (slide changed, setting flipped): ease back flat.
      leave()
    }
  }, [on, max, travel])

  return ref
}
