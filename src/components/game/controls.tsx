import { useEffect, useRef, useState } from 'react'
import type { GameInput } from '@/game/engine'
import { unlockAudio } from '@/game/audio'
import { cn } from '@/lib/utils'

// GameInput is intentionally mutable and shared with the render loop.
/* eslint-disable react-hooks/immutability, react-hooks/refs */

type Props = {
  input: GameInput
  canEnter: boolean
  inVehicle: boolean
  nearDoor: boolean
  medkits: number
  healing: number
  weapons: [string, string | null]
  activeWeapon: number
}

type ControlId =
  'joystick' | 'fire' | 'aim' | 'jump' | 'heal' | 'weapon1' | 'weapon2'
type Position = { x: number; y: number }
type Layout = Record<ControlId, Position>
type ButtonHandlers = Pick<
  React.HTMLAttributes<HTMLButtonElement>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
>

const JOY_R = 56
const STORAGE_KEY = 'morles-touch-controls'
const DEFAULT_LAYOUT: Layout = {
  joystick: { x: 0.12, y: 0.78 },
  fire: { x: 0.91, y: 0.73 },
  aim: { x: 0.9, y: 0.4 },
  jump: { x: 0.72, y: 0.78 },
  heal: { x: 0.82, y: 0.58 },
  weapon1: { x: 0.74, y: 0.42 },
  weapon2: { x: 0.83, y: 0.32 },
}

function isLayout(value: unknown): value is Layout {
  if (!value || typeof value !== 'object') return false
  return (Object.keys(DEFAULT_LAYOUT) as ControlId[]).every((id) => {
    const position = (value as Layout)[id]
    return (
      position &&
      Number.isFinite(position.x) &&
      Number.isFinite(position.y) &&
      position.x >= 0.04 &&
      position.x <= 0.96 &&
      position.y >= 0.08 &&
      position.y <= 0.94
    )
  })
}

/**
 * Android-first touch layout (Free Fire style): a movable joystick, drag-to-look,
 * and touch controls that can be positioned and saved by the player.
 */
export function TouchControls({
  input,
  canEnter,
  inVehicle,
  nearDoor,
  medkits,
  healing,
  weapons,
  activeWeapon,
}: Props) {
  const [joy, setJoy] = useState<{
    x: number
    y: number
    dx: number
    dy: number
  } | null>(null)
  const [layout, setLayout] = useState<Layout>(DEFAULT_LAYOUT)
  const [editing, setEditing] = useState(false)
  const [storageError, setStorageError] = useState(false)
  const [aimOn, setAimOn] = useState(false)
  const joyId = useRef<number | null>(null)
  const drag = useRef<{ id: ControlId; pointerId: number } | null>(null)
  const looks = useRef(new Map<number, { x: number; y: number }>())
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY)
      if (!saved) return
      const parsed: unknown = JSON.parse(saved)
      // Loading browser storage after mount avoids a hydration mismatch.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      if (isLayout(parsed)) setLayout(parsed)
    } catch (error) {
      console.error('No se pudo cargar la configuración táctil.', error)
    }
  }, [])

  useEffect(() => {
    const t = setInterval(() => setAimOn(input.aim), 150)
    return () => clearInterval(t)
  }, [input])

  const positionStyle = (id: ControlId) => ({
    left: `${layout[id].x * 100}%`,
    top: `${layout[id].y * 100}%`,
    transform: 'translate(-50%, -50%)',
  })

  const onDown = (e: React.PointerEvent) => {
    unlockAudio()
    if (editing || e.pointerType === 'mouse') return
    const rect = root.current?.getBoundingClientRect()
    if (!rect) return
    const x = e.clientX - rect.left
    const y = e.clientY - rect.top
    const centerX = layout.joystick.x * rect.width
    const centerY = layout.joystick.y * rect.height
    if (
      joyId.current === null &&
      Math.hypot(x - centerX, y - centerY) < JOY_R * 1.6
    ) {
      joyId.current = e.pointerId
      setJoy({ x: centerX, y: centerY, dx: 0, dy: 0 })
    } else {
      looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }
  }

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerId === joyId.current && joy) {
      let dx =
        e.clientX - (root.current?.getBoundingClientRect().left ?? 0) - joy.x
      let dy =
        e.clientY - (root.current?.getBoundingClientRect().top ?? 0) - joy.y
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

  const startDrag = (
    id: ControlId,
    e: React.PointerEvent<HTMLButtonElement>,
  ) => {
    e.stopPropagation()
    e.preventDefault()
    drag.current = { id, pointerId: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const dragMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!editing || drag.current?.pointerId !== e.pointerId) return
    const rect = root.current?.getBoundingClientRect()
    if (!rect) return
    const id = drag.current.id
    const x = Math.max(
      0.04,
      Math.min(0.96, (e.clientX - rect.left) / rect.width),
    )
    const y = Math.max(
      0.08,
      Math.min(0.94, (e.clientY - rect.top) / rect.height),
    )
    setLayout((current) => ({ ...current, [id]: { x, y } }))
  }

  const bindControl = (
    id: ControlId,
    handlers: ButtonHandlers = {},
  ): ButtonHandlers => ({
    onPointerDown: (e) => {
      if (editing) startDrag(id, e)
      else handlers.onPointerDown?.(e)
    },
    onPointerMove: (e) => {
      if (editing) dragMove(e)
      else handlers.onPointerMove?.(e)
    },
    onPointerUp: (e) => {
      if (editing) drag.current = null
      else handlers.onPointerUp?.(e)
    },
    onPointerCancel: (e) => {
      if (editing) drag.current = null
      else handlers.onPointerCancel?.(e)
    },
  })

  const hold = (key: 'fire' | 'aim', toggle = false): ButtonHandlers => ({
    onPointerDown: (e) => {
      e.stopPropagation()
      ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
      if (toggle) input[key] = !input[key]
      else input[key] = true
      looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    },
    onPointerMove: onMove,
    onPointerUp: (e) => {
      if (!toggle) input[key] = false
      looks.current.delete(e.pointerId)
    },
    onPointerCancel: (e) => {
      if (!toggle) input[key] = false
      looks.current.delete(e.pointerId)
    },
  })

  const tap = (fn: () => void): ButtonHandlers => ({
    onPointerDown: (e) => {
      e.stopPropagation()
      fn()
    },
  })

  const handleSave = () => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(layout))
      setStorageError(false)
      setEditing(false)
    } catch (error) {
      console.error('No se pudo guardar la configuración táctil.', error)
      setStorageError(true)
    }
  }

  const handleReset = () => {
    setLayout(DEFAULT_LAYOUT)
    try {
      localStorage.removeItem(STORAGE_KEY)
      setStorageError(false)
    } catch (error) {
      console.error('No se pudo reiniciar la configuración táctil.', error)
      setStorageError(true)
    }
  }

  return (
    <div
      ref={root}
      className="absolute inset-0 z-10"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div className="pointer-events-auto absolute left-3 top-32 flex gap-2">
        {!editing ? (
          <button
            onClick={() => setEditing(true)}
            className="rounded-md border border-white/40 bg-black/60 px-3 py-2 text-xs font-bold text-white"
          >
            EDITAR CONTROLES
          </button>
        ) : (
          <>
            <button
              onClick={handleSave}
              className="rounded-md bg-emerald-500 px-3 py-2 text-xs font-bold text-white"
            >
              GUARDAR
            </button>
            <button
              onClick={handleReset}
              className="rounded-md bg-white/20 px-3 py-2 text-xs font-bold text-white"
            >
              REINICIAR
            </button>
          </>
        )}
      </div>
      {storageError && (
        <p className="pointer-events-none absolute left-3 top-44 rounded bg-red-950/80 px-2 py-1 text-xs text-white">
          No se pudo guardar la configuración
        </p>
      )}

      <div
        className="pointer-events-none absolute"
        style={positionStyle('joystick')}
      >
        {joy ? (
          <div className="relative flex size-28 items-center justify-center rounded-full border-2 border-white/40 bg-white/10">
            <div
              className="absolute size-12 rounded-full bg-white/70 shadow-lg"
              style={{ left: JOY_R - 24 + joy.dx, top: JOY_R - 24 + joy.dy }}
            />
          </div>
        ) : (
          <div className="flex size-28 items-center justify-center rounded-full border-2 border-dashed border-white/25 text-[10px] font-bold uppercase text-white/50">
            Mover
          </div>
        )}
      </div>
      <button
        {...bindControl('joystick')}
        style={positionStyle('joystick')}
        className={cn(
          'pointer-events-auto absolute size-28 rounded-full',
          editing && 'border-2 border-amber-300 bg-amber-300/10',
        )}
        aria-label="Mover joystick"
      />

      <button
        {...bindControl('fire', hold('fire'))}
        style={positionStyle('fire')}
        className={cn(
          'pointer-events-auto absolute flex size-24 items-center justify-center rounded-full border-4 border-white/50 bg-red-500/70 font-display text-sm text-white shadow-xl active:scale-95 active:bg-red-600/90',
          editing && 'ring-2 ring-amber-300',
        )}
        aria-label="Disparar"
      >
        FUEGO
      </button>
      <button
        {...bindControl('aim', hold('aim', true))}
        style={positionStyle('aim')}
        className={cn(
          'pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/50 text-[11px] font-bold text-white',
          aimOn ? 'bg-sky-500/80' : 'bg-black/40',
          editing && 'ring-2 ring-amber-300',
        )}
      >
        MIRA
      </button>
      <button
        {...bindControl(
          'jump',
          tap(() => (input.jump = true)),
        )}
        style={positionStyle('jump')}
        className={cn(
          'pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/50 bg-black/40 text-[11px] font-bold text-white active:bg-white/30',
          editing && 'ring-2 ring-amber-300',
        )}
      >
        SALTO
      </button>
      <button
        {...bindControl(
          'heal',
          tap(() => (input.heal = true)),
        )}
        style={positionStyle('heal')}
        disabled={!editing && medkits === 0 && healing === 0}
        className={cn(
          'pointer-events-auto absolute flex size-14 flex-col items-center justify-center rounded-full border-2 border-white/50 text-[10px] font-bold leading-tight text-white disabled:opacity-40',
          healing > 0 ? 'bg-emerald-500/80' : 'bg-black/40 active:bg-white/30',
          editing && 'ring-2 ring-amber-300',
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
      {(['weapon1', 'weapon2'] as const).map((id, index) => (
        <button
          key={id}
          {...bindControl(
            id,
            tap(() => (input[id] = true)),
          )}
          style={positionStyle(id)}
          disabled={!editing && (index === 1 ? !weapons[1] : !weapons[0])}
          aria-label={`Equipar ${index === 0 ? 'arma primaria' : 'arma secundaria'}: ${weapons[index] ?? 'vacía'}`}
          className={cn(
            'pointer-events-auto absolute flex size-12 items-center justify-center rounded-full border-2 border-white/60 bg-black/60 text-xs font-bold text-white disabled:opacity-40',
            activeWeapon === index && 'border-amber-300 bg-amber-500/70',
            editing && 'ring-2 ring-amber-300',
          )}
        >
          {index + 1}
        </button>
      ))}

      {(canEnter || inVehicle || nearDoor) && !editing && (
        <button
          {...tap(() => (input.interact = true))}
          className="pointer-events-auto absolute bottom-40 left-1/2 -translate-x-1/2 rounded-md border-2 border-white/60 bg-amber-500/90 px-6 py-3 font-display text-sm text-black shadow-xl"
        >
          {inVehicle ? 'BAJAR' : nearDoor ? 'ABRIR PUERTA' : 'SUBIR AL JEEP'}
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
      unlockAudio()
      if ((e.target as HTMLElement)?.tagName === 'INPUT') return
      if (e.code === 'Space') input.jump = true
      if (e.code === 'KeyE' || e.code === 'KeyF') input.interact = true
      if (e.code === 'KeyH' || e.code === 'Digit4') input.heal = true
      if (e.code === 'Digit1') input.weapon1 = true
      if (e.code === 'Digit2') input.weapon2 = true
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
      unlockAudio()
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
