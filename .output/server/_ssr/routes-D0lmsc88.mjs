import { Link } from "../_libs/@tanstack/react-router+[2...].mjs";
import { require_jsx_runtime } from "../_libs/react2.mjs";
import { BuildingComplex, Hammer, Snowflake, Sun } from "../_libs/lucide-react4.mjs";
import { Car, Smartphone, Wallet } from "../_libs/lucide-react5.mjs";
import { Crosshair } from "../_libs/lucide-react8.mjs";
import { Play } from "../_libs/lucide-react10.mjs";
import { CHARACTERS, ISLANDS, MLC_TOKEN } from "./fixtures-BUTWHiAe.mjs";
import { WalletButton } from "./wallet-button-ssBVPLvo.mjs";
// node_modules/.nitro/vite/services/ssr/assets/routes-D0lmsc88.js
var import_jsx_runtime = require_jsx_runtime();
var img = (file, w) => `/.netlify/images?url=/img/${file}&w=${w}&fm=webp`;
var ISLAND_ART = [
	{
		id: "snow",
		file: "snow.png",
		icon: Snowflake,
		copy: "Nieve que cae, luz fría y cabañas de madera entre pinos."
	},
	{
		id: "desert",
		file: "desert.png",
		icon: Sun,
		copy: "Dunas rojas, sol abrasador y casas de adobe destruibles."
	},
	{
		id: "urban",
		file: "urban.png",
		icon: BuildingComplex,
		copy: "Rascacielos de neón que se derrumban bajo tu fuego."
	}
];
var FEATURES = [
	{
		icon: Crosshair,
		title: "Cámara TPS cercana",
		text: "Vista sobre el hombro, retroceso real en cada disparo y reacción de impacto en el enemigo."
	},
	{
		icon: Car,
		title: "Jeeps conducibles",
		text: "Sube a un 4x4, cruza los puentes entre islas y atropella rivales."
	},
	{
		icon: Hammer,
		title: "Todo se rompe",
		text: "Casas y edificios que pierden integridad y se desploman en escombros."
	},
	{
		icon: Smartphone,
		title: "Hecho para Android",
		text: "Joystick táctil, botón de fuego con apuntado y diseño adaptable."
	}
];
function Home() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-dvh",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("header", {
				className: "absolute inset-x-0 top-0 z-20",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto flex max-w-content items-center justify-between px-4 py-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "font-display text-xl tracking-wide",
						children: [
							"MORLES ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-primary",
								children: "ROYALE"
							}),
							" ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-accent",
								children: "3D"
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
						className: "flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
							to: "/tienda",
							className: "hidden px-3 py-2 text-sm font-bold text-foreground/80 hover:text-foreground sm:block",
							children: "Tienda"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletButton, {})]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "relative flex min-h-[92dvh] items-end overflow-hidden",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
						src: img("hero.png", 1600),
						srcSet: `${img("hero.png", 800)} 800w, ${img("hero.png", 1600)} 1600w`,
						sizes: "100vw",
						alt: "El escuadrón Morles en la playa con un jeep y las islas de nieve, desierto y ciudad al fondo",
						className: "absolute inset-0 h-full w-full object-cover"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "absolute inset-0 bg-gradient-to-t from-background via-background/40 to-background/10" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative mx-auto w-full max-w-content px-4 pb-14",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mb-3 inline-block bg-primary px-3 py-1 text-xs font-extrabold uppercase tracking-[0.25em] text-primary-foreground",
								children: "Nueva temporada · 3 islas"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
								className: "font-display text-5xl leading-[0.95] md:text-8xl",
								children: [
									"MORLES",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
									"ROYALE ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-accent",
										children: "3D"
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-4 max-w-xl text-lg text-foreground/85 md:text-xl",
								children: [
									"Battle royale en tu navegador. Elige entre ",
									CHARACTERS.length,
									" ",
									"héroes, conduce jeeps entre islas de nieve, desierto y ciudad, recoge armas y botiquines del suelo y derriba edificios. Sin registro: entra y juega."
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-7 flex flex-wrap gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/jugar",
									className: "clip-btn inline-flex items-center gap-2 bg-gradient-to-r from-orange-500 to-amber-400 px-8 py-4 font-display text-xl text-black shadow-[0_0_40px_rgba(255,120,0,0.4)] transition hover:brightness-110",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-5 fill-black" }), " JUGAR GRATIS"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
									to: "/tienda",
									className: "clip-btn inline-flex items-center gap-2 bg-secondary/90 px-6 py-4 font-display text-lg",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Wallet, { className: "size-5" }), " Tienda MLC"]
								})]
							})
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "mx-auto max-w-content px-4 py-16",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 sm:grid-cols-2 lg:grid-cols-4",
					children: FEATURES.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-border bg-card p-5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(f.icon, { className: "mb-3 size-7 text-primary" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-display text-lg",
								children: f.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1 text-sm text-muted-foreground",
								children: f.text
							})
						]
					}, f.title))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-content px-4 pb-16",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-[0.3em] text-primary",
						children: "El mapa crece"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-display text-3xl md:text-5xl",
						children: "Tres islas, tres estaciones"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-2xl text-muted-foreground",
						children: "Al cruzar los puentes cambian el terreno, el cielo, la niebla y la iluminación. Cada isla tiene sus propias casas, vehículos y botín."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-8 grid gap-4 md:grid-cols-3",
						children: ISLAND_ART.map((a) => {
							const isl = ISLANDS.find((i) => i.id === a.id);
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
								className: "group overflow-hidden rounded-lg border border-border bg-card",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "aspect-[4/3] overflow-hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
										src: img(a.file, 720),
										alt: isl.name,
										loading: "lazy",
										className: "h-full w-full object-cover transition duration-500 group-hover:scale-105"
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "p-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h3", {
										className: "flex items-center gap-2 font-display text-xl",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(a.icon, { className: "size-5 text-accent" }),
											" ",
											isl.name
										]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-sm text-muted-foreground",
										children: a.copy
									})]
								})]
							}, a.id);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "border-y border-border bg-card/50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto max-w-content px-4 py-16",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[0.3em] text-primary",
							children: "Nuevos héroes"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "font-display text-3xl md:text-5xl",
							children: "Escuadrón Morles"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-8 grid grid-cols-2 gap-3 md:grid-cols-5",
							children: CHARACTERS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative flex aspect-[3/4] flex-col justify-end overflow-hidden rounded-lg border border-border p-4",
								style: { background: `linear-gradient(to top, #0b0f1a 10%, transparent 70%), linear-gradient(160deg, #${c.shirt.toString(16).padStart(6, "0")}, #${c.accent.toString(16).padStart(6, "0")}40)` },
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold uppercase tracking-widest text-accent",
										children: c.role
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "font-display text-lg leading-tight",
										children: c.name
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-1 text-xs text-foreground/70",
										children: c.bio
									})
								]
							}, c.id))
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "mx-auto max-w-content px-4 py-16 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-display text-3xl md:text-5xl",
						children: [
							"Skins, armas y vehículos por ",
							"15",
							" ",
							MLC_TOKEN.symbol
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mx-auto mt-3 max-w-xl text-muted-foreground",
						children: "Conecta SafePal, Trust Wallet o Binance Web3 Wallet y paga con el token MLC en BNB Smart Chain. Sin cotizaciones, sin pantallas de espera."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/tienda",
						className: "mt-6 inline-block rounded-md bg-gradient-to-r from-yellow-400 to-amber-500 px-8 py-4 font-extrabold text-black",
						children: "Ver la tienda"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "border-t border-border py-8 text-center text-sm text-muted-foreground",
				children: [
					"© ",
					(/* @__PURE__ */ new Date()).getFullYear(),
					" Morles Royale 3D · Juego gratuito y público"
				]
			})
		]
	});
}
export { Home as component };
