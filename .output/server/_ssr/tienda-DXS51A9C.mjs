import { Link } from "../_libs/@tanstack/react-router+[2...].mjs";
import { require_jsx_runtime } from "../_libs/react2.mjs";
import { ArrowLeft } from "../_libs/lucide-react3.mjs";
import { Play } from "../_libs/lucide-react10.mjs";
import { MLC_TOKEN } from "./fixtures-BUTWHiAe.mjs";
import { WalletButton } from "./wallet-button-ssBVPLvo.mjs";
import { Shop } from "./shop-CMjFUGFn.mjs";
// node_modules/.nitro/vite/services/ssr/assets/tienda-DXS51A9C.js
var import_jsx_runtime = require_jsx_runtime();
function StorePage() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-dvh bg-[radial-gradient(ellipse_at_top,#3a2410,#0b0f1a_60%)]",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mx-auto max-w-content px-4 py-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), " Inicio"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletButton, {})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-8 mt-10 flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-xs font-bold uppercase tracking-[0.3em] text-accent",
							children: "Tienda Morles"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
							className: "font-display text-4xl md:text-6xl",
							children: "Equípate para ganar"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 max-w-xl text-muted-foreground",
							children: [
								"Cada objeto cuesta ",
								"15",
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
									href: MLC_TOKEN.bscscan,
									target: "_blank",
									rel: "noreferrer",
									className: "font-bold text-accent hover:underline",
									children: MLC_TOKEN.symbol
								}),
								" ",
								"y se debita directamente de tu wallet en BNB Smart Chain. Lo que compres se equipa al instante en tu próxima partida."
							]
						})
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/jugar",
						className: "clip-btn inline-flex items-center gap-2 self-start bg-primary px-6 py-3 font-display text-primary-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: "size-4 fill-current" }), " Jugar"]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shop, {})
			]
		})
	});
}
export { StorePage as component };
