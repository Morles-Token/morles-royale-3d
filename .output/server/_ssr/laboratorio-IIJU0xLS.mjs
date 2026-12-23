import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react.mjs";
import { Link } from "../_libs/@tanstack/react-router+[2...].mjs";
import { require_jsx_runtime } from "../_libs/react2.mjs";
import { Activity, Bot, Target } from "../_libs/lucide-react2.mjs";
import { ArrowLeft } from "../_libs/lucide-react3.mjs";
import { Crosshair } from "../_libs/lucide-react8.mjs";
import { cn } from "./router-C2-3Lz-y.mjs";
import { useKeyboardMouse } from "./controls-CBj2rKA-.mjs";
import { WEAPONS } from "./fixtures-BUTWHiAe.mjs";
// node_modules/.nitro/vite/services/ssr/assets/laboratorio-IIJU0xLS.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var defaults = {
	mode: "weapons",
	weaponId: "shotgun",
	targetHp: 200,
	distance: 12,
	obstacle: "none",
	botWeaponId: "ar"
};
function CombatLab() {
	const [settings, setSettings] = (0, import_react.useState)(defaults);
	const [input, setInput] = (0, import_react.useState)(null);
	const [canvasEl, setCanvasEl] = (0, import_react.useState)(null);
	const [events, setEvents] = (0, import_react.useState)([]);
	const [fps, setFps] = (0, import_react.useState)(null);
	const [aiming, setAiming] = (0, import_react.useState)(false);
	const [draftHp, setDraftHp] = (0, import_react.useState)(defaults.targetHp);
	const [draftDistance, setDraftDistance] = (0, import_react.useState)(defaults.distance);
	(0, import_react.useEffect)(() => {
		let disposed = false;
		let instance = null;
		import("./engine-CU3Lu64-.mjs").then(({ Game: GameClass }) => {
			const host = document.getElementById("combat-lab-canvas");
			if (disposed || !host) return;
			instance = new GameClass(host, {
				characterId: "kai",
				training: settings,
				onHud: () => {},
				onDiagnostic: (event) => {
					if (event.type === "fps") setFps(event.data.fps);
					if (event.type !== "fps" || settings.mode === "bots") setEvents((previous) => [...previous.slice(-23), event]);
				}
			});
			setInput(instance.input);
			setCanvasEl(host.querySelector("canvas"));
		});
		return () => {
			disposed = true;
			instance?.dispose();
			setInput(null);
			setCanvasEl(null);
		};
	}, [settings]);
	useKeyboardMouse(input ?? {}, canvasEl, !!input);
	const weapon = WEAPONS.find((item) => item.id === settings.weaponId) ?? WEAPONS[0];
	const latestShot = [...events].reverse().find((event) => event.type === "shot");
	const impacts = latestShot?.type === "shot" ? latestShot.data.impacts : [];
	const selectClass = "h-10 w-full rounded-md border border-border bg-background px-3 text-sm text-foreground";
	const set = (key, value) => {
		setEvents([]);
		setFps(null);
		setAiming(false);
		setSettings((current) => ({
			...current,
			[key]: value
		}));
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "min-h-dvh bg-background text-foreground",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/",
				className: "inline-flex items-center gap-2 text-sm font-semibold text-muted-foreground hover:text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), " Inicio"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "rounded-full border border-primary/40 bg-primary/10 px-3 py-1 text-xs font-bold uppercase tracking-wider text-primary",
				children: "Modo aislado"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
			className: "mx-auto max-w-7xl px-4 pb-8 sm:px-6",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-5",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-bold uppercase tracking-[0.24em] text-primary",
						children: "Entrenamiento y diagnóstico"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "mt-1 font-display text-3xl sm:text-4xl",
						children: "Laboratorio de combate"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 max-w-3xl text-sm text-muted-foreground",
						children: "Escenario independiente. Los cambios de configuración reinician la prueba; dispara con clic o el botón táctil."
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-4 xl:grid-cols-[minmax(0,1fr)_22rem]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "overflow-hidden rounded-xl border border-border bg-card shadow-lg",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						id: "combat-lab-canvas",
						className: "relative h-[54dvh] min-h-80 w-full overflow-hidden bg-slate-950",
						children: input && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "absolute bottom-4 left-1/2 z-10 flex -translate-x-1/2 gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								className: cn("rounded-lg px-5 py-3 font-bold text-white", aiming ? "bg-cyan-600" : "bg-slate-800"),
								"aria-pressed": aiming,
								onClick: () => {
									input.aim = !input.aim;
									setAiming(input.aim);
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "mr-2 inline size-4" }), " Apuntar"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								className: "rounded-lg bg-primary px-5 py-3 font-bold text-primary-foreground",
								onPointerDown: () => input.fire = true,
								onPointerUp: () => input.fire = false,
								onPointerCancel: () => input.fire = false,
								children: "FUEGO"
							})]
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center justify-between gap-2 border-t border-border px-4 py-3 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "PC: clic para disparar · clic derecho para apuntar · WASD" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-mono text-foreground",
							children: ["FPS ", fps ?? "…"]
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "space-y-4",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "mb-3 flex items-center gap-2 font-display text-lg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Target, { className: "size-5 text-primary" }), " Configuración"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: ["Prueba", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: selectClass,
										value: settings.mode,
										onChange: (e) => set("mode", e.target.value),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "weapons",
											children: "Armas y obstáculos"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "bots",
											children: "Comportamiento de bots"
										})]
									})]
								}),
								settings.mode === "weapons" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-xs font-semibold text-muted-foreground",
										children: ["Arma", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											className: selectClass,
											value: settings.weaponId,
											onChange: (e) => set("weaponId", e.target.value),
											children: WEAPONS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: item.id,
												children: item.name
											}, item.id))
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-xs font-semibold text-muted-foreground",
										children: ["Obstáculo", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: selectClass,
											value: settings.obstacle,
											onChange: (e) => set("obstacle", e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "none",
													children: "Sin obstáculo"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "wall",
													children: "Pared sólida"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "door",
													children: "Puerta cerrada"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-xs font-semibold text-muted-foreground",
										children: [
											"Vida del objetivo: ",
											settings.targetHp,
											" HP",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: "mt-2 w-full accent-primary",
												type: "range",
												min: "25",
												max: "500",
												step: "25",
												value: draftHp,
												onChange: (e) => setDraftHp(Number(e.target.value)),
												onPointerUp: () => set("targetHp", draftHp),
												onKeyUp: () => set("targetHp", draftHp)
											})
										]
									})
								] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: ["Arma del bot", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										className: selectClass,
										value: settings.botWeaponId,
										onChange: (e) => set("botWeaponId", e.target.value),
										children: WEAPONS.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: item.id,
											children: item.name
										}, item.id))
									})]
								}),
								settings.mode === "bots" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: ["Cobertura", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										className: selectClass,
										value: settings.obstacle,
										onChange: (e) => set("obstacle", e.target.value),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "none",
												children: "Sin cobertura"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "wall",
												children: "Pared entre ambos"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "door",
												children: "Puerta entre ambos"
											})
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-xs font-semibold text-muted-foreground",
									children: [
										"Distancia: ",
										draftDistance,
										" m",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: "mt-2 w-full accent-primary",
											type: "range",
											min: "5",
											max: "100",
											step: "1",
											value: draftDistance,
											onChange: (e) => setDraftDistance(Number(e.target.value)),
											onPointerUp: () => set("distance", draftDistance),
											onKeyUp: () => set("distance", draftDistance)
										})
									]
								})
							]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-xl border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "mb-3 flex items-center gap-2 font-display text-lg",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Activity, { className: "size-5 text-emerald-400" }), " Lecturas"]
						}), settings.mode === "weapons" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid grid-cols-2 gap-2 text-xs",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
										label: "Daño base",
										value: `${weapon.damage}`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
										label: "Cadencia",
										value: `${weapon.fireRate} /s`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
										label: "Alcance",
										value: `${weapon.range} m`
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
										label: "Dispersión",
										value: weapon.spread.toFixed(3)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
										label: "Retroceso",
										value: weapon.recoil.toFixed(2)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Metric, {
										label: "FPS",
										value: fps === null ? "…" : `${fps}`
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-xs text-muted-foreground",
								children: ["Último disparo: ", latestShot?.type === "shot" ? `${latestShot.data.aimed ? "apuntado" : "cadera"} · ${latestShot.data.hits}/${latestShot.data.pelletCount} impactos · ${latestShot.data.damage.toFixed(1)} daño${latestShot.data.targetHp === void 0 ? "" : ` · ${latestShot.data.targetHp.toFixed(1)} HP restantes`} · ${latestShot.data.distance.toFixed(1)} m` : "sin disparos"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 max-h-28 space-y-1 overflow-auto text-[11px] text-muted-foreground",
								children: impacts.map((impact, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", { children: [
									index + 1,
									". ",
									impact.target,
									" · ",
									impact.damage.toFixed(1),
									" daño",
									impact.remainingHp === void 0 ? "" : ` · ${impact.remainingHp.toFixed(1)} HP`,
									" · ",
									impact.distance.toFixed(1),
									" m · (",
									impact.x.toFixed(2),
									", ",
									impact.y.toFixed(2),
									", ",
									impact.z.toFixed(2),
									")"
								] }, `${index}-${impact.x.toFixed(2)}`))
							})
						] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-h-64 space-y-2 overflow-auto text-xs",
							children: [events.filter((event) => event.type === "bot").slice(-12).reverse().map((event, index) => event.type === "bot" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rounded-md bg-background p-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bot, { className: "mr-1 inline size-3.5 text-primary" }),
									" ",
									event.data.weapon,
									" · ",
									event.data.distance.toFixed(1),
									" m · visión ",
									event.data.visible ? "sí" : "no",
									" · busca ",
									event.data.searching ? "sí" : "no",
									" · bloqueo ",
									event.data.blocked ? "sí" : "no",
									" · hit ",
									event.data.hit ? "sí" : "no",
									" · ",
									event.data.damage,
									" daño · precisión ",
									Math.round(event.data.hitChance * 100),
									"%"
								]
							}, index)), latestShot?.type === "shot" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "rounded-md border border-primary/30 bg-primary/5 p-2",
								children: [
									"Último disparo del jugador: ",
									latestShot.data.aimed ? "apuntado" : "cadera",
									" · ",
									latestShot.data.hits,
									"/",
									latestShot.data.pelletCount,
									" impactos · ",
									latestShot.data.damage.toFixed(1),
									" daño · ",
									latestShot.data.distance.toFixed(1),
									" m"
								]
							})]
						})]
					})]
				})]
			})]
		})]
	});
}
function Metric({ label, value }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "rounded-md bg-background px-3 py-2",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-muted-foreground",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-0.5 font-mono font-bold text-foreground",
			children: value
		})]
	});
}
var SplitComponent = CombatLab;
export { SplitComponent as component };
