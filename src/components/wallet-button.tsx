import { useEffect, useState } from 'react'
import { Wallet, LogOut } from 'lucide-react'
import { toast } from 'sonner'
import { connectWallet, disconnectWallet, shortAddress, subscribeWallet } from '@/lib/web3'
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
    <button
      disabled={busy}
      onClick={async () => {
        setBusy(true)
        try {
          await connectWallet()
        } catch (e) {
          toast.error('No se encontró una wallet', { description: (e as Error).message })
        } finally {
          setBusy(false)
        }
      }}
      className={cn('clip-btn inline-flex items-center gap-2 bg-accent px-4 py-2 text-sm font-bold text-accent-foreground hover:brightness-110 disabled:opacity-60', className)}
    >
      <Wallet className="size-4" />
      {busy ? 'Conectando…' : 'Conectar wallet'}
    </button>
  )
}
