import { useEffect, useState } from 'react'
import { Link } from '@tanstack/react-router'
import { ArrowLeft, Crosshair, Target, Activity, Bot } from 'lucide-react'
import type { CombatDiagnostic } from '@/game/combat-diagnostics'
import type { Game, GameInput } from '@/game/engine'
import { WEAPONS } from '@/game/fixtures'
import { useKeyboardMouse } from '@/components/game/controls'
import { cn } from '@/lib/utils'

// GameInput is intentionally mutable and shared with the engine render loop.
/* eslint-disable react-hooks/immutability */

type LabSettings = {
  mode: 'weapons' | 'bots'
  weaponId: string
  targetHp: number
  distance: number
  obstacle: 'none' | 'wall' | 'door'
  botWeaponId: string
}

const defaults: LabSettings = {
  mode: 'weapons',
  weaponId: 'shotgun',
  targetHp: 200,
  distance: 12,
  obstacle: 'none',
  botWeaponId: 'ar',
}

export function CombatLab() {
  const [settings, setSettings] = useState(defaults)
  const [input, setInput] = useState<GameInput | null>(null)
  const [canvasEl, setCanvasEl] = useState<HTMLElement | null>(null)
  const [events, setEvents] = useState<CombatDiagnostic[]>([])
  const [fps, setFps] = useState<number | null>(null)
  const [aiming, setAiming] = useState(false)
  const [draftHp, setDraftHp] = useState(defaults.targetHp)
  const [draftDistance, setDraftDistance] = useState(defaults.distance)

  useEffect(() => {
    let disposed = false
    let instance: Game | null = null
    import('@/game/engine').then(({ Game: GameClass }) => {
      const host = document.getElementById('combat-lab-canvas')
      if (disposed || !host) return
      instance = new GameClass(host, {
        characterId: 'kai',
        training: settings,
        onHud: () => {},
        onDiagnostic: (event) => {
          if (event.type === 'fps') setFps(event.data.fps)
          if (event.type !== 'fps' || settings.mode === 'bots')
            setEvents((previous) => [...previous.slice(-23), event])
        },
      })
      setInput(instance.input)
      setCanvasEl(host.querySelector('canvas'))
    })
    return () => {
      disposed = true
      instance?.dispose()
      setInput(null)
      setCanvasEl(null)
    }
  }, [settings])

  useKeyboardMouse(input ?? ({} as GameInput), canvasEl, !!input)

  const weapon = WEAPONS.find((item) => item.id === settings.weaponId) ?? WEAPONS[0]
  const latestShot = [...events].reverse().find((event) => event.type === 'shot')
  const impacts = latestShot?.type === 'shot' ? latestShot.data.impacts : []
  const selectClass =
    'h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground'
  const set = <K extends keyof LabSettings>(key: K, value: LabSettings[K]) => {
    setEvents([])
    setFps(null)
    setAiming(false)
    setSettings((current) => ({ ...current, [key]: value }))
  }

  return (
    <main className="min-h-dvh bg-background text-foreground">
      <header className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="size-4" /> Inicio
        </Link>
        <span className="rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary">
          Modo aislado
        </span>
      </header>

      <section className="mx-auto max-w-7xl px-4 pb-8 sm:px-6">
        <div className="mb-5">
          <p className="text-xs font-bold uppercase tracking-[0.24em] text-primary">
            Entrenamiento y diagnóstico
          </p>
          <h1 className="mt-1 font-display text-3xl sm:text-4xl">
            Laboratorio de combate
          </h1>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            Escenario independiente. Los cambios de configuración reinician la
            prueba; dispara con clic o el botón táctil.
          </p>
        </div>

        <div className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]">
          <section className="overflow-hidden rounded-xl border border-border bg-card shadow-lg">
            <div
              id="combat-lab-canvas"
              className="relative h-[54dvh] min-h-80 w-full overflow-hidden bg-slate-950"
            >
              {input && (
                <div className="absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2">
                  <button
                    className={cn('rounded-lg px-5 py-3 font-bold text-white', aiming ? 'bg-cyan-600' : 'bg-slate-800')}
                    aria-pressed={aiming}
                    onClick={() => {
                      input.aim = !input.aim
                      setAiming(input.aim)
                    }}
                  >
                    <Crosshair className="mr-2 inline size-4" /> Apuntar
                  </button>
                  <button
                    className="rounded-lg bg-primary px-5 py-3 font-bold text-primary-foreground"
                    onPointerDown={() => (input.fire = true)}
                    onPointerUp={() => (input.fire = false)}
                    onPointerCancel={() => (input.fire = false)}
                  >
                    FUEGO
                  </button>
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground">
              <span>PC: clic para disparar · clic derecho para apuntar · WASD</span>
              <span className="font-mono text-foreground">FPS {fps ?? '…'}</span>
            </div>
          </section>

          <aside className="space-y-4">
            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg">
                <Target className="size-5 text-primary" /> Configuración
              </h2>
              <div className="space-y-3">
                <label className="block text-xs font-semibold text-muted-foreground">
                  Prueba
                  <select className={selectClass} value={settings.mode} onChange={(e) => set('mode', e.target.value as LabSettings['mode'])}>
                    <option value="weapons">Armas y obstáculos</option>
                    <option value="bots">Comportamiento de bots</option>
                  </select>
                </label>
                {settings.mode === 'weapons' ? (
                  <>
                    <label className="block text-xs font-semibold text-muted-foreground">
                      Arma
                      <select className={selectClass} value={settings.weaponId} onChange={(e) => set('weaponId', e.target.value)}>
                        {WEAPONS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                      </select>
                    </label>
                    <label className="block text-xs font-semibold text-muted-foreground">
                      Obstáculo
                      <select className={selectClass} value={settings.obstacle} onChange={(e) => set('obstacle', e.target.value as LabSettings['obstacle'])}>
                        <option value="none">Sin obstáculo</option>
                        <option value="wall">Pared sólida</option>
                        <option value="door">Puerta cerrada</option>
                      </select>
                    </label>
                    <label className="block text-xs font-semibold text-muted-foreground">
                      Vida del objetivo: {settings.targetHp} HP
                      <input className="mt-2 w-full accent-primary" type="range" min="25" max="500" step="25" value={draftHp} onChange={(e) => setDraftHp(Number(e.target.value))} onPointerUp={() => set('targetHp', draftHp)} onKeyUp={() => set('targetHp', draftHp)} />
                    </label>
                  </>
                ) : (
                  <label className="block text-xs font-semibold text-muted-foreground">
                    Arma del bot
                    <select className={selectClass} value={settings.botWeaponId} onChange={(e) => set('botWeaponId', e.target.value)}>
                      {WEAPONS.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
                    </select>
                  </label>
                )}
                {settings.mode === 'bots' && (
                  <label className="block text-xs font-semibold text-muted-foreground">
                    Cobertura
                    <select className={selectClass} value={settings.obstacle} onChange={(e) => set('obstacle', e.target.value as LabSettings['obstacle'])}>
                      <option value="none">Sin cobertura</option>
                      <option value="wall">Pared entre ambos</option>
                      <option value="door">Puerta entre ambos</option>
                    </select>
                  </label>
                )}
                <label className="block text-xs font-semibold text-muted-foreground">
                  Distancia: {draftDistance} m
                  <input className="mt-2 w-full accent-primary" type="range" min="5" max="100" step="1" value={draftDistance} onChange={(e) => setDraftDistance(Number(e.target.value))} onPointerUp={() => set('distance', draftDistance)} onKeyUp={() => set('distance', draftDistance)} />
                </label>
              </div>
            </section>

            <section className="rounded-xl border border-border bg-card p-4">
              <h2 className="mb-3 flex items-center gap-2 font-display text-lg">
                <Activity className="size-5 text-emerald-400" /> Lecturas
              </h2>
              {settings.mode === 'weapons' ? (
                <>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <Metric label="Daño base" value={`${weapon.damage}`} />
                    <Metric label="Cadencia" value={`${weapon.fireRate} /s`} />
                    <Metric label="Alcance" value={`${weapon.range} m`} />
                    <Metric label="Dispersión" value={weapon.spread.toFixed(3)} />
                    <Metric label="Retroceso" value={weapon.recoil.toFixed(2)} />
                    <Metric label="FPS" value={fps === null ? '…' : `${fps}`} />
                  </div>
                  <p className="mt-3 text-xs text-muted-foreground">
                    Último disparo: {latestShot?.type === 'shot' ? `${latestShot.data.aimed ? 'apuntado' : 'cadera'} · ${latestShot.data.hits}/${latestShot.data.pelletCount} impactos · ${latestShot.data.damage.toFixed(1)} daño${latestShot.data.targetHp === undefined ? '' : ` · ${latestShot.data.targetHp.toFixed(1)} HP restantes`} · ${latestShot.data.distance.toFixed(1)} m` : 'sin disparos'}
                  </p>
                  <div className="mt-2 max-h-28 space-y-1 overflow-auto text-[11px] text-muted-foreground">
                    {impacts.map((impact, index) => (
                      <p key={`${index}-${impact.x.toFixed(2)}`}>
                        {index + 1}. {impact.target} · {impact.damage.toFixed(1)} daño{impact.remainingHp === undefined ? '' : ` · ${impact.remainingHp.toFixed(1)} HP`} · {impact.distance.toFixed(1)} m · ({impact.x.toFixed(2)}, {impact.y.toFixed(2)}, {impact.z.toFixed(2)})
                      </p>
                    ))}
                  </div>
                </>
              ) : (
                <div className="max-h-64 space-y-2 overflow-auto text-xs">
                  {events.filter((event) => event.type === 'bot').slice(-12).reverse().map((event, index) => event.type === 'bot' && (
                    <p key={index} className="rounded-md bg-background p-2">
                      <Bot className="mr-1 inline size-3.5 text-primary" /> {event.data.weapon} · {event.data.distance.toFixed(1)} m · visión {event.data.visible ? 'sí' : 'no'} · busca {event.data.searching ? 'sí' : 'no'} · bloqueo {event.data.blocked ? 'sí' : 'no'} · hit {event.data.hit ? 'sí' : 'no'} · {event.data.damage} daño · precisión {Math.round(event.data.hitChance * 100)}%
                    </p>
                  ))}
                  {latestShot?.type === 'shot' && (
                    <p className="rounded-md border border-primary/30 bg-primary/5 p-2">
                      Último disparo del jugador: {latestShot.data.aimed ? 'apuntado' : 'cadera'} · {latestShot.data.hits}/{latestShot.data.pelletCount} impactos · {latestShot.data.damage.toFixed(1)} daño · {latestShot.data.distance.toFixed(1)} m
                    </p>
                  )}
                </div>
              )}
            </section>
          </aside>
        </div>
      </section>
    </main>
  )
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-background px-3 py-2">
      <p className="text-muted-foreground">{label}</p>
      <p className="mt-0.5 font-mono font-bold text-foreground">{value}</p>
    </div>
  )
}
