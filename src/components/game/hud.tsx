// Free Fire inspired HUD widgets: compass, counters, weapon panel and the
// segmented vitals bar. Icons are inline SVG silhouettes so nothing extra
// has to be downloaded.
import type { ReactNode } from 'react'
import type { GameInput, HudState } from '@/game/engine'
import { cn } from '@/lib/utils'

export type HudIconName =
  | 'bullet'
  | 'run'
  | 'crouch'
  | 'prone'
  | 'jump'
  | 'scope'
  | 'bag'
  | 'medkit'
  | 'pistol'
  | 'smg'
  | 'rifle'
  | 'shotgun'
  | 'sniper'
  | 'fist'
  | 'user'
  | 'skull'
  | 'heart'

const SOLID: Partial<Record<HudIconName, string>> = {
  bullet: 'M12 2c3 0 5 2 5 4.5V9H7V6.5C7 4 9 2 12 2zM7 10h10l1 3v9H6v-9z',
  pistol: 'M4 6h15v5h-6l-1 2h3l-1 4h-4l1-4H5L2 16H0V9z',
  smg: 'M3 7h13v4h-3l-2 4H7l1-4H5l-2 2H0V8z',
  rifle: 'M0 9h14V7h4v2h5v2h-4l-2 2h-2l-1 4h-4l1-4H7l-2 2H2z',
  shotgun: 'M1 9h19v3h-7l-2 2H8l1-2H5l-2 2H0z',
  sniper: 'M0 10h11V8h3v2h4v-2h3v2h2v2h-5l-2 2h-2l-1 3H8l1-3H6l-2 2H1z',
  fist: 'M7 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v6a3 3 0 0 1-3 3H9a4 4 0 0 1-4-4V7a2 2 0 0 1 2-2z',
  bag: 'M8 3h8a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a2 2 0 0 1 2-2h1V5a2 2 0 0 1 2-2zm0 3h8V5H8zm0 5h8v2H8z',
  skull:
    'M12 2a8 8 0 0 0-8 8c0 3 1.6 5.2 4 6.4V19h2l1 3h2l1-3h2v-2.6c2.4-1.2 4-3.4 4-6.4a8 8 0 0 0-8-8zM9 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm6 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z',
  user: 'M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM3 22c0-4.4 4-8 9-8s9 3.6 9 8z',
  heart:
    'M12 21s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.3-8 11-8 11z',
  medkit: 'M4 8h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm6-4h4v3h-4zM11 11h2v2h2v2h-2v2h-2v-2H9v-2h2z',
}

const LINES: Partial<Record<HudIconName, ReactNode>> = {
  run: (
    <>
      <circle cx="14" cy="4" r="2" />
      <path d="M12 8l3 2 4-1M12 8l-2 5-4 2M15 10l1 6-3 5M9 13l4 2" />
    </>
  ),
  crouch: (
    <>
      <circle cx="15" cy="6" r="2" />
      <path d="M15 8l-1 5 4 2M14 13l-3 3-4 1M14 13h4l2 4" />
    </>
  ),
  prone: (
    <>
      <circle cx="19" cy="9" r="2" />
      <path d="M17 11l-6 1-6 2M13 12l3 4H3" />
    </>
  ),
  jump: (
    <>
      <circle cx="13" cy="5" r="2" />
      <path d="M13 7l-2 4 3 2 3-3M11 11l-3 3-3-1M14 16l2 4" />
    </>
  ),
  scope: (
    <>
      <circle cx="12" cy="12" r="7" />
      <path d="M12 2v5M12 17v5M2 12h5M17 12h5" />
      <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    </>
  ),
}

/** Inline SVG icon used by the HUD and the touch controls. */
export function HudIcon({
  name,
  className,
}: {
  name: HudIconName
  className?: string
}) {
  const solid = SOLID[name]
  if (solid) {
    return (
      <svg
        viewBox="0 0 24 24"
        className={className}
        aria-hidden="true"
        fill="currentColor"
      >
        <path d={solid} fillRule="evenodd" />
      </svg>
    )
  }
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {LINES[name]}
    </svg>
  )
}

/** Picks a weapon silhouette from the weapon display name. */
export function weaponIcon(name: string | null | undefined): HudIconName {
  const n = (name ?? '').toLowerCase()
  if (!n || n.includes('puño') || n.includes('vacía')) return 'fist'
  if (n.includes('pistola')) return 'pistol'
  if (n.includes('smg')) return 'smg'
  if (n.includes('escopeta') || n.includes('shotgun')) return 'shotgun'
  if (n.includes('sniper') || n.includes('awm')) return 'sniper'
  return 'rifle'
}

const COMPASS_LABELS: [number, string][] = [
  [0, 'N'],
  [45, 'NE'],
  [90, 'E'],
  [135, 'SE'],
  [180, 'S'],
  [225, 'SO'],
  [270, 'O'],
  [315, 'NO'],
]

/** Horizontal compass strip that scrolls with the player's yaw. */
export function Compass({ yaw }: { yaw: number }) {
  const deg = ((((-yaw * 180) / Math.PI) % 360) + 360) % 360
  const px = 0.62 // percent of the strip per degree (±80° visible)
  const at = (angle: number) => {
    let d = angle - deg
    if (d > 180) d -= 360
    else if (d < -180) d += 360
    return d
  }
  return (
    <div className="relative h-8 w-[min(48vw,24rem)] overflow-hidden rounded-md border border-white/15 bg-black/45 backdrop-blur-sm">
      {Array.from({ length: 24 }, (_, i) => i * 15).map((a) => {
        const d = at(a)
        if (Math.abs(d) > 80) return null
        return (
          <span
            key={`t${a}`}
            className="absolute top-0 h-2 w-px bg-white/35"
            style={{ left: `${50 + d * px}%` }}
          />
        )
      })}
      {COMPASS_LABELS.map(([a, label]) => {
        const d = at(a)
        if (Math.abs(d) > 80) return null
        const major = a % 90 === 0
        return (
          <span
            key={`l${a}`}
            className={cn(
              'absolute top-1.5 -translate-x-1/2 text-[10px] font-black leading-none',
              major ? 'text-white' : 'text-white/60',
            )}
            style={{ left: `${50 + d * px}%` }}
          >
            {label}
          </span>
        )
      })}
      <span className="absolute left-1/2 top-0 h-2.5 w-0.5 -translate-x-1/2 bg-amber-300" />
      <span className="absolute bottom-0.5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white/80">
        {Math.round(deg)}°
      </span>
    </div>
  )
}

/** Survivors / kills counters (dark bar under the compass). */
export function TopCounters({
  alive,
  kills,
}: {
  alive?: number
  kills?: number
}) {
  return (
    <div className="flex items-center gap-3 rounded-md border border-white/15 bg-black/55 px-3 py-1 text-sm font-black text-white backdrop-blur-sm">
      <span className="flex items-center gap-1.5">
        <HudIcon name="user" className="size-4 text-sky-300" />
        {alive ?? '–'}
      </span>
      <span className="h-4 w-px bg-white/20" />
      <span className="flex items-center gap-1.5">
        <HudIcon name="skull" className="size-4 text-red-400" />
        {kills ?? 0}
      </span>
    </div>
  )
}

/** Weapon card (ammo + reload bar) and the quick-switch slots. */
export function WeaponPanel({
  hud,
  input,
}: {
  hud: HudState | null
  input: GameInput | null
}) {
  const ammo = hud?.ammo ?? 0
  const mag = hud?.mag ?? 0
  const pct = mag > 0 ? Math.max(0, Math.min(100, (ammo / mag) * 100)) : 0
  const slots: { key: 0 | 1; name: string | null }[] = [
    { key: 0, name: hud?.primaryWeapon ?? null },
    { key: 1, name: hud?.secondaryWeapon ?? null },
  ]
  const pick = (key: 0 | 1) => {
    if (!input) return
    if (key === 0) input.weapon1 = true
    else input.weapon2 = true
  }
  return (
    <div className="pointer-events-auto w-[min(44vw,15rem)] origin-top-right">
      <div className="rounded-md border border-white/15 bg-black/60 p-2 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <HudIcon
            name={weaponIcon(hud?.weapon)}
            className="h-9 w-16 shrink-0 text-white/90"
          />
          <div className="min-w-0 flex-1 text-right">
            <p className="text-xl font-black leading-none text-white">
              {ammo}
              <span className="text-xs font-bold text-white/55">/{mag}</span>
            </p>
            <p className="text-[9px] font-bold uppercase tracking-wider text-white/60">
              {hud?.reloading ? 'Recargando…' : 'Recarga'}
            </p>
          </div>
        </div>
        <div className="mt-1 h-1.5 overflow-hidden rounded bg-white/15">
          <div
            className={cn(
              'h-full transition-all',
              hud?.reloading ? 'bg-amber-300' : 'bg-white/90',
            )}
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>
      <div className="mt-1 flex justify-end gap-1">
        {slots.map((s) => (
          <button
            key={s.key}
            onClick={() => pick(s.key)}
            disabled={!s.name}
            aria-label={`Cambiar a ${s.name ?? 'ranura vacía'}`}
            className={cn(
              'flex h-10 w-14 flex-col items-center justify-center rounded border border-white/15 bg-black/60 disabled:opacity-40',
              hud?.activeWeapon === s.key
                ? 'border-amber-300 text-amber-300'
                : 'text-white',
            )}
          >
            <HudIcon name={weaponIcon(s.name)} className="h-5 w-9" />
            <span className="text-[8px] font-bold text-white/50">
              {s.key + 1}
            </span>
          </button>
        ))}
        <div
          className="flex h-10 w-10 items-center justify-center rounded border border-white/15 bg-black/60 text-white/60"
          title="Puños"
        >
          <HudIcon name="fist" className="size-5" />
        </div>
      </div>
    </div>
  )
}

/** Segmented HP bar with the medkit counter and healing progress. */
export function VitalsBar({ hud }: { hud: HudState | null }) {
  const hp = Math.max(0, Math.min(100, hud?.hp ?? 100))
  return (
    <div className="w-[min(64vw,28rem)]">
      <div className="flex items-center gap-2">
        <span className="flex items-center gap-1 text-[11px] font-black text-white drop-shadow">
          <HudIcon name="heart" className="size-3.5 text-red-400" />
          HP {Math.round(hp)}/100
        </span>
        <div className="relative h-3.5 flex-1 overflow-hidden rounded-sm border border-white/25 bg-black/60">
          <div
            className={cn(
              'h-full transition-all',
              hp > 40 ? 'bg-gradient-to-r from-emerald-400 to-lime-300' : 'bg-red-500',
            )}
            style={{ width: `${hp}%` }}
          />
          <div className="absolute inset-0 flex">
            {Array.from({ length: 5 }, (_, i) => (
              <span key={i} className="flex-1 border-r border-black/40 last:border-0" />
            ))}
          </div>
        </div>
        <span
          className="flex items-center gap-1 rounded border border-emerald-400/40 bg-black/60 px-2 py-0.5 text-[11px] font-black text-emerald-300"
          title="Botiquines"
        >
          <HudIcon name="medkit" className="size-3.5" />
          {hud?.medkits ?? 0}
        </span>
      </div>
      {!!hud?.healing && (
        <div className="mt-1.5">
          <p className="mb-0.5 text-center text-[10px] font-black uppercase tracking-widest text-emerald-300">
            Curando…
          </p>
          <div className="h-1.5 overflow-hidden rounded-full bg-black/50">
            <div
              className="h-full bg-emerald-400"
              style={{ width: `${Math.round(hud.healing * 100)}%` }}
            />
          </div>
        </div>
      )}
    </div>
  )
}
