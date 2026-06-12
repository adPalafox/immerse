import { useCallback, useEffect, useRef } from 'react'
import type { ViewerSettings } from '../types/scene'
import type { Camera } from '../lib/sceneRenderer'

export type { Camera as CameraState }

interface UseImmersiveCameraOptions {
  settings: ViewerSettings
  enabled?: boolean
  gyroEnabled?: boolean
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value))
}

type FrameListener = (camera: Camera, phase: number) => void

export function useImmersiveCamera({
  settings,
  enabled = true,
  gyroEnabled = false,
}: UseImmersiveCameraOptions) {
  const cameraRef = useRef<Camera>({
    panX: 0,
    panY: 0,
    zoom: settings.initialZoom,
  })

  const driftRef = useRef({ phase: 0, resetHoldUntil: 0 })
  const listenersRef = useRef(new Set<FrameListener>())

  const dragRef = useRef({
    active: false,
    pointerId: -1,
    startX: 0,
    startY: 0,
    originPanX: 0,
    originPanY: 0,
    pinchDist: 0,
    originZoom: settings.initialZoom,
    pinching: false,
  })

  const settingsRef = useRef(settings)
  settingsRef.current = settings

  const subscribeFrame = useCallback((listener: FrameListener) => {
    listenersRef.current.add(listener)
    listener(cameraRef.current, driftRef.current.phase)
    return () => listenersRef.current.delete(listener)
  }, [])

  const clampPan = useCallback((panX: number, panY: number, zoom: number) => {
    const s = settingsRef.current
    return {
      panX: clamp(panX, -s.panLimitX * zoom, s.panLimitX * zoom),
      panY: clamp(panY, -s.panLimitY * zoom, s.panLimitY * zoom),
    }
  }, [])

  const applyCamera = useCallback((partial: Partial<Camera>) => {
    const next = { ...cameraRef.current, ...partial }
    const p = clampPan(next.panX, next.panY, next.zoom)
    cameraRef.current = { panX: p.panX, panY: p.panY, zoom: next.zoom }
  }, [clampPan])

  const setZoom = useCallback(
    (zoom: number) => {
      const s = settingsRef.current
      const z = clamp(zoom, s.minZoom, s.maxZoom)
      applyCamera({ zoom: z })
    },
    [applyCamera],
  )

  const reset = useCallback(() => {
    const s = settingsRef.current
    driftRef.current.phase = 0
    driftRef.current.resetHoldUntil = performance.now() + 1200
    cameraRef.current = { panX: 0, panY: 0, zoom: s.initialZoom }
  }, [])

  useEffect(() => {
    if (!enabled) return

    let frame = 0
    const tick = () => {
      const s = settingsRef.current
      const now = performance.now()
      const drag = dragRef.current

      if (!drag.active && !drag.pinching && now >= driftRef.current.resetHoldUntil) {
        driftRef.current.phase += s.autoDriftSpeed
        const t = driftRef.current.phase
        const driftX = Math.sin(t * 0.7) * s.panLimitX * 0.35
        const driftY = Math.cos(t * 0.5) * s.panLimitY * 0.25
        const zoom =
          s.initialZoom + Math.sin(t * 0.35) * 0.01 * s.motionIntensity
        const p = clampPan(driftX, driftY, zoom)
        cameraRef.current = { panX: p.panX, panY: p.panY, zoom }
      }

      listenersRef.current.forEach((fn) =>
        fn(cameraRef.current, driftRef.current.phase),
      )
      frame = requestAnimationFrame(tick)
    }

    frame = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(frame)
  }, [enabled, clampPan])

  useEffect(() => {
    if (!gyroEnabled) return

    const onOrient = (e: DeviceOrientationEvent) => {
      if (dragRef.current.active || dragRef.current.pinching) return
      const s = settingsRef.current
      const beta = (e.beta ?? 0) - 45
      const gamma = e.gamma ?? 0
      const panX = clamp((gamma / 45) * s.panLimitX, -s.panLimitX, s.panLimitX)
      const panY = clamp((beta / 60) * s.panLimitY, -s.panLimitY, s.panLimitY)
      const z = cameraRef.current.zoom
      const p = clampPan(panX, panY, z)
      cameraRef.current = { panX: p.panX, panY: p.panY, zoom: z }
    }

    window.addEventListener('deviceorientation', onOrient)
    return () => window.removeEventListener('deviceorientation', onOrient)
  }, [gyroEnabled, clampPan])

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    if (e.pointerType === 'touch' && dragRef.current.pinching) return
    dragRef.current = {
      ...dragRef.current,
      active: true,
      pointerId: e.pointerId,
      startX: e.clientX,
      startY: e.clientY,
      originPanX: cameraRef.current.panX,
      originPanY: cameraRef.current.panY,
    }
    ;(e.currentTarget as HTMLElement).setPointerCapture(e.pointerId)
  }, [])

  const onPointerMove = useCallback(
    (e: React.PointerEvent) => {
      const drag = dragRef.current
      if (drag.pinching) return
      if (!drag.active || drag.pointerId !== e.pointerId) return
      const dx = (e.clientX - drag.startX) / window.innerWidth
      const dy = (e.clientY - drag.startY) / window.innerHeight
      const panX = drag.originPanX - dx * 0.55
      const panY = drag.originPanY - dy * 0.55
      const p = clampPan(panX, panY, cameraRef.current.zoom)
      cameraRef.current = { panX: p.panX, panY: p.panY, zoom: cameraRef.current.zoom }
    },
    [clampPan],
  )

  const endPointer = useCallback((e: React.PointerEvent) => {
    const drag = dragRef.current
    if (drag.pointerId === e.pointerId) {
      drag.active = false
      drag.pointerId = -1
    }
  }, [])

  const onWheel = useCallback(
    (e: React.WheelEvent) => {
      e.preventDefault()
      const delta = -e.deltaY * 0.0012
      setZoom(cameraRef.current.zoom + delta)
    },
    [setZoom],
  )

  const onTouchStart = useCallback((e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      dragRef.current.pinchDist = Math.hypot(dx, dy)
      dragRef.current.originZoom = cameraRef.current.zoom
      dragRef.current.pinching = true
      dragRef.current.active = false
    }
  }, [])

  const onTouchMove = useCallback(
    (e: React.TouchEvent) => {
      if (e.touches.length !== 2 || dragRef.current.pinchDist <= 0) return
      e.preventDefault()
      const dx = e.touches[0].clientX - e.touches[1].clientX
      const dy = e.touches[0].clientY - e.touches[1].clientY
      const dist = Math.hypot(dx, dy)
      const scale = dist / dragRef.current.pinchDist
      setZoom(dragRef.current.originZoom * scale)
    },
    [setZoom],
  )

  const onTouchEnd = useCallback((e: React.TouchEvent) => {
    if (e.touches.length < 2) {
      dragRef.current.pinching = false
      dragRef.current.pinchDist = 0
    }
  }, [])

  return {
    cameraRef,
    subscribeFrame,
    reset,
    setZoom,
    dragRef,
    handlers: {
      onPointerDown,
      onPointerMove,
      onPointerUp: endPointer,
      onPointerCancel: endPointer,
      onWheel,
      onTouchStart,
      onTouchMove,
      onTouchEnd,
    },
  }
}
