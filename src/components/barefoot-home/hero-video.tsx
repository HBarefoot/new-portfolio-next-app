"use client"

import { useEffect, useState } from "react"
import Image from "next/image"

/**
 * Ambient background media for the homepage hero.
 *
 * The poster <Image> is the LCP element and is always rendered (SSR, priority).
 * The <video> is a progressive enhancement that mounts only when ALL hold:
 *   - viewport is lg+ (checked via matchMedia at mount, so mobile never downloads it)
 *   - prefers-reduced-motion is not "reduce"
 *   - the connection has not requested data saving
 *   - the window load event has fired and the main thread is idle
 * It then fades in over the poster — no layout change, zero CLS.
 */
export function HeroVideo() {
  const [mountVideo, setMountVideo] = useState(false)
  const [playing, setPlaying] = useState(false)

  useEffect(() => {
    if (!window.matchMedia("(min-width: 1024px)").matches) return
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } })
      .connection
    if (connection?.saveData) return

    let idleId: number | undefined
    let timeoutId: number | undefined
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") {
        idleId = window.requestIdleCallback(() => setMountVideo(true), { timeout: 4000 })
      } else {
        timeoutId = window.setTimeout(() => setMountVideo(true), 1500)
      }
    }
    if (document.readyState === "complete") {
      schedule()
    } else {
      window.addEventListener("load", schedule, { once: true })
    }
    return () => {
      window.removeEventListener("load", schedule)
      if (idleId !== undefined && typeof window.cancelIdleCallback === "function") {
        window.cancelIdleCallback(idleId)
      }
      if (timeoutId !== undefined) window.clearTimeout(timeoutId)
    }
  }, [])

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
      <Image
        src="/media/hero-poster.jpg"
        alt=""
        fill
        priority
        quality={60}
        sizes="100vw"
        className="object-cover"
      />
      {mountVideo && (
        <video
          className={`absolute inset-0 h-full w-full object-cover ${
            playing ? "ha-video-in" : "opacity-0"
          }`}
          autoPlay
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          onPlaying={() => setPlaying(true)}
          ref={(el) => {
            // React does not always reflect `muted` as an attribute; set it
            // directly so mobile Safari / Chrome allow autoplay.
            if (el) el.muted = true
          }}
        >
          <source src="/media/hero-loop.webm" type="video/webm" />
          <source src="/media/hero-loop.mp4" type="video/mp4" />
        </video>
      )}
      <div className="ha-scrim absolute inset-0" />
    </div>
  )
}
