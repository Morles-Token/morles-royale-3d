import { useEffect, useState } from 'react'
import { Wallet, LogOut, ExternalLink } from 'lucide-react'
import { toast } from 'sonner'
import {
  MOBILE_WALLETS,
  connectWallet,
  disconnectWallet,
  hasInjectedWallet,
  isMobileDevice,
  openInWallet,
  shortAddress,
  subscribeWallet,
} from '@/lib/web3'
import type { WalletState } from '@/lib/web3'
import { cn } from '@/lib/utils'

export function useWallet() {
  const [w, setW] = useState<WalletState>(null)
  useEffect(() => subscribeWallet(setW), [])
  return w
}

export function WalletButton({ className }: { className?: string }) {
  const wallet = useWallet()
  const [busy, setBusy] = useState(false)
  const [chooser, setChooser] = useState(false)
  const [mobileExternal, setMobileExternal] = useState(false)

  // Mobile browsers don't inject an EIP-1193 provider; in that case we offer
  // deep links that open this page inside each wallet's dApp browser.
  useEffect(() => {
    setMobileExternal(isMobileDevice() && !hasInjectedWallet())
  }, [])

  const connect = async () => {
    setBusy(true)
    try {
      await connectWallet()
    } catch (e) {
      toast.error('No se pudo conectar la wallet', {
        description: (e as Error).message,
      })
    } finally {
      setBusy(false)
    }
  }

  if (wallet)
    return (
      <button
        onClick={() => disconnectWallet()}
        className={cn('clip-btn inline-flex items-center gap-2 bg-secondary px-4 py-2 text-sm font-bold text-foreground hover:bg-muted', className)}
        title="Desconectar"
      >
        <span className="size-2 rounded-full bg-emerald-400" />
        {shortAddress(wallet.address)}
        <LogOut className="size-3.5 opacity-70" />
      </button>
    )

  return (
    <>
      <button
        disabled={busy}
        onClick={() => {
          if (mobileExternal) setChooser(true)
          else void connect()
        }}
        className={cn('clip-btn inline-flex items-center gap-2 bg-accent px-4 py-2 text-sm font-bold text-accent-foreground hover:brightness-110 disabled:opacity-60', className)}
      >
        <Wallet className="size-4" />
        {busy ? 'Conectando…' : 'Conectar wallet'}
      </button>

      {chooser && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Conectar wallet en el móvil"
            className="w-full max-w-sm rounded-lg border border-border bg-card p-5 shadow-2xl"
          >
            <p className="font-display text-xl">Conecta tu wallet en el móvil</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Los navegadores móviles no inyectan la wallet. Abre Morles Royale
              dentro del navegador DApp de tu wallet: así podrás conectar y
              firmar pagos con MLC.
            </p>
            <div className="mt-4 flex flex-col gap-2">
              {MOBILE_WALLETS.map((w) => (
                <button
                  key={w.id}
                  onClick={() => openInWallet(w)}
                  className="flex items-center justify-between rounded-md bg-secondary px-4 py-3 text-left text-sm font-bold hover:bg-muted"
                >
                  {w.label}
                  <ExternalLink className="size-4 opacity-60" />
                </button>
              ))}
            </div>
            <div className="mt-4 flex items-center justify-between text-xs">
              <button
                onClick={() => {
                  setChooser(false)
                  void connect()
                }}
                className="font-bold text-primary"
              >
                Ya estoy dentro de la wallet
              </button>
              <button
                onClick={() => setChooser(false)}
                className="text-muted-foreground hover:text-foreground"
              >
                Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  )
}
