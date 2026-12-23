import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react.mjs";
import { Link } from "../_libs/@tanstack/react-router+[2...].mjs";
import { require_jsx_runtime } from "../_libs/react2.mjs";
import { ArrowLeft } from "../_libs/lucide-react3.mjs";
import { ChevronLeft, ChevronRight, Navigation, Plus, RotateCw, Settings2, ShoppingCart, X } from "../_libs/lucide-react7.mjs";
import { Crosshair } from "../_libs/lucide-react8.mjs";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { cn } from "./router-CAHNo0rg.mjs";
import { Compass, HudEditor, TopCounters, TouchControls, VitalsBar, WeaponPanel, unlockAudio, useKeyboardMouse } from "./controls-mmS5zyHK.mjs";
import { CHARACTERS, ISLANDS, WEAPONS } from "./fixtures-BUTWHiAe.mjs";
import { isDebugFpsEnabled } from "./combat-diagnostics-CR8qb5kN.mjs";
import { WalletButton } from "./wallet-button-ssBVPLvo.mjs";
import { Shop, WEAPON_SKINS, cosmeticsFor, equipWeaponSkin, selectCharacter, useInventory } from "./shop-CMjFUGFn.mjs";
// node_modules/.nitro/vite/services/ssr/assets/jugar-VYEvCGYY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** Small rotating 3D preview of a character, cycling idle → walk → run. */
function CharacterPreview({ characterId, shirt }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		let raf = 0;
		let cleanup = () => {};
		let cancelled = false;
		(async () => {
			const THREE = await import("../_libs/three.mjs").then((n) => n.three_module_exports);
			const { Humanoid } = await import("./humanoid-vZ9bgKG_.mjs");
			const el = ref.current;
			if (!el || cancelled) return;
			const renderer = new THREE.WebGLRenderer({
				antialias: true,
				alpha: true
			});
			renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
			renderer.setSize(el.clientWidth, el.clientHeight);
			renderer.outputColorSpace = THREE.SRGBColorSpace;
			renderer.toneMapping = THREE.NeutralToneMapping;
			renderer.toneMappingExposure = 1.05;
			el.appendChild(renderer.domElement);
			const scene = new THREE.Scene();
			const cam = new THREE.PerspectiveCamera(35, el.clientWidth / el.clientHeight, .1, 50);
			cam.position.set(0, 1.4, 5);
			cam.lookAt(0, 1, 0);
			scene.add(new THREE.HemisphereLight(16777215, 3359061, 1.6));
			const key = new THREE.DirectionalLight(16761994, 2.5);
			key.position.set(3, 4, 4);
			const rim = new THREE.DirectionalLight(6333946, 2);
			rim.position.set(-3, 2, -3);
			scene.add(key, rim);
			const base = CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0];
			const skin = Math.max(0, CHARACTERS.findIndex((c) => c.id === base.id)) % 4;
			const h = new Humanoid(shirt ? {
				...base,
				shirt
			} : base, 3355443, skin);
			scene.add(h.root);
			const disc = new THREE.Mesh(new THREE.CylinderGeometry(1, 1.1, .1, 40), new THREE.MeshStandardMaterial({
				color: 16738816,
				emissive: 8007168
			}));
			disc.position.y = -.05;
			scene.add(disc);
			const timer = new THREE.Timer();
			let t = 0;
			const loop = () => {
				raf = requestAnimationFrame(loop);
				timer.update();
				const dt = timer.getDelta();
				t += dt;
				const phase = Math.floor(t / 2.5) % 4;
				h.state = phase === 1 ? "walk" : phase === 2 ? "run" : "idle";
				h.aiming = phase === 3;
				if (phase === 3 && Math.floor(t * 4) !== Math.floor((t - dt) * 4)) h.recoil(1);
				h.root.rotation.y = phase === 3 ? .4 : t * .6;
				h.update(dt, 1);
				renderer.render(scene, cam);
			};
			loop();
			cleanup = () => {
				cancelAnimationFrame(raf);
				renderer.dispose();
				renderer.domElement.remove();
			};
		})();
		return () => {
			cancelled = true;
			cleanup();
		};
	}, [characterId, shirt]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		ref,
		className: "h-full w-full"
	});
}
function Sheet({ ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		"data-slot": "sheet",
		...props
	});
}
function SheetPortal({ ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogPortal, {
		"data-slot": "sheet-portal",
		...props
	});
}
function SheetOverlay({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, {
		"data-slot": "sheet-overlay",
		className: cn("fixed inset-0 z-50 bg-black/50 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0", className),
		...props
	});
}
function SheetContent({ className, children, side = "right", showCloseButton = true, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetOverlay, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
		"data-slot": "sheet-content",
		className: cn("fixed z-50 flex flex-col gap-4 bg-background shadow-lg transition ease-in-out data-[state=closed]:animate-out data-[state=closed]:duration-300 data-[state=open]:animate-in data-[state=open]:duration-500", side === "right" && "inset-y-0 right-0 h-full w-3/4 border-l data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right sm:max-w-sm", side === "left" && "inset-y-0 left-0 h-full w-3/4 border-r data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left sm:max-w-sm", side === "top" && "inset-x-0 top-0 h-auto border-b data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top", side === "bottom" && "inset-x-0 bottom-0 h-auto border-t data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom", className),
		...props,
		children: [children, showCloseButton && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogClose, {
			className: "absolute top-4 right-4 rounded-xs opacity-70 ring-offset-background transition-opacity hover:opacity-100 focus:ring-2 focus:ring-ring focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none data-[state=open]:bg-secondary",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "sr-only",
				children: "Close"
			})]
		})]
	})] });
}
function SheetHeader({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"data-slot": "sheet-header",
		className: cn("flex flex-col gap-1.5 p-4", className),
		...props
	});
}
function SheetTitle({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
		"data-slot": "sheet-title",
		className: cn("font-semibold text-foreground", className),
		...props
	});
}
function SheetDescription({ className, ...props }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
		"data-slot": "sheet-description",
		className: cn("text-sm text-muted-foreground", className),
		...props
	});
}
function PlayPage() {
	const inv = useInventory();
	const debugFps = typeof window !== "undefined" && isDebugFpsEnabled(window.location.search);
	const [started, setStarted] = (0, import_react.useState)(false);
	const [round, setRound] = (0, import_react.useState)(0);
	if (!started) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lobby, {
		characterId: inv.character,
		onStart: () => {
			enterLandscape();
			setStarted(true);
		}
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Match, {
		characterId: inv.character,
		debugFps,
		onRestart: () => setRound((r) => r + 1),
		onLobby: () => setStarted(false)
	}, round);
}
/**
* On touch devices, go fullscreen and lock to landscape (Android Chrome only
* allows the lock while fullscreen). Browsers that refuse just keep the page as is.
*/
function enterLandscape() {
	if (!matchMedia("(pointer: coarse)").matches) return;
	const orientation = screen.orientation;
	document.documentElement.requestFullscreen?.({ navigationUI: "hide" }).then(() => orientation.lock?.("landscape")).catch(() => {});
}
function Lobby({ characterId, onStart }) {
	const inv = useInventory();
	const sel = CHARACTERS.find((c) => c.id === characterId) ?? CHARACTERS[0];
	const [shopOpen, setShopOpen] = (0, import_react.useState)(false);
	const [hudEditorOpen, setHudEditorOpen] = (0, import_react.useState)(false);
	const idx = Math.max(0, CHARACTERS.findIndex((c) => c.id === characterId));
	const touchX = (0, import_react.useRef)(null);
	const stepHero = (dir) => {
		const next = CHARACTERS[(idx + dir + CHARACTERS.length) % CHARACTERS.length];
		selectCharacter(next.id);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative min-h-dvh overflow-x-hidden overflow-y-auto bg-[radial-gradient(ellipse_at_top,#2b1a3d,#0b0f1a_70%)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mx-auto flex min-h-dvh max-w-6xl flex-col px-4 py-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex items-center justify-between gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "flex items-center gap-2 text-sm font-bold text-muted-foreground hover:text-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "size-4" }), " Inicio"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setHudEditorOpen(true),
								className: "clip-btn flex items-center gap-2 bg-secondary px-4 py-2 text-sm font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Settings2, { className: "size-4" }), " Editar controles"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => setShopOpen(true),
								className: "clip-btn flex items-center gap-2 bg-secondary px-4 py-2 text-sm font-bold",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "size-4" }), " Tienda"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletButton, {})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-1 flex-col items-center justify-center gap-4 py-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "text-center",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-xs font-bold uppercase tracking-[0.3em] text-primary",
									children: "Elige tu héroe"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
									className: "font-display text-3xl md:text-5xl",
									children: "Escuadrón Morles"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-2 flex flex-wrap items-center justify-center gap-x-3 gap-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-full bg-primary/15 px-3 py-0.5 text-xs font-bold uppercase tracking-widest text-primary",
										children: sel.role
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "font-display text-2xl",
										children: sel.name
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "mx-auto mt-1 max-w-md text-sm text-muted-foreground",
									children: sel.bio
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "relative w-full max-w-md",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "relative h-[46vh] min-h-72 w-full select-none touch-pan-y md:h-[58vh]",
								onTouchStart: (e) => {
									touchX.current = e.touches[0]?.clientX ?? null;
								},
								onTouchEnd: (e) => {
									const from = touchX.current;
									touchX.current = null;
									if (from == null) return;
									const dx = (e.changedTouches[0]?.clientX ?? from) - from;
									if (Math.abs(dx) > 40) stepHero(dx < 0 ? 1 : -1);
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => stepHero(-1),
										"aria-label": "Héroe anterior",
										className: "absolute left-1 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-white/15 bg-black/40 p-2.5 text-white/80 backdrop-blur transition hover:scale-110 hover:text-white sm:flex",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "size-6" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
										onClick: () => stepHero(1),
										"aria-label": "Héroe siguiente",
										className: "absolute right-1 top-1/2 z-10 hidden -translate-y-1/2 rounded-full border border-white/15 bg-black/40 p-2.5 text-white/80 backdrop-blur transition hover:scale-110 hover:text-white sm:flex",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "size-6" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CharacterPreview, {
										characterId: sel.id,
										shirt: cosmeticsFor(inv).shirt
									}, sel.id)
								]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mt-2 flex items-center justify-center gap-2",
								children: CHARACTERS.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: () => selectCharacter(c.id),
									"aria-label": c.name,
									className: cn("h-2.5 rounded-full transition-all", c.id === sel.id ? "w-6 bg-primary" : "w-2.5 bg-white/25 hover:bg-white/50")
								}, c.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
							"aria-label": "Skins de armas",
							className: "w-full max-w-md rounded-xl border border-white/10 bg-black/30 p-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-2 flex items-center justify-between",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "font-display text-lg",
									children: "Armería · Skins"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground",
									children: "Se guarda en este dispositivo"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid grid-cols-2 gap-2 sm:grid-cols-3",
								children: WEAPONS.map((weapon) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "grid gap-1 text-xs text-muted-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: weapon.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										"aria-label": `Skin de ${weapon.name}`,
										value: inv.weaponSkins?.[weapon.id] ?? "morles-void",
										onChange: (event) => equipWeaponSkin(weapon.id, event.target.value),
										className: "min-w-0 rounded-md border border-white/15 bg-slate-950 px-2 py-2 text-sm text-white",
										children: WEAPON_SKINS.map((skin) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: skin.id,
											children: skin.name
										}, skin.id))
									})]
								}, weapon.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "w-full max-w-md",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => {
									unlockAudio();
									onStart();
								},
								className: "clip-btn w-full bg-gradient-to-r from-orange-500 to-amber-400 py-4 font-display text-2xl text-black shadow-[0_0_40px_rgba(255,120,0,0.35)] transition hover:brightness-110 active:scale-[0.99]",
								children: "¡JUGAR!"
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid w-full max-w-md grid-cols-3 gap-2 text-center text-xs",
							children: ISLANDS.slice(1).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-md border border-border bg-card/70 p-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mx-auto mb-1 size-3 rounded-full",
									style: { background: `#${i.ground.toString(16).padStart(6, "0")}` }
								}), i.name]
							}, i.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "max-w-md text-center text-xs text-muted-foreground",
							children: [
								"PC: WASD mover · Shift correr · Ctrl/C agacharse · Z echarse · Clic disparar · Clic derecho apuntar · E abrir puertas o subir/bajar del jeep · H botiquín · Espacio saltar",
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
								"Android (en horizontal): joystick izquierdo · arrastra a la derecha para mirar · FUEGO · ✚ botiquín"
							]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShopSheet, {
				open: shopOpen,
				onOpenChange: setShopOpen
			}),
			hudEditorOpen && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudEditor, { onClose: () => setHudEditorOpen(false) })
		]
	});
}
function ShopSheet({ open, onOpenChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetContent, {
			side: "right",
			className: "w-full overflow-y-auto sm:max-w-2xl",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, {
					className: "font-display text-2xl",
					children: "Tienda Morles"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: "Pago con MLC en BNB Smart Chain. Tu partida sigue mientras firmas." }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(WalletButton, { className: "mt-2 self-start" })
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "px-4 pb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shop, { compact: true })
			})]
		})
	});
}
function Match({ characterId, debugFps, onRestart, onLobby }) {
	const inv = useInventory();
	const mount = (0, import_react.useRef)(null);
	const game = (0, import_react.useRef)(null);
	const [input, setInput] = (0, import_react.useState)(null);
	const [hud, setHud] = (0, import_react.useState)(null);
	const [debugMetrics, setDebugMetrics] = (0, import_react.useState)(null);
	const [feed, setFeed] = (0, import_react.useState)([]);
	const [hitKey, setHitKey] = (0, import_react.useState)(0);
	const [dmgKey, setDmgKey] = (0, import_react.useState)(0);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [shopOpen, setShopOpen] = (0, import_react.useState)(false);
	const [touch] = (0, import_react.useState)(() => typeof window !== "undefined" && matchMedia("(pointer: coarse)").matches);
	const [canvasEl, setCanvasEl] = (0, import_react.useState)(null);
	const push = (0, import_react.useCallback)((text, kind) => {
		const id = Math.random();
		setFeed((f) => [...f.slice(-3), {
			id,
			text,
			kind
		}]);
		setTimeout(() => setFeed((f) => f.filter((x) => x.id !== id)), 3500);
	}, []);
	(0, import_react.useEffect)(() => {
		let disposed = false;
		import("./engine-VN51oiJl.mjs").then(({ Game }) => {
			if (disposed || !mount.current) return;
			const g = new Game(mount.current, {
				characterId,
				cosmetics: cosmeticsFor(inv),
				debugFps,
				onDiagnostic: debugFps ? (event) => {
					if (event.type === "fps") setDebugMetrics(event.data);
				} : void 0,
				onHud: setHud,
				onEvent: (e) => {
					if (e.type === "hit") setHitKey((k) => k + 1);
					else if (e.type === "heal" && e.text) push(e.text, "heal");
					else if (e.type === "damage") setDmgKey((k) => k + 1);
					else if (e.type === "biome" && e.text) {
						setBanner(e.text);
						setTimeout(() => setBanner(null), 2500);
					} else if (e.text) push(e.text, e.type);
				}
			});
			game.current = g;
			setInput(g.input);
			setCanvasEl(mount.current.querySelector("canvas"));
		});
		return () => {
			disposed = true;
			game.current?.dispose();
			game.current = null;
		};
	}, [characterId, push]);
	useKeyboardMouse(input ?? {}, canvasEl, !!input && !touch);
	(0, import_react.useEffect)(() => {
		if (hud?.over) document.exitPointerLock?.();
	}, [hud?.over]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "game-root bg-black",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: mount,
				className: "absolute inset-0"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute left-1/2 top-1/2 z-20 -translate-x-1/2 -translate-y-1/2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, {
					className: cn("size-7 text-white drop-shadow", hud?.reloading && "animate-spin opacity-50"),
					strokeWidth: 1.5
				})
			}),
			hitKey > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {
				className: "pointer-events-none absolute left-1/2 top-1/2 z-20 size-10 text-red-500",
				strokeWidth: 3,
				style: { animation: "hitmarker 0.25s ease-out forwards" }
			}, hitKey),
			dmgKey > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-0 z-20",
				style: {
					background: "radial-gradient(ellipse at center, transparent 50%, rgba(220,0,0,0.55))",
					animation: "damage-vignette 0.5s ease-out forwards"
				}
			}, dmgKey),
			hud && !hud.over && hud.hostageDist > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute left-1/2 top-[16%] z-30 -translate-x-1/2 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto mb-1 w-fit rounded-full border border-emerald-400/60 bg-black/60 px-3 py-1.5",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Navigation, {
							className: "mx-auto size-6 text-emerald-300 drop-shadow",
							style: { transform: `rotate(${hud.hostageAngle}rad)` }
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs font-bold text-emerald-300 drop-shadow",
						children: [
							"Rehén · ",
							Math.round(hud.hostageDist),
							" m"
						]
					}),
					hud.nearHostage && !hud.rescuing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-1 rounded bg-black/70 px-2 py-1 text-xs font-bold text-white",
						children: [
							"Mantén ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
								className: "rounded bg-white px-1 text-black",
								children: "E"
							}),
							" ",
							"para rescatar"
						]
					}),
					hud.rescuing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mx-auto mt-1 h-1.5 w-32 overflow-hidden rounded-full bg-black/60",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full bg-emerald-400",
							style: { width: `${Math.round(hud.rescueProgress * 100)}%` }
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-x-0 top-0 z-30 p-3",
				style: { paddingTop: "max(0.75rem, env(safe-area-inset-top))" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-start justify-between gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimap, { hud }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-1 flex-col items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Compass, { yaw: hud?.yaw ?? 0 }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TopCounters, {
									alive: hud?.alive,
									kills: hud?.kills
								}),
								debugFps && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
									icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-[10px]",
										children: "FPS"
									}),
									label: `${debugMetrics?.fps ?? "…"}`,
									title: "Fotogramas por segundo"
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col items-end gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "pointer-events-auto flex items-center gap-1.5",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									onClick: () => {
										document.exitPointerLock?.();
										setShopOpen(true);
									},
									className: "flex items-center gap-1.5 rounded-md border border-amber-300/40 bg-black/60 px-3 py-2 text-xs font-extrabold text-amber-300 backdrop-blur-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "size-4" }), " TIENDA"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									onClick: onLobby,
									className: "rounded-md border border-white/15 bg-black/60 px-3 py-2 text-xs font-bold text-white backdrop-blur-sm",
									children: "Salir"
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(WeaponPanel, {
								hud,
								input
							})]
						})
					]
				})
			}),
			debugFps && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute left-3 top-20 z-30 max-w-[min(22rem,65vw)] rounded-md border border-cyan-300/25 bg-slate-950/80 px-3 py-2 font-mono text-[10px] leading-relaxed text-cyan-100 shadow-lg",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Fotograma: ",
						debugMetrics?.frameMsMean ?? "…",
						" ms media ·",
						" ",
						debugMetrics?.frameMsP95 ?? "…",
						" ms p95 / 5 s"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Draw calls: ",
						debugMetrics?.drawCalls ?? "…",
						" · Triángulos:",
						" ",
						debugMetrics?.triangles?.toLocaleString() ?? "…"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Texturas: ",
						debugMetrics?.textureCount ?? "…",
						" · aprox.",
						" ",
						debugMetrics?.textureMemoryMiB ?? "…",
						" MiB (RGBA)"
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
						"Bots activos: ",
						debugMetrics?.activeBots ?? "…",
						" · raycasts visión:",
						" ",
						debugMetrics?.visionRaycasts ?? "…",
						" / 5 s"
					] })
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute right-3 top-28 z-30 flex flex-col items-end gap-1",
				children: feed.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("rounded bg-black/60 px-3 py-1 text-sm font-bold", f.kind === "kill" ? "text-red-300" : f.kind === "pickup" || f.kind === "heal" ? "text-emerald-300" : "text-white"),
					children: f.text
				}, f.id))
			}),
			banner && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-x-0 top-[22%] z-30 text-center",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-xs font-bold uppercase tracking-[0.4em] text-white/70",
					children: "Entrando a"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-4xl text-white drop-shadow-[0_3px_10px_rgba(0,0,0,0.7)] md:text-6xl",
					children: banner
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute bottom-3 left-1/2 z-30 -translate-x-1/2",
				style: { paddingBottom: "env(safe-area-inset-bottom)" },
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VitalsBar, { hud })
			}),
			touch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateHint, {}),
			!touch && hud && !hud.inVehicle && (hud.canEnter || hud.nearDoor || hud.nearHostage) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute bottom-24 left-1/2 z-30 -translate-x-1/2 rounded-md bg-black/60 px-4 py-2 text-sm font-bold text-white",
				children: hud.nearHostage ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Mantén ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
						className: "rounded bg-white px-1.5 text-black",
						children: "E"
					}),
					" ",
					"para rescatar al rehén"
				] }) : hud.nearDoor ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Pulsa ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
						className: "rounded bg-white px-1.5 text-black",
						children: "E"
					}),
					" ",
					"para abrir la puerta"
				] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
					"Pulsa ",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
						className: "rounded bg-white px-1.5 text-black",
						children: "E"
					}),
					" ",
					"para subir al jeep"
				] })
			}),
			touch && input && !hud?.over && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TouchControls, {
				input,
				canEnter: !!hud?.canEnter,
				inVehicle: !!hud?.inVehicle,
				nearDoor: !!hud?.nearDoor,
				crouching: !!hud?.crouching,
				prone: !!hud?.prone,
				nearHostage: !!hud?.nearHostage,
				rescuing: !!hud?.rescuing,
				rescueProgress: hud?.rescueProgress ?? 0,
				medkits: hud?.medkits ?? 0,
				healing: hud?.healing ?? 0,
				weapons: [hud?.primaryWeapon ?? hud?.weapon ?? "Pistola", hud?.secondaryWeapon ?? null],
				activeWeapon: hud?.activeWeapon ?? 0
			}),
			!touch && !hud?.over && input && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pointer-events-none absolute bottom-3 left-3 z-30 text-xs text-white/60",
				children: "Haz clic para controlar la cámara · Ctrl/C agacharse · Z echarse · Esc liberar"
			}),
			hud?.over && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0 z-40 flex items-center justify-center bg-black/60 p-6 backdrop-blur-sm",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "w-full max-w-md text-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: cn("font-display text-5xl md:text-7xl", hud.over === "win" ? "text-amber-300" : "text-red-400"),
							children: hud.over === "win" ? "MISIÓN CUMPLIDA" : "ELIMINADO"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "mt-2 text-lg text-white/80",
							children: [
								hud.kills,
								" bajas ·",
								" ",
								hud.over === "win" ? "Rehén extraído" : `Quedaban ${hud.alive} jugadores`
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: onRestart,
								className: "clip-btn bg-gradient-to-r from-orange-500 to-amber-400 px-8 py-3 font-display text-lg text-black",
								children: "Jugar de nuevo"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setShopOpen(true),
								className: "clip-btn bg-secondary px-8 py-3 font-display text-lg",
								children: "Tienda"
							})]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShopSheet, {
				open: shopOpen,
				onOpenChange: setShopOpen
			})
		]
	});
}
/** Android: suggests landscape while the phone is held upright. Dismissible, never blocks play. */
function RotateHint() {
	const [portrait, setPortrait] = (0, import_react.useState)(false);
	const [dismissed, setDismissed] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const mq = matchMedia("(orientation: portrait)");
		const sync = () => setPortrait(mq.matches);
		sync();
		mq.addEventListener("change", sync);
		return () => mq.removeEventListener("change", sync);
	}, []);
	if (!portrait || dismissed) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
		onClick: () => setDismissed(true),
		className: "absolute inset-x-4 top-1/3 z-40 flex items-center gap-3 rounded-lg bg-black/75 p-4 text-left text-sm text-white",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCw, { className: "size-8 shrink-0 text-primary motion-safe:animate-spin motion-safe:[animation-duration:3s]" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block font-display text-base",
			children: "Gira tu teléfono"
		}), "Se juega mejor en horizontal. Toca para cerrar."] })]
	});
}
function Pill({ icon, label, title }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-1.5 rounded-md bg-black/55 px-3 py-1.5 text-sm font-bold text-white",
		title,
		children: [icon, label]
	});
}
var MAP = {
	minX: -820,
	maxX: 860,
	minZ: -660,
	maxZ: 920
};
function Minimap({ hud }) {
	const size = 104;
	const sx = (x) => (x - MAP.minX) / (MAP.maxX - MAP.minX) * size;
	const sz = (z) => (z - MAP.minZ) / (MAP.maxZ - MAP.minZ) * size;
	const scale = size / (MAP.maxX - MAP.minX);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
				width: size,
				height: size,
				className: "rounded-lg border-2 border-black/60 bg-slate-900/80 ring-1 ring-white/25",
				style: { transform: "scaleX(-1)" },
				children: [
					ISLANDS.slice(1).map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("line", {
						x1: sx(0),
						y1: sz(0),
						x2: sx(i.center[0]),
						y2: sz(i.center[1]),
						stroke: "#8b5a2b",
						strokeWidth: 2
					}, i.id)),
					ISLANDS.map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
						cx: sx(i.center[0]),
						cy: sz(i.center[1]),
						r: i.radius * scale,
						fill: `#${i.ground.toString(16).padStart(6, "0")}`,
						opacity: .9
					}, i.id)),
					hud && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("g", {
						transform: `translate(${sx(hud.x)} ${sz(hud.z)}) rotate(${-hud.yaw * 180 / Math.PI + 180})`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
							d: "M0 -6 L4 4 L0 2 L-4 4 Z",
							fill: "#ff6a00",
							stroke: "white",
							strokeWidth: 1
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "absolute -left-1 -top-1 rounded bg-black/85 px-1.5 py-0.5 text-[10px] font-black leading-none text-white",
				children: "N"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "mt-1 block rounded bg-black/60 px-2 py-0.5 text-center text-[11px] font-bold text-white",
				children: hud?.biome ?? "…"
			})
		]
	});
}
export { PlayPage as component };
