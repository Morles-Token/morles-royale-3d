import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react.mjs";
import { require_jsx_runtime } from "../_libs/react2.mjs";
import { ExternalLink, LogOut, Wallet } from "../_libs/lucide-react6.mjs";
import { toast } from "../_libs/sonner.mjs";
import { cn } from "./router-DDEa5rha.mjs";
// node_modules/.nitro/vite/services/ssr/assets/wallet-button-C7m57R5p.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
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
		sun: 15398655,
		sunIntensity: 1.9,
		ambient: 1.35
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
		damage: 14,
		fireRate: 3,
		range: 60,
		spread: .02,
		recoil: .5,
		color: 3355443,
		mag: 12
	},
	{
		id: "smg",
		name: "SMG Vortex",
		damage: 9,
		fireRate: 11,
		range: 45,
		spread: .05,
		recoil: .35,
		color: 1981066,
		mag: 30
	},
	{
		id: "ar",
		name: "Rifle AK-M",
		damage: 18,
		fireRate: 7,
		range: 80,
		spread: .03,
		recoil: .7,
		color: 8145438,
		mag: 30
	},
	{
		id: "shotgun",
		name: "Escopeta M1887",
		damage: 45,
		fireRate: 1.2,
		range: 22,
		spread: .08,
		recoil: 1.4,
		color: 5387292,
		mag: 6
	},
	{
		id: "sniper",
		name: "Sniper AWM",
		damage: 85,
		fireRate: .8,
		range: 160,
		spread: .002,
		recoil: 1.8,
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
var BSC_CHAIN_ID = "0x38";
var ERC20_ABI = [
	"function decimals() view returns (uint8)",
	"function balanceOf(address owner) view returns (uint256)",
	"function transfer(address to, uint256 amount) returns (bool)"
];
var BSC_PARAMS = {
	chainId: BSC_CHAIN_ID,
	chainName: "BNB Smart Chain",
	nativeCurrency: {
		name: "BNB",
		symbol: "BNB",
		decimals: 18
	},
	rpcUrls: ["https://bsc-dataseed.binance.org/"],
	blockExplorerUrls: ["https://bscscan.com"]
};
var onboardPromise = null;
var current = null;
var listeners = /* @__PURE__ */ new Set();
function emit() {
	const w = current ? {
		address: current.address,
		label: current.label
	} : null;
	listeners.forEach((l) => l(w));
}
function subscribeWallet(fn) {
	listeners.add(fn);
	fn(current ? {
		address: current.address,
		label: current.label
	} : null);
	return () => {
		listeners.delete(fn);
	};
}
async function getOnboard() {
	if (!onboardPromise) onboardPromise = (async () => {
		const [{ default: Onboard }, { default: injectedModule, ProviderLabel }] = await Promise.all([import("../_libs/web3-onboard__core7.mjs").then((n) => n.dist_exports), import("../_libs/@web3-onboard/injected-wallets+[...].mjs").then((n) => n.dist_exports)]);
		return Onboard({
			wallets: [injectedModule({
				displayUnavailable: [
					ProviderLabel.Trust,
					ProviderLabel.SafePal,
					ProviderLabel.Binance
				],
				sort: (wallets) => {
					const order = [
						ProviderLabel.SafePal,
						ProviderLabel.Trust,
						ProviderLabel.Binance
					];
					return [...wallets].sort((a, b) => {
						const ia = order.indexOf(a.label);
						const ib = order.indexOf(b.label);
						return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
					});
				}
			})],
			chains: [{
				id: BSC_CHAIN_ID,
				token: "BNB",
				label: "BNB Smart Chain",
				rpcUrl: BSC_PARAMS.rpcUrls[0]
			}],
			appMetadata: {
				name: "Morles Royale 3D",
				icon: "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 24 24\"><path fill=\"#ff6a00\" d=\"M12 2 3 7v10l9 5 9-5V7z\"/></svg>",
				description: "Battle royale 3D con tienda en BNB Smart Chain"
			},
			accountCenter: {
				desktop: { enabled: false },
				mobile: { enabled: false }
			},
			connect: { autoConnectLastWallet: true },
			theme: "dark"
		});
	})();
	return onboardPromise;
}
function injectedFallback() {
	const w = window;
	return w.ethereum ?? w.trustwallet ?? w.safepal?.ethereum ?? w.BinanceChain ?? null;
}
async function connectWallet() {
	if (current) return {
		address: current.address,
		label: current.label
	};
	if (isMobileDevice() && !hasInjectedWallet()) throw new PaymentError("En el móvil abre el juego dentro de Trust Wallet o SafePal (navegador DApp) para conectar tu wallet.");
	try {
		const wallets = await (await getOnboard()).connectWallet();
		if (!wallets?.length) return null;
		const w = wallets[0];
		current = {
			provider: w.provider,
			address: w.accounts[0].address,
			label: w.label
		};
	} catch (err) {
		const provider = injectedFallback();
		if (!provider) throw err;
		current = {
			provider,
			address: (await provider.request({ method: "eth_requestAccounts" }))[0],
			label: "Wallet"
		};
	}
	emit();
	return {
		address: current.address,
		label: current.label
	};
}
async function disconnectWallet() {
	if (!current) return;
	try {
		await (await getOnboard()).disconnectWallet({ label: current.label });
	} catch {}
	current = null;
	emit();
}
async function ensureBsc(provider) {
	if ((await provider.request({ method: "eth_chainId" }))?.toLowerCase() === BSC_CHAIN_ID) return;
	try {
		await provider.request({
			method: "wallet_switchEthereumChain",
			params: [{ chainId: BSC_CHAIN_ID }]
		});
	} catch (e) {
		if (e.code === 4902) await provider.request({
			method: "wallet_addEthereumChain",
			params: [BSC_PARAMS]
		});
		else throw e;
	}
}
var PaymentError = class extends Error {};
/**
* Debits PRICE_MLC from the connected wallet by calling `transfer` on the MLC
* contract, sending it to the wallet for the item's category. Resolves with the
* tx hash as soon as the wallet signs and broadcasts; it doesn't wait for mining.
*/
async function payMlc(category) {
	if (!current) await connectWallet();
	if (!current) throw new PaymentError("Conecta una wallet para comprar");
	const { provider, address } = current;
	await ensureBsc(provider);
	const { BrowserProvider, Contract, parseUnits, formatUnits } = await import("../_libs/ethers.mjs").then((n) => n.lib_esm_exports);
	const signer = await new BrowserProvider(provider, 56).getSigner(address);
	const token = new Contract(MLC_TOKEN.address, ERC20_ABI, signer);
	const decimals = Number(await token.decimals());
	const amount = parseUnits("15", decimals);
	const balance = await token.balanceOf(address);
	if (balance < amount) throw new PaymentError(`Saldo insuficiente: tienes ${Number(formatUnits(balance, decimals)).toLocaleString("es")} ${MLC_TOKEN.symbol} y necesitas 15`);
	return signer.sendUncheckedTransaction({
		to: MLC_TOKEN.address,
		data: token.interface.encodeFunctionData("transfer", [CATEGORY_WALLETS[category], amount])
	});
}
/** Turns wallet/ethers errors into a short Spanish message for a toast. */
function paymentErrorMessage(e) {
	if (e instanceof PaymentError) return e.message;
	const err = e;
	if (err?.code === 4001 || err?.code === "ACTION_REJECTED" || err?.info?.error?.code === 4001) return "Pago cancelado en la wallet";
	if (err?.code === "INSUFFICIENT_FUNDS") return "No tienes BNB suficiente para pagar el gas";
	return err?.shortMessage ?? err?.message ?? "No se pudo enviar el pago";
}
var PRICE_LABEL = `COMPRAR AHORA POR 15 ${MLC_TOKEN.symbol}`;
/** True on phones/tablets, where injected providers are normally absent. */
function isMobileDevice() {
	if (typeof navigator === "undefined") return false;
	return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}
/** True when the page already runs inside a wallet's in-app browser. */
function hasInjectedWallet() {
	return injectedFallback() !== null;
}
/**
* Deep links that open this page inside each wallet's dApp browser, where the
* provider IS injected. Docs: link.trustwallet.com, link.safepal.io, link.metamask.io.
*/
var MOBILE_WALLETS = [
	{
		id: "trust",
		label: "Trust Wallet",
		link: (url) => `https://link.trustwallet.com/open_url?coin_id=60&url=${encodeURIComponent(url)}`
	},
	{
		id: "safepal",
		label: "SafePal",
		link: (url) => `https://link.safepal.io/wallet/openurl?url=${encodeURIComponent(url)}`
	},
	{
		id: "metamask",
		label: "MetaMask",
		link: (url) => `https://link.metamask.io/dapp/${url.replace(/^https?:\/\//, "")}`
	}
];
/** Opens the current page inside the chosen wallet's dApp browser. */
function openInWallet(wallet, url = window.location.href) {
	window.location.href = wallet.link(url);
}
var shortAddress = (a) => `${a.slice(0, 6)}…${a.slice(-4)}`;
function useWallet() {
	const [w, setW] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => subscribeWallet(setW), []);
	return w;
}
function WalletButton({ className }) {
	const wallet = useWallet();
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [chooser, setChooser] = (0, import_react.useState)(false);
	const [mobileExternal, setMobileExternal] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		setMobileExternal(isMobileDevice() && !hasInjectedWallet());
	}, []);
	const connect = async () => {
		setBusy(true);
		try {
			await connectWallet();
		} catch (e) {
			toast.error("No se pudo conectar la wallet", { description: e.message });
		} finally {
			setBusy(false);
		}
	};
	if (wallet) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick: () => disconnectWallet(),
		className: cn("clip-btn inline-flex items-center gap-2 bg-secondary px-4 py-2 text-sm font-bold text-foreground hover:bg-muted", className),
		title: "Desconectar",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "size-2 rounded-full bg-emerald-400" }),
			shortAddress(wallet.address),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "size-3.5 opacity-70" })
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		disabled: busy,
		onClick: () => {
			if (mobileExternal) setChooser(true);
			else connect();
		},
		className: cn("clip-btn inline-flex items-center gap-2 bg-accent px-4 py-2 text-sm font-bold text-accent-foreground hover:brightness-110 disabled:opacity-60", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "size-4" }), busy ? "Conectando…" : "Conectar wallet"]
	}), chooser && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] flex items-center justify-center bg-black/70 p-4",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			role: "dialog",
			"aria-modal": "true",
			"aria-label": "Conectar wallet en el móvil",
			className: "w-full max-w-sm rounded-lg border border-border bg-card p-5 shadow-2xl",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-xl",
					children: "Conecta tu wallet en el móvil"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Los navegadores móviles no inyectan la wallet. Abre Morles Royale dentro del navegador DApp de tu wallet: así podrás conectar y firmar pagos con MLC."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 flex flex-col gap-2",
					children: MOBILE_WALLETS.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => openInWallet(w),
						className: "flex items-center justify-between rounded-md bg-secondary px-4 py-3 text-left text-sm font-bold hover:bg-muted",
						children: [w.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-4 opacity-60" })]
					}, w.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex items-center justify-between text-xs",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							setChooser(false);
							connect();
						},
						className: "font-bold text-primary",
						children: "Ya estoy dentro de la wallet"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => setChooser(false),
						className: "text-muted-foreground hover:text-foreground",
						children: "Cancelar"
					})]
				})
			]
		})
	})] });
}
export { AVATAR_SKINS, CATEGORY_WALLETS, CHARACTERS, ISLANDS, MEDKIT, MLC_TOKEN, MOBILE_WALLETS, PRICE_LABEL, SHOP_ITEMS, WEAPONS, WalletButton, hasInjectedWallet, heroSkin, isMobileDevice, payMlc, paymentErrorMessage, shortAddress };
