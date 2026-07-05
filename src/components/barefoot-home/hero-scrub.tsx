"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"

const FRAME_COUNT = 156
const FRAME_WIDTH = 1280
const FRAME_HEIGHT = 720
// Scrub becomes interactive once this many frames are decoded; the rest keep
// streaming in and the draw loop picks them up as the frontier advances.
const READY_THRESHOLD = 30
const FETCH_CONCURRENCY = 6

const frameUrl = (i: number) => `/media/hero-seq/frame-${String(i).padStart(3, "0")}.webp`

type Frame = ImageBitmap | HTMLImageElement

/**
 * Scroll-scrubbed canvas background for the homepage hero.
 *
 * The poster <Image> (priority, = frame 000 of the sequence) paints with the
 * initial HTML on every device and is the only hero media on mobile,
 * reduced-motion, and Save-Data. On desktop (lg+) the WebP frame sequence
 * loads after window load + idle; scroll progress across the hero maps to
 * frame index, drawn cover-fit inside requestAnimationFrame. The canvas is
 * decorative (aria-hidden) and never affects layout.
 */
export function HeroScrub() {
  const containerRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    if (!window.matchMedia("(min-width: 1024px)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection
    if (connection?.saveData) return

    const container = containerRef.current
    const canvas = canvasRef.current
    if (!container || !canvas) return
    const ctx = canvas.getContext("2d")
    if (!ctx) return

    const abort = new AbortController()
    const frames: (Frame | null)[] = new Array(FRAME_COUNT).fill(null)
    let frontier = 0 // frames [0, frontier) are all decoded
    let progress = 0 // latest scroll progress, written by the scroll listener
    let scrollRange = 1 // px of scroll mapped to the full sequence
    let lastDrawn = -1
    let intersecting = false
    let rafId: number | null = null
    let idleId: number | undefined
    let timeoutId: number | undefined
    let started = false
    let disposed = false

    // ── drawing ──────────────────────────────────────────────────────
    const resize = () => {
      // The only intentional layout reads; re-run on resize, never per frame.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(container.clientWidth * dpr)
      canvas.height = Math.round(container.clientHeight * dpr)
      scrollRange = Math.max(container.clientHeight * 0.85, 1)
      lastDrawn = -1 // force redraw at the new size
    }

    const drawFrame = (idx: number) => {
      const frame = frames[idx]
      if (!frame) return
      const cw = canvas.width
      const ch = canvas.height
      const scale = Math.max(cw / FRAME_WIDTH, ch / FRAME_HEIGHT)
      const dw = FRAME_WIDTH * scale
      const dh = FRAME_HEIGHT * scale
      ctx.drawImage(frame, (cw - dw) / 2, (ch - dh) / 2, dw, dh)
      lastDrawn = idx
    }

    const loop = () => {
      rafId = null
      const target = Math.round(progress * (FRAME_COUNT - 1))
      // Never wait on an undecoded frame: draw the nearest one behind the
      // contiguous decode frontier and catch up as it advances.
      const idx = Math.min(target, frontier - 1)
      if (idx >= 0 && idx !== lastDrawn) drawFrame(idx)
      if (intersecting) rafId = requestAnimationFrame(loop)
    }

    const startLoop = () => {
      if (rafId === null && intersecting && frontier > 0) {
        rafId = requestAnimationFrame(loop)
      }
    }

    // ── scroll / visibility ──────────────────────────────────────────
    const onScroll = () => {
      // Track only; all drawing happens inside requestAnimationFrame.
      progress = Math.min(Math.max(window.scrollY / scrollRange, 0), 1)
    }

    const observer = new IntersectionObserver(([entry]) => {
      intersecting = entry.isIntersecting
      if (intersecting) startLoop()
      else if (rafId !== null) {
        cancelAnimationFrame(rafId)
        rafId = null
      }
    })

    // ── frame streaming ──────────────────────────────────────────────
    const decode = async (i: number): Promise<void> => {
      const res = await fetch(frameUrl(i), { signal: abort.signal })
      const blob = await res.blob()
      if (typeof createImageBitmap === "function") {
        frames[i] = await createImageBitmap(blob)
      } else {
        const img = document.createElement("img")
        img.src = URL.createObjectURL(blob)
        await img.decode()
        frames[i] = img
      }
    }

    const stream = async () => {
      let next = 0
      const worker = async () => {
        while (next < FRAME_COUNT && !disposed) {
          const i = next++
          try {
            await decode(i)
          } catch {
            if (disposed) return
            // A failed frame is skipped; the draw loop clamps to the frontier.
          }
          while (frontier < FRAME_COUNT && frames[frontier]) frontier++
          if (frontier >= READY_THRESHOLD && !disposed) setReady(true)
        }
      }
      await Promise.all(Array.from({ length: FETCH_CONCURRENCY }, worker))
    }

    const start = () => {
      if (started || disposed) return
      started = true
      resize()
      onScroll()
      window.addEventListener("scroll", onScroll, { passive: true })
      window.addEventListener("resize", resize)
      observer.observe(container)
      void stream()
    }

    // ── defer everything until after load + idle ─────────────────────
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(start, { timeout: 4000 })
      } else {
        timeoutId = window.setTimeout(start, 1500)
      }
    }
    if (document.readyState === "complete") {
      schedule()
    } else {
      window.addEventListener("load", schedule, { once: true })
    }

    return () => {
      disposed = true
      abort.abort()
      window.removeEventListener("load", schedule)
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId)
      }
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
      window.removeEventListener("scroll", onScroll)
      window.removeEventListener("resize", resize)
      observer.disconnect()
      if (rafId !== null) cancelAnimationFrame(rafId)
      for (const frame of frames) {
        if (frame && "close" in frame) frame.close()
      }
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden"
    >
      <Image
        src="/media/hero-poster.jpg"
        alt=""
        fill
        priority
        quality={60}
        sizes="100vw"
        className="object-cover"
      />
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="ha-scrim absolute inset-0" />
    </div>
  )
}
