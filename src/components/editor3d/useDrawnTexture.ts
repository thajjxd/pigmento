import { useCallback, useEffect, useMemo, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

export interface SceneControl {
  guides: boolean
  redraws: Set<() => void>
}

/** Textura desenhada em um canvas 2D e reenviada à GPU sempre que as dependências mudam. */
export function useDrawnTexture(
  w: number,
  h: number,
  ss: number,
  draw: (ctx: CanvasRenderingContext2D) => void,
  deps: readonly unknown[],
  ctl: SceneControl,
) {
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = Math.round(w * ss)
    c.height = Math.round(h * ss)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = Math.min(8, gl.capabilities.getMaxAnisotropy())
    return t
  }, [w, h, ss, gl])

  const drawRef = useRef(draw)
  drawRef.current = draw

  const redraw = useCallback(() => {
    const c = tex.image as HTMLCanvasElement
    const ctx = c.getContext('2d')
    if (!ctx) return
    ctx.setTransform(ss, 0, 0, ss, 0, 0)
    ctx.clearRect(0, 0, w, h)
    drawRef.current(ctx)
    tex.needsUpdate = true
    invalidate()
  }, [tex, ss, w, h, invalidate])

  useEffect(() => {
    redraw()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [redraw, ...deps])

  useEffect(() => {
    ctl.redraws.add(redraw)
    return () => {
      ctl.redraws.delete(redraw)
    }
  }, [ctl, redraw])

  useEffect(() => () => tex.dispose(), [tex])
  return tex
}
