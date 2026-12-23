import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react.mjs";
import { require_jsx_runtime } from "../_libs/react2.mjs";
import { Car, ExternalLink, Smartphone } from "../_libs/lucide-react5.mjs";
import { Check, Shirt } from "../_libs/lucide-react6.mjs";
import { Crosshair } from "../_libs/lucide-react8.mjs";
import { toast } from "../_libs/sonner.mjs";
import { cn } from "./router-CAHNo0rg.mjs";
import { CATEGORY_WALLETS, MLC_TOKEN, SHOP_ITEMS } from "./fixtures-BUTWHiAe.mjs";
import { MOBILE_WALLETS, PRICE_LABEL, hasInjectedWallet, isMobileDevice, payMlc, paymentErrorMessage, shortAddress } from "./wallet-button-ssBVPLvo.mjs";
// node_modules/.nitro/vite/services/ssr/assets/shop-CMjFUGFn.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var KEY = "morles-inventory-v1";
var WEAPON_SKINS = [
	{
		id: "morles-void",
		name: "Vacío Morles",
		color: "#8b5cf6"
	},
	{
		id: "hysteria",
		name: "Neón Hysteria",
		color: "#ec4899"
	},
	{
		id: "tropical-volt",
		name: "Voltio Tropical",
		color: "#2dd4bf"
	}
];
var empty = {
	purchases: [],
	equipped: {},
	weaponSkins: {},
	character: "kai"
};
var cache = null;
var subs = /* @__PURE__ */ new Set();
function read() {
	if (cache) return cache;
	if (typeof window === "undefined") return empty;
	try {
		cache = {
			...empty,
			...JSON.parse(localStorage.getItem(KEY) ?? "{}")
		};
	} catch {
		cache = empty;
	}
	return cache;
}
function write(next) {
	cache = next;
	try {
		window.localStorage?.setItem(KEY, JSON.stringify(next));
	} catch {}
	subs.forEach((s) => s());
}
function useInventory() {
	return (0, import_react.useSyncExternalStore)((cb) => {
		subs.add(cb);
		return () => subs.delete(cb);
	}, read, () => empty);
}
function owns(inv, itemId) {
	return inv.purchases.some((p) => p.itemId === itemId);
}
function recordPurchase(itemId, txHash) {
	const inv = read();
	const item = SHOP_ITEMS.find((i) => i.id === itemId);
	write({
		...inv,
		purchases: [...inv.purchases, {
			itemId,
			txHash,
			at: Date.now()
		}],
		equipped: item ? {
			...inv.equipped,
			[item.category]: itemId
		} : inv.equipped
	});
}
function equip(category, itemId) {
	const inv = read();
	write({
		...inv,
		equipped: {
			...inv.equipped,
			[category]: itemId
		}
	});
}
function selectCharacter(id) {
	write({
		...read(),
		character: id
	});
}
function equipWeaponSkin(weaponId, skinId) {
	const inv = read();
	write({
		...inv,
		weaponSkins: {
			...inv.weaponSkins,
			[weaponId]: skinId
		}
	});
}
/** Colours for the in-game models based on equipped cosmetics. */
function cosmeticsFor(inv) {
	const color = (cat) => {
		const item = SHOP_ITEMS.find((i) => i.id === inv.equipped[cat]);
		return item ? parseInt(item.color.slice(1), 16) : void 0;
	};
	return {
		shirt: color("skin"),
		gun: color("arma"),
		vehicle: color("vehiculo"),
		weaponSkins: inv.weaponSkins
	};
}
var TABS = [
	{
		id: "skin",
		label: "Skins",
		icon: Shirt
	},
	{
		id: "arma",
		label: "Armas",
		icon: Crosshair
	},
	{
		id: "vehiculo",
		label: "Vehículos",
		icon: Car
	}
];
var rarityStyle = {
	Épico: "bg-violet-500/20 text-violet-300 border-violet-400/40",
	Legendario: "bg-orange-500/20 text-orange-300 border-orange-400/40",
	Mítico: "bg-yellow-400/20 text-yellow-200 border-yellow-300/50"
};
function Shop({ compact = false }) {
	const [tab, setTab] = (0, import_react.useState)("skin");
	const inv = useInventory();
	const [pending, setPending] = (0, import_react.useState)({});
	const items = SHOP_ITEMS.filter((i) => i.category === tab);
	const buy = (item) => {
		setPending((p) => ({
			...p,
			[item.id]: true
		}));
		const id = toast.loading(`Confirma el pago en tu wallet`, { description: item.name });
		payMlc(item.category).then((hash) => {
			recordPurchase(item.id, hash);
			toast.success(`¡${item.name} es tuyo!`, {
				id,
				description: `Pago en ${MLC_TOKEN.symbol} enviado en BNB Smart Chain`,
				action: {
					label: "Ver tx",
					onClick: () => window.open(`https://bscscan.com/tx/${hash}`, "_blank")
				}
			});
		}).catch((e) => toast.error(paymentErrorMessage(e), { id })).finally(() => setPending((p) => ({
			...p,
			[item.id]: false
		})));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col gap-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex gap-2 overflow-x-auto",
				children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => setTab(t.id),
					className: cn("clip-btn flex items-center gap-2 px-4 py-2 text-sm font-bold uppercase tracking-wide transition", tab === t.id ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"),
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(t.icon, { className: "size-4" }), t.label]
				}, t.id))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					"Los pagos de ",
					TABS.find((t) => t.id === tab).label.toLowerCase(),
					" van a",
					" ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `https://bscscan.com/address/${CATEGORY_WALLETS[tab]}`,
						target: "_blank",
						rel: "noreferrer",
						className: "font-mono text-foreground underline-offset-2 hover:underline",
						children: shortAddress(CATEGORY_WALLETS[tab])
					}),
					". Necesitas ",
					MLC_TOKEN.symbol,
					" y un poco de BNB para el gas."
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: cn("grid gap-4", compact ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2 lg:grid-cols-3"),
				children: items.map((item) => {
					const has = owns(inv, item.id);
					const equipped = inv.equipped[item.category] === item.id;
					const Icon = TABS.find((t) => t.id === item.category).icon;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "group relative overflow-hidden rounded-lg border border-border bg-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative flex h-32 items-center justify-center",
							style: { background: `radial-gradient(circle at 50% 60%, ${item.color}aa, ${item.color}22 60%, transparent 80%), linear-gradient(160deg, #1b2236, #0e1220)` },
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, {
									className: "size-14 text-white drop-shadow-[0_4px_12px_rgba(0,0,0,0.6)] transition group-hover:scale-110",
									strokeWidth: 1.5
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: cn("absolute left-3 top-3 rounded border px-2 py-0.5 text-[11px] font-bold uppercase", rarityStyle[item.rarity]),
									children: item.rarity
								}),
								has && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "absolute right-3 top-3 flex items-center gap-1 rounded bg-emerald-500/20 px-2 py-0.5 text-[11px] font-bold uppercase text-emerald-300",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "size-3" }), " Tuyo"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3 p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg leading-tight",
								children: item.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: item.description
							})] }), has ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => equip(item.category, equipped ? void 0 : item.id),
								className: cn("w-full rounded-md px-3 py-2.5 text-sm font-bold uppercase tracking-wide", equipped ? "bg-emerald-500 text-emerald-950" : "bg-secondary text-foreground hover:bg-muted"),
								children: equipped ? "Equipado" : "Equipar"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => buy(item),
								disabled: pending[item.id],
								className: "w-full rounded-md bg-gradient-to-r from-yellow-400 to-amber-500 px-3 py-2.5 text-sm font-extrabold tracking-wide text-black shadow-[0_0_20px_rgba(250,204,21,0.25)] transition hover:brightness-110 active:scale-[0.98] disabled:opacity-70",
								children: pending[item.id] ? "ESPERANDO FIRMA…" : PRICE_LABEL
							})]
						})]
					}, item.id);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MobileWalletHint, {})
		]
	});
}
function MobileWalletHint() {
	const [show, setShow] = (0, import_react.useState)(false);
	const [url, setUrl] = (0, import_react.useState)("");
	(0, import_react.useEffect)(() => {
		setShow(isMobileDevice() && !hasInjectedWallet());
		setUrl(window.location.href);
	}, []);
	if (!show) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-lg border border-accent/40 bg-accent/10 p-4 text-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mb-2 flex items-center gap-2 font-bold text-accent",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Smartphone, { className: "size-4" }), " Paga desde tu wallet en el móvil"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-3 text-muted-foreground",
				children: "Los navegadores móviles no inyectan la wallet. Abre Morles Royale dentro del navegador DApp de tu wallet para conectar y pagar con MLC."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: MOBILE_WALLETS.map((w) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
					href: w.link(url),
					className: "inline-flex items-center gap-1 rounded-md bg-sky-500 px-3 py-2 font-bold text-white",
					children: [
						"Abrir en ",
						w.label,
						" ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "size-3.5" })
					]
				}, w.id))
			})
		]
	});
}
export { Shop, WEAPON_SKINS, cosmeticsFor, equipWeaponSkin, selectCharacter, useInventory };
