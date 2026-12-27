import { useEffect, useMemo } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { LAMP, depthMaterial, pressMaterial, shared } from './print'
import { END, blend, cameraAt, ease, placeCamera, room } from '../plan'
import { rooms, waiting } from './parts'
import { story, tellFrame } from '../story'

// phones show a smaller patch of wall, so a smaller shadow map is just as sharp
const SHADOW = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse) and (max-width: 1000px)').matches ? 1024 : 1536
const tmp = new THREE.Vector3()

export default function Press({ L }) {
  const { gl, scene, camera, size } = useThree()

  const k = useMemo(() => {
    const plates = new THREE.WebGLRenderTarget(4, 4, { count: 2, samples: 0, generateMipmaps: false })
    const lamp = new THREE.OrthographicCamera(-1, 1, 1, -1, 1, 200)
    const shadow = new THREE.WebGLRenderTarget(SHADOW, SHADOW, { generateMipmaps: false })
    shadow.depthTexture = new THREE.DepthTexture(SHADOW, SHADOW, THREE.UnsignedIntType)
    shadow.depthTexture.minFilter = shadow.depthTexture.magFilter = THREE.NearestFilter
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3))
    const sheet = new THREE.Scene()
    const tri = new THREE.Mesh(g, pressMaterial)
    tri.frustumCulled = false
    sheet.add(tri)
    return { plates, lamp, shadow, sheet, flat: new THREE.Camera(), quality: 1, slow: 0, frames: 0, drawn: 0, drops: 0, good: 0, slip: new THREE.Vector2() }
  }, [])

  useEffect(() => () => { k.plates.dispose(); k.shadow.dispose() }, [k])

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05)
    if (!story.hold) {
      story.time += dt
      const was = story.p
      story.p += (story.want - story.p) * (story.calm ? 1 : 1 - Math.exp(-dt * 6.5))
      story.speed = (story.p - was) / Math.max(dt, 0.001)
    }
    let o = cameraAt(story.p, L)
    // a jump from the menu flies straight across the wall instead of replaying the scroll
    if (story.leap) {
      const j = story.leap
      j.from ||= story.tv ? cameraAt(room.hero.in, L) : { ...story.pose }
      j.t = Math.min(1, j.t + dt / j.length)
      const far = Math.hypot(o.x - j.from.x, (o.y - j.from.y) * 1.6) / L.vw
      const e = ease(j.t), hop = Math.sin(Math.PI * e)
      o = blend(j.from, o, e)
      o.near += hop * Math.min(2.2, far * 0.6)
      o.roll += hop * 0.04
      story.speed = hop * 3
      if (j.t >= 1) story.leap = null
    }
    story.pose = o = { ...o }
    // is the television between us and the poster?
    const tv = (story.tv = !story.leap && story.p < room.hero.in && o.near > 1.045)
    if (!story.calm) { o = { ...o, yaw: o.yaw + story.mx * 0.035, pitch: o.pitch + story.my * 0.025 } }
    // the very first frame, hidden by the curtain, shows the whole wall so that every
    // model reaches the graphics card before anyone scrolls
    const warm = k.drawn++ < 2
    if (warm) o = cameraAt(END, L)
    placeCamera(camera, o, L)

    // only draw posters that can be seen from here
    const hw = L.vw * 0.5 * o.near * 1.16 + 1.6, hh = L.vh * 0.5 * o.near * 1.16 + 1.6
    for (const r of rooms) r.group.visible = warm || (tv ? r.id === 'hero' :  (Math.abs(r.x - o.x) < hw + r.w / 2 && Math.abs(r.y - o.y) < hh + r.h / 2))
    if (waiting.length) gl.initTexture(waiting.shift())

    camera.near = 1
    camera.far = L.dist * 6
    camera.updateProjectionMatrix()
    camera.updateMatrixWorld()
    camera.layers.enable(1)

    // the lamp follows whatever the camera is looking at
    const R = (L.wide ? L.vw * 0.62 : L.vh * 0.6) * (tv ? 1.25 : Math.min(o.near, 4.3)) + 3
    const lamp = k.lamp
    tmp.set(o.x, o.y, 0)
    const step = (R * 2) / SHADOW
    tmp.x = Math.round(tmp.x / step) * step
    tmp.y = Math.round(tmp.y / step) * step
    lamp.position.copy(tmp).addScaledVector(LAMP, 60)
    lamp.up.set(0, 1, 0)
    lamp.lookAt(tmp)
    lamp.left = lamp.bottom = -R
    lamp.right = lamp.top = R
    lamp.near = 20
    lamp.far = 100
    lamp.updateProjectionMatrix()
    lamp.updateMatrixWorld()
    shared.uShadowM.value.set(0.5, 0, 0, 0.5, 0, 0.5, 0, 0.5, 0, 0, 0.5, 0.5, 0, 0, 0, 1).multiply(lamp.projectionMatrix).multiply(lamp.matrixWorldInverse)
    shared.uShadow.value = null
    shared.uTime.value = story.calm ? 0 : story.time

    depthMaterial.uniforms.uCell.value.set(L.W, L.H)
    tellFrame()

    gl.setRenderTarget(k.shadow)
    gl.clear()
    scene.overrideMaterial = depthMaterial
    gl.render(scene, lamp)
    scene.overrideMaterial = null
    shared.uShadow.value = k.shadow.depthTexture

    const ratio = gl.getPixelRatio() * k.quality
    const w = Math.round(size.width * ratio), h = Math.round(size.height * ratio)
    if (k.plates.width !== w || k.plates.height !== h) k.plates.setSize(w, h)
    shared.uPitch.value = Math.max(3.2, 4.4 * ratio)
    gl.setRenderTarget(k.plates)
    gl.clear()
    gl.render(scene, camera)

    // plates drift apart with speed and pull back into register when you stop
    const u = pressMaterial.uniforms
    const rush = story.calm ? 0 : Math.min(1, Math.abs(story.speed) / 3.2) * 5
    k.slip.lerp(tmp.set(0.9 + rush, -0.5 - rush * 0.4, 0), story.hold ? 1 : 0.2)
    u.uSlip.value.set(k.slip.x * ratio, k.slip.y * ratio)

    // the television picture: switch on, snow, a few bad jumps, then a clear programme
    const T = story.opened * 2.9, now = story.time
    let tube = 0, bad = 0
    if (tv) {
      const deep = Math.log(o.near) / Math.log(L.tv.near)
      tube = Math.min(1, deep * 1.5)
      if (!story.calm) {
        bad = T < 1.25 ? 1 - 0.25 * Math.max(0, T - 0.6) : T < 2.6 ? 0.62 * (1 - (T - 1.25) / 1.35) * (Math.sin(T * 17) > -0.2 ? 1 : 0.15) : 0
        const beat = now % 5.2
        if (T >= 2.6 && beat < 0.32) bad = 0.34 // it is an old set
        if (deep < 0.62 && deep > 0.3) bad = Math.max(bad, 0.55 * Math.sin(((deep - 0.3) / 0.32) * Math.PI)) // breaking through the glass
      }
    }
    story.zap = story.calm ? 0 : Math.max(0, story.zap - dt * 2.4)
    u.uEverywhere.value = !tv && story.zap > 0 ? 1 : 0
    u.uTube.value = tube
    u.uGlitch.value = tv ? bad : story.zap * 0.7
    u.uOn.value = story.calm ? 1 : tv ? Math.min(1, Math.max(0, (T - 0.18) / 0.42)) : 1
    u.uClock.value = now
    u.uHole.value.set(L.tv.a * 1.02, L.tv.b * 1.02, L.tv.r, L.tv.z)
    u.uPhoto.value.set(L.tv.pw, L.tv.ph, L.tv.mid[0], L.tv.mid[1])
    u.uFar.value = L.dist * L.tv.near - L.tv.z
    // the screen lights up the plastic around it: cold and jumpy on static, warm on a picture
    const lit = u.uOn.value * (0.9 + (bad > 0.6 ? 0.25 * Math.sin(now * 47) * Math.sin(now * 31) : 0.03 * Math.sin(now * 9)))
    u.uSpill.value.set(bad > 0.6 ? 0.8 : 1, bad > 0.6 ? 0.86 : 0.93, bad > 0.6 ? 1 : 0.76).multiplyScalar(lit)
    const [mx, my] = L.centre(room.hero)
    u.uMid.value.set(mx, my)
    u.uEye.value.copy(camera.position)
    u.uInv.value.multiplyMatrices(camera.matrixWorld, camera.projectionMatrixInverse)
    u.uRes.value.set(w, h)
    u.uLine.value = Math.max(0.75, 1.05 * ratio) / Math.max(1, o.near * 0.6)
    u.tInk.value = k.plates.textures[0]
    u.tKey.value = k.plates.textures[1]
    gl.setRenderTarget(null)
    gl.render(k.sheet, k.flat)

    // on slower machines, trade a little sharpness for smoothness, and take it back
    // when there is room again. The first seconds are loading, so they do not count.
    if (!story.hold && k.drawn > 90 && delta < 0.25) {
      k.frames++
      k.slow += delta > 0.025 ? 1 : 0
      if (k.frames === 60) {
        if (k.slow > 34 && k.quality > 0.7) { k.quality = Math.max(0.7, k.quality - 0.15); k.drops++; k.good = 0 }
        else if (k.slow < 4 && k.quality < 1 && ++k.good >= 3 && k.drops < 4) { k.quality = Math.min(1, k.quality + 0.15); k.good = 0 }
        k.frames = k.slow = 0
      }
    }
  }, 1)
  return null
}
