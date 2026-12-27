'use client'
// A real-time 3D Youbility character in the soft clay style of the reference sheet.
// Built in code from smooth sculpted shapes (lathed torsos, wide-leg trousers, chunky
// sneakers, soft hair clumps) on one shared rig: hips, torso, head, shoulders, elbows, legs.
// Every type shares the idle loop; each has its own hover action. Look, Enneagram detail and
// Big Five expression are props, so the same figure updates live in the customiser.
import { useEffect, useMemo, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import type { ActionId, EnneagramDetail, Expression, Look } from '@/lib/personality/characters'
import { NEUTRAL_EXPRESSION } from '@/lib/personality/characters'

export interface Character3DProps {
  look: Look
  action: ActionId
  expression?: Expression
  detail?: EnneagramDetail | null
  /** true while the pointer is over the card: plays the hover action */
  hovered?: boolean
  /** extra turn from dragging, in radians */
  yaw?: number
  /** resting three-quarter turn */
  baseYaw?: number
  /** reduced motion: one still pose, no animation loop */
  still?: boolean
  /** keep the drawing buffer so the picture can be copied (share card) */
  preserve?: boolean
  /** seed so a row of characters doesn't blink in sync */
  seed?: number
  className?: string
}

export default function Character3D(p: Character3DProps) {
  return (
    <Canvas className={p.className} dpr={[1, 2]} frameloop={p.still ? 'demand' : 'always'}
      camera={{ position: [0, 1.1, 4.75], fov: 26 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power', preserveDrawingBuffer: !!p.preserve, toneMapping: THREE.NeutralToneMapping, toneMappingExposure: 0.95 }}
      style={{ touchAction: 'pan-y' }}>
      <LookAt y={1.03} />
      <hemisphereLight args={['#ffffff', '#d9cdf2', 0.95]} />
      <directionalLight position={[1.8, 4.2, 4.6]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} shadow-radius={6}
        shadow-camera-left={-1.5} shadow-camera-right={1.5} shadow-camera-top={2.5} shadow-camera-bottom={-0.5} shadow-bias={-0.0004} />
      <directionalLight position={[-3, 2.2, 3.5]} intensity={0.75} color="#f3eaff" />
      <directionalLight position={[0, 3, -4]} intensity={0.9} color="#ffffff" />
      <Figure {...p} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.001, 0]} receiveShadow>
        <circleGeometry args={[1.6, 48]} /><shadowMaterial transparent opacity={0.1} />
      </mesh>
    </Canvas>
  )
}

function LookAt({ y }: { y: number }) {
  const camera = useThree(s => s.camera)
  useMemo(() => camera.lookAt(0, y, 0), [camera, y])
  return null
}

// ── clay material and primitives ─────────────────────────────────────────────

type V3 = [number, number, number]
const sheenOf = (c: string) => '#' + new THREE.Color(c).lerp(new THREE.Color('#ffffff'), 0.25).getHexString()
function Clay({ c, skin, glow, side }: { c: string; skin?: boolean; glow?: number; side?: THREE.Side }) {
  return <meshPhysicalMaterial color={c} roughness={skin ? 0.5 : 0.62} metalness={0} sheen={skin ? 0.1 : 0.35} sheenRoughness={0.6} sheenColor={sheenOf(c)}
    emissive={glow ? c : '#000000'} emissiveIntensity={glow ?? 0} side={side} />
}

function Ball({ r, c, p, s, rot, seg = 32, skin }: { r: number; c: string; p?: V3; s?: V3; rot?: V3; seg?: number; skin?: boolean }) {
  return <mesh position={p} scale={s} rotation={rot}><sphereGeometry args={[r, seg, Math.round(seg * 0.7)]} /><Clay c={c} skin={skin} /></mesh>
}
function Cap({ r, len, c, p, s, rot, skin }: { r: number; len: number; c: string; p?: V3; s?: V3; rot?: V3; skin?: boolean }) {
  return <mesh position={p} scale={s} rotation={rot}><capsuleGeometry args={[r, len, 10, 24]} /><Clay c={c} skin={skin} /></mesh>
}
function Cyl({ r, r2, h, c, p, rot, s, open }: { r: number; r2?: number; h: number; c: string; p?: V3; rot?: V3; s?: V3; open?: boolean }) {
  return <mesh position={p} rotation={rot} scale={s}><cylinderGeometry args={[r, r2 ?? r, h, 40, 1, open]} /><Clay c={c} side={open ? THREE.DoubleSide : undefined} /></mesh>
}
function Ring({ r, t, c, p, rot, s, arc = Math.PI * 2 }: { r: number; t: number; c: string; p?: V3; rot?: V3; s?: V3; arc?: number }) {
  return <mesh position={p} rotation={rot} scale={s}><torusGeometry args={[r, t, 16, 48, arc]} /><Clay c={c} /></mesh>
}
function Shell({ r, c, p, rot, s, phi = [0, Math.PI * 2], theta = [0, Math.PI / 2] }: { r: number; c: string; p?: V3; rot?: V3; s?: V3; phi?: [number, number]; theta?: [number, number] }) {
  return <mesh position={p} rotation={rot} scale={s}><sphereGeometry args={[r, 48, 32, phi[0], phi[1], theta[0], theta[1]]} /><Clay c={c} side={THREE.DoubleSide} /></mesh>
}
const rboxCache = new Map<string, THREE.BufferGeometry>()
function RBox({ a, r = 0.02, c, p, rot, s, glow }: { a: V3; r?: number; c: string; p?: V3; rot?: V3; s?: V3; glow?: number }) {
  const key = `${a.join(',')}:${r}`
  let g = rboxCache.get(key)
  if (!g) { g = new RoundedBoxGeometry(a[0], a[1], a[2], 4, Math.min(r, Math.min(...a) / 2 - 0.0005)); rboxCache.set(key, g) }
  return <mesh geometry={g} position={p} rotation={rot} scale={s}><Clay c={c} glow={glow} /></mesh>
}
/**
 * Smooth turned shape from a (radius, height) profile: torsos, trousers, coats.
 * `gap` opens the front (radians); with `gapTop` the opening widens from `gapFrom` up to the
 * top, which makes a jacket's V neckline. `edge` adds a rolled, rounded lapel along the opening.
 */
const latheCache = new Map<string, { body: THREE.BufferGeometry; edges: THREE.BufferGeometry[] }>()
function latheGeometry(pts: [number, number][], gap: number, gapTop: number | undefined, gapFrom: number, edge: number) {
  const key = JSON.stringify([pts, gap, gapTop, gapFrom, edge])
  const hit = latheCache.get(key)
  if (hit) return hit
  const prof = new THREE.SplineCurve(pts.map(([r, y]) => new THREE.Vector2(r, y))).getPoints(64)
  let body: THREE.BufferGeometry
  const edges: THREE.BufferGeometry[] = []
  if (gapTop == null && gap === 0) {
    body = new THREE.LatheGeometry(prof, 64)
  } else {
    const ymax = Math.max(...prof.map(q => q.y))
    const gAt = (y: number) => gapTop == null || y <= gapFrom ? gap : gap + (gapTop - gap) * Math.min(1, (y - gapFrom) / Math.max(1e-4, ymax - gapFrom))
    const C = 64, pos: number[] = [], idx: number[] = []
    prof.forEach(q => { const g = gAt(q.y); for (let j = 0; j <= C; j++) { const ph = g / 2 + ((Math.PI * 2 - g) * j) / C; pos.push(q.x * Math.sin(ph), q.y, q.x * Math.cos(ph)) } })
    for (let i = 0; i < prof.length - 1; i++) for (let j = 0; j < C; j++) {
      const a = i * (C + 1) + j, b = a + 1, c = a + C + 2, d = a + C + 1
      idx.push(a, b, d, c, d, b)
    }
    body = new THREE.BufferGeometry()
    body.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3))
    body.setIndex(idx)
    if (edge > 0) for (const sd of [-1, 1]) {
      const line = prof.filter(q => q.x > 0.02 && gAt(q.y) > 0.01).map(q => { const ph = sd * gAt(q.y) / 2; return new THREE.Vector3(q.x * Math.sin(ph), q.y, q.x * Math.cos(ph)) })
      if (line.length > 3) edges.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(line), 64, edge, 10, false))
    }
  }
  body.computeVertexNormals()
  const out = { body, edges }
  latheCache.set(key, out)
  return out
}
function Lathe({ pts, c, p, s, rot, open, skin, gap = 0, gapTop, gapFrom = 0, edge = 0, edgeC }: { pts: [number, number][]; c: string; p?: V3; s?: V3; rot?: V3; open?: boolean; skin?: boolean; gap?: number; gapTop?: number; gapFrom?: number; edge?: number; edgeC?: string }) {
  const { body, edges } = latheGeometry(pts, gap, gapTop, gapFrom, edge)
  return (
    <group position={p} scale={s} rotation={rot}>
      <mesh geometry={body}><Clay c={c} skin={skin} side={open ? THREE.DoubleSide : undefined} /></mesh>
      {edges.map((g, i) => <mesh key={i} geometry={g}><Clay c={edgeC ?? c} /></mesh>)}
    </group>
  )
}

// ── one-piece arm: a sleeve tube that bends smoothly at the elbow (no ball joints) ──
const ARM_RINGS = 28, ARM_SEGS = 22
function makeArmGeometry() {
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(ARM_RINGS * ARM_SEGS * 3), 3))
  const idx: number[] = []
  for (let i = 0; i < ARM_RINGS - 1; i++) for (let j = 0; j < ARM_SEGS; j++) {
    const a = i * ARM_SEGS + j, b = i * ARM_SEGS + ((j + 1) % ARM_SEGS), c = (i + 1) * ARM_SEGS + ((j + 1) % ARM_SEGS), d = (i + 1) * ARM_SEGS + j
    idx.push(a, d, b, b, d, c)
  }
  g.setIndex(idx)
  return g
}
const ARM = { S: new THREE.Vector3(), A: new THREE.Vector3(), E: new THREE.Vector3(), F: new THREE.Vector3(), W: new THREE.Vector3(), t: new THREE.Vector3(), n: new THREE.Vector3(), b: new THREE.Vector3(), q: new THREE.Vector3() }
const armCurve = new THREE.CatmullRomCurve3([ARM.S, ARM.A, ARM.E, ARM.F, ARM.W], false, 'centripetal')
/** Rebuild the sleeve from the elbow's current rotation. Coordinates are shoulder-local. */
function updateArm(g: THREE.BufferGeometry, elbow: THREE.Quaternion, puffy: number) {
  ARM.S.set(0, 0.075, 0); ARM.A.set(0, -0.11, 0); ARM.E.set(0, -0.27, 0)
  ARM.F.set(0, -0.115, 0).applyQuaternion(elbow).add(ARM.E)
  ARM.W.set(0, -0.228, 0).applyQuaternion(elbow).add(ARM.E)
  armCurve.updateArcLengths()
  const pos = g.attributes.position as THREE.BufferAttribute
  const P = new THREE.Vector3()
  for (let i = 0; i < ARM_RINGS; i++) {
    const u = i / (ARM_RINGS - 1)
    armCurve.getPointAt(u, P); armCurve.getTangentAt(u, ARM.t)
    if (i === 0) { ARM.n.set(1, 0, 0) }
    ARM.n.addScaledVector(ARM.t, -ARM.n.dot(ARM.t)).normalize()
    ARM.b.crossVectors(ARM.t, ARM.n)
    const base = u < 0.5 ? 0.075 + (0.066 - 0.075) * (u / 0.5) : 0.066 + (0.071 - 0.066) * ((u - 0.5) / 0.5)
    const s0 = 0.12, s1 = 0.07
    const cap = u < s0 ? Math.sqrt(Math.max(0.02, 1 - ((s0 - u) / s0) ** 2)) : u > 1 - s1 ? Math.sqrt(Math.max(0, 1 - ((u - (1 - s1)) / s1) ** 2)) : 1
    const r = base * puffy * cap
    for (let j = 0; j < ARM_SEGS; j++) {
      const a = (j / ARM_SEGS) * Math.PI * 2
      ARM.q.copy(P).addScaledVector(ARM.n, Math.cos(a) * r).addScaledVector(ARM.b, Math.sin(a) * r)
      pos.setXYZ(i * ARM_SEGS + j, ARM.q.x, ARM.q.y, ARM.q.z)
    }
  }
  pos.needsUpdate = true
  g.computeVertexNormals()
}
function Extruded({ shape, c, depth = 0.04, p, rot, s, glow }: { shape: THREE.Shape; c: string; depth?: number; p?: V3; rot?: V3; s?: V3; glow?: number }) {
  const geo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelSize: 0.014, bevelThickness: 0.014, bevelSegments: 5, curveSegments: 16 })
    g.center()
    return g
  }, [shape, depth])
  return <mesh geometry={geo} position={p} rotation={rot} scale={s}><Clay c={c} glow={glow} /></mesh>
}

const shade = (hex: string, k: number) => '#' + new THREE.Color(hex).multiplyScalar(k).getHexString()

const heartShape = (() => { const s = new THREE.Shape(); s.moveTo(0, -0.1); s.bezierCurveTo(-0.16, 0.0, -0.1, 0.13, 0, 0.05); s.bezierCurveTo(0.1, 0.13, 0.16, 0.0, 0, -0.1); return s })()
const boltShape = (() => { const s = new THREE.Shape(); s.moveTo(0.03, 0.2); s.lineTo(-0.09, -0.01); s.lineTo(-0.005, -0.01); s.lineTo(-0.045, -0.2); s.lineTo(0.1, 0.04); s.lineTo(0.015, 0.04); s.lineTo(0.07, 0.2); s.closePath(); return s })()
const vShape = (() => { const s = new THREE.Shape(); s.moveTo(-0.07, 0.11); s.lineTo(0.07, 0.11); s.lineTo(0, -0.11); s.closePath(); return s })()
const starShape = (() => { const s = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 0.045 : 0.1; const x = Math.cos(a) * r, y = Math.sin(a) * r; i ? s.lineTo(x, y) : s.moveTo(x, y) } s.closePath(); return s })()

let shadowTex: THREE.Texture | null = null
function shadowTexture() {
  if (shadowTex || typeof document === 'undefined') return shadowTex
  const c = document.createElement('canvas'); c.width = c.height = 128
  const g = c.getContext('2d')!; const gr = g.createRadialGradient(64, 64, 2, 64, 64, 62)
  gr.addColorStop(0, 'rgba(50,40,90,0.38)'); gr.addColorStop(0.5, 'rgba(50,40,90,0.12)'); gr.addColorStop(1, 'rgba(50,40,90,0)')
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128)
  shadowTex = new THREE.CanvasTexture(c)
  return shadowTex
}

// ── head (modelled at radius 0.33, then scaled onto the body) ────────────────

const HEAD_C: V3 = [0, 0.3, 0]

function spherePoints(n: number, keep: (x: number, y: number, z: number) => boolean) {
  const out: V3[] = []
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2, r = Math.sqrt(1 - y * y), th = i * 2.39996
    const x = Math.cos(th) * r, z = Math.sin(th) * r
    if (keep(x, y, z)) out.push([x, y, z])
  }
  return out
}
// big soft clumps that overlap into one smooth cloud of curls
const CURLS = spherePoints(46, (x, y, z) => y > -0.05 && !(z > 0.5 && y < 0.55))
const CURLS_LONG = spherePoints(70, (x, y, z) => (y > -0.05 && !(z > 0.5 && y < 0.55)) || (z < 0.1 && y > -0.95))

function Curls({ pts, c, R = 0.31, size = 0.15 }: { pts: V3[]; c: string; R?: number; size?: number }) {
  const hi = shade(c, 1.22)
  return <group position={HEAD_C}>{pts.map((q, i) => <Ball key={i} r={size * (0.88 + ((i * 37) % 10) / 40)} c={i % 4 === 1 ? hi : c} p={[q[0] * R, q[1] * R + (q[1] < 0 ? 0 : 0.02), q[2] * R]} seg={22} />)}</group>
}

function Hair({ look, hatOn }: { look: Look; hatOn: boolean }) {
  const c = look.hair
  // hair cap with a thick, rounded hairline edge (no paper-thin shell edge)
  const T = 1.35, CR = 0.35
  const cap = <group position={HEAD_C} rotation={[-0.45, 0, 0]}><Shell r={CR} c={c} theta={[0, T]} /><Ring r={CR * Math.sin(T) - 0.004} t={0.024} c={c} p={[0, CR * Math.cos(T), 0]} rot={[Math.PI / 2, 0, 0]} /></group>
  const back = <Ball r={0.335} c={c} p={[0, 0.28, -0.06]} />
  const bangs = [-1, 1].map(sd => <Ball key={'bang' + sd} r={0.16} c={c} p={[sd * 0.12, 0.57, 0.18]} s={[1.25, 0.4, 0.62]} rot={[0.55, 0, sd * -0.42]} />)
  switch (look.hairStyle) {
    case 'short': return <>{cap}{back}</>
    case 'swept': return <>{cap}{back}<Ball r={0.17} c={c} p={[0.07, 0.6, 0.12]} s={[1.25, 0.55, 1.05]} rot={[0.35, 0, -0.3]} /><Ball r={0.12} c={c} p={[-0.17, 0.55, 0.1]} s={[1, 0.6, 1]} /></>
    case 'curly': return <><Ball r={0.335} c={c} p={[0, 0.31, -0.04]} /><Curls pts={CURLS} c={c} /></>
    case 'curlyLong': return <><Ball r={0.335} c={c} p={[0, 0.31, -0.04]} /><Curls pts={CURLS_LONG} c={c} R={0.34} size={0.16} /></>
    case 'bun': return <>{cap}{back}{!hatOn && <Ball r={0.15} c={c} p={[0, 0.62, -0.2]} />}</>
    case 'topknot': return <>{cap}{back}{!hatOn && <><Ball r={0.15} c={c} p={[0, 0.74, -0.08]} />{[0, 1, 2].map(i => <Ball key={i} r={0.07} c={c} p={[-0.06 + i * 0.06, 0.82, -0.1 + (i % 2) * 0.05]} />)}</>}</>
    case 'long':
      // inside a hood: the hood frames the face and the hair falls out the front, over the chest
      if (look.hat === 'hood') return <>{cap}{bangs}
        {[-1, 1].map(sd => <Cap key={sd} r={0.095} len={0.62} c={c} p={[sd * 0.285, 0.02, 0.2]} s={[0.7, 1, 0.72]} rot={[-0.12, 0, sd * -0.06]} />)}</>
      // under a hat: only the hat on top; hair comes out underneath at the sides and back
      if (hatOn) return <>
        <Lathe pts={[[0.0, 0.22], [0.3, 0.2], [0.36, 0.05], [0.36, -0.25], [0.32, -0.45], [0.0, -0.47]]} c={c} p={[0, 0.25, -0.1]} s={[1, 1, 0.55]} />
        <Shell r={0.343} c={c} p={HEAD_C} phi={[Math.PI / 2 + 0.9, Math.PI * 2 - 1.8]} theta={[0.9, 0.8]} />
        {[-1, 1].map(sd => <Cap key={sd} r={0.088} len={0.56} c={c} p={[sd * 0.305, 0.1, 0.07]} rot={[0.1, 0, sd * -0.05]} />)}</>
      return <>{cap}{back}{bangs}
      <Lathe pts={[[0.0, 0.4], [0.3, 0.32], [0.36, 0.1], [0.36, -0.25], [0.32, -0.45], [0.0, -0.47]]} c={c} p={[0, 0.25, -0.1]} s={[1, 1, 0.55]} />
      {[-1, 1].map(sd => <Cap key={sd} r={0.085} len={0.42} c={c} p={[sd * 0.3, 0.05, 0.08]} rot={[0.1, 0, sd * -0.05]} />)}</>
    case 'locs': return <>{cap}{back}
      {!hatOn && Array.from({ length: 7 }, (_, i) => { const x = (i - 3) * 0.075; const y = 0.3 + Math.sqrt(0.345 ** 2 - x * x) - 0.03
        return <Cap key={'t' + i} r={0.047} len={0.36} c={c} p={[x, y, -0.03]} rot={[Math.PI / 2 + 0.25, 0, 0]} /> })}
      {Array.from({ length: 15 }, (_, i) => { const a = 1.35 + (i / 14) * (Math.PI * 2 - 2.7); const x = Math.sin(a) * 0.325, z = Math.cos(a) * 0.325
        return <Cap key={i} r={0.05} len={0.5} c={c} p={[x, 0.2, z]} rot={[-z * 0.3, 0, x * 0.3]} /> })}</>
    case 'puffs': return <>{cap}{back}{!hatOn && [-1, 1].map(sd => <group key={sd} position={[sd * 0.27, 0.6, -0.05]}><Ball r={0.16} c={c} /><Curls pts={spherePoints(22, () => true)} c={c} R={0.13} size={0.085} /></group>)}</>
  }
}

function Hat({ look }: { look: Look }) {
  const c = look.hatColor
  switch (look.hat) {
    case 'none': return null
    case 'beanie': return <group position={HEAD_C} rotation={[-0.25, 0, 0]}>
      <Shell r={0.375} c={c} theta={[0, 1.4]} /><Ring r={0.365} t={0.06} c={shade(c, 0.92)} p={[0, 0.06, 0]} rot={[Math.PI / 2, 0, 0]} /></group>
    case 'cap': return <group position={HEAD_C} rotation={[-0.18, 0, 0]}>
      <Shell r={0.37} c={c} theta={[0, 1.3]} /><mesh position={[0, 0.1, 0.32]} scale={[1, 1, 1.3]}><cylinderGeometry args={[0.22, 0.22, 0.03, 40, 1, false, -Math.PI / 2, Math.PI]} /><Clay c={shade(c, 0.85)} /></mesh><Ball r={0.035} c={shade(c, 0.85)} p={[0, 0.37, 0]} /></group>
    case 'bucket': return <group position={HEAD_C} rotation={[-0.12, 0, 0]}>
      <Shell r={0.37} c={c} theta={[0, 1.3]} /><Cyl r={0.36} r2={0.5} h={0.1} c={shade(c, 0.94)} p={[0, 0.06, 0]} open /></group>
    case 'sunhat': return <group position={HEAD_C} rotation={[-0.14, 0, 0.06]}>
      <Shell r={0.36} c={c} theta={[0, 1.35]} s={[1, 1.1, 1]} />
      <Lathe pts={[[0.33, 0.13], [0.5, 0.1], [0.66, 0.05], [0.7, 0.02], [0.66, 0.06], [0.5, 0.13], [0.34, 0.15]]} c={c} open />
      <Ring r={0.35} t={0.035} c={shade(c, 0.82)} p={[0, 0.15, 0]} rot={[Math.PI / 2, 0, 0]} /></group>
    case 'hood': return <Shell r={0.44} c={c} p={[0, 0.27, -0.04]} phi={[Math.PI / 2 + 0.95, Math.PI * 2 - 1.9]} theta={[0, Math.PI * 0.8]} />
    case 'nurse': return <group position={[0, 0.62, 0.04]} rotation={[-0.3, 0, 0]}>
      <RBox a={[0.34, 0.15, 0.2]} r={0.05} c={c} /><RBox a={[0.07, 0.022, 0.01]} r={0.005} c="#4F7FE0" p={[0, 0, 0.102]} /><RBox a={[0.022, 0.07, 0.01]} r={0.005} c="#4F7FE0" p={[0, 0, 0.102]} /></group>
  }
}

function Face({ look, eyes, mouth, brows }: { look: Look; eyes: React.RefObject<THREE.Group>; mouth: React.RefObject<THREE.Mesh>; brows: React.RefObject<THREE.Group> }) {
  const ex = look.extras
  const curlyHair = look.hairStyle === 'curly' || look.hairStyle === 'curlyLong'
  return (
    <>
      <group ref={eyes}>
        {[-1, 1].map(sd => <group key={sd} position={[sd * 0.118, 0.3, 0.3]}>
          <Ball r={0.038} c="#221A24" s={[0.82, 1.15, 0.55]} seg={18} />
          <Ball r={0.009} c="#ffffff" p={[0.01, 0.014, 0.018]} seg={8} />
        </group>)}
      </group>
      <group ref={brows}>{[-1, 1].map(sd => <Cap key={sd} r={0.011} len={0.055} c={shade(look.hair === '#8E6BE0' ? '#2A1E18' : look.hair, 0.85)} p={[sd * 0.12, 0.385, 0.305]} rot={[0, 0, Math.PI / 2 + sd * 0.1]} />)}</group>
      <Ball r={0.03} c={shade(look.skin, 0.94)} p={[0, 0.23, 0.33]} s={[1.05, 0.85, 0.8]} seg={16} skin />
      <mesh ref={mouth} position={[0, 0.155, 0.312]} rotation={[0.3, 0, Math.PI]}><torusGeometry args={[0.045, 0.011, 10, 24, Math.PI]} /><Clay c="#5A2B2B" /></mesh>
      {[-1, 1].map(sd => <mesh key={sd} position={[sd * 0.19, 0.205, 0.262]} scale={[1, 0.62, 0.35]}><sphereGeometry args={[0.042, 16, 12]} /><meshStandardMaterial color="#F0938A" transparent opacity={0.16} roughness={1} depthWrite={false} /></mesh>)}
      {[-1, 1].map(sd => <Ball key={sd} r={0.06} c={look.skin} p={[sd * 0.318, 0.27, 0]} s={[0.55, 1, 0.85]} seg={16} skin />)}
      {ex.includes('beard') && <>
        <Shell r={0.336} c={look.hair} p={HEAD_C} phi={[0.15, Math.PI - 0.3]} theta={[Math.PI * 0.73, Math.PI * 0.21]} />
        <Cap r={0.018} len={0.1} c={look.hair} p={[0, 0.198, 0.32]} rot={[0, 0, Math.PI / 2]} />
      </>}
      {ex.includes('glasses') && <group position={[0, 0.305, 0.315]}>
        {[-1, 1].map(sd => <Ring key={sd} r={0.075} t={0.012} c="#221A24" p={[sd * 0.118, 0, 0]} />)}
        <RBox a={[0.06, 0.014, 0.014]} r={0.006} c="#221A24" />
      </group>}
      {ex.includes('shades') && <group position={[0, 0.305, 0.31]}>
        {[-1, 1].map(sd => <Ball key={sd} r={0.088} c="#151319" p={[sd * 0.112, 0, 0]} s={[1.12, 0.72, 0.3]} seg={20} />)}
        <RBox a={[0.32, 0.02, 0.02]} r={0.008} c="#151319" p={[0, 0.045, -0.01]} />
      </group>}
      {ex.includes('earrings') && [-1, 1].map(sd => <Ring key={sd} r={0.032} t={0.01} c="#E3B341" p={[sd * 0.32, 0.16, 0.03]} rot={[0, Math.PI / 2, 0]} />)}
      {ex.includes('headphones') && <>
        <Ring r={curlyHair ? 0.45 : 0.38} t={0.032} c="#2E2E36" p={HEAD_C} arc={Math.PI} />
        {[-1, 1].map(sd => <Cyl key={sd} r={0.11} h={0.1} c="#F4F1EA" p={[sd * (curlyHair ? 0.43 : 0.36), 0.28, 0.02]} rot={[0, 0, Math.PI / 2]} />)}
      </>}
      {ex.includes('goggles') && <group position={[0, 0.56, 0.24]} rotation={[-0.55, 0, 0]}>
        {[-1, 1].map(sd => <group key={sd} position={[sd * 0.1, 0, 0]}><Cyl r={0.078} h={0.06} c="#3A3A42" rot={[Math.PI / 2, 0, 0]} /><Cyl r={0.058} h={0.066} c="#A8D8EA" rot={[Math.PI / 2, 0, 0]} /></group>)}
      </group>}
      {ex.includes('flower') && <group position={[0.27, 0.56, 0.3]} rotation={[0, 0.5, 0]}>
        {[0, 1, 2, 3, 4].map(i => <Ball key={i} r={0.042} c="#FFF3DF" p={[Math.cos(i * 1.256) * 0.048, Math.sin(i * 1.256) * 0.048, 0]} s={[1, 1, 0.6]} seg={12} />)}
        <Ball r={0.03} c="#F2B53C" p={[0, 0, 0.02]} seg={12} />
      </group>}
      {ex.includes('bow') && <group position={[0, 0.6, 0.16]} rotation={[0.45, 0, 0]}>
        {[-1, 1].map(sd => <Ball key={sd} r={0.07} c="#F06BA8" p={[sd * 0.075, 0, 0]} s={[1.25, 0.85, 0.6]} seg={16} />)}<Ball r={0.035} c="#D84B8D" seg={12} />
      </group>}
    </>
  )
}

// ── body: torso, clothes, Enneagram detail ───────────────────────────────────
// Torso-local units: hips at 0, shoulders at ~0.52, neck top 0.6.

const TORSO: [number, number][] = [[0, -0.05], [0.15, -0.05], [0.164, 0.0], [0.166, 0.08], [0.16, 0.2], [0.176, 0.34], [0.19, 0.42], [0.18, 0.48], [0.13, 0.535], [0.06, 0.565], [0, 0.57]]
const puff = (k: number): [number, number][] => TORSO.map(([r, y]) => [r * k, y])
const TZ: V3 = [1.1, 1, 0.8]

function Outfit({ look, detail }: { look: Look; detail?: EnneagramDetail | null }) {
  const { outfit, top, inner, bottom } = look
  const bodyColour = ['hoodie', 'sweater', 'scrubs'].includes(outfit) ? top : inner
  return (
    <>
      {/* seat of the trousers joins the two legs */}
      <Lathe pts={[[0, 0.04], [0.163, 0.035], [0.168, -0.04], [0.158, -0.12], [0.11, -0.17], [0, -0.18]]} c={bottom} s={[1.1, 1, 0.68]} />
      <Lathe pts={TORSO} c={bodyColour} s={TZ} />
      <Cyl r={0.05} h={0.08} c={look.skin} p={[0, 0.585, 0]} />
      {look.hat === 'hood' && <Ring r={0.115} t={0.06} c={look.hatColor} p={[0, 0.55, -0.015]} rot={[Math.PI / 2, 0, 0]} s={[1.15, 1, 1]} />}
      {outfit === 'coat' && <Lathe pts={[[0.08, 0.57], [0.16, 0.53], [0.2, 0.45], [0.2, 0.25], [0.205, 0.0], [0.23, -0.3], [0.26, -0.55]]} c={top} s={[1.03, 1, 0.82]} open gap={0.42} gapTop={0.9} gapFrom={0.3} edge={0.016} edgeC={shade(top, 0.9)} />}
      {outfit === 'hoodie' && <>
        <Lathe pts={puff(1.13)} c={top} s={TZ} />
        <Ring r={0.17} t={0.045} c={shade(top, 0.95)} p={[0, -0.04, 0]} rot={[Math.PI / 2, 0, 0]} s={[1.1, 0.8, 1]} />
        <Ring r={0.12} t={0.07} c={shade(top, 0.95)} p={[0, 0.56, -0.07]} rot={[1.2, 0, 0]} />
        <RBox a={[0.24, 0.12, 0.04]} r={0.03} c={shade(top, 0.95)} p={[0, 0.13, 0.135]} />
        {[-1, 1].map(sd => <Cap key={sd} r={0.009} len={0.1} c="#F4F1EA" p={[sd * 0.04, 0.45, 0.155]} />)}
      </>}
      {outfit === 'sweater' && <><Lathe pts={puff(1.06)} c={top} s={TZ} /><Ring r={0.075} t={0.03} c={shade(top, 0.95)} p={[0, 0.56, 0]} rot={[Math.PI / 2, 0, 0]} /><Ring r={0.158} t={0.03} c={shade(top, 0.95)} p={[0, -0.045, 0]} rot={[Math.PI / 2, 0, 0]} s={[1.1, 0.8, 1]} /></>}
      {outfit === 'blazer' && <>
        {/* tailored suit jacket: closed at the waist, V neckline with rolled lapels, two buttons */}
        <Ring r={0.07} t={0.022} c={inner} p={[0, 0.56, 0.005]} rot={[Math.PI / 2, 0, 0]} />
        <Lathe pts={[[0.07, 0.575], [0.15, 0.54], [0.205, 0.47], [0.2, 0.33], [0.182, 0.18], [0.19, 0.0], [0.205, -0.13]]} c={top} s={[1.04, 1, 0.84]} open gap={0} gapTop={1.15} gapFrom={0.2} edge={0.019} edgeC={shade(top, 0.88)} />
        {[0.13, 0.04].map(y => <Ball key={y} r={0.014} c={shade(top, 0.55)} p={[0, y, 0.163]} s={[1, 1, 0.6]} seg={12} />)}
        {[-1, 1].map(sd => <RBox key={sd} a={[0.07, 0.012, 0.02]} r={0.005} c={shade(top, 0.85)} p={[sd * 0.1, 0.03, 0.15]} rot={[0, sd * -0.5, 0]} />)}
      </>}
      {outfit === 'overalls' && <><RBox a={[0.24, 0.25, 0.04]} r={0.02} c={bottom} p={[0, 0.2, 0.135]} />{[-1, 1].map(sd => <RBox key={sd} a={[0.04, 0.38, 0.03]} r={0.012} c={bottom} p={[sd * 0.1, 0.4, 0.08]} rot={[-0.42, 0, 0]} />)}{[-1, 1].map(sd => <Ball key={'b' + sd} r={0.014} c="#E3B341" p={[sd * 0.1, 0.31, 0.158]} seg={10} />)}</>}
      {outfit === 'apron' && <>
        <Lathe pts={[[0.19, 0.38], [0.195, 0.2], [0.185, 0.0], [0.2, -0.3], [0.225, -0.52]]} c={top} s={[1.12, 1, 0.86]} open gap={Math.PI * 2 - 2.3} rot={[0, Math.PI, 0]} />
        {[-1, 1].map(sd => <Cap key={sd} r={0.016} len={0.16} c={top} p={[sd * 0.1, 0.47, 0.135]} rot={[-0.25, 0, sd * -0.15]} />)}
      </>}
      {outfit === 'scrubs' && <><Lathe pts={[[0.08, 0.57], [0.16, 0.53], [0.2, 0.45], [0.19, 0.3], [0.18, 0.1], [0.2, -0.15], [0.21, -0.25]]} c={top} s={[1.03, 1, 0.82]} open gap={0} gapTop={0.7} gapFrom={0.42} edge={0.012} /><RBox a={[0.1, 0.07, 0.02]} r={0.01} c={shade(top, 0.93)} p={[0.1, 0.36, 0.152]} /></>}
      {outfit === 'vest' && <Lathe pts={[[0.11, 0.55], [0.18, 0.5], [0.205, 0.4], [0.2, 0.2], [0.19, 0.0], [0.19, -0.04]]} c={top} s={[1.04, 1, 0.84]} open gap={0.65} edge={0.016} edgeC={shade(top, 0.93)} />}
      {outfit === 'puffer' && <>
        {/* quilted puffer: stacked padded bands, open down the front */}
        {([[-0.06, 0.1, 0.204], [0.1, 0.25, 0.214], [0.25, 0.39, 0.22]] as const).map(([y0, y1, r]) => (
          <Lathe key={y0} pts={[[r - 0.01, y0], [r + 0.012, (y0 + y1) / 2], [r - 0.008, y1]]} c={top} s={[1.06, 1, 0.86]} open gap={0.42} edge={0.018} />
        ))}
        <Lathe pts={[[0.212, 0.39], [0.215, 0.44], [0.19, 0.51], [0.11, 0.56]]} c={top} s={[1.06, 1, 0.86]} open gap={0.42} edge={0.018} />
        <Ring r={0.11} t={0.045} c={top} p={[0, 0.55, 0]} rot={[Math.PI / 2, 0, 0]} />
      </>}
      {outfit === 'jacket' && <>
        <Ring r={0.085} t={0.03} c={shade(inner, 0.96)} p={[0, 0.555, 0]} rot={[Math.PI / 2, 0, 0]} />
        <Lathe pts={[[0.08, 0.57], [0.17, 0.53], [0.21, 0.45], [0.2, 0.25], [0.2, 0.0], [0.205, -0.12]]} c={top} s={[1.04, 1, 0.84]} open gap={0.55} gapTop={1.0} gapFrom={0.3} edge={0.02} edgeC={shade(top, 0.92)} />
      </>}
      <group scale={[0.74, 0.78, 0.7]}><Detail detail={detail} /></group>
    </>
  )
}

function Detail({ detail }: { detail?: EnneagramDetail | null }) {
  switch (detail) {
    case 'tie': return <group><RBox a={[0.065, 0.28, 0.02]} r={0.01} c="#C23B3B" p={[0, 0.48, 0.215]} /><Ball r={0.032} c="#A52F2F" p={[0, 0.64, 0.215]} seg={12} /></group>
    case 'heartpin': return <Extruded shape={heartShape} c="#EE5A8A" p={[0.12, 0.55, 0.215]} s={[0.5, 0.5, 0.5]} />
    case 'starpin': return <Extruded shape={starShape} c="#F2C230" p={[0.12, 0.55, 0.215]} s={[0.7, 0.7, 0.5]} glow={0.2} />
    case 'flowerpin': return <group position={[0.12, 0.55, 0.22]}>{[0, 1, 2, 3, 4].map(i => <Ball key={i} r={0.028} c="#B67BE8" p={[Math.cos(i * 1.256) * 0.032, Math.sin(i * 1.256) * 0.032, 0]} seg={10} />)}<Ball r={0.02} c="#F7D35C" p={[0, 0, 0.015]} seg={10} /></group>
    case 'pen': return <group><RBox a={[0.1, 0.08, 0.02]} r={0.01} c="#F4F1EA" p={[0.12, 0.5, 0.215]} /><Cyl r={0.012} h={0.12} c="#3E6FD8" p={[0.14, 0.54, 0.225]} /></group>
    case 'pouch': return <group><Ring r={0.235} t={0.025} c="#5C4330" p={[0, 0.02, 0]} rot={[Math.PI / 2, 0, 0]} s={[1, 0.8, 1]} /><RBox a={[0.13, 0.11, 0.07]} r={0.02} c="#8A6440" p={[0.17, -0.02, 0.17]} rot={[0, 0.5, 0]} /></group>
    case 'badges': return <group>{[['#EE5A8A', 0.12, 0.56], ['#3BA7A0', 0.17, 0.46], ['#F2C230', 0.08, 0.45]].map(([c, x, y]) => <Cyl key={c as string} r={0.032} h={0.015} c={c as string} p={[x as number, y as number, 0.218]} rot={[Math.PI / 2, 0, 0]} />)}</group>
    case 'sash': return <group position={[0, 0.34, 0]} rotation={[0, 0, 0.62]}><Ring r={0.255} t={0.035} c="#C23B3B" rot={[Math.PI / 2, 0, 0]} s={[1.05, 0.85, 1]} /></group>
    case 'scarf': return <group><Ring r={0.11} t={0.06} c="#8FB996" p={[0, 0.72, 0]} rot={[Math.PI / 2, 0, 0]} /><Cap r={0.05} len={0.16} c="#8FB996" p={[0.08, 0.57, 0.17]} rot={[0.2, 0, 0.1]} /></group>
    default: return null
  }
}

// ── props (modelled at the old hand size, scaled 0.75) ───────────────────────

function HandProp({ prop, side }: { prop: Look['prop']; side: 'R' | 'L' }) {
  if (side === 'L') {
    if (prop === 'clipboard') return <group position={[0, 0.05, 0.07]}><RBox a={[0.2, 0.27, 0.02]} r={0.012} c="#A9744A" /><RBox a={[0.16, 0.2, 0.01]} r={0.004} c="#FFFFFF" p={[0, -0.02, 0.014]} />{[0.04, 0, -0.04, -0.08].map(y => <RBox key={y} a={[0.11, 0.012, 0.005]} r={0.002} c="#7B8DB5" p={[0, y, 0.021]} />)}<RBox a={[0.07, 0.03, 0.03]} r={0.008} c="#9AA0A8" p={[0, 0.13, 0.01]} /></group>
    if (prop === 'sprout') return <group position={[0, 0.07, 0.07]}><Cyl r={0.062} r2={0.046} h={0.09} c="#C8693F" /><Ring r={0.06} t={0.012} c="#B55B34" p={[0, 0.045, 0]} rot={[Math.PI / 2, 0, 0]} /><Cyl r={0.055} h={0.01} c="#5B3A28" p={[0, 0.042, 0]} /><Cyl r={0.008} h={0.11} c="#4F8F4F" p={[0, 0.1, 0]} />{[-1, 1].map(sd => <Ball key={sd} r={0.048} c="#5FAE5A" p={[sd * 0.042, 0.15, 0]} s={[1.3, 0.42, 0.8]} rot={[0, 0, sd * 0.45]} seg={18} />)}</group>
    if (prop === 'palette') return <group position={[0.02, 0.04, 0.08]} rotation={[Math.PI / 2 - 0.3, 0, 0]}><Cyl r={0.16} h={0.025} c="#E9CFA2" s={[1, 1, 0.78]} />{['#D9534F', '#3E6FD8', '#F2C230', '#3BA7A0', '#9C86DA'].map((c, i) => <Ball key={c} r={0.026} c={c} p={[Math.cos(i * 1.1 - 0.4) * 0.1, 0.02, Math.sin(i * 1.1 - 0.4) * 0.08]} seg={10} />)}</group>
    return null
  }
  switch (prop) {
    case 'chess': return <group position={[0, 0.07, 0.05]}><Cyl r={0.065} r2={0.075} h={0.045} c="#E8E2D6" /><Cyl r={0.035} r2={0.055} h={0.14} c="#F7F4EE" p={[0, 0.09, 0]} /><Ball r={0.05} c="#F7F4EE" p={[0, 0.19, 0]} seg={18} /><RBox a={[0.02, 0.08, 0.02]} r={0.007} c="#E8E2D6" p={[0, 0.27, 0]} /><RBox a={[0.06, 0.02, 0.02]} r={0.007} c="#E8E2D6" p={[0, 0.275, 0]} /></group>
    case 'chart': return <group position={[0, 0.07, 0.06]}><RBox a={[0.2, 0.02, 0.06]} r={0.008} c="#E9E2F7" />{[0.06, 0.11, 0.17].map((h, i) => <RBox key={i} a={[0.045, h, 0.045]} r={0.01} c={['#B8A6EE', '#9B85DA', '#7C5CC4'][i]} p={[-0.06 + i * 0.06, h / 2 + 0.01, 0]} />)}</group>
    case 'orb': return <group position={[0, 0.2, 0.06]} name="orb"><mesh><sphereGeometry args={[0.1, 32, 24]} /><meshStandardMaterial color="#FFF1B8" emissive="#FFD24A" emissiveIntensity={1.1} roughness={0.35} /></mesh></group>
    case 'book': return <group position={[0, 0.03, 0.09]} rotation={[0.05, 0.55, 0]} scale={1.3}><RBox a={[0.2, 0.27, 0.06]} r={0.014} c="#2F7D66" /><RBox a={[0.19, 0.25, 0.046]} r={0.006} c="#FBF6EA" p={[0.014, 0, 0]} /><RBox a={[0.2, 0.025, 0.064]} r={0.006} c="#E3B341" p={[0, 0.08, 0]} /><Extruded shape={heartShape} c="#E3B341" depth={0.01} p={[-0.004, -0.02, 0.034]} s={[0.45, 0.45, 0.4]} /></group>
    case 'heart': return <Extruded shape={heartShape} c="#4F7FE0" p={[0, 0.06, 0.09]} depth={0.05} s={[1.15, 1.15, 1.1]} />
    case 'briefcase': return <group position={[0, -0.14, 0.02]}><RBox a={[0.26, 0.19, 0.08]} r={0.02} c="#26335E" /><Ring r={0.04} t={0.012} c="#1B2445" p={[0, 0.1, 0]} arc={Math.PI} /><RBox a={[0.04, 0.02, 0.085]} r={0.005} c="#E3B341" p={[0, 0.03, 0]} /></group>
    case 'cup': return <group position={[0, 0.07, 0.07]}><Cyl r={0.06} r2={0.05} h={0.12} c="#F4F1EA" /><Cyl r={0.055} h={0.01} c="#6B4428" p={[0, 0.058, 0]} /><Ring r={0.035} t={0.012} c="#F4F1EA" p={[0.065, 0, 0]} arc={Math.PI} rot={[0, 0, -Math.PI / 2]} /></group>
    case 'camera': return <group position={[0, 0.06, 0.09]} name="camera"><RBox a={[0.22, 0.14, 0.09]} r={0.02} c="#2E2E36" /><Cyl r={0.05} h={0.07} c="#4A4A55" p={[0, 0, 0.07]} rot={[Math.PI / 2, 0, 0]} /><Cyl r={0.032} h={0.075} c="#6FA9C9" p={[0, 0, 0.072]} rot={[Math.PI / 2, 0, 0]} /><RBox a={[0.05, 0.025, 0.04]} r={0.006} c="#4A4A55" p={[-0.06, 0.08, 0]} />
      <mesh name="flash" position={[0.07, 0.04, 0.05]}><sphereGeometry args={[0.03, 12, 10]} /><meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={0} transparent opacity={0.9} /></mesh></group>
    case 'palette': return <group position={[0, 0.06, 0.05]} rotation={[0.3, 0, 0.3]}><Cyl r={0.012} h={0.22} c="#8A6440" /><Ball r={0.022} c="#D9534F" p={[0, 0.12, 0]} seg={10} /></group>
    case 'mic': return <group position={[0.02, 0.06, 0.0]} rotation={[-0.85, 0, -0.35]}><Cyl r={0.022} r2={0.03} h={0.16} c="#3A3A42" /><Ball r={0.052} c="#B6BCC6" p={[0, 0.11, 0]} seg={18} /></group>
    default: return null
  }
}

function FloatProp({ prop }: { prop: Look['prop'] }) {
  if (prop === 'bolt') return <Extruded shape={boltShape} c="#9B85DA" depth={0.05} s={[1.2, 1.2, 1.2]} glow={0.25} />
  return null
}

// ── poses ────────────────────────────────────────────────────────────────────

interface Pose { y: number; tilt: number; lean: number; twist: number; hx: number; hy: number; hz: number; rx: number; rz: number; ex: number; ez: number; lx: number; lz: number; elx: number; lgR: number; lgL: number; mouth: number }
const zero = (): Pose => ({ y: 0, tilt: 0, lean: 0, twist: 0, hx: 0, hy: 0, hz: 0, rx: 0, rz: 0, ex: 0, ez: 0, lx: 0, lz: 0, elx: 0, lgR: 0, lgL: 0, mouth: 0 })

/**
 * Arm angles that put the right hand at a point (torso space), found by a small search over the
 * same rig the figure uses: shoulder at (-0.19, 0.45, 0), elbow 0.27 down, hand 0.275 below it.
 * Used so the Logician's hands rest on the keyboard instead of gripping the sides.
 */
function solveReach(tx: number, ty: number, tz: number, rxMin = -1.6) {
  const e = new THREE.Euler(), m = new THREE.Matrix4(), hand = new THREE.Vector3(), best = { rx: 0, rz: 0, ex: 0, d: Infinity }
  for (let rx = rxMin; rx <= 0; rx += 0.04) for (let rz = -0.3; rz <= 0.9; rz += 0.04) for (let ex = -2.4; ex <= 0; ex += 0.04) {
    hand.set(0, -0.275, 0).applyMatrix4(m.makeRotationFromEuler(e.set(ex - 0.12, 0, 0)))  // hand in elbow space
    hand.y -= 0.27                                                                            // elbow in shoulder space
    hand.applyMatrix4(m.makeRotationFromEuler(e.set(rx, 0, -0.12 + rz)))                     // shoulder rotation
    const d = (hand.x - 0.19 - tx) ** 2 + (hand.y + 0.45 - ty) ** 2 + (hand.z - tz) ** 2     // shoulder sits at (-0.19, 0.45, 0)
    if (d < best.d) Object.assign(best, { rx, rz, ex, d })
  }
  return best
}
let keyboardReach: { rx: number; rz: number; ex: number } | null = null
const onKeyboard = () => (keyboardReach ??= solveReach(-0.1, 0.2, 0.36))
// the Entertainer's mic hand, just in front of and below the mouth
let micReach: { rx: number; rz: number; ex: number } | null = null
const atMouth = () => (micReach ??= solveReach(-0.1, 0.5, 0.34, -2.4))

/** Resting arm positions when the prop needs holding. */
function holdPose(prop: Look['prop'], q: Pose) {
  if (prop === 'laptop') { const k = onKeyboard(); q.rx = k.rx; q.rz = k.rz; q.ex = k.ex; q.lx = k.rx; q.lz = -k.rz; q.elx = k.ex }
  if (prop === 'book' || prop === 'heart') { q.rx = -0.35; q.ex = -1.35; q.rz = 0.3 }
  if (prop === 'clipboard' || prop === 'palette' || prop === 'sprout') { q.lx = -0.3; q.elx = -1.3; q.lz = -0.25 }
  if (['chess', 'chart', 'cup', 'camera', 'orb'].includes(prop)) { q.rx = -0.25; q.ex = -1.15; q.rz = 0.1 }
  if (prop === 'mic') { const k = atMouth(); q.rx = k.rx; q.rz = k.rz; q.ex = k.ex }
}

const W = (t: number, f: number, ph = 0) => Math.sin(t * f + ph)

/** The hover action, at full strength. t = seconds since the hover began. */
function actionPose(a: ActionId, t: number, e: number, q: Pose) {
  const s = e
  switch (a) {
    case 'think': q.rx = -0.85; q.rz = 0.4; q.ex = -2.3; q.lx = -0.45; q.lz = -0.4; q.elx = -1.4; q.hz = 0.14 + 0.05 * W(t, 2); q.hx = -0.1; q.hy = 0.15; break
    case 'type': { const k = onKeyboard(); q.rx = k.rx + 0.025 * s * W(t, 22); q.rz = k.rz; q.ex = k.ex - 0.05 * s * Math.abs(W(t, 26)); q.lx = k.rx + 0.025 * s * W(t, 22, 1.7); q.lz = -k.rz; q.elx = k.ex - 0.05 * s * Math.abs(W(t, 26, 1.3)); } q.hx = 0.25; q.hz = 0.04 * W(t, 3); break
    case 'point': q.rx = -2.3 + 0.08 * W(t, 4); q.rz = -0.25; q.ex = -0.1; q.lz = 0.2; q.lean = -0.05; q.hx = -0.12; q.hy = 0.15; break
    case 'bounce': q.y = Math.abs(W(t, 7.5)) * 0.12 * s; q.rx = -2.7; q.rz = -0.45; q.lx = -2.7; q.lz = 0.45; q.ex = -0.2; q.elx = -0.2; q.hx = -0.1; q.lgR = -0.15 * Math.abs(W(t, 7.5)); q.lgL = q.lgR; q.mouth = 0.6; break
    case 'glow': q.rx = -0.7; q.rz = 0.25; q.ex = -0.75; q.lx = -0.7; q.lz = -0.2; q.elx = -0.9; q.hx = 0.08; q.hz = 0.08; q.y = 0.015 * W(t, 2); break
    case 'read': q.rx = -0.85; q.rz = 0.35; q.ex = -1.2; q.lx = -0.7; q.lz = -0.4; q.elx = -1.3; q.hx = 0.32 + 0.04 * W(t, 1.5); q.hz = 0.08; break
    case 'wave': q.rx = -0.12; q.rz = -2.3 + 0.3 * W(t, 7 * s); q.ex = -0.35; q.ez = 0; q.tilt = 0.05; q.hz = -0.08; q.mouth = 0.5; break
    case 'hop': { const j = Math.max(0, W(t, 6)); q.y = j * 0.13 * s; q.lgR = -0.35 * j; q.lgL = 0.2 * j; q.rx = -1.7 * j - 0.2; q.rz = -0.5; q.lx = 0.4 * j; q.lz = 0.3; q.mouth = 0.4; q.hx = -0.08; break }
    case 'check': q.lx = -0.75; q.lz = -0.3; q.elx = -1.05; q.rx = -0.85; q.rz = 0.5; q.ex = -1.15; q.ez = 0.25 * W(t, 12); q.hx = 0.2 + 0.08 * W(t, 4); q.hy = -0.15; break
    case 'care': q.rx = -0.5; q.rz = 0.45; q.ex = -1.75; q.lx = -0.5; q.lz = -0.45; q.elx = -1.75; q.hz = 0.16; q.hx = 0.05; break
    case 'nod': q.rx = -0.35 + 0.12 * W(t, 4); q.ex = -0.5; q.lz = 0.18; q.elx = -0.25; q.hx = 0.12 * Math.max(0, W(t, 5)); q.lean = -0.04; q.twist = 0.12; break
    case 'sip': { const k = 0.5 + 0.5 * W(t, 2.2); q.rx = -1.0 - 0.3 * k; q.rz = 0.35; q.ex = -1.85 - 0.3 * k; q.hx = -0.12 * k; q.lz = 0.12; break }
    case 'photo': q.rx = -1.2; q.rz = 0.32; q.ex = -1.9; q.lx = -1.2; q.lz = -0.32; q.elx = -1.9; q.hx = 0.05; q.lean = 0.04; q.y = 0.01 * W(t, 3); break
    case 'paint': q.lx = -0.6; q.lz = -0.3; q.elx = -1.05; q.rx = -1.1 + 0.35 * W(t, 5 * s); q.rz = -0.1 + 0.25 * W(t, 5 * s, 1.4); q.ex = -0.7; q.hy = 0.2; q.hz = 0.08 * W(t, 2.5); break
    case 'cool': q.rx = -1.3; q.rz = 0.45; q.ex = -2.2; q.lean = -0.07; q.tilt = 0.05 * W(t, 4); q.hy = 0.1 * W(t, 4); q.lz = 0.35; q.mouth = 0.2; break
    case 'sing': { const k = atMouth(); q.rx = k.rx; q.rz = k.rz; q.ex = k.ex } q.lx = -0.6; q.lz = 1.3; q.elx = -0.3; q.tilt = 0.1 * W(t, 3 * s); q.hz = 0.1 * W(t, 3 * s); q.hx = -0.12; q.mouth = 0.6 + 0.4 * Math.abs(W(t, 8)); break
  }
}

// ── the figure ───────────────────────────────────────────────────────────────

const HIP = 0.98

function Figure({ look, action, expression = NEUTRAL_EXPRESSION, detail, hovered = false, yaw = 0, baseYaw = 0.32, still, seed = 0 }: Character3DProps) {
  const root = useRef<THREE.Group>(null!)
  const hips = useRef<THREE.Group>(null!)
  const torso = useRef<THREE.Group>(null!)
  const head = useRef<THREE.Group>(null!)
  const shR = useRef<THREE.Group>(null!), elR = useRef<THREE.Group>(null!)
  const shL = useRef<THREE.Group>(null!), elL = useRef<THREE.Group>(null!)
  const legR = useRef<THREE.Group>(null!), legL = useRef<THREE.Group>(null!)
  const eyes = useRef<THREE.Group>(null!), mouth = useRef<THREE.Mesh>(null!), brows = useRef<THREE.Group>(null!)
  const propR = useRef<THREE.Group>(null!), propL = useRef<THREE.Group>(null!), floatP = useRef<THREE.Group>(null!), sparks = useRef<THREE.Group>(null!)
  const st = useRef({ h: 0, t: 0, yaw: baseYaw })
  const tmp = useMemo(() => ({ a: new THREE.Quaternion(), b: new THREE.Quaternion() }), [])
  const armR = useMemo(() => makeArmGeometry(), [])
  const armL = useMemo(() => makeArmGeometry(), [])
  const invalidate = useThree(s => s.invalidate)
  const hatOn = ['beanie', 'cap', 'bucket', 'sunhat'].includes(look.hat)
  const sleeve = ['overalls', 'apron', 'vest'].includes(look.outfit) ? look.inner : look.top
  const puffy = look.outfit === 'hoodie' || look.outfit === 'puffer' ? 1.16 : look.outfit === 'sweater' ? 1.07 : 1
  const e = expression

  // every part casts a soft shadow on the floor
  useEffect(() => {
    root.current?.traverse(o => { if ((o as THREE.Mesh).isMesh) o.castShadow = true })
    invalidate()
  }, [look, detail, invalidate])

  useFrame((state, dt) => {
    const d = Math.min(dt, 0.05)
    const time = still ? 0 : state.clock.elapsedTime + seed * 1.7
    const s = st.current
    s.h += ((hovered && !still ? 1 : 0) - s.h) * Math.min(1, d * 7)
    s.t = hovered ? s.t + d : s.h < 0.02 ? 0 : s.t + d
    const h = s.h

    const q = zero()
    holdPose(look.prop, q)
    const act = zero()
    holdPose(look.prop, act)
    actionPose(action, s.t, e.energy, act)
    for (const k of Object.keys(q) as (keyof Pose)[]) q[k] += (act[k] - q[k]) * h

    const amp = still ? 0 : (1.25 - e.posture * 0.5) * e.energy
    const breath = W(time, 2.1)
    const slouch = (0.5 - e.posture) * 0.08
    const cyc = (time % 7) / 7
    const reflect = still ? 0 : e.reflective * (cyc > 0.7 && cyc < 0.9 ? Math.sin(((cyc - 0.7) / 0.2) * Math.PI) : 0) * (1 - h)

    root.current.position.y = q.y
    s.yaw += ((baseYaw * (1 - h * 0.7) + yaw) - s.yaw) * Math.min(1, d * 6)
    root.current.rotation.y = s.yaw + q.twist
    root.current.rotation.z = q.tilt + 0.008 * W(time, 0.9) * amp
    root.current.scale.setScalar(1 + 0.03 * h)
    hips.current.position.y = HIP + 0.004 * breath * amp
    torso.current.rotation.x = slouch + q.lean + 0.008 * breath * amp
    torso.current.scale.set(1 + 0.006 * breath * (still ? 0 : 1), 1, 1)
    head.current.rotation.x = q.hx + 0.02 * W(time, 1.3) * amp + reflect * 0.35 - slouch * 0.6
    const look2 = hovered && !still ? state.pointer.x * 0.35 : 0
    head.current.rotation.y = q.hy + 0.08 * W(time, 0.6) * amp + look2 * (1 - Math.min(1, Math.abs(q.hy) * 4))
    head.current.rotation.z = q.hz + (e.smile - 1) * 0.05 + 0.02 * W(time, 0.8) * amp
    const swing = 0.035 * W(time, 2.1) * amp * (1 - h)
    shR.current.rotation.set(q.rx + swing, 0, -0.12 + q.rz)
    shL.current.rotation.set(q.lx - swing, 0, 0.12 + q.lz)
    elR.current.rotation.set(q.ex - 0.12, 0, q.ez)
    elL.current.rotation.set(q.elx - 0.12, 0, 0)
    updateArm(armR, elR.current.quaternion, puffy)
    updateArm(armL, elL.current.quaternion, puffy)
    legR.current.rotation.x = q.lgR
    legL.current.rotation.x = q.lgL

    const bl = (time + seed) % 3.6
    eyes.current.scale.y = bl < 0.12 && !still ? 0.12 : 1 - reflect * 0.35
    eyes.current.position.y = -reflect * 0.012
    brows.current.position.y = reflect * -0.01 + h * 0.012
    mouth.current.scale.set(0.8 + e.smile * 0.3, 1 + q.mouth * 1.6, 1)

    for (const pr of [propR.current, propL.current]) {
      if (!pr?.parent) continue
      pr.parent.getWorldQuaternion(tmp.a); root.current.getWorldQuaternion(tmp.b)
      pr.quaternion.copy(tmp.a.invert().multiply(tmp.b))
    }
    const orb = propR.current?.getObjectByName('orb')
    if (orb) { orb.position.y = 0.2 + 0.03 * W(time, 2) + h * 0.05; (orb.children[0] as THREE.Mesh).scale.setScalar(1 + h * 0.25 + 0.04 * W(time, 3)) }
    const flash = propR.current?.getObjectByName('flash') as THREE.Mesh | undefined
    if (flash) { const f = h > 0.6 ? Math.max(0, 1 - Math.abs((s.t % 1.6) - 0.9) * 12) : 0; (flash.material as THREE.MeshStandardMaterial).emissiveIntensity = f * 6; flash.scale.setScalar(1 + f * 2.5) }
    if (look.prop === 'heart' && propR.current) propR.current.scale.setScalar(1 + h * 0.12 * Math.max(0, W(s.t, 7)))
    if (floatP.current) {
      floatP.current.position.y = 1.4 + 0.05 * W(time, 1.6) + (action === 'bounce' ? q.y * 1.4 : 0)
      floatP.current.rotation.y = look.prop === 'bolt' ? 0.4 * W(time, 0.8) + h * s.t * 6 : 0.25 * W(time, 0.7)
    }
    if (sparks.current) { sparks.current.rotation.y = time * 0.6; sparks.current.children.forEach((c, i) => { c.position.y = 1.75 + 0.22 * W(time, 1.2, i * 1.7); c.rotation.x = time * 2 }) }
  })

  const shadow = shadowTexture()
  return (
    <group>
      {shadow && <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.004, 0.02]} scale={[1.05, 0.8, 1]}><planeGeometry args={[1, 1]} /><meshBasicMaterial map={shadow} transparent depthWrite={false} /></mesh>}
      <group ref={root}>
        {/* legs: wide-leg trousers and chunky sneakers */}
        {([[-1, legR], [1, legL]] as const).map(([sd, ref]) => (
          <group key={sd} ref={ref} position={[sd * 0.086, HIP, 0]}>
            <Lathe pts={[[0, 0.0], [0.09, -0.02], [0.104, -0.1], [0.11, -0.35], [0.124, -0.7], [0.136, -0.85], [0.142, -0.885], [0.134, -0.893], [0.124, -0.875], [0.118, -0.8]]} c={look.bottom} s={[1, 1, 1.1]} open />
            <group position={[sd * 0.004, -0.905, 0.07]}>
              <RBox a={[0.13, 0.1, 0.24]} r={0.05} c={look.shoes} p={[0, 0.018, 0]} />
              <RBox a={[0.134, 0.034, 0.246]} r={0.016} c={look.shoes.toLowerCase() === '#f4f1ea' ? '#E4DDD0' : '#F3EFE7'} p={[0, -0.042, 0.002]} />
            </group>
          </group>
        ))}
        <group ref={hips} position={[0, HIP, 0]}>
          <group ref={torso}>
            <Outfit look={look} detail={detail} />
            {look.prop === 'laptop' && <group position={[0, 0.15, 0.37]} scale={0.8}>
              <RBox a={[0.38, 0.024, 0.26]} r={0.009} c="#C9CED8" />
              <RBox a={[0.34, 0.006, 0.15]} r={0.002} c="#9AA1AE" p={[0, 0.014, -0.03]} />
              <group position={[0, 0.012, 0.13]} rotation={[-0.32, 0, 0]}>
                <RBox a={[0.38, 0.25, 0.016]} r={0.008} c="#C9CED8" p={[0, 0.125, 0]} />
                <RBox a={[0.33, 0.2, 0.004]} r={0.002} c="#9EC9FF" p={[0, 0.13, -0.01]} glow={0.35} />
                <Cyl r={0.028} h={0.004} c="#F4F1EA" p={[0, 0.13, 0.009]} rot={[Math.PI / 2, 0, 0]} />
              </group>
            </group>}
            {look.prop === 'backpack' && <group position={[0, 0.3, -0.19]} scale={0.78}><RBox a={[0.36, 0.42, 0.16]} r={0.06} c="#E9A93A" /><RBox a={[0.36, 0.14, 0.17]} r={0.05} c="#D69424" p={[0, 0.16, 0.005]} /><RBox a={[0.18, 0.12, 0.05]} r={0.025} c="#D69424" p={[0, -0.08, -0.09]} />{[-1, 1].map(sd => <RBox key={sd} a={[0.045, 0.5, 0.03]} r={0.012} c="#C9861E" p={[sd * 0.15, 0.03, 0.4]} rot={[0.15, 0, 0]} />)}</group>}
            {look.prop === 'camera' && <Ring r={0.12} t={0.009} c="#2E2E36" p={[0, 0.5, 0.05]} rot={[1.15, 0, 0]} />}
            {/* arms: R is the character's right (screen left) */}
            {([[-1, shR, elR, propR, 'R'], [1, shL, elL, propL, 'L']] as const).map(([sd, sh, el, pr, side]) => (
              <group key={sd} ref={sh} position={[sd * 0.19, 0.45, 0]}>
                <mesh geometry={side === 'R' ? armR : armL} frustumCulled={false}><Clay c={sleeve} side={THREE.DoubleSide} /></mesh>
                <group ref={el} position={[0, -0.27, 0]}>
                  {/* mitten hand with a thumb */}
                  <Ball r={0.056} c={look.skin} p={[0, -0.275, 0.005]} s={[0.82, 1.1, 0.62]} seg={24} skin />
                  <Cap r={0.017} len={0.035} c={look.skin} p={[sd * -0.03, -0.25, 0.03]} rot={[0.5, 0, sd * 0.5]} skin />
                  {detail === 'pen' && side === 'L' && <Ring r={0.062} t={0.014} c="#E3B341" p={[0, -0.2, 0]} rot={[Math.PI / 2, 0, 0]} />}
                  <group position={[0, -0.27, 0]}><group ref={pr}><group scale={0.75}><HandProp prop={look.prop} side={side} /></group></group></group>
                </group>
              </group>
            ))}
            <group ref={head} position={[0, 0.575, 0]}>
              <group scale={0.6} position={[0, -0.01, 0]}>
                <Ball r={0.33} c={look.skin} p={HEAD_C} s={[0.96, 1.04, 0.98]} seg={48} skin />
                <Ball r={0.22} c={look.skin} p={[0, 0.17, 0.03]} s={[1, 0.9, 1]} seg={32} skin />
                <Face look={look} eyes={eyes} mouth={mouth} brows={brows} />
                <Hair look={look} hatOn={hatOn} />
                <Hat look={look} />
              </group>
            </group>
          </group>
        </group>
        {look.prop === 'bolt' && <group ref={floatP} position={[0.52, 1.4, 0.15]} scale={0.85}><FloatProp prop={look.prop} /></group>}
      </group>
      {e.sparkle > 0 && !still && <group ref={sparks}>{Array.from({ length: e.sparkle }, (_, i) => {
        const a = (i / e.sparkle) * Math.PI * 2
        return <mesh key={i} position={[Math.cos(a) * 0.5, 1.75, Math.sin(a) * 0.5]}><octahedronGeometry args={[0.03]} /><meshStandardMaterial color="#FFE08A" emissive="#FFC93C" emissiveIntensity={0.9} /></mesh>
      })}</group>}
    </group>
  )
}
