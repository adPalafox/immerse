import { useEffect, useRef } from 'react'
import { LivingCycle } from '../../lib/livingCycle'
import { preloadImage, preloadImages } from '../../lib/imagePreloader'
import { drawScene, resizeCanvas } from '../../lib/sceneRenderer'
import type { Camera } from '../../lib/sceneRenderer'
import type { ViewerSettings } from '../../types/scene'

interface SceneCanvasProps {
  fastImageUrl: string
  fullImageUrl: string
  livingFrameUrls?: string[]
  living: boolean
  settings: ViewerSettings
  enabled: boolean
  subscribeFrame: (listener: (camera: Camera, phase: number) => void) => () => void
  onReady: () => void
}

export function SceneCanvas({
  fastImageUrl,
  fullImageUrl,
  livingFrameUrls,
  living,
  settings,
  enabled,
  subscribeFrame,
  onReady,
}: SceneCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const livingCycleRef = useRef<LivingCycle | null>(null)
  const imagesRef = useRef<{
    fast: HTMLImageElement | null
    full: HTMLImageElement | null
    living: HTMLImageElement[]
  }>({ fast: null, full: null, living: [] })
  const livingRef = useRef(living)
  const settingsRef = useRef(settings)
  const readyRef = useRef(false)
  const cameraRef = useRef<Camera>({ panX: 0, panY: 0, zoom: settings.initialZoom })
  const phaseRef = useRef(0)

  livingRef.current = living
  settingsRef.current = settings

  useEffect(() => {
    let cancelled = false

    const load = async () => {
      try {
        const fast = await preloadImage(fastImageUrl)
        if (cancelled) return
        imagesRef.current.fast = fast

        const livingUrls = livingFrameUrls ?? []
        const livingImgs =
          livingUrls.length > 0 ? await preloadImages(livingUrls) : []
        if (cancelled) return
        imagesRef.current.living = livingImgs

        const cycle = new LivingCycle(livingImgs.length > 0 ? livingImgs : [fast], living)
        livingCycleRef.current = cycle

        void preloadImage(fullImageUrl).then((full) => {
          if (!cancelled) imagesRef.current.full = full
        })

        readyRef.current = true
        onReady()
      } catch {
        if (!cancelled) onReady()
      }
    }

    void load()
    return () => {
      cancelled = true
    }
  }, [fastImageUrl, fullImageUrl, livingFrameUrls, onReady])

  useEffect(() => {
    livingCycleRef.current?.setEnabled(living)
  }, [living])

  useEffect(() => {
    const livingImgs = imagesRef.current.living
    if (livingImgs.length > 0) {
      livingCycleRef.current?.setFrames(livingImgs)
    }
  }, [livingFrameUrls])

  useEffect(() => {
    if (!enabled) return

    const render = () => {
      const canvas = canvasRef.current
      const container = containerRef.current
      if (!canvas || !container || !readyRef.current) return

      const rect = container.getBoundingClientRect()
      if (rect.width < 1 || rect.height < 1) return

      resizeCanvas(canvas, rect.width, rect.height)
      const ctx = canvas.getContext('2d')
      if (!ctx) return

      const { fast, full } = imagesRef.current
      const displayImg = full ?? fast

      let imageA = displayImg
      let imageB = displayImg
      let blend = 0

      if (livingRef.current && livingCycleRef.current && imagesRef.current.living.length > 1) {
        const state = livingCycleRef.current.update(performance.now())
        imageA = state.imageA
        imageB = state.imageB
        blend = state.blend
      }

      drawScene({
        ctx,
        width: rect.width,
        height: rect.height,
        imageA,
        imageB,
        blend,
        camera: cameraRef.current,
        phase: phaseRef.current,
        settings: settingsRef.current,
      })
    }

    const unsub = subscribeFrame((camera, phase) => {
      cameraRef.current = camera
      phaseRef.current = phase
      render()
    })

    const ro = new ResizeObserver(() => render())
    if (containerRef.current) ro.observe(containerRef.current)

    return () => {
      unsub()
      ro.disconnect()
    }
  }, [enabled, subscribeFrame])

  return (
    <div ref={containerRef} className="scene-canvas-wrap">
      <canvas ref={canvasRef} className="scene-canvas" />
    </div>
  )
}
