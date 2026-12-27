import { Suspense, useMemo } from 'react'
import { Canvas, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import Press from './Press'
import Television from './props/television'
import { Code, Idea, Talk } from './props/technical'
import { Creator, Games, Mind, Talent } from './props/fun'
import { Agentic, Core, Show } from './props/workshops'
import { Crew, Finale, Flash, Ring } from './props/people'
import { layoutFor, useTurn } from '../layout'
import { INK } from './inks'

THREE.ColorManagement.enabled = false

function Wall() {
  const { width, height } = useThree((s) => s.size)
  const turn = useTurn()
  const L = useMemo(() => layoutFor(width, height), [width, height, turn])
  return (
    <group>
      <Press L={L} />
      <Television L={L} />
      <Idea L={L} /><Code L={L} /><Talk L={L} />
      <Games L={L} /><Mind L={L} /><Talent L={L} /><Creator L={L} />
      <Agentic L={L} /><Core L={L} /><Show L={L} />
      <Crew L={L} /><Flash L={L} /><Ring L={L} />
      <Finale L={L} />
    </group>
  )
}

export default function World({ onReady }) {
  return (
    <Canvas
      className="world"
      aria-hidden="true"
      flat
      linear
      dpr={[1, 1.5]}
      gl={{ antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' }}
      camera={{ fov: 28, near: 1, far: 200 }}
      resize={{ debounce: 120 }}
      onCreated={({ gl }) => { gl.setClearColor(INK.paper, 1); gl.autoClear = true; onReady?.() }}
    >
      <Suspense fallback={null}><Wall /></Suspense>
    </Canvas>
  )
}
