// Player inventory, stored in localStorage for now. A later milestone moves this to
// Netlify Database and verifies each purchase's MLC transfer on-chain before granting it.
import { useSyncExternalStore } from 'react'
import { SHOP_ITEMS } from './fixtures'
import type { ShopCategory } from './fixtures'

const KEY = 'morles-inventory-v1'

export type Purchase = { itemId: string; txHash: string; at: number }
export type Inventory = {
  purchases: Purchase[]
  equipped: Partial<Record<ShopCategory, string>>
  character: string
}

const empty: Inventory = { purchases: [], equipped: {}, character: 'kai' }
let cache: Inventory | null = null
const subs = new Set<() => void>()

function read(): Inventory {
  if (cache) return cache
  if (typeof window === 'undefined') return empty
  try {
    cache = { ...empty, ...JSON.parse(localStorage.getItem(KEY) ?? '{}') }
  } catch {
    cache = empty
  }
  return cache!
}

function write(next: Inventory) {
  cache = next
  localStorage.setItem(KEY, JSON.stringify(next))
  subs.forEach((s) => s())
}

export function useInventory() {
  return useSyncExternalStore(
    (cb) => {
      subs.add(cb)
      return () => subs.delete(cb)
    },
    read,
    () => empty,
  )
}

export function owns(inv: Inventory, itemId: string) {
  return inv.purchases.some((p) => p.itemId === itemId)
}

export function recordPurchase(itemId: string, txHash: string) {
  const inv = read()
  const item = SHOP_ITEMS.find((i) => i.id === itemId)
  write({
    ...inv,
    purchases: [...inv.purchases, { itemId, txHash, at: Date.now() }],
    equipped: item
      ? { ...inv.equipped, [item.category]: itemId }
      : inv.equipped,
  })
}

export function equip(category: ShopCategory, itemId: string | undefined) {
  const inv = read()
  write({ ...inv, equipped: { ...inv.equipped, [category]: itemId } })
}

export function selectCharacter(id: string) {
  write({ ...read(), character: id })
}

/** Colours for the in-game models based on equipped cosmetics. */
export function cosmeticsFor(inv: Inventory) {
  const color = (cat: ShopCategory) => {
    const item = SHOP_ITEMS.find((i) => i.id === inv.equipped[cat])
    return item ? parseInt(item.color.slice(1), 16) : undefined
  }
  return {
    shirt: color('skin'),
    gun: color('arma'),
    vehicle: color('vehiculo'),
  }
}
