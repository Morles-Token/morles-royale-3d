// Player inventory, stored in localStorage for now. A later milestone moves this to
// Netlify Database and verifies each purchase's MLC transfer on-chain before granting it.
import { useSyncExternalStore } from 'react'
import { SHOP_ITEMS } from './fixtures'
import type { ShopCategory } from './fixtures'

const KEY = 'morles-inventory-v1'

export type Purchase = { itemId: string; txHash: string; at: number }
export type WeaponId = 'pistol' | 'smg' | 'ar' | 'shotgun' | 'sniper'
export type WeaponSkinId = 'morles-void' | 'hysteria' | 'tropical-volt'
export const WEAPON_SKINS: { id: WeaponSkinId; name: string; color: string }[] = [
  { id: 'morles-void', name: 'Vacío Morles', color: '#8b5cf6' },
  { id: 'hysteria', name: 'Neón Hysteria', color: '#ec4899' },
  { id: 'tropical-volt', name: 'Voltio Tropical', color: '#2dd4bf' },
]
export type Inventory = {
  purchases: Purchase[]
  equipped: Partial<Record<ShopCategory, string>>
  weaponSkins: Partial<Record<WeaponId, WeaponSkinId>>
  character: string
}

const empty: Inventory = {
  purchases: [],
  equipped: {},
  weaponSkins: {},
  character: 'kai',
}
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
  try {
    window.localStorage?.setItem(KEY, JSON.stringify(next))
  } catch {
    // Keep the session usable when browser storage is blocked or unavailable.
  }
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

export function equipWeaponSkin(weaponId: WeaponId, skinId: WeaponSkinId) {
  const inv = read()
  write({ ...inv, weaponSkins: { ...inv.weaponSkins, [weaponId]: skinId } })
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
    weaponSkins: inv.weaponSkins,
  }
}
