// Static game data. Later milestones move the shop catalogue and player
// inventory to Netlify Database; everything here is the single source of truth
// for now.

export type CharacterDef = {
  id: string
  name: string
  role: string
  bio: string
  skin: number
  shirt: number
  pants: number
  hair: number
  accent: number
  speed: number
}

export const CHARACTERS: CharacterDef[] = [
  {
    id: 'kai',
    name: 'Kai "Halcón"',
    role: 'Asalto',
    bio: 'Ex-piloto de rescate. Corre más rápido tras cada baja.',
    skin: 0xc68642,
    shirt: 0xff6a00,
    pants: 0x1f2937,
    hair: 0x111111,
    accent: 0xffd166,
    speed: 1.05,
  },
  {
    id: 'luna',
    name: 'Luna Vex',
    role: 'Francotiradora',
    bio: 'Silenciosa y precisa. Nadie la ve venir desde las dunas.',
    skin: 0xf1c27d,
    shirt: 0x7c3aed,
    pants: 0x111827,
    hair: 0xe11d48,
    accent: 0xa78bfa,
    speed: 1,
  },
  {
    id: 'bruno',
    name: 'Bruno "Tanque"',
    role: 'Pesado',
    bio: 'Más vida, menos velocidad. Su escopeta abre puertas.',
    skin: 0x8d5524,
    shirt: 0x16a34a,
    pants: 0x3f3f46,
    hair: 0x27272a,
    accent: 0x86efac,
    speed: 0.9,
  },
  {
    id: 'yuki',
    name: 'Yuli Frost',
    role: 'Exploradora',
    bio: 'Nacida en la isla nevada. Se mueve sin dejar huella.',
    skin: 0xffe0bd,
    shirt: 0x0ea5e9,
    pants: 0xe5e7eb,
    hair: 0xf8fafc,
    accent: 0x7dd3fc,
    speed: 1.08,
  },
]

// Reserved heroes, kept out of the lobby for now. They stay here so their
// data survives for future seasons and can be re-enabled at any time.
export const LOCKED_CHARACTERS: CharacterDef[] = [
  {
    id: 'nova',
    name: 'Nova Steel',
    role: 'Médica',
    bio: 'Cura un 25% más rápido con cada botiquín que usa.',
    skin: 0xd8a47f,
    shirt: 0xf8fafc,
    pants: 0x334155,
    hair: 0x0f172a,
    accent: 0xef4444,
    speed: 1.02,
  },
  {
    id: 'tito',
    name: 'Tito "Turbo"',
    role: 'Piloto',
    bio: 'Mecánico de Dunas Rojas. Ningún jeep se le resiste.',
    skin: 0xa16207,
    shirt: 0xeab308,
    pants: 0x1c1917,
    hair: 0x1c1917,
    accent: 0x0f172a,
    speed: 1.04,
  },
  {
    id: 'sombra',
    name: 'Sombra',
    role: 'Infiltrada',
    bio: 'Llegó de Ciudad Neón sin nombre. Sólo deja un brillo rosa.',
    skin: 0xe8c4a8,
    shirt: 0x18181b,
    pants: 0x18181b,
    hair: 0xec4899,
    accent: 0xec4899,
    speed: 1.1,
  },
  {
    id: 'oso',
    name: 'Oso Polar',
    role: 'Defensor',
    bio: 'Guardián de Picos Helados. Aguanta el frío y las balas.',
    skin: 0xf5d0b0,
    shirt: 0x475569,
    pants: 0xcbd5e1,
    hair: 0xa8a29e,
    accent: 0x38bdf8,
    speed: 0.92,
  },
  {
    id: 'jade',
    name: 'Jade Rayo',
    role: 'Duelista',
    bio: 'Campeona de la arena. Dispara primero, pregunta nunca.',
    skin: 0x6b4226,
    shirt: 0x10b981,
    pants: 0x064e3b,
    hair: 0xfacc15,
    accent: 0xfde047,
    speed: 1.06,
  },
  {
    id: 'rex',
    name: 'Rex Morles',
    role: 'Comandante',
    bio: 'Fundador del torneo Morles. Manda con el ejemplo.',
    skin: 0xe0ac69,
    shirt: 0xdc2626,
    pants: 0x0f172a,
    hair: 0x3b2314,
    accent: 0xfacc15,
    speed: 1,
  },
]

// Kenney skin atlases, in the same order avatar.ts loads them.
export const AVATAR_SKINS = [
  'criminalMaleA',
  'cyborgFemaleA',
  'skaterFemaleA',
  'skaterMaleA',
] as const

// Which Kenney skin each hero wears (0..3). Shared by the game and the lobby
// cards so the face shown in the menu matches the in-game avatar.
const HERO_SKIN: Record<string, number> = {
  kai: 3,
  luna: 2,
  bruno: 0,
  yuki: 1,
  rex: 3,
}

/** Skin atlas index for a hero. */
export function heroSkin(id: string) {
  return HERO_SKIN[id] ?? 0
}

export type BiomeId = 'snow' | 'desert' | 'urban' | 'tropical'

export type IslandDef = {
  id: BiomeId
  name: string
  center: [number, number]
  radius: number
  ground: number
  sky: number
  fog: number
  sun: number
  sunIntensity: number
  ambient: number
}

// The original tropical hub plus the three new seasonal islands.
export const ISLANDS: IslandDef[] = [
  {
    id: 'tropical',
    name: 'Isla Central',
    center: [0, 0],
    radius: 220,
    ground: 0x5fd65a,
    sky: 0x7ec8f7,
    fog: 0xd6ecff,
    sun: 0xffffff,
    sunIntensity: 2.5,
    ambient: 1.15,
  },
  {
    id: 'snow',
    name: 'Picos Helados',
    center: [-560, -400],
    radius: 240,
    ground: 0xf2f8ff,
    sky: 0xa8d8f5,
    fog: 0xe6f3ff,
    sun: 0xdff2ff,
    sunIntensity: 1.9,
    ambient: 1.45,
  },
  {
    id: 'desert',
    name: 'Dunas Rojas',
    center: [600, -360],
    radius: 240,
    ground: 0xf4a64f,
    sky: 0x8fd0f0,
    fog: 0xffe4b8,
    sun: 0xffaa00,
    sunIntensity: 2.7,
    ambient: 1.2,
  },
  {
    id: 'urban',
    name: 'Ciudad Neón',
    center: [0, 640],
    radius: 260,
    ground: 0x50566a,
    sky: 0x1e2a4a,
    fog: 0x2f3d66,
    sun: 0xbfd0ff,
    sunIntensity: 1.3,
    ambient: 0.85,
  },
]

export type ShopCategory = 'skin' | 'arma' | 'vehiculo'

export const MEDKIT = { heal: 50, useTime: 2.2, max: 3 }

export type WeaponDef = {
  id: string
  name: string
  damage: number
  fireRate: number // shots per second
  range: number
  spread: number
  recoil: number
  color: number
  mag: number
}

export const WEAPONS: WeaponDef[] = [
  {
    id: 'pistol',
    name: 'Pistola M9',
    damage: 17,
    fireRate: 3.2,
    range: 55,
    spread: 0.018,
    recoil: 0.45,
    color: 0x333333,
    mag: 12,
  },
  {
    id: 'smg',
    name: 'SMG Vortex',
    damage: 8,
    fireRate: 12,
    range: 42,
    spread: 0.045,
    recoil: 0.4,
    color: 0x1e3a8a,
    mag: 30,
  },
  {
    id: 'ar',
    name: 'Rifle AK-M',
    damage: 16,
    fireRate: 6.5,
    range: 75,
    spread: 0.025,
    recoil: 0.8,
    color: 0x7c4a1e,
    mag: 30,
  },
  {
    id: 'shotgun',
    name: 'Escopeta M1887',
    damage: 42,
    fireRate: 1.1,
    range: 20,
    spread: 0.075,
    recoil: 1.4,
    color: 0x52341c,
    mag: 6,
  },
  {
    id: 'sniper',
    name: 'Sniper AWM',
    damage: 90,
    fireRate: 0.65,
    range: 150,
    spread: 0.003,
    recoil: 1.9,
    color: 0x14532d,
    mag: 5,
  },
]

export type ShopItem = {
  id: string
  name: string
  category: ShopCategory
  description: string
  rarity: 'Épico' | 'Legendario' | 'Mítico'
  color: string
}

// Purchases are paid in MLC (BEP20 on BNB Smart Chain). Each category's revenue
// goes to its own wallet.
export const MLC_TOKEN = {
  address: '0x1283abdaedf2a556ef3fd98409b55efa725fb071',
  symbol: 'MLC',
  bscscan:
    'https://bscscan.com/token/0x1283abdaedf2a556ef3fd98409b55efa725fb071',
}

export const PRICE_MLC = '15'

export const CATEGORY_WALLETS: Record<ShopCategory, string> = {
  skin: '0xb3Ff1a174fCF9d3382dA198BF2AD669268D92CE6',
  arma: '0x49ca95109188b814139ccf7E17aB3CB0D808a679',
  vehiculo: '0x2E863141EEad2c0EBF228A08A09F04Ceba5819a2',
}

export const CATEGORY_LABELS: Record<ShopCategory, string> = {
  skin: 'Skins',
  arma: 'Armas',
  vehiculo: 'Vehículos',
}

export const SHOP_ITEMS: ShopItem[] = [
  {
    id: 'skin-dragon',
    name: 'Traje Dragón Dorado',
    category: 'skin',
    description: 'Armadura de escamas doradas con estela de fuego.',
    rarity: 'Mítico',
    color: '#f59e0b',
  },
  {
    id: 'skin-cyber',
    name: 'Cyber Ninja',
    category: 'skin',
    description: 'Visor neón y chaqueta reactiva a disparos.',
    rarity: 'Legendario',
    color: '#06b6d4',
  },
  {
    id: 'skin-ice',
    name: 'Reina del Hielo',
    category: 'skin',
    description: 'Edición limitada de Picos Helados.',
    rarity: 'Épico',
    color: '#93c5fd',
  },
  {
    id: 'arma-ak-fuego',
    name: 'AK-M Llama Eterna',
    category: 'arma',
    description: 'Balas trazadoras rojas y +5% de daño visual.',
    rarity: 'Legendario',
    color: '#ef4444',
  },
  {
    id: 'arma-awm-oro',
    name: 'AWM Oro Puro',
    category: 'arma',
    description: 'Mira dorada con efecto de impacto brillante.',
    rarity: 'Mítico',
    color: '#eab308',
  },
  {
    id: 'arma-smg-toxic',
    name: 'SMG Tóxica',
    category: 'arma',
    description: 'Camuflaje ácido animado.',
    rarity: 'Épico',
    color: '#84cc16',
  },
  {
    id: 'vehiculo-jeep-tigre',
    name: 'Jeep Tigre',
    category: 'vehiculo',
    description: 'Jeep 4x4 con pintura de tigre y bocina rugido.',
    rarity: 'Legendario',
    color: '#f97316',
  },
  {
    id: 'vehiculo-buggy-neon',
    name: 'Buggy Neón',
    category: 'vehiculo',
    description: 'Buggy ligero con luces de Ciudad Neón.',
    rarity: 'Épico',
    color: '#d946ef',
  },
  {
    id: 'vehiculo-monster',
    name: 'Monster Truck BNB',
    category: 'vehiculo',
    description: 'Ruedas gigantes y emblema BNB.',
    rarity: 'Mítico',
    color: '#facc15',
  },
]
