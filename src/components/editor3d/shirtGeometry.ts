import * as THREE from 'three'

export const SHIRT_W = 800
export const SHIRT_H = 900
export const SHIRT_UNIT = 0.004 // unidades 3D por pixel do mockup
const MW = 400
const MH = 450

function boxBlur(src: Float32Array, w: number, h: number, r: number): Float32Array {
  const tmp = new Float32Array(src.length)
  const out = new Float32Array(src.length)
  const k = 1 / (2 * r + 1)
  for (let y = 0; y < h; y++) {
    let sum = 0
    for (let x = -r; x <= r; x++) sum += src[y * w + Math.min(w - 1, Math.max(0, x))] * (x >= 0 && x < w ? 1 : 0)
    for (let x = 0; x < w; x++) {
      tmp[y * w + x] = sum * k
      const add = x + r + 1
      const rem = x - r
      sum += (add < w ? src[y * w + add] : 0) - (rem >= 0 ? src[y * w + rem] : 0)
    }
  }
  for (let x = 0; x < w; x++) {
    let sum = 0
    for (let y = -r; y <= r; y++) sum += y >= 0 && y < h ? tmp[y * w + x] : 0
    for (let y = 0; y < h; y++) {
      out[y * w + x] = sum * k
      const add = y + r + 1
      const rem = y - r
      sum += (add < h ? tmp[add * w + x] : 0) - (rem >= 0 ? tmp[rem * w + x] : 0)
    }
  }
  return out
}

export interface Panel {
  geometry: THREE.BufferGeometry
  /** silhueta (0/1) em MW×MH, para ignorar cliques fora da peça */
  mask: Float32Array
  alphaMap: THREE.CanvasTexture
}

export const maskSize = { w: MW, h: MH }

/**
 * Painel de tecido: um plano subdividido "inflado" pela distância até a borda da silhueta.
 * A borda é recortada por alphaMap, então o contorno fica liso. `sign` = +1 frente, −1 costas.
 */
export function buildPanel(path: Path2D, sign: 1 | -1, depth = 0.3): Panel {
  const small = document.createElement('canvas')
  small.width = MW
  small.height = MH
  const sctx = small.getContext('2d')!
  sctx.scale(MW / SHIRT_W, MH / SHIRT_H)
  sctx.fillStyle = '#fff'
  sctx.fill(path)
  const data = sctx.getImageData(0, 0, MW, MH).data
  const mask = new Float32Array(MW * MH)
  for (let i = 0; i < mask.length; i++) mask[i] = data[i * 4 + 3] > 127 ? 1 : 0
  let blurred: Float32Array = mask
  for (let p = 0; p < 3; p++) blurred = boxBlur(blurred, MW, MH, 8)

  const full = document.createElement('canvas')
  full.width = SHIRT_W
  full.height = SHIRT_H
  const fctx = full.getContext('2d')!
  fctx.fillStyle = '#000'
  fctx.fillRect(0, 0, SHIRT_W, SHIRT_H)
  fctx.fillStyle = '#fff'
  fctx.fill(path)
  const alphaMap = new THREE.CanvasTexture(full)

  const geometry = new THREE.PlaneGeometry(SHIRT_W * SHIRT_UNIT, SHIRT_H * SHIRT_UNIT, 200, 225)
  const pos = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let i = 0; i < pos.count; i++) {
    const u = uv.getX(i)
    const v = uv.getY(i)
    const px = Math.min(MW - 1, Math.max(0, Math.round(u * (MW - 1))))
    const py = Math.min(MH - 1, Math.max(0, Math.round((1 - v) * (MH - 1))))
    const t = Math.min(1, Math.max(0, (blurred[py * MW + px] - 0.04) / 0.6))
    let h = depth * Math.pow(t, 0.7)
    // dobras suaves do tecido
    h *= 1 + 0.07 * Math.sin(u * 23 + v * 9) * Math.sin(v * 17 - u * 5) + 0.04 * Math.sin(u * 41 + v * 31)
    pos.setZ(i, sign * h)
  }
  pos.needsUpdate = true
  uv.needsUpdate = true
  geometry.computeVertexNormals()
  geometry.computeBoundingSphere()
  geometry.computeBoundingBox()
  return { geometry, mask, alphaMap }
}
