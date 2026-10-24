import { useEffect, useState } from 'react'
import {
  Car,
  Crosshair,
  ExternalLink,
  Shirt,
  Smartphone,
  Check,
} from 'lucide-react'
import { toast } from 'sonner'
import { CATEGORY_WALLETS, MLC_TOKEN, SHOP_ITEMS } from '@/game/fixtures'
import type { ShopCategory, ShopItem } from '@/game/fixtures'
import { equip, owns, recordPurchase, useInventory } from '@/game/inventory'
import {
  PRICE_LABEL,
  payMlc,
  paymentErrorMessage,
  shortAddress,
  trustDeepLink,
} from '@/lib/web3'
import { cn } from '@/lib/utils'

const TABS: { id: ShopCategory; label: string; icon: typeof Shirt }[] = [
  { id: 'skin', label: 'Skins', icon: Shirt },
  { id: 'arma', label: 'Armas', icon: Crosshair },
  { id: 'vehiculo', label: 'Vehículos', icon: Car },
]

const rarityStyle: Record<ShopItem['rarity'], string> = {
  Épico: 'bg-violet-500/20 text-violet-300 border-violet-400/40',
  Legendario: 'bg-orange-500/20 text-orange-300 border-orange-400/40',
  Mítico: 'bg-yellow-400/20 text-yellow-200 border-yellow-300/50',
}

export function Shop({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState<ShopCategory>('skin')
  const inv = useInventory()
  const [pending, setPending] = useState<Record<string, boolean>>({})
  const items = SHOP_ITEMS.filter((i) => i.category === tab)

  // Fire-and-forget purchase: the UI stays interactive while the wallet signs.
  const buy = (item: ShopItem) => {
    setPending((p) => ({ ...p, [item.id]: true }))
    const id = toast.loading(`Confirma el pago en tu wallet`, {
      description: item.name,
    })
    payMlc(item.category)
      .then((hash) => {
        recordPurchase(item.id, hash)
        toast.success(`¡${item.name} es tuyo!`, {
          id,
          description: `Pago en ${MLC_TOKEN.symbol} enviado en BNB Smart Chain`,
          action: {
            label: 'Ver tx',
            onClick: () =>
              window.open(`https://bscscan.com/tx/${hash}`, '_blank'),
          },
        })
      })
      .catch((e: unknown) => toast.error(paymentErrorMessage(e), { id }))
      .finally(() => setPending((p) => ({ ...p, [item.id]: false })))
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex gap-2 overflow-x-auto">
        {TABS.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={cn(
              'clip-btn flex items-center gap-2 px-4 py-2 text-sm font-bold uppercase tracking-wide transition',
              tab === t.id
                ? 'bg-primary text-primary-foreground'
                : 'bg-secondary text-muted-foreground hover:text-foreground',
            )}
          >
            <t.icon className="size-4" />
            {t.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-muted-foreground">
        Los pagos de {TABS.find((t) => t.id === tab)!.label.toLowerCase()} van a{' '}
        <a
          href={`https://bscscan.com/address/${CATEGORY_WALLETS[tab]}`}
          target="_blank"
          rel="noreferrer"
          className="font-mono text-foreground underline-offset-2 hover:underline"
        >
          {shortAddress(CATEGORY_WALLETS[tab])}
        </a>
        . Necesitas {MLC_TOKEN.symbol} y un poco de BNB para el gas.
      </p>

      <div
        className={cn(
          'grid gap-4',
          compact
            ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
            : 'sm:grid-cols-2 lg:grid-cols-3',
        )}
      >
        {items.map((item) => {
          const has = owns(inv, item.id)
          const equipped = inv.equipped[item.category] === item.id
          const Icon = TABS.find((t) => t.id === item.category)!.icon
          return (
            <div
              key={item.id}
              className="group relative overflow-hidden rounded-lg border border-border bg-card"
            >
              <div
                className="relative flex h-32 items-center justify-center"
                style={{
                  background: `radial-gradient(circle at 50% 60%, ${item.color}aa, ${item.color}22 60%, transparent 80%), linear-gradient(160deg, #1b2236, #0e1220)`,
                }}
              >
                <Icon
                  className="size-14 text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] transition group-hover:scale-110"
                  strokeWidth={1.5}
                />
                <span
                  className={cn(
                    'absolute left-3 top-3 rounded border px-2 py-0.5 text-[11px] font-bold uppercase',
                    rarityStyle[item.rarity],
                  )}
                >
                  {item.rarity}
                </span>
                {has && (
                  <span className="absolute right-3 top-3 flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold uppercase text-emerald-300">
                    <Check className="size-3" /> Tuyo
                  </span>
                )}
              </div>
              <div className="space-y-3 p-4">
                <div>
                  <h3 className="font-display text-lg leading-tight">
                    {item.name}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {item.description}
                  </p>
                </div>
                {has ? (
                  <button
                    onClick={() =>
                      equip(item.category, equipped ? undefined : item.id)
                    }
                    className={cn(
                      'w-full rounded-md px-3 py-2.5 text-sm font-bold uppercase tracking-wide',
                      equipped
                        ? 'bg-emerald-500 text-emerald-950'
                        : 'bg-secondary text-foreground hover:bg-muted',
                    )}
                  >
                    {equipped ? 'Equipado' : 'Equipar'}
                  </button>
                ) : (
                  <button
                    onClick={() => buy(item)}
                    disabled={pending[item.id]}
                    className="w-full rounded-md bg-gradient-to-r from-yellow-400 to-amber-500 px-3 py-2.5 text-sm font-extrabold tracking-wide text-black shadow-[0_0_20px_rgba(250,204,21,0.25)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-70"
                  >
                    {pending[item.id] ? 'ESPERANDO FIRMA…' : PRICE_LABEL}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>
      <MobileWalletHint />
    </div>
  )
}

function MobileWalletHint() {
  const [show, setShow] = useState(false)
  const [url, setUrl] = useState('')
  useEffect(() => {
    const mobile = /Android|iPhone|iPad/i.test(navigator.userAgent)
    setShow(mobile && !(window as { ethereum?: unknown }).ethereum)
    setUrl(window.location.href)
  }, [])
  if (!show) return null
  return (
    <div className="rounded-lg border border-accent/40 bg-accent/10 p-4 text-sm">
      <p className="mb-2 flex items-center gap-2 font-bold text-accent">
        <Smartphone className="size-4" /> ¿Juegas en Android?
      </p>
      <p className="mb-3 text-muted-foreground">
        Para firmar el pago abre Morles Royale dentro del navegador DApp de tu
        wallet (SafePal, Trust Wallet o Binance Web3 Wallet).
      </p>
      <div className="flex flex-wrap gap-2">
        <a
          href={trustDeepLink(url)}
          className="inline-flex items-center gap-1 rounded-md bg-sky-500 px-3 py-2 font-bold text-white"
        >
          Abrir en Trust Wallet <ExternalLink className="size-3.5" />
        </a>
        <button
          onClick={() => {
            navigator.clipboard?.writeText(url)
            toast.success('Enlace copiado', {
              description:
                'Pégalo en el navegador DApp de SafePal o Binance Web3 Wallet',
            })
          }}
          className="rounded-md bg-secondary px-3 py-2 font-bold"
        >
          Copiar enlace para SafePal / Binance
        </button>
      </div>
    </div>
  )
}
