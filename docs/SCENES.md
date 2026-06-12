# Adding scenes and resources

Living Balcony View stores built-in scenes in code and user-added scenes in the browser (`localStorage`).

## Quick start (UI)

1. Open **Manage scenes** from the gallery.
2. Drag scenic images onto the drop zone (or click to browse). **iPhone HEIC/HEIF** files are decoded in-browser (native on Safari, WASM elsewhere) and saved as compressed JPEG. If import fails, use Settings → Camera → Formats → **Most Compatible** on iPhone.
3. Edit title, description, tags, and viewer settings.
4. Attach optional resources: depth map, time-lapse, panorama, ambient audio, thumbnail.
5. Use **Preview immersive view** to open the scene.

## Adding a built-in scene (files + data)

### 1. Add assets

Place files under `public/assets/scenes/<scene-id>/`:

| File | Purpose |
|------|---------|
| `base-full.jpg` | High-res still for the immersive viewer |
| `thumbnail.jpg` | Gallery card (~400px wide) |
| `living-01.jpg` … | Optional Living mode frames (~1920px wide, 300–500KB each) |
| `depth.png` | Optional depth map (future enhancement) |
| `timelapse.mp4` | Optional living video |
| `panorama.jpg` | Optional wide panorama |
| `ambient.mp3` | Optional ambient audio |

### 2. Register the scene

Add an entry to `src/data/defaultScenes.ts`:

```ts
{
  id: 'my-scene-id',
  title: 'Scene title',
  description: '…',
  tags: ['Tag1', 'Tag2'],
  thumbnail: '/assets/scenes/my-scene-id/thumbnail.jpg',
  primaryResource: 'baseImage',
  livingFrames: ['/assets/scenes/my-scene-id/frame-a.jpg', '…'],
  resources: [
    { type: 'thumbnail', url: '/assets/scenes/my-scene-id/thumbnail.jpg' },
    { type: 'baseImage', url: '/assets/scenes/my-scene-id/base-full.jpg' },
  ],
  viewerSettings: { ...DEFAULT_VIEWER_SETTINGS },
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
}
```

### 3. Viewer settings

Tune per scene in `viewerSettings`:

- `initialZoom` / `maxZoom` — framing and pinch limit
- `panLimitX` / `panLimitY` — how far the viewer can look around
- `autoDriftSpeed` — cinematic idle movement
- `parallaxStrength` — depth separation between sky, midground, foreground
- `motionIntensity` — glow breathing and subtle scale drift
- `livingModeEnabled` — show Still / Living toggle when frames or video exist

## Single-image scenes

A scene with only `baseImage` still works: parallax bands, atmospheric glow, haze drift, and auto camera motion create immersion without extra assets.

## Sharing

Deploy the static build (`npm run build` → `dist/`). Each scene is available at:

```
/scene/<scene-id>
```

Example: `/scene/sunset-over-the-city`
