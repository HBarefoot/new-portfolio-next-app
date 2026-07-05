"use client"

import { useEffect, useRef, useState } from "react"
import Image from "next/image"

const FRAME_COUNT = 156
// Frames are Lanczos-upscaled offline from the 720p source to 1600×900 so the
// runtime canvas upscale stays ≤ ~2× on retina desktops (720p needed ~2.5×,
// which read as pixelation on the crisp wireframe footage).
const FRAME_WIDTH = 1600
const FRAME_HEIGHT = 900
// Draw at 90% of cover-fit: "zooms out" the footage so less of the frame is
// cropped and the upscale drops further; the exposed border is hidden by the
// canvas edge-feather mask with the poster showing through behind it.
const ZOOM = 0.9
// Scrub becomes interactive once this many frame blobs are fetched.
const READY_THRESHOLD = 30
const FETCH_CONCURRENCY = 6
// Bitmaps are decoded for frames within DECODE_AHEAD of the current frame and
// released beyond DECODE_DROP, so decoded-frame memory stays bounded
// (~130 MB typical at 1600×900) instead of holding all 156 decoded frames
// (~900 MB). Compressed blobs for the whole sequence total ~7 MB and are kept.
const DECODE_AHEAD = 10
const DECODE_DROP = 16
const DECODE_CONCURRENCY = 3

// The path suffix is a cache-buster: frame content once changed while URLs
// stayed stable, and stale browser/CDN copies survived a deploy. Bump the
// suffix whenever the sequence is regenerated.
const frameUrl = (i: number) => `/media/hero-seq-3/frame-${String(i).padStart(3, "0")}.webp`

type Frame = ImageBitmap | HTMLImageElement

/**
 * Page-wide scroll-scrubbed canvas backdrop for the homepage.
 *
 * A fixed, full-viewport canvas sits behind every section (negative z-index,
 * aria-hidden); scroll progress across the whole document maps to frame
 * index, so the brand network keeps assembling as the visitor moves through
 * the page. The poster <Image> (= frame 000) paints with the initial HTML and
 * is the only backdrop on mobile, reduced-motion, and Save-Data. Frames load
 * after window load + idle; drawing happens only inside requestAnimationFrame.
 */
export function PageScrub() {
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
    const blobs: (Blob | null)[] = new Array(FRAME_COUNT).fill(null)
    const frames: (Frame | null)[] = new Array(FRAME_COUNT).fill(null)
    const decoding = new Set<number>()
    let blobCount = 0
    let progress = 0
    let scrollRange = 1
    let lastDrawn = -1
    let rafId: number | null = null
    let idleId: number | undefined
    let timeoutId: number | undefined
    let started = false
    let disposed = false
    let announcedReady = false

    // ── decode window management ─────────────────────────────────────
    const releaseFrame = (i: number) => {
      const frame = frames[i]
      if (!frame) return
      if ("close" in frame) frame.close()
      else URL.revokeObjectURL(frame.src)
      frames[i] = null
    }

    const decodeFrame = async (i: number) => {
      const blob = blobs[i]
      if (!blob || frames[i] || decoding.has(i)) return
      decoding.add(i)
      try {
        if (typeof createImageBitmap === "function") {
          const bitmap = await createImageBitmap(blob)
          if (disposed) bitmap.close()
          else frames[i] = bitmap
        } else {
          const img = document.createElement("img")
          img.src = URL.createObjectURL(blob)
          await img.decode()
          if (disposed) URL.revokeObjectURL(img.src)
          else frames[i] = img
        }
      } catch {
        // Skipped frame; the draw loop falls back to the nearest neighbour.
      } finally {
        decoding.delete(i)
      }
    }

    const manageWindow = (target: number) => {
      for (let d = 0; d <= DECODE_AHEAD && decoding.size < DECODE_CONCURRENCY; d++) {
        for (const i of [target + d, target - d]) {
          if (i >= 0 && i < FRAME_COUNT && blobs[i] && !frames[i]) void decodeFrame(i)
        }
      }
      for (let i = 0; i < FRAME_COUNT; i++) {
        if (i !== 0 && frames[i] && Math.abs(i - target) > DECODE_DROP) releaseFrame(i)
      }
    }

    // ── drawing ──────────────────────────────────────────────────────
    const resize = () => {
      // The only intentional layout reads; re-run on resize, never per frame.
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(container.clientWidth * dpr)
      canvas.height = Math.round(container.clientHeight * dpr)
      // Resizing the backing store resets context state — re-apply filtering.
      ctx.imageSmoothingEnabled = true
      ctx.imageSmoothingQuality = "high"
      scrollRange = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      )
      lastDrawn = -1
    }

    const drawFrame = (idx: number) => {
      const frame = frames[idx]
      if (!frame) return
      const cw = canvas.width
      const ch = canvas.height
      const scale = Math.max(cw / FRAME_WIDTH, ch / FRAME_HEIGHT) * ZOOM
      const dw = FRAME_WIDTH * scale
      const dh = FRAME_HEIGHT * scale
      // Underscan can expose canvas around the frame — clear so previous
      // (larger) draws never linger at the edges.
      ctx.clearRect(0, 0, cw, ch)
      ctx.drawImage(frame, (cw - dw) / 2, (ch - dh) / 2, dw, dh)
      lastDrawn = idx
      if (!announcedReady && blobCount >= READY_THRESHOLD) {
        announcedReady = true
        setReady(true)
      }
    }

    const nearestDecoded = (target: number): number => {
      for (let d = 0; d < FRAME_COUNT; d++) {
        if (target - d >= 0 && frames[target - d]) return target - d
        if (target + d < FRAME_COUNT && frames[target + d]) return target + d
      }
      return -1
    }

    const loop = () => {
      rafId = null
      const target = Math.round(progress * (FRAME_COUNT - 1))
      manageWindow(target)
      const idx = nearestDecoded(target)
      if (idx >= 0 && idx !== lastDrawn) drawFrame(idx)
      if (!document.hidden) rafId = requestAnimationFrame(loop)
    }

    // ── scroll / visibility ──────────────────────────────────────────
    const onScroll = () => {
      // Track only; all drawing happens inside requestAnimationFrame.
      progress = Math.min(Math.max(window.scrollY / scrollRange, 0), 1)
    }

    const onVisibility = () => {
      if (document.hidden) {
        if (rafId !== null) {
          cancelAnimationFrame(rafId)
          rafId = null
        }
      } else if (started && rafId === null) {
        rafId = requestAnimationFrame(loop)
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      // Document height changes (lazy content) shift the scroll range.
      scrollRange = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      )
      onScroll()
    })

    // ── frame streaming ──────────────────────────────────────────────
    const stream = async () => {
      let next = 0
      const worker = async () => {
        while (next < FRAME_COUNT && !disposed) {
          const i = next++
          try {
            const res = await fetch(frameUrl(i), { signal: abort.signal })
            blobs[i] = await res.blob()
            blobCount++
          } catch {
            if (disposed) return
          }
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
      document.addEventListener("visibilitychange", onVisibility)
      resizeObserver.observe(document.body)
      void stream()
      rafId = requestAnimationFrame(loop)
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
      document.removeEventListener("visibilitychange", onVisibility)
      resizeObserver.disconnect()
      if (rafId !== null) cancelAnimationFrame(rafId)
      for (let i = 0; i < FRAME_COUNT; i++) releaseFrame(i)
    }
  }, [])

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 -z-10 overflow-hidden"
    >
      <Image
        src="/media/hero-poster-3.jpg"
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
        // Feather the canvas edges so the 90%-of-cover underscan blends into
        // the poster/scrim behind it instead of ending in a hard frame edge.
        style={{
          maskImage:
            "radial-gradient(130% 130% at 50% 50%, #000 78%, transparent 99%)",
          WebkitMaskImage:
            "radial-gradient(130% 130% at 50% 50%, #000 78%, transparent 99%)",
        }}
        className={`absolute inset-0 h-full w-full transition-opacity duration-700 ${
          ready ? "opacity-100" : "opacity-0"
        }`}
      />
      <div className="pg-scrim absolute inset-0" />
    </div>
  )
}
