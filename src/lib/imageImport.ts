const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|heic|heif)$/i
const MAX_IMPORT_WIDTH = 1920
const THUMB_WIDTH = 480

export type ImageImportErrorCode = 'heic_parse' | 'decode' | 'quota' | 'unknown'

export class ImageImportError extends Error {
  readonly code: ImageImportErrorCode

  constructor(message: string, code: ImageImportErrorCode, cause?: unknown) {
    super(message)
    this.name = 'ImageImportError'
    this.code = code
    if (cause !== undefined) this.cause = cause
  }
}

export function isHeicFile(file: File): boolean {
  const type = file.type.toLowerCase()
  if (type === 'image/heic' || type === 'image/heif') return true
  return /\.heic$/i.test(file.name) || /\.heif$/i.test(file.name)
}

export function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) return true
  return IMAGE_EXT_RE.test(file.name)
}

function heicMime(file: File): string {
  if (/\.heif$/i.test(file.name)) return 'image/heif'
  return 'image/heic'
}

async function fileToTypedBlob(file: File): Promise<Blob> {
  const buffer = await file.arrayBuffer()
  const type = file.type || (isHeicFile(file) ? heicMime(file) : file.type) || 'application/octet-stream'
  return new Blob([buffer], { type })
}

function canvasToJpegBlob(canvas: HTMLCanvasElement, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('JPEG encoding failed'))),
      'image/jpeg',
      quality,
    )
  })
}

async function bitmapToJpegBlob(bitmap: ImageBitmap, quality: number): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = bitmap.width
  canvas.height = bitmap.height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new ImageImportError('Canvas not available', 'decode')
  ctx.drawImage(bitmap, 0, 0)
  return canvasToJpegBlob(canvas, quality)
}

async function imageBlobToJpeg(blob: Blob, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob)
    const img = new Image()
    img.onload = () => {
      const canvas = document.createElement('canvas')
      canvas.width = img.naturalWidth
      canvas.height = img.naturalHeight
      const ctx = canvas.getContext('2d')
      if (!ctx) {
        URL.revokeObjectURL(url)
        reject(new ImageImportError('Canvas not available', 'decode'))
        return
      }
      ctx.drawImage(img, 0, 0)
      URL.revokeObjectURL(url)
      void canvasToJpegBlob(canvas, quality).then(resolve, reject)
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new ImageImportError('Browser could not decode image', 'decode'))
    }
    img.src = url
  })
}

/** Safari / WebKit can decode HEIC natively — try before WASM. */
async function tryNativeHeicDecode(file: File): Promise<Blob | null> {
  const blob = await fileToTypedBlob(file)

  if (typeof createImageBitmap === 'function') {
    try {
      const bitmap = await createImageBitmap(blob)
      const jpeg = await bitmapToJpegBlob(bitmap, 0.92)
      bitmap.close()
      return jpeg
    } catch {
      /* WASM fallback */
    }
  }

  try {
    return await imageBlobToJpeg(blob, 0.92)
  } catch {
    return null
  }
}

async function decodeViaHeicDecodeCanvas(file: File): Promise<Blob> {
  const mod = await import('heic-decode')
  const decode = mod.default ?? mod
  const buffer = new Uint8Array(await file.arrayBuffer())
  const { width, height, data } = await decode({ buffer })

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new ImageImportError('Canvas not available', 'decode')

  const pixels =
    data instanceof Uint8ClampedArray ? data : new Uint8ClampedArray(data)
  ctx.putImageData(new ImageData(pixels, width, height), 0, 0)
  return canvasToJpegBlob(canvas, 0.88)
}

async function convertHeicToJpeg(file: File): Promise<{ blob: Blob; name: string }> {
  const name = file.name.replace(/\.heif?$/i, '.jpg')

  const native = await tryNativeHeicDecode(file)
  if (native) return { blob: native, name }

  try {
    return { blob: await decodeViaHeicDecodeCanvas(file), name }
  } catch (e) {
    const detail = e instanceof Error ? e.message : String(e)
    throw new ImageImportError(
      `Could not read ${file.name}. ${detail.includes('parse') ? 'This HEIF variant is not supported in-browser.' : 'Decoding failed.'} Try Settings → Camera → Formats → Most Compatible, or export as JPEG from Photos.`,
      'heic_parse',
      e,
    )
  }
}

async function normalizeToJpegBlob(file: File): Promise<{ blob: Blob; name: string }> {
  if (isHeicFile(file)) {
    return convertHeicToJpeg(file)
  }
  return { blob: file, name: file.name }
}

async function compressBlobToDataUrl(
  blob: Blob,
  maxWidth: number,
  quality: number,
): Promise<string> {
  const bitmap = await createImageBitmap(blob)
  const scale = Math.min(1, maxWidth / bitmap.width)
  const w = Math.max(1, Math.round(bitmap.width * scale))
  const h = Math.max(1, Math.round(bitmap.height * scale))

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    throw new ImageImportError('Canvas not available', 'decode')
  }

  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', quality)
}

export async function fileToSceneUrls(
  file: File,
): Promise<{ imageUrl: string; thumbnailUrl: string; name: string }> {
  const { blob, name } = await normalizeToJpegBlob(file)
  const [imageUrl, thumbnailUrl] = await Promise.all([
    compressBlobToDataUrl(blob, MAX_IMPORT_WIDTH, 0.85),
    compressBlobToDataUrl(blob, THUMB_WIDTH, 0.82),
  ])
  return { imageUrl, thumbnailUrl, name }
}

export async function fileToDisplayUrl(file: File): Promise<string> {
  const { blob } = await normalizeToJpegBlob(file)
  return compressBlobToDataUrl(blob, MAX_IMPORT_WIDTH, 0.85)
}

export function formatImportError(fileName: string, err: unknown): string {
  if (err instanceof ImageImportError) {
    return err.message
  }

  if (err instanceof DOMException && err.name === 'QuotaExceededError') {
    return 'Storage is full. Delete older imported scenes in the sidebar, then try again.'
  }

  if (err instanceof Error) {
    if (/quota/i.test(err.message) || /exceeded/i.test(err.message)) {
      return 'Storage is full. Delete older imported scenes, then try again.'
    }
    if (/parse HEIF/i.test(err.message) || /heic/i.test(err.message)) {
      return `Could not read ${fileName}. Export as JPEG from Photos or set iPhone camera to Most Compatible.`
    }
    return `Could not import ${fileName}: ${err.message}`
  }

  return `Could not import ${fileName}. Try JPEG, PNG, or WebP.`
}

export const IMAGE_ACCEPT = 'image/*,.heic,.heif'
