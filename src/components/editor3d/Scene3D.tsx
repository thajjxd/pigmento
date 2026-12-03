import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import { MUG_AREA } from '../../data/products'
import { clamp, drawLayer, MAX_SCALE, MIN_SCALE } from '../../lib/geometry'
import { BACK, FRONT } from '../../lib/mockups/shirt'
import { drawShirtTexture } from '../../lib/mockups/shirtTexture'
import type { DesignState, Product, Transform } from '../../types'
import { buildPanel, SHIRT_H, SHIRT_W } from './shirtGeometry'
import { useDrawnTexture, type SceneControl } from './useDrawnTexture'

export type CaptureFn = () => Promise<Blob | null>

interface Props {
  product: Product
  design: DesignState
  mode: 'edit' | 'orbit'
  onTransform: (patch: Partial<Transform>) => void
  captureRef: React.MutableRefObject<CaptureFn | null>
  onReady?: () => void
}

const WRAP = (280 * Math.PI) / 180
const MUG_R = 0.43
const PRINT_H = ((MUG_R * WRAP) * MUG_AREA.height) / MUG_AREA.width

const ceramic = { color: '#f7f5f1', roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.06, metalness: 0 }

// ---------------- Edição por arrasto sobre a superfície ----------------

function useSurfaceDrag(
  enabled: boolean,
  toArea: (uv: THREE.Vector2) => { x: number; y: number },
  transform: Transform | undefined,
  onTransform: (p: Partial<Transform>) => void,
) {
  const start = useRef<{ p: { x: number; y: number }; t: Transform } | null>(null)
  const gl = useThree((s) => s.gl)
  if (!enabled || !transform) return {}
  return {
    onPointerOver: () => (gl.domElement.style.cursor = 'grab'),
    onPointerOut: () => {
      if (!start.current) gl.domElement.style.cursor = ''
    },
    onPointerDown: (e: ThreeEvent<PointerEvent>) => {
      if (!e.uv) return
      e.stopPropagation()
      ;(e.target as Element).setPointerCapture?.(e.pointerId)
      start.current = { p: toArea(e.uv), t: transform }
      gl.domElement.style.cursor = 'grabbing'
    },
    onPointerMove: (e: ThreeEvent<PointerEvent>) => {
      const s = start.current
      if (!s || !e.uv) return
      const cur = toArea(e.uv)
      onTransform({ x: s.t.x + (cur.x - s.p.x), y: s.t.y + (cur.y - s.p.y) })
    },
    onPointerUp: (e: ThreeEvent<PointerEvent>) => {
      start.current = null
      ;(e.target as Element).releasePointerCapture?.(e.pointerId)
      gl.domElement.style.cursor = 'grab'
    },
  }
}

// ---------------- Caneca ----------------

function Mug({ product, design, ctl, mode, onTransform }: Props & { ctl: SceneControl }) {
  const area = product.areas[0]
  const layer = design.layers[area.id]

  const body = useMemo(() => {
    const r = MUG_R
    const pts = [
      [0, -0.5], [r - 0.07, -0.5], [r - 0.025, -0.495], [r - 0.004, -0.47], [r, -0.43],
      [r, 0.5], [r - 0.012, 0.512], [r - 0.034, 0.512], [r - 0.046, 0.5],
      [r - 0.046, -0.4], [r - 0.07, -0.43], [0, -0.43],
    ].map(([x, y]) => new THREE.Vector2(x, y))
    return new THREE.LatheGeometry(pts, 128)
  }, [])
  const handle = useMemo(() => {
    const c = new THREE.CubicBezierCurve3(
      new THREE.Vector3(MUG_R - 0.03, 0.3, 0),
      new THREE.Vector3(MUG_R + 0.4, 0.34, 0),
      new THREE.Vector3(MUG_R + 0.4, -0.34, 0),
      new THREE.Vector3(MUG_R - 0.03, -0.28, 0),
    )
    return new THREE.TubeGeometry(c, 64, 0.058, 20)
  }, [])
  const printGeo = useMemo(() => new THREE.CylinderGeometry(MUG_R + 0.0015, MUG_R + 0.0015, PRINT_H, 160, 1, true, -WRAP / 2, WRAP), [])

  const tex = useDrawnTexture(
    MUG_AREA.width,
    MUG_AREA.height,
    2,
    (ctx) => {
      if (layer) drawLayer(ctx, layer, MUG_AREA)
      if (ctl.guides) {
        ctx.save()
        ctx.setLineDash([14, 10])
        ctx.lineWidth = 4
        ctx.strokeStyle = 'rgba(255,92,57,0.95)'
        ctx.strokeRect(3, 3, MUG_AREA.width - 6, MUG_AREA.height - 6)
        ctx.restore()
      }
    },
    [layer, ctl.guides],
    ctl,
  )

  const drag = useSurfaceDrag(
    mode === 'edit',
    (uv) => ({ x: uv.x * MUG_AREA.width, y: (1 - uv.y) * MUG_AREA.height }),
    layer?.transform,
    onTransform,
  )

  return (
    <group rotation={[0, -0.35, 0]} position={[0, 0.0, 0]}>
      <mesh geometry={body} castShadow>
        <meshPhysicalMaterial {...ceramic} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={handle} castShadow>
        <meshPhysicalMaterial {...ceramic} />
      </mesh>
      <mesh geometry={printGeo} position={[0, 0.02, 0]} {...drag}>
        <meshPhysicalMaterial map={tex} transparent depthWrite={false} roughness={0.2} clearcoat={1} clearcoatRoughness={0.08} />
      </mesh>
    </group>
  )
}

// ---------------- Camiseta ----------------

function Shirt({ product, design, ctl, mode, onTransform }: Props & { ctl: SceneControl }) {
  const area = product.areas.find((a) => a.id === design.activeArea) ?? product.areas[0]
  const layer = design.layers[area.id]
  const group = useRef<THREE.Group>(null)
  const invalidate = useThree((s) => s.invalidate)

  const front = useMemo(() => buildPanel(FRONT, 1), [])
  const back = useMemo(() => buildPanel(BACK, 1), [])

  const drawSide = (side: 'front' | 'back') => (ctx: CanvasRenderingContext2D) =>
    drawShirtTexture(ctx, {
      side,
      areas: product.areas,
      layers: design.layers,
      color: design.color,
      guideArea: ctl.guides && area.side === side ? area : undefined,
    })
  const deps = [design.layers, design.color, area, ctl.guides]
  const frontTex = useDrawnTexture(SHIRT_W, SHIRT_H, 2, drawSide('front'), deps, ctl)
  const backTex = useDrawnTexture(SHIRT_W, SHIRT_H, 2, drawSide('back'), deps, ctl)

  // gira a peça para mostrar a face da região escolhida
  const target = area.side === 'back' ? Math.PI : 0
  useEffect(() => {
    invalidate()
  }, [target, invalidate])
  useFrame(() => {
    const g = group.current
    if (!g) return
    const d = target - g.rotation.y
    if (Math.abs(d) > 0.001) {
      g.rotation.y += d * 0.14
      invalidate()
    } else g.rotation.y = target
  })

  const drag = useSurfaceDrag(
    mode === 'edit',
    (uv) => ({ x: uv.x * SHIRT_W - area.x, y: (1 - uv.y) * SHIRT_H - area.y }),
    layer?.transform,
    onTransform,
  )
  const activeFront = area.side === 'front'

  const fabric = { roughness: 0.92, sheen: 1, sheenRoughness: 0.6, sheenColor: new THREE.Color('#ffffff'), side: THREE.DoubleSide, alphaTest: 0.5 }
  return (
    <group ref={group} position={[0, -0.05, 0]}>
      <mesh geometry={front.geometry} castShadow {...(activeFront ? drag : {})}>
        <meshPhysicalMaterial {...fabric} map={frontTex} alphaMap={front.alphaMap} />
      </mesh>
      <mesh geometry={back.geometry} rotation={[0, Math.PI, 0]} castShadow {...(!activeFront ? drag : {})}>
        <meshPhysicalMaterial {...fabric} map={backTex} alphaMap={back.alphaMap} />
      </mesh>
    </group>
  )
}

// ---------------- Infra da cena ----------------

function Rig({ product, design, mode, onTransform, captureRef, ctl }: Props & { ctl: SceneControl }) {
  const { gl, scene, camera, invalidate } = useThree()
  const controls = useRef<OrbitControlsImpl>(null)
  const latest = useRef({ design, product, onTransform })
  latest.current = { design, product, onTransform }

  // modo edição: volta à câmera padrão e a roda do mouse faz zoom na arte
  useEffect(() => {
    if (mode === 'edit') controls.current?.reset()
    invalidate()
  }, [mode, invalidate])
  useEffect(() => {
    if (mode !== 'edit') return
    const el = gl.domElement
    const onWheel = (e: WheelEvent) => {
      const { design, product, onTransform } = latest.current
      const area = product.areas.find((a) => a.id === design.activeArea) ?? product.areas[0]
      const l = design.layers[area.id]
      if (!l) return
      e.preventDefault()
      onTransform({ scale: clamp(l.transform.scale * Math.exp(-e.deltaY * 0.0015), MIN_SCALE, MAX_SCALE) })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [mode, gl])

  // exportação: re-renderiza sem guias, captura e restaura
  useEffect(() => {
    captureRef.current = async () => {
      const prev = ctl.guides
      ctl.guides = false
      ctl.redraws.forEach((f) => f())
      gl.render(scene, camera)
      const src = gl.domElement
      const out = document.createElement('canvas')
      out.width = src.width
      out.height = src.height
      const ctx = out.getContext('2d')!
      ctx.fillStyle = '#F4EEE4'
      ctx.fillRect(0, 0, out.width, out.height)
      ctx.drawImage(src, 0, 0)
      ctl.guides = prev
      ctl.redraws.forEach((f) => f())
      return new Promise<Blob | null>((res) => out.toBlob(res, 'image/png'))
    }
    return () => {
      captureRef.current = null
    }
  }, [captureRef, ctl, gl, scene, camera])

  return (
    <OrbitControls
      ref={controls as never}
      makeDefault
      enabled={mode === 'orbit'}
      enablePan={false}
      enableDamping
      minDistance={product.id === 'mug' ? 2.4 : 4.5}
      maxDistance={product.id === 'mug' ? 7 : 13}
      minPolarAngle={0.35}
      maxPolarAngle={Math.PI - 0.5}
    />
  )
}

export default function Scene3D(props: Props) {
  const { product, onReady } = props
  const isMug = product.id === 'mug'
  const ctl = useMemo<SceneControl>(() => ({ guides: true, redraws: new Set() }), [])
  ctl.guides = props.mode === 'edit'

  return (
    <Canvas
      frameloop="demand"
      shadows
      dpr={[1, 2]}
      camera={{ position: isMug ? [0.5, 0.55, 4.3] : [0, 0.1, 7.6], fov: 30 }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.ACESFilmicToneMapping }}
      onCreated={() => onReady?.()}
      style={{ touchAction: 'none' }}
      aria-label={`Visualização 3D de ${product.name}`}
    >
      <ambientLight intensity={0.35} />
      <directionalLight position={[3, 5, 4]} intensity={1.6} castShadow shadow-mapSize={[1024, 1024]} />
      <directionalLight position={[-4, 2, -3]} intensity={0.5} />
      <Environment resolution={256} environmentIntensity={0.9}>
        <Lightformer form="rect" intensity={3} position={[0, 4, 3]} scale={[8, 4, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[-5, 1, 2]} scale={[2, 6, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[5, 1, -2]} scale={[2, 6, 1]} />
        <Lightformer form="ring" intensity={0.8} position={[0, 0, -5]} scale={6} />
      </Environment>
      {isMug ? <Mug {...props} ctl={ctl} /> : <Shirt {...props} ctl={ctl} />}
      <ContactShadows position={[0, isMug ? -0.52 : -1.85, 0]} opacity={0.4} scale={isMug ? 5 : 9} blur={2.6} far={3} frames={1} />
      <Rig {...props} ctl={ctl} />
    </Canvas>
  )
}
