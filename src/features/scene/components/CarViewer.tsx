'use client'
// 3D car on a neon turntable, drawn full-screen behind the pages by SceneBackdrop. Client-only: load via next/dynamic.
import { Suspense, useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Center, ContactShadows, Environment, Grid, Lightformer, MeshReflectorMaterial, OrbitControls, Sparkles, useGLTF, useProgress } from '@react-three/drei'
import { Bloom, EffectComposer, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib'
import type { View } from '../slice/sceneSelectors'
import { STAGE_ID } from './Stage'
import { dressCar } from './carMaterial'

// react-three-fiber 9 still creates a THREE.Clock internally, which three r183+ reports as deprecated on every load.
// Nothing in this app can change that, so drop that one message; every other three.js log passes through unchanged.
// Remove this when fiber stops using Clock (v10).
THREE.setConsoleFunction((type, message, ...rest) => {
  if (message.startsWith('THREE.Clock: This module has been deprecated')) return
  console[type as 'log' | 'warn' | 'error'](message, ...rest)
})

const CYAN = new THREE.Color('#27e1ff')
const VIOLET = new THREE.Color('#9a5bff')
const CAR_LENGTH = 4
const R = CAR_LENGTH * 0.56 // turntable radius: the car fills most of the disc, like a showroom plinth

const FOV = 38
const TARGET = new THREE.Vector3(0, 0.45, 0) // just under the car's waistline
const START = -0.4 // resting pose: side-on three-quarter, nose to the left
const SPIN = 1.4 // top speed of the transition spin, rad/s (one turn in about 4.5s)
const { damp, degToRad } = THREE.MathUtils

// How much of the scene must fit inside the page's <Stage> box, in world units:
//   wide  half-width (fleet shows the whole base with air around it; checkout comes in closer)
//   tall  full height, car roof to the front edge of the base
// Both are generous on purpose: perspective makes the near edge of the base wider than it is at the car.
const FIT: Record<View, { wide: number; tall: number }> = {
  fleet: { wide: R * 1.0, tall: 2.2 },
  checkout: { wide: R * 1.32, tall: 2.85 },
}

// Fits the scene to the page's <Stage> element: reads its on-screen box every frame and eases the camera distance
// and the view offset so the car sits centred in it, at any window size, zoom level or scroll position.
// Once the distance has settled it lets go, so the user's own zoom sticks until the page or the box changes.
function Framing({ view }: { view: View }) {
  const at = useRef({ distance: 0, x: 0, y: 0, started: false })
  useFrame((state, dt) => {
    const controls = state.controls as OrbitControlsImpl | null
    if (!controls) return
    const { width, height } = state.size
    // The canvas covers the viewport, so viewport coordinates are canvas coordinates.
    const slot = document.getElementById(STAGE_ID)?.getBoundingClientRect()
    const box = slot?.width ? slot : { left: 0, top: 0, width, height }
    const tan = Math.tan(degToRad(FOV / 2))
    const fit = FIT[view]
    const snug = width < 1024 ? 0.8 : 1 // phones: let the base run to the screen edges so the car stays readable
    const distance = Math.max((fit.wide * snug * height) / (tan * box.width), (fit.tall * height) / (2 * tan * box.height))
    const x = width / 2 - (box.left + box.width / 2)
    const y = height / 2 - (box.top + box.height * 0.45) // above centre: the base hangs below the car

    const now = at.current
    const first = !now.started
    if (first) Object.assign(now, { distance, x, y, started: true }) // first frame: jump straight there
    const zoomed = Math.abs(now.distance - distance) < 0.01
    const placed = Math.abs(now.x - x) < 0.5 && Math.abs(now.y - y) < 0.5
    if (!first && zoomed && placed && now.distance === distance) return
    // While the camera is travelling between pages the placement glides with it; otherwise it tracks the box
    // closely (scrolling, resizing).
    const follow = zoomed ? 18 : 3
    now.distance = zoomed ? distance : damp(now.distance, distance, 2.4, dt)
    now.x = placed ? x : damp(now.x, x, follow, dt)
    now.y = placed ? y : damp(now.y, y, follow, dt)
    const camera = state.camera as THREE.PerspectiveCamera
    camera.position.sub(TARGET).setLength(now.distance).add(TARGET)
    camera.setViewOffset(width, height, now.x, now.y, width, height)
    controls.minDistance = now.distance * 0.85
    controls.maxDistance = now.distance * 1.25
    controls.update()
  })
  return null
}

// Flat ring in the XZ plane, coloured cyan on the left fading to violet on the right. `boost` > 1 sets every point's
// brightness (luminance) to that value, past the bloom threshold, so the ring glows evenly from cyan to violet.
function neonRing(radius: number, tube: number, boost = 1) {
  const g = new THREE.TorusGeometry(radius, tube, 16, 180)
  const pos = g.attributes.position
  const colors = new Float32Array(pos.count * 3)
  const c = new THREE.Color()
  for (let i = 0; i < pos.count; i++) {
    c.lerpColors(CYAN, VIOLET, (pos.getX(i) / radius + 1) / 2)
    if (boost > 1) c.multiplyScalar(boost / (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b))
    c.toArray(colors, i * 3)
  }
  g.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return g
}

const ring = neonRing(R, R * 0.009, 2.6)
const halo = neonRing(R, R * 0.028) // one soft pass around the ring; anything wider smears colour over the disc
const flat = { 'rotation-x': -Math.PI / 2 } as const

// Radial tick lines on the disc surface; with the concentric rings they read as depth.
const spokes = (() => {
  const pts: number[] = []
  for (let i = 0; i < 48; i++) {
    const a = (i / 48) * Math.PI * 2
    const inner = R * (i % 4 === 0 ? 0.22 : 0.62)
    pts.push(Math.cos(a) * inner, 0, Math.sin(a) * inner, Math.cos(a) * R * 0.96, 0, Math.sin(a) * R * 0.96)
  }
  return new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(pts, 3))
})()

// Two-tier turntable: a dark glossy disc edged by the neon ring, on a wider low base.
function Platform() {
  return (
    <group>
      <mesh position-y={-R * 0.09}>
        <cylinderGeometry args={[R * 1.11, R * 1.13, R * 0.04, 128]} />
        <meshStandardMaterial color="#05182e" metalness={0.3} roughness={0.7} envMapIntensity={0.2} />
      </mesh>
      <mesh {...flat} position-y={-R * 0.068}>
        <ringGeometry args={[R * 1.1, R * 1.108, 128]} />
        <meshBasicMaterial color="#3a7bff" transparent opacity={0.45} toneMapped={false} />
      </mesh>
      <mesh position-y={-R * 0.035}>
        <cylinderGeometry args={[R * 1.03, R * 1.05, R * 0.07, 128]} />
        <meshStandardMaterial color="#061c36" metalness={0.3} roughness={0.7} envMapIntensity={0.15} />
      </mesh>
      {/* Navy top face with a soft, blurred mirror of the car. Mostly metal and no env map, so the scene lights
          tint it instead of washing it out to grey. */}
      <mesh {...flat} position-y={0.002}>
        <circleGeometry args={[R * 1.03, 128]} />
        <MeshReflectorMaterial
          resolution={1024}
          blur={[160, 50]}
          mixBlur={0.7}
          mixStrength={7}
          mirror={0.8}
          depthScale={1.1}
          minDepthThreshold={0.25}
          maxDepthThreshold={1.4}
          color="#06203d"
          metalness={0.75}
          roughness={0.85}
          envMapIntensity={0}
        />
      </mesh>
      {[0.22, 0.42, 0.62, 0.82].map((r) => (
        <mesh key={r} {...flat} position-y={0.004}>
          <ringGeometry args={[R * r, R * (r + 0.003), 128]} />
          <meshBasicMaterial color="#3a7bff" transparent opacity={0.3} toneMapped={false} />
        </mesh>
      ))}
      <lineSegments geometry={spokes} position-y={0.004}>
        <lineBasicMaterial color="#3a7bff" transparent opacity={0.16} toneMapped={false} />
      </lineSegments>
      <mesh {...flat} position-y={0.006} geometry={ring}>
        <meshBasicMaterial vertexColors toneMapped={false} />
      </mesh>
      <mesh {...flat} position-y={0.006} geometry={halo}>
        <meshBasicMaterial vertexColors toneMapped={false} transparent opacity={0.14} depthWrite={false} blending={THREE.AdditiveBlending} />
      </mesh>
    </group>
  )
}

// Soft dark blob stretched to the car's footprint. (drei's ContactShadows rendered nothing in this scene.)
// Built once on first use and shared by every car, so switching cars doesn't leak textures.
let shadowTexture: THREE.CanvasTexture | undefined
function blobShadow() {
  if (shadowTexture) return shadowTexture
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(0,2,8,0.95)')
  g.addColorStop(0.55, 'rgba(0,2,8,0.75)')
  g.addColorStop(1, 'rgba(0,2,8,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return (shadowTexture = new THREE.CanvasTexture(c))
}

// Soft blue-white light pool on the disc around the car, as if a softbox hangs right above it. Additive, so it
// brightens the mirror without hiding it. Built once and shared, like the shadow.
let poolTexture: THREE.CanvasTexture | undefined
function lightPool() {
  if (poolTexture) return poolTexture
  const c = document.createElement('canvas')
  c.width = c.height = 128
  const ctx = c.getContext('2d')!
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64)
  g.addColorStop(0, 'rgba(120,180,255,0.30)')
  g.addColorStop(0.45, 'rgba(80,140,255,0.16)')
  g.addColorStop(0.8, 'rgba(70,110,255,0.05)')
  g.addColorStop(1, 'rgba(60,90,255,0)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, 128, 128)
  return (poolTexture = new THREE.CanvasTexture(c))
}

// Hologram stand-in while a car's GLB downloads, so the turntable is never empty: a wireframe car-sized shell and a
// scan ring sweeping up and down it. The percentage is DOM (ScanReadout, outside the canvas); drei's <Html> inside a
// Suspense fallback crashes React 19 when the fallback unmounts. Geometry is built once at module level.
const shell = (() => {
  const body = new THREE.EdgesGeometry(new THREE.BoxGeometry(CAR_LENGTH * 0.96, 0.62, 1.7, 6, 2, 3))
  const cabin = new THREE.EdgesGeometry(new THREE.BoxGeometry(CAR_LENGTH * 0.5, 0.5, 1.5, 3, 1, 2))
  return { body, cabin }
})()
const SCAN = new THREE.Color('#27e1ff').multiplyScalar(3)

function ScanLoader() {
  const sweep = useRef<THREE.Mesh>(null)
  const t = useRef(0)
  useFrame((_, dt) => {
    t.current += dt
    if (sweep.current) sweep.current.position.y = 0.04 + (Math.sin(t.current * 2.2) * 0.5 + 0.5) * 1.25
  })
  return (
    <group rotation-y={turntable.angle}>
      <lineSegments geometry={shell.body} position-y={0.36}>
        <lineBasicMaterial color="#3a9bff" transparent opacity={0.55} toneMapped={false} />
      </lineSegments>
      <lineSegments geometry={shell.cabin} position={[-0.2, 0.92, 0]}>
        <lineBasicMaterial color="#9a5bff" transparent opacity={0.5} toneMapped={false} />
      </lineSegments>
      <mesh ref={sweep} {...flat}>
        <ringGeometry args={[R * 0.2, R * 0.86, 96, 1]} />
        <meshBasicMaterial color={SCAN} transparent opacity={0.16} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  )
}

// "Scanning vehicle 42%" over the stage while any model downloads. Follows the <Stage> box like Framing does.
function ScanReadout() {
  const active = useProgress((s) => s.active)
  const progress = useProgress((s) => s.progress)
  const el = useRef<HTMLDivElement>(null)
  useEffect(() => {
    if (!active) return
    let frame = 0
    const place = () => {
      const box = document.getElementById(STAGE_ID)?.getBoundingClientRect()
      if (box && el.current) el.current.style.transform = `translate(${box.left + box.width / 2}px, ${box.top + box.height * 0.22}px) translate(-50%, 0)`
      frame = requestAnimationFrame(place)
    }
    place()
    return () => cancelAnimationFrame(frame)
  }, [active])
  if (!active) return null
  return (
    <div ref={el} role="status" className="hud pointer-events-none absolute top-0 left-0 font-mono whitespace-nowrap text-cyan [text-shadow:0_0_10px_var(--color-cyan)]">
      Scanning vehicle {Math.round(progress)}%
    </div>
  )
}

// Post-processing: subtle bloom on what is pushed past the threshold (the neon ring, the scan ring), ACES tone mapping
// (what the renderer used before, so the paint keeps its contrast), and a vignette that replaces the CSS one.
// Phones get a lighter pass.
function Effects() {
  const wide = useThree((s) => s.size.width >= 1024)
  return (
    <EffectComposer multisampling={wide ? 4 : 0}>
      <Bloom mipmapBlur luminanceThreshold={1.6} luminanceSmoothing={0.12} intensity={wide ? 0.85 : 0.5} radius={0.72} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette offset={0.32} darkness={0.62} />
    </EffectComposer>
  )
}

// The turntable's angle, shared by every car on it so a swap carries on from the same angle instead of jumping.
const turntable = { angle: START, rest: null as number | null }

// Turns the table. Fleet: slow endless spin. Checkout: one unhurried spin on to the resting pose, then still.
function Turntable({ view }: { view: View }) {
  useFrame((_, dt) => {
    if (view === 'fleet') {
      turntable.rest = null
      turntable.angle += dt * 0.08
      return
    }
    // The next resting pose at least a third of a turn ahead; approach it at no more than SPIN rad/s, easing out.
    turntable.rest ??= START + Math.ceil((turntable.angle + Math.PI * 0.66 - START) / (Math.PI * 2)) * Math.PI * 2
    turntable.angle += Math.min(damp(turntable.angle, turntable.rest, 2, dt) - turntable.angle, SPIN * dt)
  })
  return null
}

const SWAP = 0.55 // seconds for a car to leave or arrive when the selection changes
const easeOut = (t: number) => 1 - (1 - t) ** 3

// One car on the turntable. `leaving` cars shrink into the disc; arriving cars rise out of it a beat later.
// Suspends while the GLB downloads; the platform and grid are drawn outside it, so the room is always there.
function Car({ id, leaving = false, instant = false }: { id: string; leaving?: boolean; instant?: boolean }) {
  const { scene } = useGLTF(`/models/${id}.glb`)
  // Every GLB is scaled to the same length so one camera framing fits them all.
  const { model, footprint } = useMemo(() => {
    const model = dressCar(scene)
    const size = new THREE.Box3().setFromObject(model).getSize(new THREE.Vector3())
    const k = CAR_LENGTH / Math.max(size.x, size.z)
    model.scale.setScalar(k)
    return { model, footprint: [size.x * k * 0.62, size.z * k * 0.62, 1] as const }
  }, [scene])
  const group = useRef<THREE.Group>(null)
  // Progress of the swap, 0 → 1. Arrivals start below zero: they wait for the leaving car to get out of the way.
  const t = useRef(instant ? 1 : leaving ? 0 : -0.6)
  useFrame((_, dt) => {
    const car = group.current
    if (!car || (leaving && t.current === 1)) return // a car that has left has nothing more to do
    t.current = Math.min(t.current + dt / SWAP, 1)
    const p = easeOut(Math.max(t.current, 0))
    const size = leaving ? 1 - p : p
    car.visible = size > 0.001
    car.scale.setScalar(Math.max(size, 0.001))
    car.rotation.y = turntable.angle + (leaving ? p : p - 1) * 0.9 // a little twist on the way out and in
  })
  return (
    <group ref={group} visible={instant}>
      <Center top>
        <primitive object={model} />
      </Center>
      <mesh {...flat} position-y={0.012} scale={footprint}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial map={blobShadow()} transparent depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

// Car switch: a bright ring of light rises up through the arriving car and fades, and the turntable flashes.
const SWEEP = new THREE.Color('#7fe8ff').multiplyScalar(3.2)
function SwitchSweep() {
  const ring = useRef<THREE.Mesh>(null)
  const t = useRef(0)
  useFrame((_, dt) => {
    const mesh = ring.current
    if (!mesh || t.current >= 1) return
    t.current = Math.min(t.current + dt / 1.1, 1)
    const p = easeOut(t.current)
    mesh.position.y = 0.02 + p * 1.7
    const mat = mesh.material as THREE.MeshBasicMaterial
    mat.opacity = Math.sin(Math.PI * t.current) * 0.55
    mesh.visible = t.current < 1
  })
  return (
    <mesh ref={ring}>
      <cylinderGeometry args={[R * 0.92, R * 0.92, 0.05, 96, 1, true]} />
      <meshBasicMaterial color={SWEEP} transparent opacity={0} side={THREE.DoubleSide} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  )
}

// `previousId` is the car selected before `id` (null until the first change): it animates off as `id` animates on.
export function CarViewer({ id, previousId, view }: { id: string; previousId: string | null; view: View }) {
  return (
    <>
    <Canvas style={{ position: 'absolute', inset: 0 }} camera={{ position: [5, 1.45, 4.3], fov: FOV }} dpr={[1, 1.5]} gl={{ alpha: false, powerPreference: 'high-performance' }}>
      <color attach="background" args={['#01040a']} />
      <ambientLight intensity={0.55} />
      <directionalLight position={[5, 6, 4]} intensity={2.2} />
      <directionalLight position={[-4, 3, -3]} intensity={1.4} color="#9fd4ff" />
      {/* Rim lights from behind: cyan on one side, violet on the other, to separate the paint from the dark room. */}
      <directionalLight position={[-3, 2.5, -6]} intensity={2.6} color="#7fdcff" />
      <directionalLight position={[4, 2, -5]} intensity={1.8} color="#b48cff" />
      <Framing view={view} />
      <Platform />
      {/* Wide soft shadow on the floor so the base reads as standing on the grid, not hovering over it. */}
      <mesh {...flat} position-y={-R * 0.111} scale={[R * 1.75, R * 1.75, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshBasicMaterial map={blobShadow()} transparent depthWrite={false} toneMapped={false} />
      </mesh>
      {/* Ground grid under the turntable; fades out with distance so it never meets the canvas edge. */}
      <Grid
        position-y={-R * 0.11}
        infiniteGrid
        cellSize={0.6}
        sectionSize={2.4}
        cellThickness={0.7}
        sectionThickness={1.1}
        cellColor="#2460b8"
        sectionColor="#3d8bff"
        fadeDistance={42}
        fadeStrength={2.2}
      />
      <mesh {...flat} position-y={0.008} scale={[R * 0.98, R * 0.98, 1]}>
        <circleGeometry args={[1, 64]} />
        <meshBasicMaterial map={lightPool()} transparent depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
      <Sparkles count={70} scale={[18, 5, 18]} position-y={2} size={1.6} speed={0.18} opacity={0.45} color="#9fd4ff" />
      <Turntable view={view} />
      <Suspense fallback={<ScanLoader />}>
        <Car key={id} id={id} instant={!previousId} />
      </Suspense>
      {previousId && <SwitchSweep key={`sweep-${id}`} />}
      {/* Contact shadow under the tyres, on top of the soft footprint blob each car carries. */}
      <ContactShadows position-y={0.016} scale={R * 2} resolution={512} far={1.4} blur={2.4} opacity={0.8} color="#000206" />
      {previousId && (
        <Suspense fallback={null}>
          <Car key={`${previousId}>${id}`} id={previousId} leaving />
        </Suspense>
      )}
      {/* Studio made of light panels: a big softbox overhead, long strips down each side and one low in front that
          draw crisp clearcoat lines along the body, and a violet strip behind for the rim. */}
      <Environment resolution={256} environmentIntensity={0.95}>
        <Lightformer intensity={1.8} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 6, 1]} />
        <Lightformer intensity={2.8} color="#27e1ff" position={[-5, 1.2, -1]} rotation-y={Math.PI / 2} scale={[12, 1.2, 1]} />
        <Lightformer intensity={2.6} color="#6fc3ff" position={[5, 1.2, 1]} rotation-y={-Math.PI / 2} scale={[12, 1.2, 1]} />
        <Lightformer intensity={1.6} position={[0, 0.6, 6]} scale={[14, 0.35, 1]} />
        <Lightformer intensity={2} color="#9a5bff" position={[0, 1.5, -6]} rotation-y={Math.PI} scale={[12, 1.5, 1]} />
        <Lightformer form="ring" intensity={1.5} color="#cfe6ff" position={[3, 3, 5]} scale={2.5} target={[0, 0, 0]} />
      </Environment>
      <Effects />
      <OrbitControls makeDefault target={TARGET} enablePan={false} minPolarAngle={Math.PI / 4} maxPolarAngle={Math.PI / 2.08} />
    </Canvas>
    <ScanReadout />
    </>
  )
}
