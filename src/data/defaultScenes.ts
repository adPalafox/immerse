import type { Scene } from '../types/scene'
import { DEFAULT_VIEWER_SETTINGS } from '../types/scene'

const ASSET = '/assets/scenes/sunset-over-the-city'

export const defaultScenes: Scene[] = [
  {
    id: 'sunset-over-the-city',
    title: 'Sunset Over the City',
    description:
      'A dramatic balcony view of orange sunset light, rolling clouds, mountain silhouettes, city haze, and rooftops below.',
    locationLabel: 'High-floor balcony',
    captureDate: '2025-06-12T19:45:00',
    mood: 'Atmospheric, calm, cinematic',
    tags: ['Sunset', 'Clouds', 'City', 'Mountains', 'Haze'],
    thumbnail: `${ASSET}/thumbnail.jpg`,
    primaryResource: 'baseImage',
    livingFrames: [
      `${ASSET}/living-01.jpg`,
      `${ASSET}/living-02.jpg`,
      `${ASSET}/living-03.jpg`,
    ],
    resources: [
      { type: 'thumbnail', url: `${ASSET}/thumbnail.jpg`, label: 'Thumbnail' },
      { type: 'baseImage', url: `${ASSET}/base-full.jpg`, label: 'Base image' },
      { type: 'baseImage', url: `${ASSET}/base.jpg`, label: 'Optimized base' },
    ],
    viewerSettings: {
      ...DEFAULT_VIEWER_SETTINGS,
      initialZoom: 1.03,
      autoDriftSpeed: 0.00009,
      parallaxStrength: 0.3,
      motionIntensity: 0.45,
    },
    createdAt: '2025-06-12T00:00:00.000Z',
    updatedAt: '2025-06-12T00:00:00.000Z',
  },
]
