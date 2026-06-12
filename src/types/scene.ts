export type ResourceType =
  | 'baseImage'
  | 'depthMap'
  | 'timelapse'
  | 'panorama'
  | 'ambientAudio'
  | 'thumbnail'

export interface SceneResource {
  type: ResourceType
  url: string
  label?: string
}

export interface ViewerSettings {
  initialZoom: number
  maxZoom: number
  minZoom: number
  panLimitX: number
  panLimitY: number
  autoDriftSpeed: number
  parallaxStrength: number
  motionIntensity: number
  livingModeEnabled: boolean
}

export const DEFAULT_VIEWER_SETTINGS: ViewerSettings = {
  initialZoom: 1.02,
  maxZoom: 1.35,
  minZoom: 1,
  panLimitX: 0.1,
  panLimitY: 0.07,
  autoDriftSpeed: 0.0001,
  parallaxStrength: 0.28,
  motionIntensity: 0.42,
  livingModeEnabled: true,
}

export interface Scene {
  id: string
  title: string
  description: string
  locationLabel?: string
  captureDate?: string
  mood?: string
  tags: string[]
  thumbnail: string
  resources: SceneResource[]
  primaryResource: ResourceType
  livingFrames?: string[]
  viewerSettings: ViewerSettings
  createdAt: string
  updatedAt: string
}

export function getResource(scene: Scene, type: ResourceType): SceneResource | undefined {
  return scene.resources.find((r) => r.type === type)
}

export function getResourceUrl(scene: Scene, type: ResourceType): string | undefined {
  return getResource(scene, type)?.url
}

export function getBaseImageUrls(scene: Scene): { fast: string; full: string } {
  const images = scene.resources.filter((r) => r.type === 'baseImage')
  const full =
    images.find((r) => r.label === 'Base image')?.url ??
    images[0]?.url ??
    scene.thumbnail
  const fast =
    images.find((r) => r.label === 'Optimized base')?.url ??
    images[images.length - 1]?.url ??
    scene.thumbnail
  return { fast, full }
}
