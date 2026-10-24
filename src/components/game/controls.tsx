import { useEffect, useRef, useState } from 'react'
import type { GameInput } from '@/game/engine'
import { cn } from '@/lib/utils'

type Props = {
  input: GameInput
  canEnter: boolean
  inVehicle: boolean
  medkits: number
  healing: number
}

const JOY_R = 56

/**
 * Android-first touch layout (Free Fire style): floating joystick on the left half,
 * drag-to-look on the right half, and a fire button that also lets you aim while held.
 */
export function TouchControls({
  input,
  canEnter,
  inVehicle,
  medkits,
  healing,
}: Props) {
  const [joy, setJoy] = useState<{
    x: number
    y: number
    dx: number
    dy: number
  } | null>(null)
  const joyId = useRef<number | null>(null)
  const looks = useRef(new Map<number, { x: number; y: number }>())

  const onDown = (e: React.PointerEvent) => {
    if (e.pointerType === 'mouse') return
    const leftSide = e.clientX < window.innerWidth * 0.42
    if (leftSide && joyId.current === null) {
      joyId.current = e.pointerId
      setJoy({ x: e.clientX, y: e.clientY, dx: 0, dy: 0 })
    } else {
      looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }
  }

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerId === joyId.current && joy) {
      let dx = e.clientX - joy.x
      let dy = e.clientY - joy.y
      const len = Math.hypot(dx, dy)
      input.run = len > JOY_R * 0.92
      if (len > JOY_R) {
        dx = (dx / len) * JOY_R
        dy = (dy / len) * JOY_R
      }
      input.moveX = dx / JOY_R
      input.moveY = -dy / JOY_R
      setJoy({ ...joy, dx, dy })
      return
    }
    const last = looks.current.get(e.pointerId)
    if (last) {
      input.lookDX += (e.clientX - last.x) * 1.6
      input.lookDY += (e.clientY - last.y) * 1.6
      looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }
  }

  const onUp = (e: React.PointerEvent) => {
    if (e.pointerId === joyId.current) {
      joyId.current = null
      input.moveX = input.moveY = 0
      input.run = false
      setJoy(null)
    }
    looks.current.delete(e.pointerId)
  }

  // Buttons register their pointer as a look pointer too, so dragging the fire
  // button aims at the same time.
  const hold = (key: 'fire' | 'aim', toggle = false) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.stopPropagation()
      ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
      if (toggle) input[key] = !input[key]
      else input[key] = true
      looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    },
    onPointerMove: onMove,
    onPointerUp: (e: React.PointerEvent) => {
      if (!toggle) input[key] = false
      looks.current.delete(e.pointerId)
    },
    onPointerCancel: (e: React.PointerEvent) => {
      if (!toggle) input[key] = false
      looks.current.delete(e.pointerId)
    },
  })
  const tap = (fn: () => void) => ({
    onPointerDown: (e: React.PointerEvent) => {
      e.stopPropagation()
      fn()
    },
  })

  const [aimOn, setAimOn] = useState(false)
  useEffect(() => {
    const t = setInterval(() => setAimOn(input.aim), 150)
    return () => clearInterval(t)
  }, [input])

  return (
    <div
      className="absolute inset-0 z-10"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      {joy ? (
        <div
          className="pointer-events-none absolute"
          style={{ left: joy.x - JOY_R, top: joy.y - JOY_R }}
        >
          <div
            className="size-28 rounded-full border-2 border-white/40 bg-white/10"
            style={{ width: JOY_R * 2, height: JOY_R * 2 }}
          />
          <div
            className="absolute size-12 rounded-full bg-white/70 shadow-lg"
            style={{ left: JOY_R - 24 + joy.dx, top: JOY_R - 24 + joy.dy }}
          />
        </div>
      ) : (
        <div className="pointer-events-none absolute bottom-10 left-10 flex size-28 items-center justify-center rounded-full border-2 border-dashed border-white/25 text-[10px] font-bold uppercase text-white/50">
          Mover
        </div>
      )}

      <div
        className="pointer-events-none absolute bottom-6 right-4 h-56 w-60"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <button
          {...hold('fire')}
          className="pointer-events-auto absolute bottom-6 right-4 flex size-24 items-center justify-center rounded-full border-4 border-white/50 bg-red-500/70 font-display text-sm text-white shadow-xl active:scale-95 active:bg-red-600/90"
          aria-label="Disparar"
        >
          FUEGO
        </button>
        <button
          {...hold('aim', true)}
          className={cn(
            'pointer-events-auto absolute bottom-32 right-2 flex size-14 items-center justify-center rounded-full border-2 border-white/50 text-[11px] font-bold text-white',
            aimOn ? 'bg-sky-500/80' : 'bg-black/40',
          )}
        >
          MIRA
        </button>
        <button
          {...tap(() => (input.jump = true))}
          className="pointer-events-auto absolute bottom-2 right-32 flex size-14 items-center justify-center rounded-full border-2 border-white/50 bg-black/40 text-[11px] font-bold text-white active:bg-white/30"
        >
          SALTO
        </button>
        <button
          {...tap(() => (input.heal = true))}
          disabled={medkits === 0 && healing === 0}
          className={cn(
            'pointer-events-auto absolute bottom-24 right-32 flex size-14 flex-col items-center justify-center rounded-full border-2 border-white/50 text-[10px] font-bold leading-tight text-white disabled:opacity-40',
            healing > 0
              ? 'bg-emerald-500/80'
              : 'bg-black/40 active:bg-white/30',
          )}
          aria-label={
            healing > 0
              ? 'Cancelar curación'
              : `Usar botiquín, te quedan ${medkits}`
          }
        >
          <span className="text-base leading-none">✚</span>
          {healing > 0 ? 'STOP' : `×${medkits}`}
        </button>
      </div>

      {(canEnter || inVehicle) && (
        <button
          {...tap(() => (input.interact = true))}
          className="pointer-events-auto absolute bottom-40 left-1/2 -translate-x-1/2 rounded-md border-2 border-white/60 bg-amber-500/90 px-6 py-3 font-display text-sm text-black shadow-xl"
        >
          {inVehicle ? 'BAJAR' : 'SUBIR AL JEEP'}
        </button>
      )}
    </div>
  )
}

/** Desktop: WASD + mouse with pointer lock. */
export function useKeyboardMouse(
  input: GameInput,
  target: HTMLElement | null,
  enabled: boolean,
) {
  useEffect(() => {
    if (!target || !enabled) return
    const keys = new Set<string>()
    const sync = () => {
      input.moveY =
        (keys.has('KeyW') || keys.has('ArrowUp') ? 1 : 0) -
        (keys.has('KeyS') || keys.has('ArrowDown') ? 1 : 0)
      input.moveX =
        (keys.has('KeyD') || keys.has('ArrowRight') ? 1 : 0) -
        (keys.has('KeyA') || keys.has('ArrowLeft') ? 1 : 0)
      input.run = keys.has('ShiftLeft') || keys.has('ShiftRight')
    }
    const kd = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.code === 'Space') input.jump = true
      if (e.code === 'KeyE' || e.code === 'KeyF') input.interact = true
      if (e.code === 'KeyH' || e.code === 'Digit4') input.heal = true
      keys.add(e.code)
      sync()
    }
    const ku = (e: KeyboardEvent) => {
      keys.delete(e.code)
      sync()
    }
    const mm = (e: MouseEvent) => {
      if (document.pointerLockElement !== target) return
      input.lookDX += e.movementX
      input.lookDY += e.movementY
    }
    const md = (e: MouseEvent) => {
      if (document.pointerLockElement !== target) {
        if (e.button === 0) target.requestPointerLock?.()
        return
      }
      if (e.button === 0) input.fire = true
      if (e.button === 2) input.aim = true
    }
    const mu = (e: MouseEvent) => {
      if (e.button === 0) input.fire = false
      if (e.button === 2) input.aim = false
    }
    const ctx = (e: Event) => e.preventDefault()
    const blur = () => {
      keys.clear()
      sync()
      input.fire = input.aim = false
    }
    window.addEventListener('keydown', kd)
    window.addEventListener('keyup', ku)
    window.addEventListener('mousemove', mm)
    window.addEventListener('blur', blur)
    target.addEventListener('mousedown', md)
    window.addEventListener('mouseup', mu)
    target.addEventListener('contextmenu', ctx)
    return () => {
      window.removeEventListener('keydown', kd)
      window.removeEventListener('keyup', ku)
      window.removeEventListener('mousemove', mm)
      window.removeEventListener('blur', blur)
      target.removeEventListener('mousedown', md)
      window.removeEventListener('mouseup', mu)
      target.removeEventListener('contextmenu', ctx)
    }
  }, [input, target, enabled])
}
