import type { ViewerSettings } from '../types/scene'

export interface Camera {
  panX: number
  panY: number
  zoom: number
}

export interface DrawSceneParams {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  imageA: HTMLImageElement | null
  imageB: HTMLImageElement | null
  blend: number
  camera: Camera
  phase: number
  settings: ViewerSettings
}

interface CoverRect {
  x: number
  y: number
  w: number
  h: number
}

function computeCoverRect(
  imgW: number,
  imgH: number,
  canvasW: number,
  canvasH: number,
  zoom: number,
  panX: number,
  panY: number,
): CoverRect {
  const imgAspect = imgW / imgH
  const canvasAspect = canvasW / canvasH
  let w: number
  let h: number

  if (imgAspect > canvasAspect) {
    h = canvasH * zoom
    w = h * imgAspect
  } else {
    w = canvasW * zoom
    h = w / imgAspect
  }

  return {
    x: (canvasW - w) / 2 + panX * canvasW,
    y: (canvasH - h) / 2 + panY * canvasH,
    w,
    h,
  }
}

function drawImageCover(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  rect: CoverRect,
  alpha = 1,
) {
  ctx.save()
  ctx.globalAlpha = alpha
  ctx.drawImage(img, rect.x, rect.y, rect.w, rect.h)
  ctx.restore()
}

function drawAtmosphere(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  phase: number,
  settings: ViewerSettings,
  living: boolean,
) {
  const intensity = settings.motionIntensity
  const glowAlpha = (0.22 + Math.sin(phase * 0.8) * 0.08 * intensity) * (living ? 1.06 : 1)
  const hazeShift = Math.sin(phase * 0.45) * width * 0.012

  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.82,
    height * 0.05,
    width * 0.5,
    height * 0.75,
    height * 0.55,
  )
  glow.addColorStop(0, `rgba(255, 140, 60, ${glowAlpha})`)
  glow.addColorStop(0.45, `rgba(255, 100, 40, ${glowAlpha * 0.35})`)
  glow.addColorStop(1, 'rgba(255, 80, 30, 0)')

  ctx.save()
  ctx.globalCompositeOperation = 'screen'
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, width, height)

  const haze = ctx.createLinearGradient(0, height * 0.35, 0, height)
  haze.addColorStop(0, 'rgba(180, 190, 210, 0)')
  haze.addColorStop(0.5, 'rgba(160, 170, 190, 0.06)')
  haze.addColorStop(1, 'rgba(140, 150, 170, 0.14)')

  ctx.globalCompositeOperation = 'soft-light'
  ctx.fillStyle = haze
  ctx.fillRect(hazeShift, height * 0.3, width, height * 0.7)

  const vignette = ctx.createRadialGradient(
    width * 0.5,
    height * 0.5,
    height * 0.25,
    width * 0.5,
    height * 0.5,
    height * 0.85,
  )
  vignette.addColorStop(0, 'rgba(0,0,0,0)')
  vignette.addColorStop(1, 'rgba(0,0,0,0.28)')

  ctx.globalCompositeOperation = 'multiply'
  ctx.fillStyle = vignette
  ctx.fillRect(0, 0, width, height)
  ctx.restore()
}

export function drawScene(params: DrawSceneParams) {
  const { ctx, width, height, imageA, imageB, blend, camera, phase, settings } = params
  const scaleX = ctx.canvas.width / width
  const scaleY = ctx.canvas.height / height
  ctx.setTransform(scaleX, 0, 0, scaleY, 0, 0)
  ctx.clearRect(0, 0, width, height)

  const primary = imageA ?? imageB
  if (!primary) return

  const secondary = imageB ?? imageA
  const rectA = computeCoverRect(
    primary.naturalWidth,
    primary.naturalHeight,
    width,
    height,
    camera.zoom,
    camera.panX,
    camera.panY,
  )

  const alphaB = Math.max(0, Math.min(1, blend))
  const alphaA = 1 - alphaB

  if (alphaA > 0.001) {
    drawImageCover(ctx, primary, rectA, alphaA)
  }

  if (secondary && alphaB > 0.001 && secondary !== primary) {
    const rectB = computeCoverRect(
      secondary.naturalWidth,
      secondary.naturalHeight,
      width,
      height,
      camera.zoom,
      camera.panX,
      camera.panY,
    )
    drawImageCover(ctx, secondary, rectB, alphaB)
  }

  drawAtmosphere(ctx, width, height, phase, settings, alphaB > 0.01 && alphaB < 0.99)
}

export function resizeCanvas(
  canvas: HTMLCanvasElement,
  width: number,
  height: number,
) {
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.floor(width * dpr)
  canvas.height = Math.floor(height * dpr)
  canvas.style.width = `${width}px`
  canvas.style.height = `${height}px`
}
