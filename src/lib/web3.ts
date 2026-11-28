// Wallet connection (Web3-Onboard, injected wallets) and MLC (BEP20) payments on BSC.
// Everything here runs in the browser only; the onboard and ethers bundles are
// lazy-loaded on first use so they never touch SSR or the initial page weight.

import type { OnboardAPI } from '@web3-onboard/core'
import { CATEGORY_WALLETS, MLC_TOKEN, PRICE_MLC } from '@/game/fixtures'
import type { ShopCategory } from '@/game/fixtures'

type Eip1193 = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
}

export type WalletState = { address: string; label: string } | null

const BSC_CHAIN_ID = '0x38'

const ERC20_ABI = [
  'function decimals() view returns (uint8)',
  'function balanceOf(address owner) view returns (uint256)',
  'function transfer(address to, uint256 amount) returns (bool)',
]

const BSC_PARAMS = {
  chainId: BSC_CHAIN_ID,
  chainName: 'BNB Smart Chain',
  nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
  rpcUrls: ['https://bsc-dataseed.binance.org/'],
  blockExplorerUrls: ['https://bscscan.com'],
}

let onboardPromise: Promise<OnboardAPI> | null = null
let current: { provider: Eip1193; address: string; label: string } | null = null
const listeners = new Set<(w: WalletState) => void>()

function emit() {
  const w = current ? { address: current.address, label: current.label } : null
  listeners.forEach((l) => l(w))
}

export function subscribeWallet(fn: (w: WalletState) => void) {
  listeners.add(fn)
  fn(current ? { address: current.address, label: current.label } : null)
  return () => {
    listeners.delete(fn)
  }
}

async function getOnboard() {
  if (!onboardPromise) {
    onboardPromise = (async () => {
      const [{ default: Onboard }, { default: injectedModule, ProviderLabel }] =
        await Promise.all([
          import('@web3-onboard/core'),
          import('@web3-onboard/injected-wallets'),
        ])
      const injected = injectedModule({
        // Always list the three supported wallets, even when not installed,
        // so players see where to get them.
        displayUnavailable: [
          ProviderLabel.Trust,
          ProviderLabel.SafePal,
          ProviderLabel.Binance,
        ],
        sort: (wallets) => {
          const order = [
            ProviderLabel.SafePal,
            ProviderLabel.Trust,
            ProviderLabel.Binance,
          ] as string[]
          return [...wallets].sort((a, b) => {
            const ia = order.indexOf(a.label)
            const ib = order.indexOf(b.label)
            return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
          })
        },
      })
      return Onboard({
        wallets: [injected],
        chains: [
          {
            id: BSC_CHAIN_ID,
            token: 'BNB',
            label: 'BNB Smart Chain',
            rpcUrl: BSC_PARAMS.rpcUrls[0],
          },
        ],
        appMetadata: {
          name: 'Morles Royale 3D',
          icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#ff6a00" d="M12 2 3 7v10l9 5 9-5V7z"/></svg>',
          description: 'Battle royale 3D con tienda en BNB Smart Chain',
        },
        accountCenter: {
          desktop: { enabled: false },
          mobile: { enabled: false },
        },
        connect: { autoConnectLastWallet: true },
        theme: 'dark',
      })
    })()
  }
  return onboardPromise
}

function injectedFallback(): Eip1193 | null {
  const w = window as unknown as {
    ethereum?: Eip1193
    trustwallet?: Eip1193
    safepal?: { ethereum?: Eip1193 }
    BinanceChain?: Eip1193
  }
  return (
    w.ethereum ?? w.trustwallet ?? w.safepal?.ethereum ?? w.BinanceChain ?? null
  )
}

export async function connectWallet(): Promise<WalletState> {
  if (current) return { address: current.address, label: current.label }
  if (isMobileDevice() && !hasInjectedWallet()) {
    throw new PaymentError(
      'En el móvil abre el juego dentro de Trust Wallet o SafePal (navegador DApp) para conectar tu wallet.',
    )
  }
  try {
    const onboard = await getOnboard()
    const wallets = await onboard.connectWallet()
    if (!wallets?.length) return null
    const w = wallets[0]
    current = {
      provider: w.provider as unknown as Eip1193,
      address: w.accounts[0].address,
      label: w.label,
    }
  } catch (err) {
    // If the onboard bundle fails for any reason, fall back to the raw injected provider.
    const provider = injectedFallback()
    if (!provider) throw err
    const accounts = (await provider.request({
      method: 'eth_requestAccounts',
    })) as string[]
    current = { provider, address: accounts[0], label: 'Wallet' }
  }
  emit()
  return { address: current.address, label: current.label }
}

export async function disconnectWallet() {
  if (!current) return
  try {
    const onboard = await getOnboard()
    await onboard.disconnectWallet({ label: current.label })
  } catch {
    // nothing to clean up for the fallback provider
  }
  current = null
  emit()
}

async function ensureBsc(provider: Eip1193) {
  const chain = (await provider.request({ method: 'eth_chainId' })) as string
  if (chain?.toLowerCase() === BSC_CHAIN_ID) return
  try {
    await provider.request({
      method: 'wallet_switchEthereumChain',
      params: [{ chainId: BSC_CHAIN_ID }],
    })
  } catch (e) {
    if ((e as { code?: number }).code === 4902) {
      await provider.request({
        method: 'wallet_addEthereumChain',
        params: [BSC_PARAMS],
      })
    } else throw e
  }
}

export class PaymentError extends Error {}

/**
 * Debits PRICE_MLC from the connected wallet by calling `transfer` on the MLC
 * contract, sending it to the wallet for the item's category. Resolves with the
 * tx hash as soon as the wallet signs and broadcasts; it doesn't wait for mining.
 */
export async function payMlc(category: ShopCategory): Promise<string> {
  if (!current) await connectWallet()
  if (!current) throw new PaymentError('Conecta una wallet para comprar')
  const { provider, address } = current
  await ensureBsc(provider)
  const { BrowserProvider, Contract, parseUnits, formatUnits } =
    await import('ethers')
  const signer = await new BrowserProvider(provider, 56).getSigner(address)
  const token = new Contract(MLC_TOKEN.address, ERC20_ABI, signer)
  const decimals = Number(await token.decimals())
  const amount = parseUnits(PRICE_MLC, decimals)
  const balance = (await token.balanceOf(address)) as bigint
  if (balance < amount) {
    throw new PaymentError(
      `Saldo insuficiente: tienes ${Number(formatUnits(balance, decimals)).toLocaleString('es')} ${MLC_TOKEN.symbol} y necesitas ${PRICE_MLC}`,
    )
  }
  // ERC-20 transfer(to, amount), sent unchecked so we get the hash right after the
  // wallet signs instead of waiting for the node to index the pending tx.
  return signer.sendUncheckedTransaction({
    to: MLC_TOKEN.address,
    data: token.interface.encodeFunctionData('transfer', [
      CATEGORY_WALLETS[category],
      amount,
    ]),
  })
}

/** Turns wallet/ethers errors into a short Spanish message for a toast. */
export function paymentErrorMessage(e: unknown) {
  if (e instanceof PaymentError) return e.message
  const err = e as {
    code?: number | string
    info?: { error?: { code?: number } }
    shortMessage?: string
    message?: string
  }
  if (
    err?.code === 4001 ||
    err?.code === 'ACTION_REJECTED' ||
    err?.info?.error?.code === 4001
  )
    return 'Pago cancelado en la wallet'
  if (err?.code === 'INSUFFICIENT_FUNDS')
    return 'No tienes BNB suficiente para pagar el gas'
  return err?.shortMessage ?? err?.message ?? 'No se pudo enviar el pago'
}

export const PRICE_LABEL = `COMPRAR AHORA POR ${PRICE_MLC} ${MLC_TOKEN.symbol}`

/** True on phones/tablets, where injected providers are normally absent. */
export function isMobileDevice() {
  if (typeof navigator === 'undefined') return false
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent)
}

/** True when the page already runs inside a wallet's in-app browser. */
export function hasInjectedWallet() {
  return injectedFallback() !== null
}

export type MobileWalletId = 'trust' | 'safepal' | 'metamask'

export type MobileWallet = {
  id: MobileWalletId
  label: string
  link: (url: string) => string
}

/**
 * Deep links that open this page inside each wallet's dApp browser, where the
 * provider IS injected. Docs: link.trustwallet.com, link.safepal.io, link.metamask.io.
 */
export const MOBILE_WALLETS: MobileWallet[] = [
  {
    id: 'trust',
    label: 'Trust Wallet',
    link: (url) =>
      `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(url)}`,
  },
  {
    id: 'safepal',
    label: 'SafePal',
    link: (url) =>
      `https://link.safepal.io/wallet/openurl?url=${encodeURIComponent(url)}`,
  },
  {
    id: 'metamask',
    label: 'MetaMask',
    link: (url) =>
      `https://link.metamask.io/dapp/${url.replace(/^https?:\/\//, '')}`,
  },
]

/** Opens the current page inside the chosen wallet's dApp browser. */
export function openInWallet(wallet: MobileWallet, url = window.location.href) {
  window.location.href = wallet.link(url)
}

export const shortAddress = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`
