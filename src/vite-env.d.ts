/// <reference types="vite/client" />

declare module 'heic-decode' {
  export default function decode(options: {
    buffer: Uint8Array
  }): Promise<{
    width: number
    height: number
    data: Uint8ClampedArray | Uint8Array
  }>
}
