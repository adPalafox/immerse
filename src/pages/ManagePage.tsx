import { useCallback, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  IMAGE_ACCEPT,
  fileToDisplayUrl,
  fileToSceneUrls,
  formatImportError,
  isHeicFile,
  isImageFile,
} from '../lib/imageImport'
import {
  attachResource,
  createSceneFromUpload,
  isDefaultScene,
  SceneStorageError,
  updateSceneMeta,
  updateViewerSettings,
} from '../lib/sceneStore'
import { useSceneActions, useScenes } from '../hooks/useScenes'
import type { ResourceType, Scene } from '../types/scene'

const RESOURCE_TYPES: { type: ResourceType; label: string }[] = [
  { type: 'baseImage', label: 'Base image' },
  { type: 'depthMap', label: 'Depth map' },
  { type: 'timelapse', label: 'Time-lapse video' },
  { type: 'panorama', label: 'Panorama' },
  { type: 'ambientAudio', label: 'Ambient audio' },
  { type: 'thumbnail', label: 'Thumbnail' },
]

function fileAccept(type: ResourceType): string {
  switch (type) {
    case 'timelapse':
      return 'video/*'
    case 'ambientAudio':
      return 'audio/*'
    default:
      return IMAGE_ACCEPT
  }
}

export function ManagePage() {
  const scenes = useScenes()
  const { upsert, remove } = useSceneActions()
  const [selectedId, setSelectedId] = useState<string | null>(scenes[0]?.id ?? null)
  const [dragOver, setDragOver] = useState(false)
  const [importStatus, setImportStatus] = useState<string | null>(null)
  const [importError, setImportError] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const selected = scenes.find((s) => s.id === selectedId)

  const handleFiles = useCallback(
    async (files: FileList | File[]) => {
      const list = Array.from(files).filter(isImageFile)
      if (list.length === 0) {
        setImportError('No supported images found. Try JPEG, PNG, WebP, or HEIC.')
        return
      }

      setImportError(null)

      for (const file of list) {
        try {
          if (isHeicFile(file)) {
            setImportStatus('Converting HEIC…')
          } else {
            setImportStatus('Importing…')
          }

          const { imageUrl, thumbnailUrl, name } = await fileToSceneUrls(file)
          const title = name.replace(/\.[^.]+$/, '').replace(/[-_]/g, ' ')
          const scene = createSceneFromUpload(
            title.charAt(0).toUpperCase() + title.slice(1),
            imageUrl,
            thumbnailUrl,
          )
          upsert(scene)
          setSelectedId(scene.id)
        } catch (err) {
          setImportError(
            err instanceof SceneStorageError
              ? err.message
              : formatImportError(file.name, err),
          )
        }
      }

      setImportStatus(null)
    },
    [upsert],
  )

  const onDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault()
      setDragOver(false)
      void handleFiles(e.dataTransfer.files)
    },
    [handleFiles],
  )

  const saveMeta = (patch: Parameters<typeof updateSceneMeta>[1]) => {
    if (!selected || isDefaultScene(selected.id)) return
    upsert(updateSceneMeta(selected, patch))
  }

  const saveSettings = (patch: Parameters<typeof updateViewerSettings>[1]) => {
    if (!selected) return
    if (isDefaultScene(selected.id)) return
    upsert(updateViewerSettings(selected, patch))
  }

  const attachFile = async (type: ResourceType, file: File) => {
    if (!selected) return
    setImportError(null)
    try {
      if (isHeicFile(file)) setImportStatus('Converting HEIC…')
      const url =
        type === 'baseImage' || type === 'thumbnail' || type === 'panorama'
          ? (await fileToSceneUrls(file)).imageUrl
          : await fileToDisplayUrl(file)
      const updated = attachResource(selected, { type, url, label: file.name })
      if (!isDefaultScene(selected.id)) upsert(updated)
      else {
        const copy: Scene = {
          ...updated,
          id: `${selected.id}-copy-${Date.now()}`,
          title: `${selected.title} (copy)`,
        }
        upsert(copy)
        setSelectedId(copy.id)
      }
    } catch (err) {
      setImportError(
        err instanceof SceneStorageError
          ? err.message
          : formatImportError(file.name, err),
      )
    } finally {
      setImportStatus(null)
    }
  }

  return (
    <div className="page manage-page">
      <header className="site-header site-header--compact">
        <div className="site-header__inner">
          <div>
            <p className="site-header__eyebrow">Creator tools</p>
            <h1 className="site-header__title">Scene library</h1>
          </div>
          <nav className="site-header__nav">
            <Link to="/" className="site-header__link">
              ← Gallery
            </Link>
          </nav>
        </div>
      </header>

      <div className="manage-layout">
        <aside className="manage-sidebar">
          <div
            className={`drop-zone ${dragOver ? 'drop-zone--active' : ''}`}
            onDragOver={(e) => {
              e.preventDefault()
              setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={onDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && fileInputRef.current?.click()}
          >
            <p className="drop-zone__title">
              {importStatus ?? 'Drop images here'}
            </p>
            <p className="drop-zone__hint">
              {importStatus ? 'Please wait…' : 'JPEG, PNG, WebP, or iPhone HEIC'}
            </p>
          </div>
          {importError && <p className="manage-import-error">{importError}</p>}
          <input
            ref={fileInputRef}
            type="file"
            accept={IMAGE_ACCEPT}
            multiple
            hidden
            onChange={(e) => e.target.files && void handleFiles(e.target.files)}
          />

          <ul className="manage-scene-list">
            {scenes.map((scene) => (
              <li key={scene.id}>
                <button
                  type="button"
                  className={`manage-scene-item ${selectedId === scene.id ? 'is-selected' : ''}`}
                  onClick={() => setSelectedId(scene.id)}
                >
                  <img src={scene.thumbnail} alt="" />
                  <span>
                    <strong>{scene.title}</strong>
                    <small>{scene.tags.slice(0, 2).join(' · ') || 'No tags'}</small>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </aside>

        <main className="manage-editor">
          {!selected ? (
            <p className="manage-empty">Select or upload a scene to edit.</p>
          ) : (
            <>
              <div className="manage-editor__header">
                <h2>{selected.title}</h2>
                <div className="manage-editor__actions">
                  <Link to={`/scene/${selected.id}`} className="btn btn--primary">
                    Preview immersive view
                  </Link>
                  {!isDefaultScene(selected.id) && (
                    <button
                      type="button"
                      className="btn btn--ghost"
                      onClick={() => {
                        if (confirm('Delete this scene?')) {
                          remove(selected.id)
                          setSelectedId(scenes[0]?.id ?? null)
                        }
                      }}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {isDefaultScene(selected.id) && (
                <p className="manage-note">
                  Built-in sample scene. Attach resources to create an editable copy.
                </p>
              )}

              <section className="manage-section">
                <h3>Details</h3>
                <div className="form-grid">
                  <label>
                    Title
                    <input
                      value={selected.title}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) => saveMeta({ title: e.target.value })}
                    />
                  </label>
                  <label>
                    Location
                    <input
                      value={selected.locationLabel ?? ''}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) => saveMeta({ locationLabel: e.target.value })}
                    />
                  </label>
                  <label className="form-grid__full">
                    Description
                    <textarea
                      value={selected.description}
                      disabled={isDefaultScene(selected.id)}
                      rows={3}
                      onChange={(e) => saveMeta({ description: e.target.value })}
                    />
                  </label>
                  <label>
                    Mood
                    <input
                      value={selected.mood ?? ''}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) => saveMeta({ mood: e.target.value })}
                    />
                  </label>
                  <label>
                    Capture date
                    <input
                      type="datetime-local"
                      value={selected.captureDate?.slice(0, 16) ?? ''}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) =>
                        saveMeta({
                          captureDate: e.target.value
                            ? new Date(e.target.value).toISOString()
                            : undefined,
                        })
                      }
                    />
                  </label>
                  <label className="form-grid__full">
                    Tags (comma separated)
                    <input
                      value={selected.tags.join(', ')}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) =>
                        saveMeta({
                          tags: e.target.value
                            .split(',')
                            .map((t) => t.trim())
                            .filter(Boolean),
                        })
                      }
                    />
                  </label>
                  <label>
                    Primary immersive asset
                    <select
                      value={selected.primaryResource}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) =>
                        saveMeta({ primaryResource: e.target.value as ResourceType })
                      }
                    >
                      {RESOURCE_TYPES.map((r) => (
                        <option key={r.type} value={r.type}>
                          {r.label}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
              </section>

              <section className="manage-section">
                <h3>Resources</h3>
                <ul className="resource-list">
                  {RESOURCE_TYPES.map(({ type, label }) => {
                    const res = selected.resources.find((r) => r.type === type)
                    return (
                      <li key={type} className="resource-row">
                        <div>
                          <strong>{label}</strong>
                          <span>{res ? 'Attached' : 'Not set'}</span>
                        </div>
                        <label className="btn btn--small">
                          {res ? 'Replace' : 'Upload'}
                          <input
                            type="file"
                            accept={fileAccept(type)}
                            hidden
                            onChange={(e) => {
                              const f = e.target.files?.[0]
                              if (f) void attachFile(type, f)
                            }}
                          />
                        </label>
                      </li>
                    )
                  })}
                </ul>
              </section>

              <section className="manage-section">
                <h3>Viewer settings</h3>
                <div className="form-grid">
                  <label>
                    Initial zoom
                    <input
                      type="range"
                      min={1}
                      max={1.3}
                      step={0.01}
                      value={selected.viewerSettings.initialZoom}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) =>
                        saveSettings({ initialZoom: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label>
                    Max zoom
                    <input
                      type="range"
                      min={1.2}
                      max={2}
                      step={0.05}
                      value={selected.viewerSettings.maxZoom}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) =>
                        saveSettings({ maxZoom: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label>
                    Parallax strength
                    <input
                      type="range"
                      min={0}
                      max={1}
                      step={0.05}
                      value={selected.viewerSettings.parallaxStrength}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) =>
                        saveSettings({ parallaxStrength: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label>
                    Auto drift speed
                    <input
                      type="range"
                      min={0}
                      max={0.0004}
                      step={0.00002}
                      value={selected.viewerSettings.autoDriftSpeed}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) =>
                        saveSettings({ autoDriftSpeed: Number(e.target.value) })
                      }
                    />
                  </label>
                  <label className="form-grid__full checkbox-row">
                    <input
                      type="checkbox"
                      checked={selected.viewerSettings.livingModeEnabled}
                      disabled={isDefaultScene(selected.id)}
                      onChange={(e) =>
                        saveSettings({ livingModeEnabled: e.target.checked })
                      }
                    />
                    Living mode available in viewer
                  </label>
                </div>
              </section>
            </>
          )}
        </main>
      </div>
    </div>
  )
}
