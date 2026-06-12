export function preloadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.decoding = 'async'
    img.onload = () => resolve(img)
    img.onerror = () => reject(new Error(`Failed to load image: ${url}`))
    img.src = url
  })
}

export async function preloadImages(urls: string[]): Promise<HTMLImageElement[]> {
  const unique = [...new Set(urls)]
  return Promise.all(unique.map(preloadImage))
}
