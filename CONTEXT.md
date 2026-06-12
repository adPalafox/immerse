# Immerse

Product context for the Immerse project. This file is a **glossary only** — no implementation details, no specs. Update it when domain terms are introduced or clarified.

## Language

_Add terms here as the product takes shape. Follow [docs/CONTEXT-FORMAT.md](docs/CONTEXT-FORMAT.md)._

**Immerse** / **Living Balcony View**:
The product this repository builds — a web app that presents scenic balcony and landscape photos as immersive, living views (pan, drift, parallax, optional time-lapse) rather than flat galleries.
_Avoid_: The app, the platform (unless distinguishing from other products)

**Scene**:
A shareable immersive experience with metadata (title, tags, mood) and attached **resources** (base image, depth map, time-lapse, panorama, ambient audio).
_Avoid_: Photo, slide, album entry

**Living mode**:
Viewer state where the scene feels alive — crossfading still frames or playing a time-lapse video — as opposed to **Still mode** (single image with atmospheric motion only).
_Avoid_: Animated, video mode (unless referring specifically to time-lapse asset)

**Resource**:
A typed media file attached to a scene (e.g. `baseImage`, `timelapse`, `panorama`). Scenes work with any subset; `baseImage` alone is sufficient.
_Avoid_: File, asset blob (in user-facing copy)

---

## Example dialogue

_To be written once core domain terms exist. See [docs/CONTEXT-FORMAT.md](docs/CONTEXT-FORMAT.md) for the expected format._
