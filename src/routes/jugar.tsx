import { createFileRoute, Link } from '@tanstack/react-router'
import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  Crosshair,
  ShoppingCart,
  ChevronLeft,
  ChevronRight,
  Plus,
  Navigation,
  Settings2,
  RotateCw,
} from 'lucide-react'
import type { Game, GameInput, HudState } from '@/game/engine'
import type { CombatDiagnostic } from '@/game/combat-diagnostics'
import { CHARACTERS, ISLANDS, WEAPONS } from '@/game/fixtures'
import { unlockAudio } from '@/game/audio'
import {
  cosmeticsFor,
  equipWeaponSkin,
  selectCharacter,
  useInventory,
  WEAPON_SKINS,
} from '@/game/inventory'
import type { WeaponId, WeaponSkinId } from '@/game/inventory'
import { CharacterPreview } from '@/components/game/character-preview'
import { Compass, TopCounters, VitalsBar, WeaponPanel } from '@/components/game/hud'
import { HudEditor, TouchControls, useKeyboardMouse } from '@/components/game/controls'
import { Shop } from '@/components/shop'
import { WalletButton } from '@/components/wallet-button'
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetDescription,
} from '@/components/ui/sheet'
import { cn } from '@/lib/utils'
import { isDebugFpsEnabled } from '@/game/combat-diagnostics'

export const Route = createFileRoute('/jugar')({
  head: () => ({ meta: [{ title: 'Jugar · Morles Royale 3D' }] }),
  component: PlayPage,
})

function PlayPage() {
  const inv = useInventory()
  const debugFps =
    typeof window !== 'undefined' && isDebugFpsEnabled(window.location.search)
  const [started, setStarted] = useState(false)
  const [round, setRound] = useState(0)

  if (!started)
    return (
      <Lobby
        characterId={inv.character}
        onStart={() => {
          enterLandscape()
          setStarted(true)
        }}
      />
    )
  return (
    <Match
      key={round}
      characterId={inv.character}
      debugFps={debugFps}
      onRestart={() => setRound((r) => r + 1)}
      onLobby={() => setStarted(false)}
    />
  )
}

/**
 * On touch devices, go fullscreen and lock to landscape (Android Chrome only
 * allows the lock while fullscreen). Browsers that refuse just keep the page as is.
 */
function enterLandscape() {
  if (!matchMedia('(pointer: coarse)').matches) return
  const orientation = screen.orientation as ScreenOrientation & {
    lock?: (o: string) => Promise<void>
  }
  document.documentElement
    .requestFullscreen?.({ navigationUI: 'hide' })
    .then(() => orientation.lock?.('landscape'))
    .catch(() => {})
}

function Lobby({
  characterId,
  onStart,
}: {
  characterId: string
  onStart: () => void
}) {
  const inv = useInventory()
  const sel = CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0]
  const [shopOpen, setShopOpen] = useState(false)
  const [hudEditorOpen, setHudEditorOpen] = useState(false)
  const idx = Math.max(0, CHARACTERS.findIndex((c) => c.id === characterId))
  const touchX = useRef<number | null>(null)
  const stepHero = (dir: number) => {
    const next =
      CHARACTERS[(idx + dir + CHARACTERS.length) % CHARACTERS.length]
    selectCharacter(next.id)
  }
  return (
    <div className="relative min-h-dvh overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_top,#2b1a3d,#0b0f1a_70%)]">
      <div className="mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-4">
        <header className="flex items-center justify-between gap-2">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Inicio
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setHudEditorOpen(true)}
              className="clip-btn flex items-center gap-2 bg-secondary px-4 py-2 text-sm font-bold"
            >
              <Settings2 className="size-4" /> Editar controles
            </button>
            <button
              onClick={() => setShopOpen(true)}
              className="clip-btn flex items-center gap-2 bg-secondary px-4 py-2 text-sm font-bold"
            >
              <ShoppingCart className="size-4" /> Tienda
            </button>
            <WalletButton />
          </div>
        </header>

        <div className="flex flex-1 flex-col items-center justify-center gap-4 py-6">
          {/* Héroe seleccionado — arriba del avatar */}
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">
              Elige tu héroe
            </p>
            <h1 className="font-display text-3xl md:text-5xl">
              Escuadrón Morles
            </h1>
            <div className="mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
              <span className="rounded-full bg-primary/15 px-3 py-0.5 text-xs font-bold uppercase tracking-widest text-primary">
                {sel.role}
              </span>
              <span className="font-display text-2xl">{sel.name}</span>
            </div>
            <p className="mx-auto mt-1 max-w-md text-sm text-muted-foreground">
              {sel.bio}
            </p>
          </div>

          {/* Carrusel de avatar */}
          <div className="relative w-full max-w-md">
            <div
              className="relative h-[46vh] min-h-72 w-full select-none touch-pan-y md:h-[58vh]"
              onTouchStart={(e) => {
                touchX.current = e.touches[0]?.clientX ?? null
              }}
              onTouchEnd={(e) => {
                const from = touchX.current
                touchX.current = null
                if (from == null) return
                const dx = (e.changedTouches[0]?.clientX ?? from) - from
                if (Math.abs(dx) > 40) stepHero(dx < 0 ? 1 : -1)
              }}
            >
              <button
                onClick={() => stepHero(-1)}
                aria-label="Héroe anterior"
                className="absolute left-1 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-white/15 bg-black/40 p-2.5 text-white/80 backdrop-blur transition hover:scale-110 hover:text-white sm:flex"
              >
                <ChevronLeft className="size-6" />
              </button>
              <button
                onClick={() => stepHero(1)}
                aria-label="Héroe siguiente"
                className="absolute right-1 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-white/15 bg-black/40 p-2.5 text-white/80 backdrop-blur transition hover:scale-110 hover:text-white sm:flex"
              >
                <ChevronRight className="size-6" />
              </button>
              <CharacterPreview
                key={sel.id}
                characterId={sel.id}
                shirt={cosmeticsFor(inv).shirt}
              />
            </div>
            {/* Puntos indicadores */}
            <div className="mt-2 flex items-center justify-center gap-2">
              {CHARACTERS.map((c) => (
                <button
                  key={c.id}
                  onClick={() => selectCharacter(c.id)}
                  aria-label={c.name}
                  className={cn(
                    'h-2.5 rounded-full transition-all',
                    c.id === sel.id
                      ? 'w-6 bg-primary'
                      : 'w-2.5 bg-white/25 hover:bg-white/50',
                  )}
                />
              ))}
            </div>
          </div>

          <section
            aria-label="Skins de armas"
            className="w-full max-w-md rounded-xl border border-white/10 bg-black/30 p-3"
          >
            <div className="mb-2 flex items-center justify-between">
              <h2 className="font-display text-lg">Armería · Skins</h2>
              <span className="text-xs text-muted-foreground">Se guarda en este dispositivo</span>
            </div>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {WEAPONS.map((weapon) => (
                <label key={weapon.id} className="grid gap-1 text-xs text-muted-foreground">
                  <span>{weapon.name}</span>
                  <select
                    aria-label={`Skin de ${weapon.name}`}
                    value={inv.weaponSkins?.[weapon.id as WeaponId] ?? 'morles-void'}
                    onChange={(event) =>
                      equipWeaponSkin(
                        weapon.id as WeaponId,
                        event.target.value as WeaponSkinId,
                      )
                    }
                    className="min-w-0 rounded-md border border-white/15 bg-slate-950 px-2 py-2 text-sm text-white"
                  >
                    {WEAPON_SKINS.map((skin) => (
                      <option key={skin.id} value={skin.id}>
                        {skin.name}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>
          </section>

          {/* Botón de jugar — abajo del avatar */}
          <div className="w-full max-w-md">
            <button
              onClick={() => {
                // Browsers only allow audio after a user gesture.
                unlockAudio()
                onStart()
              }}
              className="clip-btn w-full bg-gradient-to-r from-orange-500 to-amber-400 py-4 font-display text-2xl text-black shadow-[0_0_40px_rgba(255,120,0,0.35)] transition hover:brightness-110 active:scale-[0.99]"
            >
              ¡JUGAR!
            </button>
          </div>

          <div className="grid w-full max-w-md grid-cols-3 gap-2 text-center text-xs">
            {ISLANDS.slice(1).map((i) => (
              <div
                key={i.id}
                className="rounded-md border border-border bg-card/70 p-2"
              >
                <div
                  className="mx-auto mb-1 size-3 rounded-full"
                  style={{
                    background: `#${i.ground.toString(16).padStart(6, '0')}`,
                  }}
                />
                {i.name}
              </div>
            ))}
          </div>

          <p className="max-w-md text-center text-xs text-muted-foreground">
            PC: WASD mover · Shift correr · Ctrl/C agacharse · Z echarse · Clic
            disparar · Clic derecho apuntar · E abrir puertas o subir/bajar del
            jeep · H botiquín · Espacio saltar
            <br />
            Android (en horizontal): joystick izquierdo · arrastra a la
            derecha para mirar · FUEGO · ✚ botiquín
          </p>
        </div>
      </div>
      <ShopSheet open={shopOpen} onOpenChange={setShopOpen} />
      {hudEditorOpen && (
        <HudEditor onClose={() => setHudEditorOpen(false)} />
      )}
    </div>
  )
}

function ShopSheet({
  open,
  onOpenChange,
}: {
  open: boolean
  onOpenChange: (o: boolean) => void
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:max-w-2xl"
      >
        <SheetHeader>
          <SheetTitle className="font-display text-2xl">
            Tienda Morles
          </SheetTitle>
          <SheetDescription>
            Pago con MLC en BNB Smart Chain. Tu partida sigue mientras firmas.
          </SheetDescription>
          <WalletButton className="mt-2 self-start" />
        </SheetHeader>
        <div className="px-4 pb-6">
          <Shop compact />
        </div>
      </SheetContent>
    </Sheet>
  )
}

type Feed = { id: number; text: string; kind: string }

function Match({
  characterId,
  debugFps,
  onRestart,
  onLobby,
}: {
  characterId: string
  debugFps: boolean
  onRestart: () => void
  onLobby: () => void
}) {
  const inv = useInventory()
  const mount = useRef<HTMLDivElement>(null)
  const game = useRef<Game | null>(null)
  const [input, setInput] = useState<GameInput | null>(null)
  const [hud, setHud] = useState<HudState | null>(null)
  const [debugMetrics, setDebugMetrics] = useState<
    Extract<CombatDiagnostic, { type: 'fps' }>['data'] | null
  >(null)
  const [feed, setFeed] = useState<Feed[]>([])
  const [hitKey, setHitKey] = useState(0)
  const [dmgKey, setDmgKey] = useState(0)
  const [banner, setBanner] = useState<string | null>(null)
  const [shopOpen, setShopOpen] = useState(false)
  const [touch] = useState(
    () => typeof window !== 'undefined' && matchMedia('(pointer: coarse)').matches,
  )
  const [canvasEl, setCanvasEl] = useState<HTMLElement | null>(null)

  const push = useCallback((text: string, kind: string) => {
    const id = Math.random()
    setFeed((f) => [...f.slice(-3), { id, text, kind }])
    setTimeout(() => setFeed((f) => f.filter((x) => x.id !== id)), 3500)
  }, [])

  useEffect(() => {
    let disposed = false
    import('@/game/engine').then(({ Game }) => {
      if (disposed || !mount.current) return
      const g = new Game(mount.current, {
        characterId,
        cosmetics: cosmeticsFor(inv),
        debugFps,
        onDiagnostic: debugFps
          ? (event) => {
              if (event.type === 'fps') setDebugMetrics(event.data)
            }
          : undefined,
        onHud: setHud,
        onEvent: (e) => {
          if (e.type === 'hit') setHitKey((k) => k + 1)
          else if (e.type === 'heal' && e.text) push(e.text, 'heal')
          else if (e.type === 'damage') setDmgKey((k) => k + 1)
          else if (e.type === 'biome' && e.text) {
            setBanner(e.text)
            setTimeout(() => setBanner(null), 2500)
          } else if (e.text) push(e.text, e.type)
        },
      })
      game.current = g
      if (import.meta.env.DEV)
        (window as unknown as { __morlesGame?: unknown }).__morlesGame = g
      setInput(g.input)
      setCanvasEl(mount.current.querySelector('canvas'))
    })
    return () => {
      disposed = true
      game.current?.dispose()
      game.current = null
    }
    // Cosmetics are applied when a match starts; changing them mid-match takes effect next round.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [characterId, push])

  useKeyboardMouse(input ?? ({} as GameInput), canvasEl, !!input && !touch)

  useEffect(() => {
    if (hud?.over) document.exitPointerLock?.()
  }, [hud?.over])

  return (
    <div className="game-root bg-black">
      <div ref={mount} className="absolute inset-0" />

      {/* Crosshair + hit feedback */}
      <div className="pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2">
        <Crosshair
          className={cn(
            'size-7 text-white drop-shadow',
            hud?.reloading && 'animate-spin opacity-50',
          )}
          strokeWidth={1.5}
        />
      </div>
      {hitKey > 0 && (
        <Plus
          key={hitKey}
          className="pointer-events-none absolute left-1/2 top-1/2 z-20 size-10 text-red-500"
          strokeWidth={3}
          style={{ animation: 'hitmarker 0.25s ease-out forwards' }}
        />
      )}
      {dmgKey > 0 && (
        <div
          key={dmgKey}
          className="pointer-events-none absolute inset-0 z-20"
          style={{
            background:
              'radial-gradient(ellipse at center, transparent 50%, rgba(220,0,0,0.55))',
            animation: 'damage-vignette 0.5s ease-out forwards',
          }}
        />
      )}

      {/* Rescue objective marker */}
      {hud && !hud.over && hud.hostageDist > 0 && (
        <div className="pointer-events-none absolute left-1/2 top-[16%] z-30 -translate-x-1/2 text-center">
          <div className="mx-auto mb-1 w-fit rounded-full border border-emerald-400/60 bg-black/60 px-3 py-1.5">
            <Navigation
              className="mx-auto size-6 text-emerald-300 drop-shadow"
              style={{ transform: `rotate(${hud.hostageAngle}rad)` }}
            />
          </div>
          <p className="text-xs font-bold text-emerald-300 drop-shadow">
            Rehén · {Math.round(hud.hostageDist)} m
          </p>
          {hud.nearHostage && !hud.rescuing && (
            <p className="mt-1 rounded bg-black/70 px-2 py-1 text-xs font-bold text-white">
              Mantén <kbd className="rounded bg-white px-1 text-black">E</kbd>{' '}
              para rescatar
            </p>
          )}
          {hud.rescuing && (
            <div className="mx-auto mt-1 h-1.5 w-32 overflow-hidden rounded-full bg-black/60">
              <div
                className="h-full bg-emerald-400"
                style={{ width: `${Math.round(hud.rescueProgress * 100)}%` }}
              />
            </div>
          )}
        </div>
      )}

      {/* Top HUD */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-30 p-3"
        style={{ paddingTop: 'max(0.75rem, env(safe-area-inset-top))' }}
      >
        <div className="flex items-start justify-between gap-2">
          <Minimap hud={hud} />
          <div className="flex flex-1 flex-col items-center gap-1.5">
            <Compass yaw={hud?.yaw ?? 0} />
            <TopCounters alive={hud?.alive} kills={hud?.kills} />
            {debugFps && (
              <Pill
                icon={<span className="text-[10px]">FPS</span>}
                label={`${debugMetrics?.fps ?? '…'}`}
                title="Fotogramas por segundo"
              />
            )}
          </div>
          <div className="flex flex-col items-end gap-2">
            <div className="pointer-events-auto flex items-center gap-1.5">
              <button
                onClick={() => {
                  document.exitPointerLock?.()
                  setShopOpen(true)
                }}
                className="flex items-center gap-1.5 rounded-md border border-amber-300/40 bg-black/60 px-3 py-2 text-xs font-extrabold text-amber-300 backdrop-blur-sm"
              >
                <ShoppingCart className="size-4" /> TIENDA
              </button>
              <button
                onClick={onLobby}
                className="rounded-md border border-white/15 bg-black/60 px-3 py-2 text-xs font-bold text-white backdrop-blur-sm"
              >
                Salir
              </button>
            </div>
            <WeaponPanel hud={hud} input={input} />
          </div>
        </div>
      </div>

      {debugFps && (
        <div className="pointer-events-none absolute left-3 top-20 z-30 max-w-[min(22rem,65vw)] rounded-md border border-cyan-300/25 bg-slate-950/80 px-3 py-2 font-mono text-[10px] leading-relaxed text-cyan-100 shadow-lg">
          <div>
            Fotograma: {debugMetrics?.frameMsMean ?? '…'} ms media ·{' '}
            {debugMetrics?.frameMsP95 ?? '…'} ms p95 / 5 s
          </div>
          <div>
            Draw calls: {debugMetrics?.drawCalls ?? '…'} · Triángulos:{' '}
            {debugMetrics?.triangles?.toLocaleString() ?? '…'}
          </div>
          <div>
            Texturas: {debugMetrics?.textureCount ?? '…'} · aprox.{' '}
            {debugMetrics?.textureMemoryMiB ?? '…'} MiB (RGBA)
          </div>
          <div>
            Bots activos: {debugMetrics?.activeBots ?? '…'} · raycasts visión:{' '}
            {debugMetrics?.visionRaycasts ?? '…'} / 5 s
          </div>
        </div>
      )}

      {/* Kill feed */}
      <div className="pointer-events-none absolute right-3 top-28 z-30 flex flex-col items-end gap-1">
        {feed.map((f) => (
          <div
            key={f.id}
            className={cn(
              'rounded bg-black/60 px-3 py-1 text-sm font-bold',
              f.kind === 'kill'
                ? 'text-red-300'
                : f.kind === 'pickup' || f.kind === 'heal'
                  ? 'text-emerald-300'
                  : 'text-white',
            )}
          >
            {f.text}
          </div>
        ))}
      </div>

      {banner && (
        <div className="pointer-events-none absolute inset-x-0 top-[22%] z-30 text-center">
          <p className="text-xs font-bold uppercase tracking-[0.4em] text-white/70">
            Entrando a
          </p>
          <p className="font-display text-4xl text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.7)] md:text-6xl">
            {banner}
          </p>
        </div>
      )}

      {/* Bottom HUD */}
      <div
        className="pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2"
        style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
      >
        <VitalsBar hud={hud} />
      </div>

      {touch && <RotateHint />}

      {!touch &&
        hud &&
        !hud.inVehicle &&
        (hud.canEnter || hud.nearDoor || hud.nearHostage) && (
          <div className="pointer-events-none absolute bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-md bg-black/60 px-4 py-2 text-sm font-bold text-white">
            {hud.nearHostage ? (
              <>
                Mantén <kbd className="rounded bg-white px-1.5 text-black">E</kbd>{' '}
                para rescatar al rehén
              </>
            ) : hud.nearDoor ? (
              <>
                Pulsa <kbd className="rounded bg-white px-1.5 text-black">E</kbd>{' '}
                para abrir la puerta
              </>
            ) : (
              <>
                Pulsa <kbd className="rounded bg-white px-1.5 text-black">E</kbd>{' '}
                para subir al jeep
              </>
            )}
          </div>
        )}

      {touch && input && !hud?.over && (
        <TouchControls
          input={input}
          canEnter={!!hud?.canEnter}
          inVehicle={!!hud?.inVehicle}
          nearDoor={!!hud?.nearDoor}
          crouching={!!hud?.crouching}
          prone={!!hud?.prone}
          nearHostage={!!hud?.nearHostage}
          rescuing={!!hud?.rescuing}
          rescueProgress={hud?.rescueProgress ?? 0}
          medkits={hud?.medkits ?? 0}
          healing={hud?.healing ?? 0}
          weapons={[
            hud?.primaryWeapon ?? hud?.weapon ?? 'Pistola',
            hud?.secondaryWeapon ?? null,
          ]}
          activeWeapon={hud?.activeWeapon ?? 0}
        />
      )}

      {!touch && !hud?.over && input && (
        <p className="pointer-events-none absolute bottom-3 left-3 z-30 text-xs text-white/60">
          Haz clic para controlar la cámara · Ctrl/C agacharse · Z echarse ·
          Esc liberar
        </p>
      )}

      {hud?.over && (
        <div className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm">
          <div className="w-full max-w-md text-center">
            <p
              className={cn(
                'font-display text-5xl md:text-7xl',
                hud.over === 'win' ? 'text-amber-300' : 'text-red-400',
              )}
            >
              {hud.over === 'win' ? 'MISIÓN CUMPLIDA' : 'ELIMINADO'}
            </p>
            <p className="mt-2 text-lg text-white/80">
              {hud.kills} bajas ·{' '}
              {hud.over === 'win'
                ? 'Rehén extraído'
                : `Quedaban ${hud.alive} jugadores`}
            </p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
              <button
                onClick={onRestart}
                className="clip-btn bg-gradient-to-r from-orange-500 to-amber-400 px-8 py-3 font-display text-lg text-black"
              >
                Jugar de nuevo
              </button>
              <button
                onClick={() => setShopOpen(true)}
                className="clip-btn bg-secondary px-8 py-3 font-display text-lg"
              >
                Tienda
              </button>
            </div>
          </div>
        </div>
      )}

      <ShopSheet open={shopOpen} onOpenChange={setShopOpen} />
    </div>
  )
}

/** Android: suggests landscape while the phone is held upright. Dismissible, never blocks play. */
function RotateHint() {
  const [portrait, setPortrait] = useState(false)
  const [dismissed, setDismissed] = useState(false)
  useEffect(() => {
    const mq = matchMedia('(orientation: portrait)')
    const sync = () => setPortrait(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])
  if (!portrait || dismissed) return null
  return (
    <button
      onClick={() => setDismissed(true)}
      className="absolute inset-x-4 top-1/3 z-40 flex items-center gap-3 rounded-lg bg-black/75 p-4 text-left text-sm text-white"
    >
      <RotateCw className="size-8 shrink-0 text-primary motion-safe:animate-spin motion-safe:[animation-duration:3s]" />
      <span>
        <span className="block font-display text-base">Gira tu teléfono</span>
        Se juega mejor en horizontal. Toca para cerrar.
      </span>
    </button>
  )
}

function Pill({
  icon,
  label,
  title,
}: {
  icon: React.ReactNode
  label: string
  title: string
}) {
  return (
    <div
      className="flex items-center gap-1.5 rounded-md bg-black/55 px-3 py-1.5 text-sm font-bold text-white"
      title={title}
    >
      {icon}
      {label}
    </div>
  )
}

// World extents used to project positions into the minimap.
const MAP = { minX: -820, maxX: 860, minZ: -660, maxZ: 920 }

function Minimap({ hud }: { hud: HudState | null }) {
  const size = 104
  const sx = (x: number) => ((x - MAP.minX) / (MAP.maxX - MAP.minX)) * size
  const sz = (z: number) => ((z - MAP.minZ) / (MAP.maxZ - MAP.minZ)) * size
  const scale = size / (MAP.maxX - MAP.minX)
  return (
    <div className="relative">
      <svg
        width={size}
        height={size}
        className="rounded-lg border-2 border-black/60 bg-slate-900/80 ring-1 ring-white/25"
        style={{ transform: 'scaleX(-1)' }}
      >
        {ISLANDS.slice(1).map((i) => (
          <line
            key={i.id}
            x1={sx(0)}
            y1={sz(0)}
            x2={sx(i.center[0])}
            y2={sz(i.center[1])}
            stroke="#8b5a2b"
            strokeWidth={2}
          />
        ))}
        {ISLANDS.map((i) => (
          <circle
            key={i.id}
            cx={sx(i.center[0])}
            cy={sz(i.center[1])}
            r={i.radius * scale}
            fill={`#${i.ground.toString(16).padStart(6, '0')}`}
            opacity={0.9}
          />
        ))}
        {hud && (
          <g
            transform={`translate(${sx(hud.x)} ${sz(hud.z)}) rotate(${(-hud.yaw * 180) / Math.PI + 180})`}
          >
            <path
              d="M0 -6 L4 4 L0 2 L-4 4 Z"
              fill="#ff6a00"
              stroke="white"
              strokeWidth={1}
            />
          </g>
        )}
      </svg>
      <span className="absolute -left-1 -top-1 rounded bg-black/85 px-1.5 py-0.5 text-[10px] font-black leading-none text-white">
        N
      </span>
      <span className="mt-1 block rounded bg-black/60 px-2 py-0.5 text-center text-[11px] font-bold text-white">
        {hud?.biome ?? '…'}
      </span>
    </div>
  )
}
