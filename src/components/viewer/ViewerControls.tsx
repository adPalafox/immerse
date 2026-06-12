export type ControlsMode = 'idle' | 'active'

interface ViewerControlsProps {
  mode: ControlsMode
  living: boolean
  livingAvailable: boolean
  soundOn: boolean
  soundAvailable: boolean
  gyroOn: boolean
  gyroAvailable: boolean
  detailsOpen: boolean
  isFullscreen: boolean
  onActivate: () => void
  onToggleLiving: () => void
  onToggleSound: () => void
  onToggleGyro: () => void
  onToggleDetails: () => void
  onReset: () => void
  onFullscreen: () => void
  onPrev?: () => void
  onNext?: () => void
}

function stopEvent(e: React.SyntheticEvent) {
  e.stopPropagation()
}

function IconReset() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M3 12a9 9 0 1 0 3-6.7" />
      <path d="M3 4v5h5" />
    </svg>
  )
}

function IconInfo() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 10v6M12 7h.01" />
    </svg>
  )
}

function IconFullscreen({ exit }: { exit: boolean }) {
  return exit ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M9 4H4v5M15 4h5v5M9 20H4v-5M15 20h5v-5" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" />
    </svg>
  )
}

function IconSound({ on }: { on: boolean }) {
  return on ? (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      <path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13" />
    </svg>
  ) : (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <path d="M11 5L6 9H3v6h3l5 4V5z" />
      <path d="M23 9l-6 6M17 9l6 6" />
    </svg>
  )
}

function IconGyro() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden>
      <circle cx="12" cy="12" r="9" />
      <circle cx="12" cy="12" r="3" />
      <path d="M12 3v3M12 18v3M3 12h3M18 12h3" />
    </svg>
  )
}

function IconMore() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <circle cx="6" cy="12" r="1.8" />
      <circle cx="12" cy="12" r="1.8" />
      <circle cx="18" cy="12" r="1.8" />
    </svg>
  )
}

export function ViewerControls({
  mode,
  living,
  livingAvailable,
  soundOn,
  soundAvailable,
  gyroOn,
  gyroAvailable,
  detailsOpen,
  isFullscreen,
  onActivate,
  onToggleLiving,
  onToggleSound,
  onToggleGyro,
  onToggleDetails,
  onReset,
  onFullscreen,
  onPrev,
  onNext,
}: ViewerControlsProps) {
  const isActive = mode === 'active'

  return (
    <div
      className={`viewer-dock viewer-dock--${mode}`}
      onPointerDown={stopEvent}
      onClick={stopEvent}
    >
      <div className="viewer-dock__row">
        {onPrev && (
          <button type="button" className="viewer-btn viewer-btn--nav" onClick={onPrev} aria-label="Previous scene">
            ‹
          </button>
        )}

        {livingAvailable && (
          <button
            type="button"
            className={`viewer-btn viewer-btn--living ${living ? 'viewer-btn--active' : ''}`}
            onClick={onToggleLiving}
          >
            {living ? 'Living' : 'Still'}
          </button>
        )}

        <div className={`viewer-dock__tools ${isActive ? 'viewer-dock__tools--open' : ''}`}>
          <button
            type="button"
            className={`viewer-btn viewer-btn--icon ${soundOn ? 'viewer-btn--active' : ''} ${!soundAvailable ? 'viewer-btn--disabled' : ''}`}
            onClick={soundAvailable ? onToggleSound : undefined}
            disabled={!soundAvailable}
            title={soundAvailable ? undefined : 'No ambient audio for this scene'}
            aria-label={soundAvailable ? (soundOn ? 'Mute' : 'Sound') : 'No ambient audio'}
          >
            <IconSound on={soundOn} />
          </button>
          {gyroAvailable && (
            <button
              type="button"
              className={`viewer-btn viewer-btn--icon ${gyroOn ? 'viewer-btn--active' : ''}`}
              onClick={onToggleGyro}
              aria-label={gyroOn ? 'Disable motion look' : 'Enable motion look'}
            >
              <IconGyro />
            </button>
          )}
          <button type="button" className="viewer-btn viewer-btn--icon" onClick={onReset} aria-label="Reset view">
            <IconReset />
          </button>
          <button
            type="button"
            className={`viewer-btn viewer-btn--icon ${detailsOpen ? 'viewer-btn--active' : ''}`}
            onClick={onToggleDetails}
            aria-label="Scene details"
          >
            <IconInfo />
          </button>
          <button
            type="button"
            className="viewer-btn viewer-btn--icon"
            onClick={onFullscreen}
            aria-label={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
          >
            <IconFullscreen exit={isFullscreen} />
          </button>
        </div>

        {!isActive && (
          <button
            type="button"
            className="viewer-btn viewer-btn--icon viewer-btn--more"
            onClick={onActivate}
            aria-label="Show all controls"
          >
            <IconMore />
          </button>
        )}

        {onNext && (
          <button type="button" className="viewer-btn viewer-btn--nav" onClick={onNext} aria-label="Next scene">
            ›
          </button>
        )}
      </div>
    </div>
  )
}
