// Compose a circular VTT token from the rendered mini canvas, framed with a
// dark rune-ring. Returns a PNG data URL suitable for download.
export function composeToken(sourceCanvas, size = 256) {
  const out = document.createElement('canvas')
  out.width = size
  out.height = size
  const ctx = out.getContext('2d')
  const r = size / 2

  // Circular clip, then draw the source centered.
  ctx.save()
  ctx.beginPath()
  ctx.arc(r, r, r - 8, 0, Math.PI * 2)
  ctx.closePath()
  ctx.clip()
  ctx.drawImage(sourceCanvas, 0, 0, size, size)
  ctx.restore()

  // Rune-ring frame: dark band + notches.
  ctx.lineWidth = 8
  ctx.strokeStyle = '#2a2f36'
  ctx.beginPath()
  ctx.arc(r, r, r - 6, 0, Math.PI * 2)
  ctx.stroke()

  ctx.lineWidth = 2
  ctx.strokeStyle = '#6b727c'
  for (let i = 0; i < 24; i++) {
    const a = (i / 24) * Math.PI * 2
    ctx.beginPath()
    ctx.moveTo(r + Math.cos(a) * (r - 10), r + Math.sin(a) * (r - 10))
    ctx.lineTo(r + Math.cos(a) * (r - 4), r + Math.sin(a) * (r - 4))
    ctx.stroke()
  }
  return out.toDataURL('image/png')
}
