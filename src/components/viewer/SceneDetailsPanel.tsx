import type { Scene } from '../../types/scene'

interface SceneDetailsPanelProps {
  scene: Scene
  open: boolean
  onClose: () => void
}

function formatDate(iso?: string) {
  if (!iso) return null
  try {
    return new Intl.DateTimeFormat(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(iso))
  } catch {
    return iso
  }
}

export function SceneDetailsPanel({ scene, open, onClose }: SceneDetailsPanelProps) {
  if (!open) return null

  const captured = formatDate(scene.captureDate)

  return (
    <aside
      className="scene-details"
      role="dialog"
      aria-label="Scene details"
      onPointerDown={(e) => e.stopPropagation()}
      onClick={(e) => e.stopPropagation()}
    >
      <button type="button" className="scene-details__close" onClick={onClose} aria-label="Close">
        ×
      </button>
      <p className="scene-details__eyebrow">Scene</p>
      <h2 className="scene-details__title">{scene.title}</h2>
      {scene.description && <p className="scene-details__desc">{scene.description}</p>}
      <dl className="scene-details__meta">
        {scene.locationLabel && (
          <>
            <dt>Location</dt>
            <dd>{scene.locationLabel}</dd>
          </>
        )}
        {captured && (
          <>
            <dt>Captured</dt>
            <dd>{captured}</dd>
          </>
        )}
        {scene.mood && (
          <>
            <dt>Mood</dt>
            <dd>{scene.mood}</dd>
          </>
        )}
      </dl>
      {scene.tags.length > 0 && (
        <ul className="scene-details__tags">
          {scene.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      )}
    </aside>
  )
}
