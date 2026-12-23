// node_modules/.nitro/vite/services/ssr/assets/fixtures-BUTWHiAe.js
var CHARACTERS = [
	{
		id: "kai",
		name: "Kai \"Halcón\"",
		role: "Asalto",
		bio: "Ex-piloto de rescate. Corre más rápido tras cada baja.",
		skin: 13010498,
		shirt: 16738816,
		pants: 2042167,
		hair: 1118481,
		accent: 16765286,
		speed: 1.05
	},
	{
		id: "luna",
		name: "Luna Vex",
		role: "Francotiradora",
		bio: "Silenciosa y precisa. Nadie la ve venir desde las dunas.",
		skin: 15843965,
		shirt: 8141549,
		pants: 1120295,
		hair: 14753096,
		accent: 10980346,
		speed: 1
	},
	{
		id: "bruno",
		name: "Bruno \"Tanque\"",
		role: "Pesado",
		bio: "Más vida, menos velocidad. Su escopeta abre puertas.",
		skin: 9262372,
		shirt: 1483594,
		pants: 4144966,
		hair: 2565930,
		accent: 8843180,
		speed: .9
	},
	{
		id: "yuki",
		name: "Yuli Frost",
		role: "Exploradora",
		bio: "Nacida en la isla nevada. Se mueve sin dejar huella.",
		skin: 16769213,
		shirt: 959977,
		pants: 15067115,
		hair: 16317180,
		accent: 8246268,
		speed: 1.08
	}
];
var AVATAR_SKINS = [
	"criminalMaleA",
	"cyborgFemaleA",
	"skaterFemaleA",
	"skaterMaleA"
];
var HERO_SKIN = {
	kai: 3,
	luna: 2,
	bruno: 0,
	yuki: 1,
	rex: 3
};
/** Skin atlas index for a hero. */
function heroSkin(id) {
	return HERO_SKIN[id] ?? 0;
}
var ISLANDS = [
	{
		id: "tropical",
		name: "Isla Central",
		center: [0, 0],
		radius: 220,
		ground: 6280794,
		sky: 8308983,
		fog: 14085375,
		sun: 16777215,
		sunIntensity: 2.5,
		ambient: 1.15
	},
	{
		id: "snow",
		name: "Picos Helados",
		center: [-560, -400],
		radius: 240,
		ground: 15923455,
		sky: 11065589,
		fog: 15135743,
		sun: 14676735,
		sunIntensity: 1.9,
		ambient: 1.45
	},
	{
		id: "desert",
		name: "Dunas Rojas",
		center: [600, -360],
		radius: 240,
		ground: 16033359,
		sky: 9425136,
		fog: 16770232,
		sun: 16755200,
		sunIntensity: 2.7,
		ambient: 1.2
	},
	{
		id: "urban",
		name: "Ciudad Neón",
		center: [0, 640],
		radius: 260,
		ground: 5265002,
		sky: 1976906,
		fog: 3095910,
		sun: 12570879,
		sunIntensity: 1.3,
		ambient: .85
	}
];
var MEDKIT = {
	heal: 50,
	useTime: 2.2,
	max: 3
};
var WEAPONS = [
	{
		id: "pistol",
		name: "Pistola M9",
		damage: 17,
		fireRate: 3.2,
		range: 55,
		spread: .018,
		recoil: .45,
		color: 3355443,
		mag: 12
	},
	{
		id: "smg",
		name: "SMG Vortex",
		damage: 8,
		fireRate: 12,
		range: 42,
		spread: .045,
		recoil: .4,
		color: 1981066,
		mag: 30
	},
	{
		id: "ar",
		name: "Rifle AK-M",
		damage: 16,
		fireRate: 6.5,
		range: 75,
		spread: .025,
		recoil: .8,
		color: 8145438,
		mag: 30
	},
	{
		id: "shotgun",
		name: "Escopeta M1887",
		damage: 42,
		fireRate: 1.1,
		range: 20,
		spread: .075,
		recoil: 1.4,
		color: 5387292,
		mag: 6
	},
	{
		id: "sniper",
		name: "Sniper AWM",
		damage: 90,
		fireRate: .65,
		range: 150,
		spread: .003,
		recoil: 1.9,
		color: 1332013,
		mag: 5
	}
];
var MLC_TOKEN = {
	address: "0x1283abdaedf2a556ef3fd98409b55efa725fb071",
	symbol: "MLC",
	bscscan: "https://bscscan.com/token/0x1283abdaedf2a556ef3fd98409b55efa725fb071"
};
var CATEGORY_WALLETS = {
	skin: "0xb3Ff1a174fCF9d3382dA198BF2AD669268D92CE6",
	arma: "0x49ca95109188b814139ccf7E17aB3CB0D808a679",
	vehiculo: "0x2E863141EEad2c0EBF228A08A09F04Ceba5819a2"
};
var SHOP_ITEMS = [
	{
		id: "skin-dragon",
		name: "Traje Dragón Dorado",
		category: "skin",
		description: "Armadura de escamas doradas con estela de fuego.",
		rarity: "Mítico",
		color: "#f59e0b"
	},
	{
		id: "skin-cyber",
		name: "Cyber Ninja",
		category: "skin",
		description: "Visor neón y chaqueta reactiva a disparos.",
		rarity: "Legendario",
		color: "#06b6d4"
	},
	{
		id: "skin-ice",
		name: "Reina del Hielo",
		category: "skin",
		description: "Edición limitada de Picos Helados.",
		rarity: "Épico",
		color: "#93c5fd"
	},
	{
		id: "arma-ak-fuego",
		name: "AK-M Llama Eterna",
		category: "arma",
		description: "Balas trazadoras rojas y +5% de daño visual.",
		rarity: "Legendario",
		color: "#ef4444"
	},
	{
		id: "arma-awm-oro",
		name: "AWM Oro Puro",
		category: "arma",
		description: "Mira dorada con efecto de impacto brillante.",
		rarity: "Mítico",
		color: "#eab308"
	},
	{
		id: "arma-smg-toxic",
		name: "SMG Tóxica",
		category: "arma",
		description: "Camuflaje ácido animado.",
		rarity: "Épico",
		color: "#84cc16"
	},
	{
		id: "vehiculo-jeep-tigre",
		name: "Jeep Tigre",
		category: "vehiculo",
		description: "Jeep 4x4 con pintura de tigre y bocina rugido.",
		rarity: "Legendario",
		color: "#f97316"
	},
	{
		id: "vehiculo-buggy-neon",
		name: "Buggy Neón",
		category: "vehiculo",
		description: "Buggy ligero con luces de Ciudad Neón.",
		rarity: "Épico",
		color: "#d946ef"
	},
	{
		id: "vehiculo-monster",
		name: "Monster Truck BNB",
		category: "vehiculo",
		description: "Ruedas gigantes y emblema BNB.",
		rarity: "Mítico",
		color: "#facc15"
	}
];
export { AVATAR_SKINS, CATEGORY_WALLETS, CHARACTERS, ISLANDS, MEDKIT, MLC_TOKEN, SHOP_ITEMS, WEAPONS, heroSkin };
