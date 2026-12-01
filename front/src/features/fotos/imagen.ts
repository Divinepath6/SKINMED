/** Lado mayor de las fotos que se suben: suficiente para comparar y mucho más ligero que la foto original. */
const LADO_MAXIMO = 1600
const CALIDAD_JPG = 0.85

/** Dibuja una imagen o un cuadro de video en un canvas reducido y lo regresa como JPG. */
function aJpg(fuente: CanvasImageSource, ancho: number, alto: number): Promise<Blob> {
  const escala = Math.min(1, LADO_MAXIMO / Math.max(ancho, alto))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(ancho * escala)
  canvas.height = Math.round(alto * escala)
  canvas.getContext('2d')!.drawImage(fuente, 0, 0, canvas.width, canvas.height)
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('No se pudo procesar la foto'))), 'image/jpeg', CALIDAD_JPG),
  )
}

/** Cuadro actual de la cámara → JPG */
export function capturarVideo(video: HTMLVideoElement): Promise<Blob> {
  return aJpg(video, video.videoWidth, video.videoHeight)
}

/** Foto elegida con el selector de archivos (o la app de cámara de la tablet) → JPG reducido */
export async function comprimirArchivo(archivo: File): Promise<Blob> {
  const bitmap = await createImageBitmap(archivo)
  try {
    return await aJpg(bitmap, bitmap.width, bitmap.height)
  } finally {
    bitmap.close()
  }
}
