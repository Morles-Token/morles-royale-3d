import { createFileRoute, Link } from '@tanstack/react-router'
import { ArrowLeft, Play } from 'lucide-react'
import { MLC_TOKEN, PRICE_MLC } from '@/game/fixtures'
import { Shop } from '@/components/shop'
import { WalletButton } from '@/components/wallet-button'

export const Route = createFileRoute('/tienda')({
  head: () => ({ meta: [{ title: 'Tienda · Morles Royale 3D' }] }),
  component: StorePage,
})

function StorePage() {
  return (
    <div className="min-h-dvh bg-[radial-gradient(ellipse_at_top,#3a2410,#0b0f1a_60%)]">
      <div className="mx-auto max-w-content px-4 py-5">
        <header className="flex items-center justify-between gap-2">
          <Link
            to="/"
            className="flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="size-4" /> Inicio
          </Link>
          <WalletButton />
        </header>
        <div className="mb-8 mt-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.3em] text-accent">
              Tienda Morles
            </p>
            <h1 className="font-display text-4xl md:text-6xl">
              Equípate para ganar
            </h1>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Cada objeto cuesta {PRICE_MLC}{' '}
              <a
                href={MLC_TOKEN.bscscan}
                target="_blank"
                rel="noreferrer"
                className="font-bold text-accent hover:underline"
              >
                {MLC_TOKEN.symbol}
              </a>{' '}
              y se debita directamente de tu wallet en BNB Smart Chain. Lo que
              compres se equipa al instante en tu próxima partida.
            </p>
          </div>
          <Link
            to="/jugar"
            className="clip-btn inline-flex items-center gap-2 self-start bg-primary px-6 py-3 font-display text-primary-foreground"
          >
            <Play className="size-4 fill-current" /> Jugar
          </Link>
        </div>
        <Shop />
      </div>
    </div>
  )
}
