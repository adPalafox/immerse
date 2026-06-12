import { useCallback, useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { useImmersiveCamera } from '../../hooks/useImmersiveCamera'
import { getBaseImageUrls, getResourceUrl } from '../../types/scene'
import type { Scene } from '../../types/scene'
import { SceneCanvas } from './SceneCanvas'
import { SceneDetailsPanel } from './SceneDetailsPanel'
import { ViewerControls, type ControlsMode } from './ViewerControls'

interface ImmersiveViewerProps {
  scene: Scene
  onPrev?: () => void
  onNext?: () => void
}

function isMobileGyroAvailable(): boolean {
  if (typeof window === 'undefined') return false
  if (!('DeviceOrientationEvent' in window)) return false
  return window.matchMedia('(pointer: coarse)').matches
}

function requestFullscreen(el: HTMLElement): Promise<void> {
  const req =
    el.requestFullscreen?.bind(el) ??
    (el as HTMLElement & { webkitRequestFullscreen?: () => Promise<void> }).webkitRequestFullscreen?.bind(el)
  if (req) return req()
  return Promise.reject(new Error('Fullscreen not supported'))
}

function exitFullscreen(): Promise<void> {
  const exit =
    document.exitFullscreen?.bind(document) ??
    (document as Document & { webkitExitFullscreen?: () => Promise<void> }).webkitExitFullscreen?.bind(document)
  if (exit) return exit()
  return Promise.resolve()
}

export function ImmersiveViewer({ scene, onPrev, onNext }: ImmersiveViewerProps) {
  const [loaded, setLoaded] = useState(false)
  const [controlsMode, setControlsMode] = useState<ControlsMode>('active')
  const [detailsOpen, setDetailsOpen] = useState(false)
  const [living, setLiving] = useState(scene.viewerSettings.livingModeEnabled)
  const [soundOn, setSoundOn] = useState(false)
  const [gyroOn, setGyroOn] = useState(false)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [pseudoFullscreen, setPseudoFullscreen] = useState(false)

  const containerRef = useRef<HTMLDivElement>(null)
  const audioRef = useRef<HTMLAudioElement>(null)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(undefined)

  const timelapseUrl = getResourceUrl(scene, 'timelapse')
  const panoramaUrl = getResourceUrl(scene, 'panorama')
  const audioUrl = getResourceUrl(scene, 'ambientAudio')
  const { fast: fastImageUrl, full: fullImageUrl } = getBaseImageUrls(scene)

  const usePanorama = scene.primaryResource === 'panorama' && !!panoramaUrl
  const displayFast = usePanorama ? panoramaUrl! : fastImageUrl
  const displayFull = usePanorama ? panoramaUrl! : fullImageUrl

  const livingFrames =
    timelapseUrl || usePanorama
      ? undefined
      : scene.livingFrames && scene.livingFrames.length > 1
        ? scene.livingFrames
        : undefined

  const settings = usePanorama
    ? {
        ...scene.viewerSettings,
        panLimitX: scene.viewerSettings.panLimitX * 2.2,
        maxZoom: scene.viewerSettings.maxZoom * 1.1,
      }
    : scene.viewerSettings

  const { subscribeFrame, reset, handlers } = useImmersiveCamera({
    settings,
    enabled: loaded,
    gyroEnabled: gyroOn,
  })

  const scheduleIdleUi = useCallback(() => {
    clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setControlsMode('idle'), 8000)
  }, [])

  const activateUi = useCallback(() => {
    setControlsMode('active')
    scheduleIdleUi()
  }, [scheduleIdleUi])

  const onCanvasReady = useCallback(() => {
    setLoaded(true)
  }, [])

  useEffect(() => {
    scheduleIdleUi()
    return () => clearTimeout(hideTimer.current)
  }, [scheduleIdleUi])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio || !audioUrl) return
    if (soundOn) {
      audio.volume = 0.35
      void audio.play().catch(() => setSoundOn(false))
    } else {
      audio.pause()
    }
  }, [soundOn, audioUrl])

  useEffect(() => {
    const onFs = () => {
      const active = !!(
        document.fullscreenElement ??
        (document as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement
      )
      setIsFullscreen(active)
    }
    document.addEventListener('fullscreenchange', onFs)
    document.addEventListener('webkitfullscreenchange', onFs)
    return () => {
      document.removeEventListener('fullscreenchange', onFs)
      document.removeEventListener('webkitfullscreenchange', onFs)
    }
  }, [])

  const toggleFullscreen = useCallback(async () => {
    const el = containerRef.current
    if (!el) return

    const active = !!(
      document.fullscreenElement ??
      (document as Document & { webkitFullscreenElement?: Element }).webkitFullscreenElement
    )

    try {
      if (active || pseudoFullscreen) {
        if (active) await exitFullscreen()
        setPseudoFullscreen(false)
      } else {
        await requestFullscreen(el)
      }
    } catch {
      setPseudoFullscreen((p) => !p)
    }
  }, [pseudoFullscreen])

  const toggleGyro = useCallback(async () => {
    if (!gyroOn && typeof DeviceOrientationEvent !== 'undefined') {
      const req = (
        DeviceOrientationEvent as unknown as {
          requestPermission?: () => Promise<string>
        }
      ).requestPermission
      if (req) {
        try {
          const result = await req()
          if (result !== 'granted') return
        } catch {
          return
        }
      }
    }
    setGyroOn((g) => !g)
  }, [gyroOn])

  const onStagePointerDown = useCallback(
    (e: React.PointerEvent) => {
      activateUi()
      handlers.onPointerDown(e)
    },
    [handlers, activateUi],
  )

  const handleReset = useCallback(() => {
    reset()
    activateUi()
  }, [reset, activateUi])

  const chromeProps = {
    onPointerDown: (e: React.PointerEvent) => e.stopPropagation(),
    onClick: (e: React.MouseEvent) => e.stopPropagation(),
  }

  return (
    <div
      ref={containerRef}
      className={`immersive-viewer ${loaded ? 'immersive-viewer--ready' : ''} ${pseudoFullscreen ? 'immersive-viewer--pseudo-fs' : ''}`}
    >
      {!loaded && (
        <div className="immersive-viewer__loader">
          <div className="immersive-viewer__loader-bar" />
          <p>Opening view…</p>
        </div>
      )}

      <div
        className="immersive-viewer__stage"
        onPointerDown={onStagePointerDown}
        onPointerMove={handlers.onPointerMove}
        onPointerUp={handlers.onPointerUp}
        onPointerCancel={handlers.onPointerCancel}
        onWheel={handlers.onWheel}
        onTouchStart={handlers.onTouchStart}
        onTouchMove={handlers.onTouchMove}
        onTouchEnd={handlers.onTouchEnd}
        onClick={activateUi}
      >
        {timelapseUrl && living ? (
          <video
            className="immersive-viewer__video"
            src={timelapseUrl}
            autoPlay
            loop
            muted
            playsInline
          />
        ) : (
          <SceneCanvas
            fastImageUrl={displayFast}
            fullImageUrl={displayFull}
            livingFrameUrls={livingFrames}
            living={living && !!livingFrames}
            settings={settings}
            enabled={true}
            subscribeFrame={subscribeFrame}
            onReady={onCanvasReady}
          />
        )}
      </div>

      {audioUrl && <audio ref={audioRef} src={audioUrl} loop preload="none" />}

      <div className="immersive-viewer__chrome" {...chromeProps}>
        <Link
          to="/"
          className={`immersive-viewer__back immersive-viewer__back--${controlsMode}`}
          onClick={(e) => e.stopPropagation()}
        >
          ← Gallery
        </Link>

        <SceneDetailsPanel
          scene={scene}
          open={detailsOpen}
          onClose={() => setDetailsOpen(false)}
        />

        <ViewerControls
          mode={controlsMode}
          living={living}
          livingAvailable={
            scene.viewerSettings.livingModeEnabled && (!!livingFrames || !!timelapseUrl)
          }
          soundOn={soundOn}
          soundAvailable={!!audioUrl}
          gyroOn={gyroOn}
          gyroAvailable={isMobileGyroAvailable()}
          detailsOpen={detailsOpen}
          isFullscreen={isFullscreen || pseudoFullscreen}
          onActivate={activateUi}
          onToggleLiving={() => {
            setLiving((l) => !l)
            activateUi()
          }}
          onToggleSound={() => {
            setSoundOn((s) => !s)
            activateUi()
          }}
          onToggleGyro={() => {
            void toggleGyro()
            activateUi()
          }}
          onToggleDetails={() => {
            setDetailsOpen((d) => !d)
            activateUi()
          }}
          onReset={handleReset}
          onFullscreen={() => {
            void toggleFullscreen()
            activateUi()
          }}
          onPrev={onPrev}
          onNext={onNext}
        />
      </div>
    </div>
  )
}
