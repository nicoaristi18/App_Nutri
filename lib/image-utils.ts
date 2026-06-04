export async function compressImage(
  file: File,
  maxWidth = 800,
  quality = 0.75
): Promise<{ base64: string; mediaType: string; sizeKb: number }> {
  return new Promise((resolve, reject) => {
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')!
    const img = new Image()

    img.onload = () => {
      let { width, height } = img
      if (width > maxWidth) {
        height = Math.round((height * maxWidth) / width)
        width = maxWidth
      }
      canvas.width = width
      canvas.height = height
      ctx.drawImage(img, 0, 0, width, height)

      const dataUrl = canvas.toDataURL('image/jpeg', quality)
      const base64 = dataUrl.split(',')[1]
      const sizeKb = Math.round((base64.length * 3) / 4 / 1024)

      resolve({ base64, mediaType: 'image/jpeg', sizeKb })
    }

    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}
