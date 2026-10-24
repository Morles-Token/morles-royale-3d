// Wallet connection (Web3-Onboard, injected wallets) and direct BNB payments on BSC.
// Everything here runs in the browser only; the onboard bundle is lazy-loaded on
// first use so it never touches SSR or the initial page weight.

import type { OnboardAPI } from '@web3-onboard/core'
import { PAYMENT_ADDRESS, PRICE_BNB } from '@/game/fixtures'

type Eip1193 = {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>
}

export type WalletState = { address: string; label: string } | null

const BSC_CHAIN_ID = '0x38'
// 0.002 BNB in wei (2 * 10^15).
export const PRICE_WEI_HEX = '0x71afd498d0000'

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
      const [{ default: Onboard }, { default: injectedModule, ProviderLabel }] = await Promise.all([
        import('@web3-onboard/core'),
        import('@web3-onboard/injected-wallets'),
      ])
      const injected = injectedModule({
        // Always list the three supported wallets, even when not installed,
        // so players see where to get them.
        displayUnavailable: [ProviderLabel.Trust, ProviderLabel.SafePal, ProviderLabel.Binance],
        sort: (wallets) => {
          const order = [ProviderLabel.SafePal, ProviderLabel.Trust, ProviderLabel.Binance] as string[]
          return [...wallets].sort((a, b) => {
            const ia = order.indexOf(a.label)
            const ib = order.indexOf(b.label)
            return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib)
          })
        },
      })
      return Onboard({
        wallets: [injected],
        chains: [{ id: BSC_CHAIN_ID, token: 'BNB', label: 'BNB Smart Chain', rpcUrl: BSC_PARAMS.rpcUrls[0] }],
        appMetadata: {
          name: 'Morles Royale 3D',
          icon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path fill="#ff6a00" d="M12 2 3 7v10l9 5 9-5V7z"/></svg>',
          description: 'Battle royale 3D con tienda en BNB Smart Chain',
        },
        accountCenter: { desktop: { enabled: false }, mobile: { enabled: false } },
        connect: { autoConnectLastWallet: true },
        theme: 'dark',
      })
    })()
  }
  return onboardPromise
}

function injectedFallback(): Eip1193 | null {
  const w = window as unknown as { ethereum?: Eip1193; trustwallet?: Eip1193; safepal?: { ethereum?: Eip1193 }; BinanceChain?: Eip1193 }
  return w.ethereum ?? w.trustwallet ?? w.safepal?.ethereum ?? w.BinanceChain ?? null
}

export async function connectWallet(): Promise<WalletState> {
  if (current) return { address: current.address, label: current.label }
  try {
    const onboard = await getOnboard()
    const wallets = await onboard.connectWallet()
    if (!wallets?.length) return null
    const w = wallets[0]
    current = { provider: w.provider as unknown as Eip1193, address: w.accounts[0].address, label: w.label }
  } catch (err) {
    // If the onboard bundle fails for any reason, fall back to the raw injected provider.
    const provider = injectedFallback()
    if (!provider) throw err
    const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as string[]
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
    await provider.request({ method: 'wallet_switchEthereumChain', params: [{ chainId: BSC_CHAIN_ID }] })
  } catch (e) {
    if ((e as { code?: number }).code === 4902) {
      await provider.request({ method: 'wallet_addEthereumChain', params: [BSC_PARAMS] })
    } else throw e
  }
}

/** Sends exactly PRICE_BNB to the store address on BSC and resolves with the tx hash. */
export async function payBnb(): Promise<string> {
  if (!current) await connectWallet()
  if (!current) throw new Error('Conecta una wallet para comprar')
  const { provider, address } = current
  await ensureBsc(provider)
  const hash = (await provider.request({
    method: 'eth_sendTransaction',
    params: [{ from: address, to: PAYMENT_ADDRESS, value: PRICE_WEI_HEX, chainId: BSC_CHAIN_ID }],
  })) as string
  return hash
}

export const PRICE_LABEL = `COMPRAR AHORA POR ${PRICE_BNB} BNB`

/** Deep link that opens the current page inside Trust Wallet's dApp browser (Android/iOS). */
export function trustDeepLink(url: string) {
  return `https://link.trustwallet.com/open_url?coin_id=20000714&url=${encodeURIComponent(url)}`
}

export const shortAddress = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`
