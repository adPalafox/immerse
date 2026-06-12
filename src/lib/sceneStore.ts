import { defaultScenes } from '../data/defaultScenes'
import type { Scene, SceneResource, ViewerSettings } from '../types/scene'
import { DEFAULT_VIEWER_SETTINGS } from '../types/scene'

const STORAGE_KEY = 'living-balcony-view-scenes'

export class SceneStorageError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'SceneStorageError'
  }
}

function loadCustomScenes(): Scene[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw) as Scene[]
    return Array.isArray(parsed) ? parsed : []
  } catch {
    return []
  }
}

function saveCustomScenes(scenes: Scene[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(scenes))
  } catch (e) {
    if (e instanceof DOMException && e.name === 'QuotaExceededError') {
      throw new SceneStorageError(
        'Storage is full. Delete older imported scenes in the sidebar, then try again.',
      )
    }
    throw e
  }
}

export function getAllScenes(): Scene[] {
  const custom = loadCustomScenes()
  const defaultIds = new Set(defaultScenes.map((s) => s.id))
  const merged = [
    ...defaultScenes,
    ...custom.filter((s) => !defaultIds.has(s.id)),
  ]
  return merged.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime(),
  )
}

export function getSceneById(id: string): Scene | undefined {
  return getAllScenes().find((s) => s.id === id)
}

export function getSceneIndex(id: string): number {
  return getAllScenes().findIndex((s) => s.id === id)
}

export function getAdjacentScenes(id: string): { prev?: Scene; next?: Scene } {
  const scenes = getAllScenes()
  const idx = scenes.findIndex((s) => s.id === id)
  if (idx < 0) return {}
  return {
    prev: idx > 0 ? scenes[idx - 1] : undefined,
    next: idx < scenes.length - 1 ? scenes[idx + 1] : undefined,
  }
}

export function upsertCustomScene(scene: Scene): void {
  const custom = loadCustomScenes()
  const idx = custom.findIndex((s) => s.id === scene.id)
  const updated = { ...scene, updatedAt: new Date().toISOString() }
  if (idx >= 0) custom[idx] = updated
  else custom.push(updated)
  saveCustomScenes(custom)
}

export function deleteCustomScene(id: string): boolean {
  if (defaultScenes.some((s) => s.id === id)) return false
  const custom = loadCustomScenes().filter((s) => s.id !== id)
  saveCustomScenes(custom)
  return true
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
    .slice(0, 48) || `scene-${Date.now()}`
}

export function createSceneFromUpload(
  title: string,
  imageUrl: string,
  thumbnailUrl?: string,
): Scene {
  const now = new Date().toISOString()
  const id = slugify(title)
  return {
    id,
    title,
    description: '',
    tags: [],
    thumbnail: thumbnailUrl ?? imageUrl,
    primaryResource: 'baseImage',
    resources: [
      { type: 'thumbnail', url: thumbnailUrl ?? imageUrl },
      { type: 'baseImage', url: imageUrl },
    ],
    viewerSettings: { ...DEFAULT_VIEWER_SETTINGS },
    createdAt: now,
    updatedAt: now,
  }
}

export function attachResource(scene: Scene, resource: SceneResource): Scene {
  const filtered = scene.resources.filter((r) => r.type !== resource.type)
  return {
    ...scene,
    resources: [...filtered, resource],
    thumbnail: resource.type === 'thumbnail' ? resource.url : scene.thumbnail,
    updatedAt: new Date().toISOString(),
  }
}

export function updateSceneMeta(
  scene: Scene,
  patch: Partial<
    Pick<
      Scene,
      | 'title'
      | 'description'
      | 'locationLabel'
      | 'captureDate'
      | 'mood'
      | 'tags'
      | 'primaryResource'
      | 'livingFrames'
    >
  >,
): Scene {
  return { ...scene, ...patch, updatedAt: new Date().toISOString() }
}

export function updateViewerSettings(
  scene: Scene,
  settings: Partial<ViewerSettings>,
): Scene {
  return {
    ...scene,
    viewerSettings: { ...scene.viewerSettings, ...settings },
    updatedAt: new Date().toISOString(),
  }
}

export function isDefaultScene(id: string): boolean {
  return defaultScenes.some((s) => s.id === id)
}
