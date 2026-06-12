const IMAGE_EXT_RE = /\.(jpe?g|png|webp|gif|heic|heif)$/i

export function isHeicFile(file: File): boolean {
  const type = file.type.toLowerCase()
  if (type === 'image/heic' || type === 'image/heif') return true
  return /\.heic$/i.test(file.name) || /\.heif$/i.test(file.name)
}

export function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) return true
  return IMAGE_EXT_RE.test(file.name)
}

async function normalizeImageFile(file: File): Promise<{ blob: Blob; name: string }> {
  if (!isHeicFile(file)) {
    return { blob: file, name: file.name }
  }

  const { default: heic2any } = await import('heic2any')
  const converted = await heic2any({
    blob: file,
    toType: 'image/jpeg',
    quality: 0.88,
  })

  const blob = Array.isArray(converted) ? converted[0] : converted
  const name = file.name.replace(/\.heif?$/i, '.jpg')
  return { blob, name }
}

function blobToDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = reject
    reader.readAsDataURL(blob)
  })
}

async function createThumbnailDataUrl(blob: Blob, maxWidth = 480): Promise<string> {
  const bitmap = await createImageBitmap(blob)
  const scale = Math.min(1, maxWidth / bitmap.width)
  const w = Math.round(bitmap.width * scale)
  const h = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    bitmap.close()
    return blobToDataUrl(blob)
  }

  ctx.drawImage(bitmap, 0, 0, w, h)
  bitmap.close()
  return canvas.toDataURL('image/jpeg', 0.82)
}

export async function fileToSceneUrls(
  file: File,
): Promise<{ imageUrl: string; thumbnailUrl: string; name: string }> {
  const { blob, name } = await normalizeImageFile(file)
  const [imageUrl, thumbnailUrl] = await Promise.all([
    blobToDataUrl(blob),
    createThumbnailDataUrl(blob),
  ])
  return { imageUrl, thumbnailUrl, name }
}

export async function fileToDisplayUrl(file: File): Promise<string> {
  const { blob } = await normalizeImageFile(file)
  return blobToDataUrl(blob)
}

export const IMAGE_ACCEPT = 'image/*,.heic,.heif'
