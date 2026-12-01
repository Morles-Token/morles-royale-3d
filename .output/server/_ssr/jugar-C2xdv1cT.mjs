import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react.mjs";
import { Link } from "../_libs/@tanstack/react-router+[2...].mjs";
import { require_jsx_runtime } from "../_libs/react2.mjs";
import { ArrowLeft } from "../_libs/lucide-react2.mjs";
import { Car, Crosshair } from "../_libs/lucide-react4.mjs";
import { ChevronLeft, ChevronRight, Cross, Heart, Navigation, Plus, RotateCw, Settings2, ShoppingCart, Skull, Users, X } from "../_libs/lucide-react5.mjs";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogOverlay, DialogPortal, DialogTitle } from "../_libs/@radix-ui/react-dialog+[...].mjs";
import { __exportAll, cn } from "./router-DDEa5rha.mjs";
import { CHARACTERS, ISLANDS, WalletButton } from "./wallet-button-C7m57R5p.mjs";
import { Shop, cosmeticsFor, selectCharacter, useInventory } from "./shop-B5QivhLv.mjs";
// node_modules/.nitro/vite/services/ssr/assets/jugar-C2xdv1cT.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var ctx = null;
var master = null;
/** Call from any user gesture; safe to call repeatedly. */
function unlockAudio() {
	if (typeof window === "undefined") return;
	const AC = window.AudioContext ?? window.webkitAudioContext;
	if (!AC) return;
	if (!ctx) {
		ctx = new AC();
		const limiter = ctx.createDynamicsCompressor();
		limiter.threshold.value = -18;
		limiter.knee.value = 12;
		limiter.ratio.value = 6;
		limiter.attack.value = .003;
		limiter.release.value = .18;
		master = ctx.createGain();
		master.gain.value = .9;
		master.connect(limiter);
		limiter.connect(ctx.destination);
	}
	if (ctx.state === "suspended") ctx.resume();
}
var noise = null;
function noiseBuffer(c) {
	if (!noise) {
		const len = Math.floor(c.sampleRate * 1.2);
		noise = c.createBuffer(1, len, c.sampleRate);
		const data = noise.getChannelData(0);
		for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
	}
	return noise;
}
function blip(freq, duration, type, volume, slideTo = freq) {
	const c = ctx;
	if (!c || !master) return;
	const at = c.currentTime;
	const osc = c.createOscillator();
	const g = c.createGain();
	osc.type = type;
	osc.frequency.setValueAtTime(freq, at);
	osc.frequency.exponentialRampToValueAtTime(Math.max(30, slideTo), at + duration);
	g.gain.setValueAtTime(volume, at);
	g.gain.exponentialRampToValueAtTime(.001, at + duration);
	osc.connect(g);
	g.connect(master);
	osc.start(at);
	osc.stop(at + duration + .03);
}
function thump(c, at, volume, duration) {
	if (!master) return;
	const osc = c.createOscillator();
	const g = c.createGain();
	osc.type = "sine";
	osc.frequency.setValueAtTime(115, at);
	osc.frequency.exponentialRampToValueAtTime(38, at + duration * .9);
	g.gain.setValueAtTime(volume, at);
	g.gain.exponentialRampToValueAtTime(.001, at + duration);
	osc.connect(g);
	g.connect(master);
	osc.start(at);
	osc.stop(at + duration + .05);
}
function whoosh(c, at, profile, volume, lowpassScale = 1) {
	if (!master) return;
	const src = c.createBufferSource();
	src.buffer = noiseBuffer(c);
	src.playbackRate.value = .9 + Math.random() * .2;
	const filter = c.createBiquadFilter();
	filter.type = "lowpass";
	filter.frequency.setValueAtTime(profile.lowpass * lowpassScale, at);
	filter.frequency.exponentialRampToValueAtTime(Math.max(80, profile.lowpass * lowpassScale * .35), at + profile.duration);
	filter.Q.value = .7;
	const env = c.createGain();
	env.gain.setValueAtTime(volume, at);
	env.gain.exponentialRampToValueAtTime(.0015, at + profile.duration);
	src.connect(filter).connect(env).connect(master);
	src.start(at);
	src.stop(at + profile.duration + .05);
}
var GUNS = {
	pistol: {
		duration: .11,
		lowpass: 2200,
		gain: .55,
		boom: .15,
		echo: 0
	},
	smg: {
		duration: .07,
		lowpass: 1700,
		gain: .4,
		boom: .1,
		echo: 0
	},
	ar: {
		duration: .13,
		lowpass: 1400,
		gain: .5,
		boom: .2,
		echo: 0
	},
	shotgun: {
		duration: .26,
		lowpass: 900,
		gain: .62,
		boom: .35,
		echo: 0
	},
	sniper: {
		duration: .4,
		lowpass: 750,
		gain: .7,
		boom: .4,
		echo: .16
	}
};
/** Gunshot: filtered noise burst + low thump; the sniper adds a tail echo. */
function shot(weaponId) {
	const c = ctx;
	if (!c || !master) return;
	const p = GUNS[weaponId] ?? GUNS.pistol;
	const at = c.currentTime;
	whoosh(c, at, p, p.gain);
	thump(c, at, p.boom, p.duration);
	if (p.echo > 0) {
		whoosh(c, at + p.echo, p, p.gain * .3, .5);
		thump(c, at + p.echo, p.boom * .3, p.duration * .7);
	}
}
function reloadSound() {
	blip(380, .07, "square", .03, 260);
	setTimeout(() => blip(300, .08, "square", .025, 200), 90);
}
function hitSound() {
	blip(820, .05, "square", .035, 520);
}
function pickupSound() {
	blip(900, .09, "sine", .045, 1400);
}
function stepSound() {
	const c = ctx;
	if (!c || !master) return;
	const src = c.createBufferSource();
	src.buffer = noiseBuffer(c);
	const f = c.createBiquadFilter();
	f.type = "lowpass";
	f.frequency.value = 280;
	const g = c.createGain();
	g.gain.setValueAtTime(.16, c.currentTime);
	g.gain.exponentialRampToValueAtTime(.001, c.currentTime + .09);
	src.connect(f).connect(g).connect(master);
	src.start();
	src.stop(c.currentTime + .15);
}
/** Soft wind swell for the background ambience. */
function ambienceSound() {
	const c = ctx;
	if (!c || !master) return;
	const at = c.currentTime;
	const src = c.createBufferSource();
	src.buffer = noiseBuffer(c);
	const f = c.createBiquadFilter();
	f.type = "lowpass";
	f.frequency.value = 320;
	const g = c.createGain();
	g.gain.setValueAtTime(1e-4, at);
	g.gain.exponentialRampToValueAtTime(.012, at + .45);
	g.gain.exponentialRampToValueAtTime(1e-4, at + 2.2);
	src.connect(f).connect(g).connect(master);
	src.start(at);
	src.stop(at + 2.3);
}
var engine = null;
/** Start the car engine loop; call when the player gets into a jeep. */
function engineStart() {
	const c = ctx;
	if (!c || !master || engine) return;
	const oscA = c.createOscillator();
	const oscB = c.createOscillator();
	oscA.type = "sawtooth";
	oscB.type = "square";
	oscA.frequency.value = 46;
	oscB.frequency.value = 69;
	const filter = c.createBiquadFilter();
	filter.type = "lowpass";
	filter.frequency.value = 420;
	filter.Q.value = 2;
	const gain = c.createGain();
	gain.gain.value = 0;
	oscA.connect(filter);
	oscB.connect(filter);
	filter.connect(gain);
	gain.connect(master);
	oscA.start();
	oscB.start();
	engine = {
		oscA,
		oscB,
		filter,
		gain
	};
}
/** ratio: 0 = idle, 1 = full throttle. Pitch and volume follow it. */
function engineUpdate(ratio) {
	const c = ctx;
	if (!c || !engine) return;
	const r = Math.max(0, Math.min(1, ratio));
	const now = c.currentTime;
	engine.oscA.frequency.setTargetAtTime(46 + r * 74, now, .08);
	engine.oscB.frequency.setTargetAtTime(69 + r * 111, now, .08);
	engine.filter.frequency.setTargetAtTime(380 + r * 900, now, .1);
	engine.gain.gain.setTargetAtTime(.05 + r * .05, now, .12);
}
/** Stop the engine loop with a short fade. */
function engineStop() {
	const c = ctx;
	if (!engine || !c) return;
	const e = engine;
	engine = null;
	e.gain.gain.setTargetAtTime(0, c.currentTime, .1);
	setTimeout(() => {
		try {
			e.oscA.stop();
			e.oscB.stop();
		} catch {}
	}, 350);
}
/** Small rotating 3D preview of a character, cycling idle → walk → run. */
function CharacterPreview({ characterId, shirt }) {
	const ref = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		let raf = 0;
		let cleanup = () => {};
		let cancelled = false;
		(async () => {
			const THREE = await import("../_libs/three.mjs").then((n) => n.three_module_exports);
			const { Humanoid } = await import("./humanoid-CRN1w-IT.mjs");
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
var JOY_R = 56;
var STORAGE_KEY = "morles-touch-controls";
var MIN_SCALE = .6;
var MAX_SCALE = 1.8;
var CONTROL_IDS = [
	"joystick",
	"fire",
	"aim",
	"jump",
	"crouch",
	"heal",
	"weapon1",
	"weapon2",
	"interact"
];
var CONTROL_BASE = {
	joystick: 112,
	fire: 96,
	aim: 56,
	jump: 56,
	crouch: 56,
	heal: 56,
	weapon1: 48,
	weapon2: 48,
	interact: 120
};
var DEFAULT_LAYOUT = {
	joystick: {
		x: .12,
		y: .78,
		scale: 1
	},
	fire: {
		x: .91,
		y: .73,
		scale: 1
	},
	aim: {
		x: .9,
		y: .4,
		scale: 1
	},
	jump: {
		x: .72,
		y: .78,
		scale: 1
	},
	crouch: {
		x: .62,
		y: .78,
		scale: 1
	},
	heal: {
		x: .82,
		y: .58,
		scale: 1
	},
	weapon1: {
		x: .74,
		y: .42,
		scale: 1
	},
	weapon2: {
		x: .83,
		y: .32,
		scale: 1
	},
	interact: {
		x: .5,
		y: .62,
		scale: 1
	}
};
var clamp = (v, min, max) => Math.min(max, Math.max(min, v));
function loadLayout() {
	if (typeof window === "undefined") return DEFAULT_LAYOUT;
	try {
		const raw = localStorage.getItem(STORAGE_KEY);
		if (!raw) return DEFAULT_LAYOUT;
		const parsed = JSON.parse(raw);
		const next = { ...DEFAULT_LAYOUT };
		for (const id of CONTROL_IDS) {
			const saved = parsed?.[id];
			const sx = saved?.x;
			const sy = saved?.y;
			if (typeof sx === "number" && typeof sy === "number") next[id] = {
				x: clamp(sx, .03, .97),
				y: clamp(sy, .06, .95),
				scale: clamp(saved?.scale ?? 1, MIN_SCALE, MAX_SCALE)
			};
		}
		return next;
	} catch {
		return DEFAULT_LAYOUT;
	}
}
function saveLayout(layout) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(layout));
	} catch (error) {
		console.error("No se pudo guardar la configuración táctil.", error);
	}
}
/**
* Shared HUD layout: reads localStorage after mount (SSR safe), migrates old
* x/y-only layouts, and auto-saves changes with a small debounce.
*/
function useHudLayout() {
	const [layout, setLayout] = (0, import_react.useState)(DEFAULT_LAYOUT);
	const loaded = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		setLayout(loadLayout());
		loaded.current = true;
	}, []);
	(0, import_react.useEffect)(() => {
		if (!loaded.current) return;
		const t = setTimeout(() => saveLayout(layout), 250);
		return () => clearTimeout(t);
	}, [layout]);
	const update = (fn) => setLayout((l) => fn(l));
	const save = () => saveLayout(layout);
	const reset = () => {
		setLayout(DEFAULT_LAYOUT);
		try {
			localStorage.removeItem(STORAGE_KEY);
		} catch {}
	};
	return {
		layout,
		update,
		save,
		reset
	};
}
var PREVIEW_INPUT = {
	moveX: 0,
	moveY: 0,
	run: false,
	fire: false,
	aim: false,
	jump: false,
	interact: false,
	interactHeld: false,
	crouch: false,
	heal: false,
	weapon1: false,
	weapon2: false,
	lookDX: 0,
	lookDY: 0
};
/**
* The actual touch overlay. It renders every control at its saved position and
* scale; in `editing` mode controls can be dragged and resized.
*/
function HudControls({ input, canEnter, inVehicle, nearDoor, crouching, nearHostage, rescuing, rescueProgress, medkits, healing, weapons, activeWeapon, layout, update, editing }) {
	const [joy, setJoy] = (0, import_react.useState)(null);
	const [aimOn, setAimOn] = (0, import_react.useState)(false);
	const joyId = (0, import_react.useRef)(null);
	const drag = (0, import_react.useRef)(null);
	const resize = (0, import_react.useRef)(null);
	const looks = (0, import_react.useRef)(/* @__PURE__ */ new Map());
	const root = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		const t = setInterval(() => setAimOn(input.aim), 150);
		return () => clearInterval(t);
	}, [input]);
	const joyScale = layout.joystick.scale;
	const joyRadius = JOY_R * joyScale;
	const positionStyle = (id) => ({
		left: `${layout[id].x * 100}%`,
		top: `${layout[id].y * 100}%`,
		transform: `translate(-50%, -50%) scale(${layout[id].scale})`
	});
	const onDown = (e) => {
		unlockAudio();
		if (editing || e.pointerType === "mouse") return;
		const rect = root.current?.getBoundingClientRect();
		if (!rect) return;
		const x = e.clientX - rect.left;
		const y = e.clientY - rect.top;
		const centerX = layout.joystick.x * rect.width;
		const centerY = layout.joystick.y * rect.height;
		if (joyId.current === null && Math.hypot(x - centerX, y - centerY) < joyRadius * 1.6) {
			joyId.current = e.pointerId;
			setJoy({
				x: centerX,
				y: centerY,
				dx: 0,
				dy: 0
			});
		} else looks.current.set(e.pointerId, {
			x: e.clientX,
			y: e.clientY
		});
	};
	const onMove = (e) => {
		if (e.pointerId === joyId.current && joy) {
			const rect = root.current?.getBoundingClientRect();
			if (!rect) return;
			let dx = e.clientX - rect.left - joy.x;
			let dy = e.clientY - rect.top - joy.y;
			const len = Math.hypot(dx, dy);
			input.run = len > joyRadius * .92;
			if (len > joyRadius) {
				dx = dx / len * joyRadius;
				dy = dy / len * joyRadius;
			}
			input.moveX = dx / joyRadius;
			input.moveY = -dy / joyRadius;
			setJoy({
				...joy,
				dx,
				dy
			});
			return;
		}
		const last = looks.current.get(e.pointerId);
		if (last) {
			input.lookDX += (e.clientX - last.x) * 1.6;
			input.lookDY += (e.clientY - last.y) * 1.6;
			looks.current.set(e.pointerId, {
				x: e.clientX,
				y: e.clientY
			});
		}
	};
	const onUp = (e) => {
		if (e.pointerId === joyId.current) {
			joyId.current = null;
			input.moveX = input.moveY = 0;
			input.run = false;
			setJoy(null);
		}
		looks.current.delete(e.pointerId);
	};
	const startDrag = (id, e) => {
		e.stopPropagation();
		e.preventDefault();
		drag.current = {
			id,
			pointerId: e.pointerId
		};
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	const dragMove = (e) => {
		if (!editing || drag.current?.pointerId !== e.pointerId) return;
		const rect = root.current?.getBoundingClientRect();
		if (!rect) return;
		const id = drag.current.id;
		const x = clamp((e.clientX - rect.left) / rect.width, .03, .97);
		const y = clamp((e.clientY - rect.top) / rect.height, .06, .95);
		update((current) => ({
			...current,
			[id]: {
				...current[id],
				x,
				y
			}
		}));
	};
	const startResize = (id, e) => {
		e.stopPropagation();
		e.preventDefault();
		resize.current = {
			id,
			pointerId: e.pointerId
		};
		e.currentTarget.setPointerCapture(e.pointerId);
	};
	const resizeMove = (e) => {
		const r = resize.current;
		if (!r || r.pointerId !== e.pointerId) return;
		const rect = root.current?.getBoundingClientRect();
		if (!rect) return;
		const cx = layout[r.id].x * rect.width;
		const cy = layout[r.id].y * rect.height;
		const scale = clamp(Math.hypot(e.clientX - rect.left - cx, e.clientY - rect.top - cy) / (CONTROL_BASE[r.id] / 2), MIN_SCALE, MAX_SCALE);
		update((current) => ({
			...current,
			[r.id]: {
				...current[r.id],
				scale
			}
		}));
	};
	const endResize = () => {
		resize.current = null;
	};
	const bindControl = (id, handlers = {}) => ({
		onPointerDown: (e) => {
			if (editing) startDrag(id, e);
			else handlers.onPointerDown?.(e);
		},
		onPointerMove: (e) => {
			if (editing) dragMove(e);
			else handlers.onPointerMove?.(e);
		},
		onPointerUp: (e) => {
			if (editing) drag.current = null;
			else handlers.onPointerUp?.(e);
		},
		onPointerCancel: (e) => {
			if (editing) drag.current = null;
			else handlers.onPointerCancel?.(e);
		}
	});
	const hold = (key, toggle = false) => ({
		onPointerDown: (e) => {
			e.stopPropagation();
			e.target.setPointerCapture?.(e.pointerId);
			if (toggle) input[key] = !input[key];
			else input[key] = true;
			looks.current.set(e.pointerId, {
				x: e.clientX,
				y: e.clientY
			});
		},
		onPointerMove: onMove,
		onPointerUp: (e) => {
			if (!toggle) input[key] = false;
			looks.current.delete(e.pointerId);
		},
		onPointerCancel: (e) => {
			if (!toggle) input[key] = false;
			looks.current.delete(e.pointerId);
		}
	});
	const tap = (fn) => ({ onPointerDown: (e) => {
		e.stopPropagation();
		fn();
	} });
	const holdInteract = () => ({
		onPointerDown: (e) => {
			e.stopPropagation();
			e.target.setPointerCapture?.(e.pointerId);
			input.interact = true;
			input.interactHeld = true;
		},
		onPointerUp: () => {
			input.interactHeld = false;
		},
		onPointerCancel: () => {
			input.interactHeld = false;
		}
	});
	const interactLabel = rescuing ? "RESCATANDO…" : nearHostage ? "RESCATAR (mantén)" : inVehicle ? "BAJAR" : nearDoor ? "ABRIR PUERTA" : canEnter ? "SUBIR AL JEEP" : "ACCIÓN";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref: root,
		className: "absolute inset-0 z-10 touch-none",
		onPointerDown: onDown,
		onPointerMove: onMove,
		onPointerUp: onUp,
		onPointerCancel: onUp,
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute",
				style: positionStyle("joystick"),
				children: joy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "relative flex size-28 items-center justify-center rounded-full border-2 border-white/40 bg-white/10",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute size-12 rounded-full bg-white/70 shadow-lg",
						style: {
							left: 32 + joy.dx / joyScale,
							top: 32 + joy.dy / joyScale
						}
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex size-28 items-center justify-center rounded-full border-2 border-dashed border-white/25 text-[10px] font-bold uppercase text-white/50",
					children: "Mover"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl("joystick"),
				style: positionStyle("joystick"),
				className: cn("pointer-events-auto absolute size-28 rounded-full", editing && "border-2 border-amber-300 bg-amber-300/10"),
				"aria-label": "Mover joystick"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl("fire", hold("fire")),
				style: positionStyle("fire"),
				className: cn("pointer-events-auto absolute flex size-24 items-center justify-center rounded-full border-4 border-white/50 bg-red-500/70 font-display text-sm text-white shadow-xl active:scale-95 active:bg-red-600/90", editing && "ring-2 ring-amber-300"),
				"aria-label": "Disparar",
				children: "FUEGO"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl("aim", hold("aim", true)),
				style: positionStyle("aim"),
				className: cn("pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/50 text-[11px] font-bold text-white", aimOn ? "bg-sky-500/80" : "bg-black/40", editing && "ring-2 ring-amber-300"),
				children: "MIRA"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl("jump", tap(() => input.jump = true)),
				style: positionStyle("jump"),
				className: cn("pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/50 bg-black/40 text-[11px] font-bold text-white active:bg-white/30", editing && "ring-2 ring-amber-300"),
				children: "SALTO"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl("crouch", tap(() => input.crouch = true)),
				style: positionStyle("crouch"),
				className: cn("pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/50 text-[10px] font-bold leading-tight text-white active:bg-white/30", crouching ? "bg-amber-500/80" : "bg-black/40", editing && "ring-2 ring-amber-300"),
				children: "AGACHAR"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				...bindControl("heal", tap(() => input.heal = true)),
				style: positionStyle("heal"),
				disabled: !editing && medkits === 0 && healing === 0,
				className: cn("pointer-events-auto absolute flex size-14 flex-col items-center justify-center rounded-full border-2 border-white/50 text-[10px] font-bold leading-tight text-white disabled:opacity-40", healing > 0 ? "bg-emerald-500/80" : "bg-black/40 active:bg-white/30", editing && "ring-2 ring-amber-300"),
				"aria-label": healing > 0 ? "Cancelar curación" : `Usar botiquín, te quedan ${medkits}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-base leading-none",
					children: "✚"
				}), healing > 0 ? "STOP" : `×${medkits}`]
			}),
			["weapon1", "weapon2"].map((id, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl(id, tap(() => input[id] = true)),
				style: positionStyle(id),
				disabled: !editing && (index === 1 ? !weapons[1] : !weapons[0]),
				"aria-label": `Equipar ${index === 0 ? "arma primaria" : "arma secundaria"}: ${weapons[index] ?? "vacía"}`,
				className: cn("pointer-events-auto absolute flex size-12 items-center justify-center rounded-full border-2 border-white/60 bg-black/60 text-xs font-bold text-white disabled:opacity-40", activeWeapon === index && "border-amber-300 bg-amber-500/70", editing && "ring-2 ring-amber-300"),
				children: index + 1
			}, id)),
			(editing || canEnter || inVehicle || nearDoor || nearHostage) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				...bindControl("interact", holdInteract()),
				style: positionStyle("interact"),
				className: cn("pointer-events-auto absolute rounded-md border-2 border-white/60 bg-amber-500/90 px-6 py-3 font-display text-sm text-black shadow-xl", rescuing && "bg-emerald-500/90", editing && "ring-2 ring-amber-300"),
				children: [interactLabel, rescuing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute -bottom-1.5 left-1/2 h-1 w-16 -translate-x-1/2 overflow-hidden rounded bg-black/50",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "block h-full bg-emerald-400",
						style: { width: `${Math.round(rescueProgress * 100)}%` }
					})
				})]
			}),
			editing && CONTROL_IDS.map((id) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				onPointerDown: (e) => startResize(id, e),
				onPointerMove: resizeMove,
				onPointerUp: endResize,
				onPointerCancel: endResize,
				className: "pointer-events-auto absolute z-30 flex size-6 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-black/40 bg-amber-300 text-[11px] font-black text-black shadow-lg",
				style: {
					left: `calc(${layout[id].x * 100}% + ${CONTROL_BASE[id] / 2 * layout[id].scale}px)`,
					top: `calc(${layout[id].y * 100}% + ${CONTROL_BASE[id] / 2 * layout[id].scale}px)`
				},
				"aria-label": `Ajustar tamaño de ${id}`,
				children: "⤡"
			}, `grip-${id}`))
		]
	});
}
/**
* In-match touch overlay with a small editor (drag to move, gold dot to
* resize). The layout is shared with the lobby editor and saved locally.
*/
function TouchControls(props) {
	const { layout, update, save, reset } = useHudLayout();
	const [editing, setEditing] = (0, import_react.useState)(false);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "absolute inset-0 z-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-auto absolute left-3 top-32 z-20 flex gap-2",
				children: !editing ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => setEditing(true),
					className: "rounded-md border border-white/40 bg-black/60 px-3 py-2 text-xs font-bold text-white",
					children: "EDITAR CONTROLES"
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => {
						save();
						setEditing(false);
					},
					className: "rounded-md bg-emerald-500 px-3 py-2 text-xs font-bold text-white",
					children: "GUARDAR"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					onClick: () => reset(),
					className: "rounded-md bg-white/20 px-3 py-2 text-xs font-bold text-white",
					children: "REINICIAR"
				})] })
			}),
			editing && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "pointer-events-none absolute left-3 top-44 z-20 max-w-60 rounded bg-black/70 px-2 py-1 text-[11px] leading-snug text-white",
				children: "Arrastra cada botón para moverlo y usa el punto dorado para cambiar su tamaño."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudControls, {
				...props,
				layout,
				update,
				editing
			})
		]
	});
}
/**
* Full-screen HUD editor available from the lobby on any device (mouse or
* touch). Changes persist automatically in localStorage.
*/
function HudEditor({ onClose }) {
	const { layout, update, save, reset } = useHudLayout();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "fixed inset-0 z-[60] overflow-hidden bg-[radial-gradient(ellipse_at_center,#243b2b,#0b0f1a_75%)]",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "pointer-events-none absolute inset-0 bg-[url('/img/urban.png')] bg-cover bg-center opacity-20" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-auto absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-black/60 p-3 backdrop-blur-sm",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-display text-lg text-white",
					children: "Personaliza tu HUD"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "max-w-xl text-[11px] leading-snug text-white/70",
					children: "Arrastra los botones para moverlos y usa el punto dorado para agrandarlos o reducirlos. Todo se guarda automáticamente en este dispositivo."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => reset(),
						className: "rounded-md bg-white/15 px-3 py-2 text-xs font-bold text-white",
						children: "REINICIAR"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						onClick: () => {
							save();
							onClose();
						},
						className: "rounded-md bg-emerald-500 px-4 py-2 text-xs font-bold text-white",
						children: "LISTO"
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudControls, {
				input: PREVIEW_INPUT,
				canEnter: false,
				inVehicle: false,
				nearDoor: false,
				crouching: false,
				nearHostage: false,
				rescuing: false,
				rescueProgress: 0,
				medkits: 0,
				healing: 0,
				weapons: ["Pistola M9", null],
				activeWeapon: 0,
				layout,
				update,
				editing: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "pointer-events-none absolute inset-x-0 bottom-3 z-20 text-center text-[11px] text-white/60",
				children: "Los cambios se aplican al HUD táctil de la partida en este dispositivo."
			})
		]
	});
}
/** Desktop: WASD + mouse with pointer lock. */
function useKeyboardMouse(input, target, enabled) {
	(0, import_react.useEffect)(() => {
		if (!target || !enabled) return;
		const keys = /* @__PURE__ */ new Set();
		const sync = () => {
			input.moveY = (keys.has("KeyW") || keys.has("ArrowUp") ? 1 : 0) - (keys.has("KeyS") || keys.has("ArrowDown") ? 1 : 0);
			input.moveX = (keys.has("KeyD") || keys.has("ArrowRight") ? 1 : 0) - (keys.has("KeyA") || keys.has("ArrowLeft") ? 1 : 0);
			input.run = keys.has("ShiftLeft") || keys.has("ShiftRight");
		};
		const kd = (e) => {
			unlockAudio();
			if (e.target?.tagName === "INPUT") return;
			if (e.code === "Space") input.jump = true;
			if (e.code === "KeyE" || e.code === "KeyF") {
				input.interact = true;
				input.interactHeld = true;
			}
			if (e.code === "ControlLeft" || e.code === "ControlRight" || e.code === "KeyC") input.crouch = true;
			if (e.code === "KeyH" || e.code === "Digit4") input.heal = true;
			if (e.code === "Digit1") input.weapon1 = true;
			if (e.code === "Digit2") input.weapon2 = true;
			keys.add(e.code);
			sync();
		};
		const ku = (e) => {
			if (e.code === "KeyE" || e.code === "KeyF") input.interactHeld = false;
			keys.delete(e.code);
			sync();
		};
		const mm = (e) => {
			if (document.pointerLockElement !== target) return;
			input.lookDX += e.movementX;
			input.lookDY += e.movementY;
		};
		const md = (e) => {
			unlockAudio();
			if (document.pointerLockElement !== target) {
				if (e.button === 0) target.requestPointerLock?.();
				return;
			}
			if (e.button === 0) input.fire = true;
			if (e.button === 2) input.aim = true;
		};
		const mu = (e) => {
			if (e.button === 0) input.fire = false;
			if (e.button === 2) input.aim = false;
		};
		const ctx = (e) => e.preventDefault();
		const blur = () => {
			keys.clear();
			sync();
			input.fire = input.aim = false;
			input.interactHeld = false;
		};
		window.addEventListener("keydown", kd);
		window.addEventListener("keyup", ku);
		window.addEventListener("mousemove", mm);
		window.addEventListener("blur", blur);
		target.addEventListener("mousedown", md);
		window.addEventListener("mouseup", mu);
		target.addEventListener("contextmenu", ctx);
		return () => {
			window.removeEventListener("keydown", kd);
			window.removeEventListener("keyup", ku);
			window.removeEventListener("mousemove", mm);
			window.removeEventListener("blur", blur);
			target.removeEventListener("mousedown", md);
			window.removeEventListener("mouseup", mu);
			target.removeEventListener("contextmenu", ctx);
		};
	}, [
		input,
		target,
		enabled
	]);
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
var jugar_exports = /* @__PURE__ */ __exportAll({ component: () => PlayPage });
function PlayPage() {
	const inv = useInventory();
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
		className: "relative min-h-dvh overflow-hidden bg-[radial-gradient(ellipse_at_top,#2b1a3d,#0b0f1a_70%)]",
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
								"PC: WASD mover · Shift correr · Ctrl/C agacharse · Clic disparar · Clic derecho apuntar · E abrir puertas o subir/bajar del jeep · H botiquín · Espacio saltar",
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
function Match({ characterId, onRestart, onLobby }) {
	const inv = useInventory();
	const mount = (0, import_react.useRef)(null);
	const game = (0, import_react.useRef)(null);
	const [input, setInput] = (0, import_react.useState)(null);
	const [hud, setHud] = (0, import_react.useState)(null);
	const [feed, setFeed] = (0, import_react.useState)([]);
	const [hitKey, setHitKey] = (0, import_react.useState)(0);
	const [dmgKey, setDmgKey] = (0, import_react.useState)(0);
	const [banner, setBanner] = (0, import_react.useState)(null);
	const [shopOpen, setShopOpen] = (0, import_react.useState)(false);
	const [touch, setTouch] = (0, import_react.useState)(false);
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
		setTouch(matchMedia("(pointer: coarse)").matches);
		let disposed = false;
		import("./engine-uZlQ0y_e.mjs").then(({ Game }) => {
			if (disposed || !mount.current) return;
			const g = new Game(mount.current, {
				characterId,
				cosmetics: cosmeticsFor(inv),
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
	const hpPct = Math.max(0, hud?.hp ?? 100);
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute inset-x-0 top-0 z-30 flex items-start justify-between p-3",
				style: { paddingTop: "max(0.75rem, env(safe-area-inset-top))" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Minimap, { hud }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Users, { className: "size-4" }),
							label: `${hud?.alive ?? "–"}`,
							title: "Vivos"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pill, {
							icon: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Skull, { className: "size-4" }),
							label: `${hud?.kills ?? 0}`,
							title: "Bajas"
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "pointer-events-auto flex flex-col items-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => {
								document.exitPointerLock?.();
								setShopOpen(true);
							},
							className: "flex items-center gap-1.5 rounded-md bg-amber-400 px-3 py-2 text-xs font-extrabold text-black shadow",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ShoppingCart, { className: "size-4" }), " TIENDA"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: onLobby,
							className: "rounded-md bg-black/50 px-3 py-1.5 text-xs font-bold text-white",
							children: "Salir"
						})]
					})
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-none absolute bottom-3 left-1/2 z-30 w-[min(22rem,60vw)] -translate-x-1/2",
				style: { paddingBottom: "env(safe-area-inset-bottom)" },
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-1 flex items-center justify-between text-xs font-bold text-white drop-shadow",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1",
							children: [hud?.inVehicle ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Car, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Crosshair, { className: "size-3.5" }), hud?.inVehicle ? `${hud.speed} km/h` : hud?.weapon]
						}), !hud?.inVehicle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: hud?.reloading ? "RECARGANDO…" : `${hud?.ammo ?? 0} / ${hud?.mag ?? 0}` })]
					}),
					!hud?.inVehicle && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 flex justify-center gap-1 text-[10px] font-bold text-white",
						children: [hud?.primaryWeapon, hud?.secondaryWeapon].map((weapon, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: cn("max-w-[48%] truncate rounded bg-black/55 px-1.5 py-0.5", hud?.activeWeapon === index && "text-amber-300 ring-1 ring-amber-300/70", !weapon && "text-white/40"),
							children: [
								index + 1,
								" · ",
								weapon ?? "Vacía"
							]
						}, index))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Heart, { className: "size-4 shrink-0 fill-red-500 text-red-500" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-3 flex-1 overflow-hidden rounded-full bg-black/50 ring-1 ring-white/30",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: cn("h-full transition-all", hpPct > 40 ? "bg-emerald-400" : "bg-red-500"),
									style: { width: `${hpPct}%` }
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-8 text-right text-xs font-bold text-white",
								children: hpPct
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "flex items-center gap-0.5 rounded bg-black/50 px-1.5 text-xs font-bold text-emerald-300",
								title: "Botiquines",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Cross, { className: "size-3.5 fill-current" }),
									" ",
									hud?.medkits ?? 0
								]
							})
						]
					}),
					!!hud?.healing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-0.5 text-center text-[11px] font-bold uppercase tracking-wider text-emerald-300",
							children: "Curando…"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-1.5 overflow-hidden rounded-full bg-black/50",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full bg-emerald-400",
								style: { width: `${Math.round(hud.healing * 100)}%` }
							})
						})]
					})
				]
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
				children: "Haz clic para controlar la cámara · Ctrl/C agacharse · Esc liberar"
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
		className: "flex flex-col gap-1",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("svg", {
			width: size,
			height: size,
			className: "rounded-md bg-sky-900/70 ring-1 ring-white/30",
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
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "rounded bg-black/55 px-2 py-0.5 text-center text-[11px] font-bold text-white",
			children: hud?.biome ?? "…"
		})]
	});
}
export { ambienceSound, engineStart, engineStop, engineUpdate, hitSound, jugar_exports, pickupSound, reloadSound, shot, stepSound };
