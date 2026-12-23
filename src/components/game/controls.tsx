import { useEffect, useRef, useState } from 'react'
import type { GameInput } from '@/game/engine'
import { unlockAudio } from '@/game/audio'
import { cn } from '@/lib/utils'
import { HudIcon, weaponIcon } from './hud'

// GameInput is intentionally mutable and shared with the render loop.
/* eslint-disable react-hooks/immutability, react-hooks/refs */

type Props = {
  input: GameInput
  canEnter: boolean
  inVehicle: boolean
  nearDoor: boolean
  crouching: boolean
  prone: boolean
  nearHostage: boolean
  rescuing: boolean
  rescueProgress: number
  medkits: number
  healing: number
  weapons: [string, string | null]
  activeWeapon: number
}

export type ControlId =
  | 'joystick'
  | 'fire'
  | 'aim'
  | 'jump'
  | 'crouch'
  | 'prone'
  | 'heal'
  | 'weapon1'
  | 'weapon2'
  | 'interact'

export type ControlLayout = { x: number; y: number; scale: number }
export type HudLayout = Record<ControlId, ControlLayout>

type ButtonHandlers = Pick<
  React.HTMLAttributes<HTMLButtonElement>,
  'onPointerDown' | 'onPointerMove' | 'onPointerUp' | 'onPointerCancel'
>

const JOY_R = 56
const STORAGE_KEY = 'morles-touch-controls'
const MIN_SCALE = 0.6
const MAX_SCALE = 1.8
const CONTROL_IDS: ControlId[] = [
  'joystick',
  'fire',
  'aim',
  'jump',
  'crouch',
  'prone',
  'heal',
  'weapon1',
  'weapon2',
  'interact',
]
// Nominal on-screen size of each control at scale 1, used by the resize grip.
const CONTROL_BASE: Record<ControlId, number> = {
  joystick: 112,
  fire: 96,
  aim: 56,
  jump: 56,
  crouch: 56,
  prone: 56,
  heal: 56,
  weapon1: 48,
  weapon2: 48,
  interact: 120,
}
const DEFAULT_LAYOUT: HudLayout = {
  joystick: { x: 0.12, y: 0.78, scale: 1 },
  fire: { x: 0.91, y: 0.73, scale: 1 },
  aim: { x: 0.9, y: 0.4, scale: 1 },
  jump: { x: 0.72, y: 0.78, scale: 1 },
  crouch: { x: 0.62, y: 0.78, scale: 1 },
  prone: { x: 0.68, y: 0.66, scale: 1 },
  heal: { x: 0.82, y: 0.58, scale: 1 },
  weapon1: { x: 0.74, y: 0.42, scale: 1 },
  weapon2: { x: 0.83, y: 0.32, scale: 1 },
  interact: { x: 0.5, y: 0.62, scale: 1 },
}

const clamp = (v: number, min: number, max: number) =>
  Math.min(max, Math.max(min, v))

function loadLayout(): HudLayout {
  if (typeof window === 'undefined') return DEFAULT_LAYOUT
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return DEFAULT_LAYOUT
    const parsed = JSON.parse(raw) as Partial<
      Record<ControlId, Partial<ControlLayout>>
    >
    const next: HudLayout = { ...DEFAULT_LAYOUT }
    for (const id of CONTROL_IDS) {
      const saved = parsed?.[id]
      const sx = saved?.x
      const sy = saved?.y
      if (typeof sx === 'number' && typeof sy === 'number') {
        next[id] = {
          x: clamp(sx, 0.03, 0.97),
          y: clamp(sy, 0.06, 0.95),
          scale: clamp(saved?.scale ?? 1, MIN_SCALE, MAX_SCALE),
        }
      }
    }
    return next
  } catch {
    return DEFAULT_LAYOUT
  }
}

function saveLayout(layout: HudLayout) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(layout))
  } catch (error) {
    console.error('No se pudo guardar la configuración táctil.', error)
  }
}

/**
 * Shared HUD layout: reads localStorage after mount (SSR safe), migrates old
 * x/y-only layouts, and auto-saves changes with a small debounce.
 */
export function useHudLayout() {
  const [layout, setLayout] = useState<HudLayout>(DEFAULT_LAYOUT)
  const loaded = useRef(false)
  useEffect(() => {
    // Loading browser storage after mount avoids a hydration mismatch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLayout(loadLayout())
    loaded.current = true
  }, [])
  useEffect(() => {
    if (!loaded.current) return
    const t = setTimeout(() => saveLayout(layout), 250)
    return () => clearTimeout(t)
  }, [layout])
  const update = (fn: (l: HudLayout) => HudLayout) => setLayout((l) => fn(l))
  const save = () => saveLayout(layout)
  const reset = () => {
    setLayout(DEFAULT_LAYOUT)
    try {
      localStorage.removeItem(STORAGE_KEY)
    } catch {
      // Storage can be blocked; the in-memory defaults still apply.
    }
  }
  return { layout, update, save, reset }
}

const PREVIEW_INPUT: GameInput = {
  moveX: 0,
  moveY: 0,
  run: false,
  fire: false,
  aim: false,
  jump: false,
  interact: false,
  interactHeld: false,
  crouch: false,
  prone: false,
  heal: false,
  weapon1: false,
  weapon2: false,
  lookDX: 0,
  lookDY: 0,
}

type HudControlsProps = Props & {
  layout: HudLayout
  update: (fn: (l: HudLayout) => HudLayout) => void
  editing: boolean
}

/**
 * The actual touch overlay. It renders every control at its saved position and
 * scale; in `editing` mode controls can be dragged and resized.
 */
function HudControls({
  input,
  canEnter,
  inVehicle,
  nearDoor,
  crouching,
  prone,
  nearHostage,
  rescuing,
  rescueProgress,
  medkits,
  healing,
  weapons,
  activeWeapon,
  layout,
  update,
  editing,
}: HudControlsProps) {
  const [joy, setJoy] = useState<{
    x: number
    y: number
    dx: number
    dy: number
  } | null>(null)
  const [aimOn, setAimOn] = useState(false)
  const joyId = useRef<number | null>(null)
  const drag = useRef<{ id: ControlId; pointerId: number } | null>(null)
  const resize = useRef<{ id: ControlId; pointerId: number } | null>(null)
  const looks = useRef(new Map<number, { x: number; y: number }>())
  const root = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const t = setInterval(() => setAimOn(input.aim), 150)
    return () => clearInterval(t)
  }, [input])

  const joyScale = layout.joystick.scale
  const joyRadius = JOY_R * joyScale

  const positionStyle = (id: ControlId) => ({
    left: `${layout[id].x * 100}%`,
    top: `${layout[id].y * 100}%`,
    transform: `translate(-50%, -50%) scale(${layout[id].scale})`,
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
      Math.hypot(x - centerX, y - centerY) < joyRadius * 1.6
    ) {
      joyId.current = e.pointerId
      setJoy({ x: centerX, y: centerY, dx: 0, dy: 0 })
    } else {
      looks.current.set(e.pointerId, { x: e.clientX, y: e.clientY })
    }
  }

  const onMove = (e: React.PointerEvent) => {
    if (e.pointerId === joyId.current && joy) {
      const rect = root.current?.getBoundingClientRect()
      if (!rect) return
      let dx = e.clientX - rect.left - joy.x
      let dy = e.clientY - rect.top - joy.y
      const len = Math.hypot(dx, dy)
      input.run = len > joyRadius * 0.92
      if (len > joyRadius) {
        dx = (dx / len) * joyRadius
        dy = (dy / len) * joyRadius
      }
      input.moveX = dx / joyRadius
      input.moveY = -dy / joyRadius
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

  const startDrag = (id: ControlId, e: React.PointerEvent<HTMLElement>) => {
    e.stopPropagation()
    e.preventDefault()
    drag.current = { id, pointerId: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const dragMove = (e: React.PointerEvent<HTMLElement>) => {
    if (!editing || drag.current?.pointerId !== e.pointerId) return
    const rect = root.current?.getBoundingClientRect()
    if (!rect) return
    const id = drag.current.id
    const x = clamp((e.clientX - rect.left) / rect.width, 0.03, 0.97)
    const y = clamp((e.clientY - rect.top) / rect.height, 0.06, 0.95)
    update((current) => ({ ...current, [id]: { ...current[id], x, y } }))
  }

  const startResize = (id: ControlId, e: React.PointerEvent<HTMLElement>) => {
    e.stopPropagation()
    e.preventDefault()
    resize.current = { id, pointerId: e.pointerId }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const resizeMove = (e: React.PointerEvent<HTMLElement>) => {
    const r = resize.current
    if (!r || r.pointerId !== e.pointerId) return
    const rect = root.current?.getBoundingClientRect()
    if (!rect) return
    const cx = layout[r.id].x * rect.width
    const cy = layout[r.id].y * rect.height
    const dist = Math.hypot(e.clientX - rect.left - cx, e.clientY - rect.top - cy)
    const scale = clamp(dist / (CONTROL_BASE[r.id] / 2), MIN_SCALE, MAX_SCALE)
    update((current) => ({
      ...current,
      [r.id]: { ...current[r.id], scale },
    }))
  }

  const endResize = () => {
    resize.current = null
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

  const holdInteract = (): ButtonHandlers => ({
    onPointerDown: (e) => {
      e.stopPropagation()
      ;(e.target as HTMLElement).setPointerCapture?.(e.pointerId)
      input.interact = true
      input.interactHeld = true
    },
    onPointerUp: () => {
      input.interactHeld = false
    },
    onPointerCancel: () => {
      input.interactHeld = false
    },
  })

  const interactLabel = rescuing
    ? 'RESCATANDO…'
    : nearHostage
      ? 'RESCATAR (mantén)'
      : inVehicle
        ? 'BAJAR'
        : nearDoor
          ? 'ABRIR PUERTA'
          : canEnter
            ? 'SUBIR AL JEEP'
            : 'ACCIÓN'

  return (
    <div
      ref={root}
      className="absolute inset-0 z-10 touch-none"
      onPointerDown={onDown}
      onPointerMove={onMove}
      onPointerUp={onUp}
      onPointerCancel={onUp}
    >
      <div
        className="pointer-events-none absolute"
        style={positionStyle('joystick')}
      >
        {joy ? (
          <div className="relative flex size-28 items-center justify-center rounded-full border-2 border-white/40 bg-white/10">
            <div
              className="absolute size-12 rounded-full bg-white/70 shadow-lg"
              style={{
                left: JOY_R - 24 + joy.dx / joyScale,
                top: JOY_R - 24 + joy.dy / joyScale,
              }}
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
          'pointer-events-auto absolute flex size-24 items-center justify-center rounded-full border-2 border-white/60 bg-black/55 text-white shadow-xl backdrop-blur-sm active:scale-95 active:bg-red-500/70',
          editing && 'ring-2 ring-amber-300',
        )}
        aria-label="Disparar"
      >
        <HudIcon name="bullet" className="size-11" />
      </button>
      <button
        {...bindControl('aim', hold('aim', true))}
        style={positionStyle('aim')}
        className={cn(
          'pointer-events-auto absolute flex size-14 flex-col items-center justify-center rounded-full border-2 border-white/60 text-white',
          aimOn ? 'bg-sky-500/80' : 'bg-black/50',
          editing && 'ring-2 ring-amber-300',
        )}
        aria-label="Mira 2X"
      >
        <HudIcon name="scope" className="size-6" />
        <span className="text-[8px] font-black leading-none">2X</span>
      </button>
      <button
        {...bindControl(
          'jump',
          tap(() => (input.jump = true)),
        )}
        style={positionStyle('jump')}
        className={cn(
          'pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/60 bg-black/50 text-white active:bg-white/30',
          editing && 'ring-2 ring-amber-300',
        )}
        aria-label="Saltar"
      >
        <HudIcon name="jump" className="size-6" />
      </button>
      <button
        {...bindControl(
          'crouch',
          tap(() => (input.crouch = true)),
        )}
        style={positionStyle('crouch')}
        className={cn(
          'pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/60 text-white active:bg-white/30',
          crouching ? 'bg-amber-500/80' : 'bg-black/50',
          editing && 'ring-2 ring-amber-300',
        )}
        aria-label="Agacharse"
      >
        <HudIcon name="crouch" className="size-6" />
      </button>
      <button
        {...bindControl(
          'prone',
          tap(() => (input.prone = true)),
        )}
        style={positionStyle('prone')}
        className={cn(
          'pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/60 text-white active:bg-white/30',
          prone ? 'bg-amber-500/80' : 'bg-black/50',
          editing && 'ring-2 ring-amber-300',
        )}
        aria-label="Echarse"
      >
        <HudIcon name="prone" className="size-6" />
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
          <HudIcon name={weaponIcon(weapons[index])} className="h-6 w-9" />
          <span className="absolute -bottom-1 right-0 rounded bg-black/80 px-1 text-[9px] leading-tight">
            {index + 1}
          </span>
        </button>
      ))}

      {(editing || canEnter || inVehicle || nearDoor || nearHostage) && (
        <button
          {...bindControl('interact', holdInteract())}
          style={positionStyle('interact')}
          className={cn(
            'pointer-events-auto absolute rounded-md border-2 border-white/60 bg-amber-500/90 px-6 py-3 font-display text-sm text-black shadow-xl',
            rescuing && 'bg-emerald-500/90',
            editing && 'ring-2 ring-amber-300',
          )}
        >
          {interactLabel}
          {rescuing && (
            <span className="absolute -bottom-1.5 left-1/2 h-1 w-16 -translate-x-1/2 overflow-hidden rounded bg-black/50">
              <span
                className="block h-full bg-emerald-400"
                style={{ width: `${Math.round(rescueProgress * 100)}%` }}
              />
            </span>
          )}
        </button>
      )}

      {editing &&
        CONTROL_IDS.map((id) => (
          <span
            key={`grip-${id}`}
            onPointerDown={(e) => startResize(id, e)}
            onPointerMove={resizeMove}
            onPointerUp={endResize}
            onPointerCancel={endResize}
            className="pointer-events-auto absolute z-30 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/40 bg-amber-300 text-[11px] font-black text-black shadow-lg"
            style={{
              left: `calc(${layout[id].x * 100}% + ${(CONTROL_BASE[id] / 2) * layout[id].scale}px)`,
              top: `calc(${layout[id].y * 100}% + ${(CONTROL_BASE[id] / 2) * layout[id].scale}px)`,
            }}
            aria-label={`Ajustar tamaño de ${id}`}
          >
            ⤡
          </span>
        ))}
    </div>
  )
}

/**
 * In-match touch overlay with a small editor (drag to move, gold dot to
 * resize). The layout is shared with the lobby editor and saved locally.
 */
export function TouchControls(props: Props) {
  const { layout, update, save, reset } = useHudLayout()
  const [editing, setEditing] = useState(false)

  return (
    <div className="absolute inset-0 z-10">
      <div className="pointer-events-auto absolute left-3 top-32 z-20 flex gap-2">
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
              onClick={() => {
                save()
                setEditing(false)
              }}
              className="rounded-md bg-emerald-500 px-3 py-2 text-xs font-bold text-white"
            >
              GUARDAR
            </button>
            <button
              onClick={() => reset()}
              className="rounded-md bg-white/20 px-3 py-2 text-xs font-bold text-white"
            >
              REINICIAR
            </button>
          </>
        )}
      </div>
      {editing && (
        <p className="pointer-events-none absolute left-3 top-44 z-20 max-w-60 rounded bg-black/70 px-2 py-1 text-[11px] leading-snug text-white">
          Arrastra cada botón para moverlo y usa el punto dorado para cambiar
          su tamaño.
        </p>
      )}
      <HudControls {...props} layout={layout} update={update} editing={editing} />
    </div>
  )
}

/**
 * Full-screen HUD editor available from the lobby on any device (mouse or
 * touch). Changes persist automatically in localStorage.
 */
export function HudEditor({ onClose }: { onClose: () => void }) {
  const { layout, update, save, reset } = useHudLayout()

  return (
    <div className="fixed inset-0 z-[60] overflow-hidden bg-[radial-gradient(ellipse_at_center,#243b2b,#0b0f1a_75%)]">
      <div className="pointer-events-none absolute inset-0 bg-[url('/img/urban.png')] bg-cover bg-center opacity-20" />
      <div className="pointer-events-auto absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-black/60 p-3 backdrop-blur-sm">
        <div>
          <p className="font-display text-lg text-white">Personaliza tu HUD</p>
          <p className="max-w-xl text-[11px] leading-snug text-white/70">
            Arrastra los botones para moverlos y usa el punto dorado para
            agrandarlos o reducirlos. Todo se guarda automáticamente en este
            dispositivo.
          </p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => reset()}
            className="rounded-md bg-white/15 px-3 py-2 text-xs font-bold text-white"
          >
            REINICIAR
          </button>
          <button
            onClick={() => {
              save()
              onClose()
            }}
            className="rounded-md bg-emerald-500 px-4 py-2 text-xs font-bold text-white"
          >
            LISTO
          </button>
        </div>
      </div>
      <HudControls
        input={PREVIEW_INPUT}
        canEnter={false}
        inVehicle={false}
        nearDoor={false}
        crouching={false}
        prone={false}
        nearHostage={false}
        rescuing={false}
        rescueProgress={0}
        medkits={0}
        healing={0}
        weapons={['Pistola M9', null]}
        activeWeapon={0}
        layout={layout}
        update={update}
        editing
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-3 z-20 text-center text-[11px] text-white/60">
        Los cambios se aplican al HUD táctil de la partida en este dispositivo.
      </div>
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
      if (e.code === 'KeyE' || e.code === 'KeyF') {
        input.interact = true
        input.interactHeld = true
      }
      if (
        e.code === 'ControlLeft' ||
        e.code === 'ControlRight' ||
        e.code === 'KeyC'
      )
        input.crouch = true
      if (e.code === 'KeyZ') input.prone = true
      if (e.code === 'KeyH' || e.code === 'Digit4') input.heal = true
      if (e.code === 'Digit1') input.weapon1 = true
      if (e.code === 'Digit2') input.weapon2 = true
      keys.add(e.code)
      sync()
    }
    const ku = (e: KeyboardEvent) => {
      if (e.code === 'KeyE' || e.code === 'KeyF') input.interactHeld = false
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
      input.interactHeld = false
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
