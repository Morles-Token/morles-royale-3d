import { useEffect, useRef } from 'react'
import { CHARACTERS } from '@/game/fixtures'

/** Small rotating 3D preview of a character, cycling idle → walk → run. */
export function CharacterPreview({
  characterId,
  shirt,
}: {
  characterId: string
  shirt?: number
}) {
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    let raf = 0
    let cleanup = () => {}
    let cancelled = false
    ;(async () => {
      const THREE = await import('three')
      const { Humanoid } = await import('@/game/humanoid')
      const el = ref.current
      if (!el || cancelled) return
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
      renderer.setSize(el.clientWidth, el.clientHeight)
      renderer.outputColorSpace = THREE.SRGBColorSpace
      renderer.toneMapping = THREE.NeutralToneMapping
      renderer.toneMappingExposure = 1.05
      el.appendChild(renderer.domElement)
      const scene = new THREE.Scene()
      const cam = new THREE.PerspectiveCamera(
        35,
        el.clientWidth / el.clientHeight,
        0.1,
        50,
      )
      cam.position.set(0, 1.4, 5)
      cam.lookAt(0, 1, 0)
      scene.add(new THREE.HemisphereLight(0xffffff, 0x334155, 1.6))
      const key = new THREE.DirectionalLight(0xffc48a, 2.5)
      key.position.set(3, 4, 4)
      const rim = new THREE.DirectionalLight(0x60a5fa, 2)
      rim.position.set(-3, 2, -3)
      scene.add(key, rim)
      const base = CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0]
      const skin = Math.max(0, CHARACTERS.findIndex((c) => c.id === base.id)) % 4
      const h = new Humanoid(
        shirt ? { ...base, shirt } : base,
        0x333333,
        skin,
      )
      scene.add(h.root)
      const disc = new THREE.Mesh(
        new THREE.CylinderGeometry(1, 1.1, 0.1, 40),
        new THREE.MeshStandardMaterial({ color: 0xff6a00, emissive: 0x7a2e00 }),
      )
      disc.position.y = -0.05
      scene.add(disc)
      const timer = new THREE.Timer()
      let t = 0
      const loop = () => {
        raf = requestAnimationFrame(loop)
        timer.update()
        const dt = timer.getDelta()
        t += dt
        const phase = Math.floor(t / 2.5) % 4
        h.state = phase === 1 ? 'walk' : phase === 2 ? 'run' : 'idle'
        h.aiming = phase === 3
        if (phase === 3 && Math.floor(t * 4) !== Math.floor((t - dt) * 4))
          h.recoil(1)
        h.root.rotation.y = phase === 3 ? 0.4 : t * 0.6
        h.update(dt, 1)
        renderer.render(scene, cam)
      }
      loop()
      cleanup = () => {
        cancelAnimationFrame(raf)
        renderer.dispose()
        renderer.domElement.remove()
      }
    })()
    return () => {
      cancelled = true
      cleanup()
    }
  }, [characterId, shirt])

  return <div ref={ref} className="h-full w-full" />
}
