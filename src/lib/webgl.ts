let cached: boolean | undefined

/** Detecta WebGL para decidir se o modo 3D pode ser usado. */
export function webglSupported(): boolean {
  if (cached !== undefined) return cached
  try {
    const c = document.createElement('canvas')
    cached = !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    cached = false
  }
  return cached
}
