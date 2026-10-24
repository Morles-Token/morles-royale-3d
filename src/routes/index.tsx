import { createFileRoute, Link } from '@tanstack/react-router'
import {
  Car,
  Crosshair,
  Hammer,
  Smartphone,
  Snowflake,
  Sun,
  Building2,
  Wallet,
  Play,
} from 'lucide-react'
import { CHARACTERS, ISLANDS, MLC_TOKEN, PRICE_MLC } from '@/game/fixtures'
import { WalletButton } from '@/components/wallet-button'

export const Route = createFileRoute('/')({
  component: Home,
})

const img = (file: string, w: number) =>
  `/.netlify/images?url=/img/${file}&w=${w}&fm=webp`

const ISLAND_ART = [
  {
    id: 'snow',
    file: 'snow.png',
    icon: Snowflake,
    copy: 'Nieve que cae, luz fría y cabañas de madera entre pinos.',
  },
  {
    id: 'desert',
    file: 'desert.png',
    icon: Sun,
    copy: 'Dunas rojas, sol abrasador y casas de adobe destruibles.',
  },
  {
    id: 'urban',
    file: 'urban.png',
    icon: Building2,
    copy: 'Rascacielos de neón que se derrumban bajo tu fuego.',
  },
] as const

const FEATURES = [
  {
    icon: Crosshair,
    title: 'Cámara TPS cercana',
    text: 'Vista sobre el hombro, retroceso real en cada disparo y reacción de impacto en el enemigo.',
  },
  {
    icon: Car,
    title: 'Jeeps conducibles',
    text: 'Sube a un 4x4, cruza los puentes entre islas y atropella rivales.',
  },
  {
    icon: Hammer,
    title: 'Todo se rompe',
    text: 'Casas y edificios que pierden integridad y se desploman en escombros.',
  },
  {
    icon: Smartphone,
    title: 'Hecho para Android',
    text: 'Joystick táctil, botón de fuego con apuntado y diseño adaptable.',
  },
]

function Home() {
  return (
    <div className="min-h-dvh">
      <header className="absolute inset-x-0 top-0 z-20">
        <div className="mx-auto flex max-w-content items-center justify-between px-4 py-4">
          <Link to="/" className="font-display text-xl tracking-wide">
            MORLES <span className="text-primary">ROYALE</span>{' '}
            <span className="text-accent">3D</span>
          </Link>
          <nav className="flex items-center gap-2">
            <Link
              to="/tienda"
              className="hidden px-3 py-2 text-sm font-bold text-foreground/80 hover:text-foreground sm:block"
            >
              Tienda
            </Link>
            <WalletButton />
          </nav>
        </div>
      </header>

      <section className="relative flex min-h-[92dvh] items-end overflow-hidden">
        <img
          src={img('hero.png', 1600)}
          srcSet={`${img('hero.png', 800)} 800w, ${img('hero.png', 1600)} 1600w`}
          sizes="100vw"
          alt="El escuadrón Morles en la playa con un jeep y las islas de nieve, desierto y ciudad al fondo"
          className="absolute inset-0 h-full w-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" />
        <div className="relative mx-auto w-full max-w-content px-4 pb-14">
          <p className="mb-3 inline-block bg-primary px-3 py-1 text-xs font-extrabold uppercase tracking-[0.25em] text-primary-foreground">
            Nueva temporada · 3 islas
          </p>
          <h1 className="font-display text-5xl leading-[0.95] md:text-8xl">
            MORLES
            <br />
            ROYALE <span className="text-accent">3D</span>
          </h1>
          <p className="mt-4 max-w-xl text-lg text-foreground/85 md:text-xl">
            Battle royale en tu navegador. Elige entre {CHARACTERS.length}{' '}
            héroes, conduce jeeps entre islas de nieve, desierto y ciudad,
            recoge armas y botiquines del suelo y derriba edificios. Sin
            registro: entra y juega.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link
              to="/jugar"
              className="clip-btn inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-400 px-8 py-4 font-display text-xl text-black shadow-[0_0_40px_rgba(255,120,0,0.4)] transition hover:brightness-110"
            >
              <Play className="size-5 fill-black" /> JUGAR GRATIS
            </Link>
            <Link
              to="/tienda"
              className="clip-btn inline-flex items-center gap-2 bg-secondary/90 px-6 py-4 font-display text-lg"
            >
              <Wallet className="size-5" /> Tienda MLC
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-content px-4 py-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <div
              key={f.title}
              className="rounded-lg border border-border bg-card p-5"
            >
              <f.icon className="mb-3 size-7 text-primary" />
              <h3 className="font-display text-lg">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-content px-4 pb-16">
        <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">
          El mapa crece
        </p>
        <h2 className="font-display text-3xl md:text-5xl">
          Tres islas, tres estaciones
        </h2>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Al cruzar los puentes cambian el terreno, el cielo, la niebla y la
          iluminación. Cada isla tiene sus propias casas, vehículos y botín.
        </p>
        <div className="mt-8 grid gap-4 md:grid-cols-3">
          {ISLAND_ART.map((a) => {
            const isl = ISLANDS.find((i) => i.id === a.id)!
            return (
              <article
                key={a.id}
                className="group overflow-hidden rounded-lg border border-border bg-card"
              >
                <div className="aspect-[4/3] overflow-hidden">
                  <img
                    src={img(a.file, 720)}
                    alt={isl.name}
                    loading="lazy"
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="p-5">
                  <h3 className="flex items-center gap-2 font-display text-xl">
                    <a.icon className="size-5 text-accent" /> {isl.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">{a.copy}</p>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="border-y border-border bg-card/50">
        <div className="mx-auto max-w-content px-4 py-16">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-primary">
            Nuevos héroes
          </p>
          <h2 className="font-display text-3xl md:text-5xl">
            Escuadrón Morles
          </h2>
          <div className="mt-8 grid grid-cols-2 gap-3 md:grid-cols-5">
            {CHARACTERS.map((c) => (
              <div
                key={c.id}
                className="relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-lg border border-border p-4"
                style={{
                  background: `linear-gradient(to top, #0b0f1a 10%, transparent 70%), linear-gradient(160deg, #${c.shirt.toString(16).padStart(6, '0')}, #${c.accent.toString(16).padStart(6, '0')}40)`,
                }}
              >
                <span className="text-xs font-bold uppercase tracking-widest text-accent">
                  {c.role}
                </span>
                <h3 className="font-display text-lg leading-tight">{c.name}</h3>
                <p className="mt-1 text-xs text-foreground/70">{c.bio}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-content px-4 py-16 text-center">
        <h2 className="font-display text-3xl md:text-5xl">
          Skins, armas y vehículos por {PRICE_MLC} {MLC_TOKEN.symbol}
        </h2>
        <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
          Conecta SafePal, Trust Wallet o Binance Web3 Wallet y paga con el
          token MLC en BNB Smart Chain. Sin cotizaciones, sin pantallas de
          espera.
        </p>
        <Link
          to="/tienda"
          className="mt-6 inline-block rounded-md bg-gradient-to-r from-yellow-400 to-amber-500 px-8 py-4 font-extrabold text-black"
        >
          Ver la tienda
        </Link>
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        © {new Date().getFullYear()} Morles Royale 3D · Juego gratuito y público
      </footer>
    </div>
  )
}
