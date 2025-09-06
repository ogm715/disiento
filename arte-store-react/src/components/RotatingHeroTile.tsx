import { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'

type Props = {
  to: string
  title: string
  images: string[]
  intervalMs?: number
  pauseOnHover?: boolean
}

export default function RotatingHeroTile({ to, title, images, intervalMs = 3800, pauseOnHover = false }: Props) {
  const srcs = useMemo(() => images.filter(Boolean), [images])
  const [idx, setIdx] = useState(0)
  const [paused, setPaused] = useState(false)
  const stageRef = useRef<HTMLDivElement | null>(null)
  const timerRef = useRef<number | null>(null)
  const videoDurRef = useRef<Record<string, number>>({}) // seconds
  const ioRef = useRef<IntersectionObserver | null>(null)

  // Pause non-active videos to save CPU and play active (con retardo para un crossfade más suave)
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const vids = Array.from(stage.querySelectorAll('video')) as HTMLVideoElement[]
    // reproduce el activo
    vids.forEach((v, i) => { if (i === idx && !paused) { v.play().catch(()=>{}) } })
    // pausa los demás tras 1000ms para permitir un fade-out más largo
    const t = window.setTimeout(() => {
      vids.forEach((v, i) => { if (i !== idx) { try { v.pause() } catch {} } })
    }, 1000)
    return () => window.clearTimeout(t)
  }, [idx, paused])

  // Collect video durations and advance on ended
  useEffect(() => {
    const stage = stageRef.current
    if (!stage) return
    const vids = Array.from(stage.querySelectorAll('video')) as HTMLVideoElement[]
    const metaFns: Array<[(this: HTMLVideoElement, ev: Event) => any, HTMLVideoElement]> = []
    const onEnded = () => setIdx(i => (i + 1) % srcs.length)
    vids.forEach((v) => {
      const fn = () => { if (v.duration && isFinite(v.duration)) videoDurRef.current[v.currentSrc || v.src] = v.duration }
      v.addEventListener('loadedmetadata', fn)
      v.addEventListener('ended', onEnded)
      metaFns.push([fn, v])
    })
    return () => {
      metaFns.forEach(([fn, v]) => v.removeEventListener('loadedmetadata', fn))
      vids.forEach((v) => v.removeEventListener('ended', onEnded))
    }
  }, [srcs])

  // Schedule next change with per-media duration
  useEffect(() => {
    const clear = () => { if (timerRef.current) { window.clearTimeout(timerRef.current); timerRef.current = null } }
    clear()
    if (srcs.length <= 1 || paused) return
    const current = srcs[idx] || ''
    const isVideo = /\.mp4($|\?)/i.test(current)
    let delay = Math.max(1500, intervalMs)
    if (isVideo) {
      // Use known duration or a sensible default (6s)
      const dur = videoDurRef.current[current] || 6
      delay = Math.max(delay, dur * 1000)
    }
    timerRef.current = window.setTimeout(() => setIdx(i => (i + 1) % srcs.length), delay) as unknown as number
    return clear
  }, [idx, srcs, paused, intervalMs])

  // Ensure autoplay by nudging play when tile enters viewport (iOS/Safari quirks)
  useEffect(() => {
    const stage = stageRef.current
    if (!stage || typeof IntersectionObserver === 'undefined') return
    ioRef.current?.disconnect()
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (e.isIntersecting) {
          const vids = Array.from(stage.querySelectorAll('video')) as HTMLVideoElement[]
          const v = vids[idx]
          if (v) { v.muted = true; (v as any).playsInline = true; try { v.play().catch(()=>{}) } catch {} }
        } else {
          const vids = Array.from(stage.querySelectorAll('video')) as HTMLVideoElement[]
          vids.forEach(v => { try { v.pause() } catch {} })
        }
      })
    }, { threshold: 0.01 })
    io.observe(stage)
    ioRef.current = io
    return () => { io.disconnect() }
  }, [idx])
  return (
    <Link to={to} className="hero-tile" onMouseEnter={()=> pauseOnHover && setPaused(true)} onMouseLeave={()=> pauseOnHover && setPaused(false)}>
      <div className="hero-tile__stage" aria-hidden ref={stageRef}>
        {srcs.map((src, i) => {
          const isVideo = /\.mp4($|\?)/i.test(src)
          const cls = `hero-tile__media ${i===idx?'is-active':''}`
          return isVideo ? (
            <video
              key={src+String(i)}
              className={cls}
              muted
              playsInline
              autoPlay
              loop
              preload="auto"
              aria-hidden
              // @ts-ignore - vendor attribute for iOS inline playback
              webkit-playsinline="true"
              controls={false}
              controlsList="nodownload nofullscreen noplaybackrate"
              disablePictureInPicture
              onPlay={(e)=>{ const v=e.currentTarget; if (i!==idx) v.pause(); }}
              onLoadedMetadata={(e)=>{ if (i===idx && !paused) { try { e.currentTarget.currentTime = 0; e.currentTarget.play().catch(()=>{}) } catch{} } }}
            >
              <source src={src} type="video/mp4" />
            </video>
          ) : (
            <img key={src+String(i)} src={src} alt="" loading="lazy" decoding="async" className={cls} />
          )
        })}
      </div>
      <span className="hero-tile__title">{title}</span>
    </Link>
  )
}
