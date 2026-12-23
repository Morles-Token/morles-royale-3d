import { __toESM } from "../_runtime.mjs";
import { require_react } from "../_libs/react.mjs";
import { require_jsx_runtime } from "../_libs/react2.mjs";
import { Eye, EyeOff } from "../_libs/lucide-react9.mjs";
import { cn } from "./router-CAHNo0rg.mjs";
// node_modules/.nitro/vite/services/ssr/assets/controls-mmS5zyHK.js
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
	loadGunSamples();
}
var noise = null;
var GUN_SAMPLE_URLS = {
	pistol: "/audio/weapons/pistol.mp3",
	smg: "/audio/weapons/smg.mp3",
	ar: "/audio/weapons/rifle.mp3",
	shotgun: "/audio/weapons/shotgun.mp3",
	sniper: "/audio/weapons/sniper.mp3"
};
var gunSamples = /* @__PURE__ */ new Map();
var gunSamplesPromise = null;
var gunSamplesFailed = false;
function loadGunSamples() {
	const c = ctx;
	if (!c || gunSamplesPromise || gunSamplesFailed) return gunSamplesPromise;
	gunSamplesPromise = Promise.all(Object.entries(GUN_SAMPLE_URLS).map(async ([weaponId, url]) => {
		const response = await fetch(url);
		if (!response.ok) throw new Error(`Unable to load ${url}`);
		const buffer = await c.decodeAudioData(await response.arrayBuffer());
		gunSamples.set(weaponId, buffer);
	})).then(() => void 0).catch((error) => {
		gunSamples.clear();
		gunSamplesFailed = true;
		console.warn("No se pudieron cargar las muestras de armas.", error);
	});
	return gunSamplesPromise;
}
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
function thump(c, at, volume, duration, frequency = 115) {
	if (!master) return;
	const osc = c.createOscillator();
	const g = c.createGain();
	osc.type = "sine";
	osc.frequency.setValueAtTime(frequency, at);
	osc.frequency.exponentialRampToValueAtTime(Math.max(32, frequency * .34), at + duration * .9);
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
		duration: .1,
		lowpass: 2600,
		gain: .5,
		boom: .14,
		thumpHz: 155,
		echo: 0
	},
	smg: {
		duration: .06,
		lowpass: 1950,
		gain: .36,
		boom: .08,
		thumpHz: 125,
		echo: 0
	},
	ar: {
		duration: .12,
		lowpass: 1650,
		gain: .48,
		boom: .2,
		thumpHz: 100,
		echo: 0
	},
	shotgun: {
		duration: .32,
		lowpass: 1100,
		gain: .58,
		boom: .38,
		thumpHz: 72,
		echo: 0
	},
	sniper: {
		duration: .42,
		lowpass: 850,
		gain: .64,
		boom: .44,
		thumpHz: 52,
		echo: .16
	}
};
function weaponShotProfile(weaponId) {
	return GUNS[weaponId] ?? GUNS.pistol;
}
function playGunSample(c, weaponId, gain) {
	const sample = gunSamples.get(weaponId) ?? gunSamples.get("pistol");
	if (!sample || !master) return false;
	const source = c.createBufferSource();
	const volume = c.createGain();
	source.buffer = sample;
	volume.gain.value = gain;
	source.connect(volume).connect(master);
	source.start(c.currentTime);
	return true;
}
function playProceduralShot(c, weaponId) {
	const p = weaponShotProfile(weaponId);
	const at = c.currentTime;
	whoosh(c, at, p, p.gain);
	thump(c, at, p.boom, p.duration, p.thumpHz);
	if (p.echo > 0) {
		whoosh(c, at + p.echo, p, p.gain * .3, .5);
		thump(c, at + p.echo, p.boom * .3, p.duration * .7, p.thumpHz * .8);
	}
}
/** Play the matching downloaded weapon sample, with synthesis as load fallback. */
function shot(weaponId) {
	const c = ctx;
	if (!c || !master) return;
	if (playGunSample(c, weaponId, weaponShotProfile(weaponId).gain)) return;
	loadGunSamples();
	playProceduralShot(c, weaponId);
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
var SOLID = {
	bullet: "M12 2c3 0 5 2 5 4.5V9H7V6.5C7 4 9 2 12 2zM7 10h10l1 3v9H6v-9z",
	pistol: "M4 6h15v5h-6l-1 2h3l-1 4h-4l1-4H5L2 16H0V9z",
	smg: "M3 7h13v4h-3l-2 4H7l1-4H5l-2 2H0V8z",
	rifle: "M0 9h14V7h4v2h5v2h-4l-2 2h-2l-1 4h-4l1-4H7l-2 2H2z",
	shotgun: "M1 9h19v3h-7l-2 2H8l1-2H5l-2 2H0z",
	sniper: "M0 10h11V8h3v2h4v-2h3v2h2v2h-5l-2 2h-2l-1 3H8l1-3H6l-2 2H1z",
	fist: "M7 5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v6a3 3 0 0 1-3 3H9a4 4 0 0 1-4-4V7a2 2 0 0 1 2-2z",
	bag: "M8 3h8a2 2 0 0 1 2 2v1h1a2 2 0 0 1 2 2v9a3 3 0 0 1-3 3H6a3 3 0 0 1-3-3V8a2 2 0 0 1 2-2h1V5a2 2 0 0 1 2-2zm0 3h8V5H8zm0 5h8v2H8z",
	skull: "M12 2a8 8 0 0 0-8 8c0 3 1.6 5.2 4 6.4V19h2l1 3h2l1-3h2v-2.6c2.4-1.2 4-3.4 4-6.4a8 8 0 0 0-8-8zM9 10a2 2 0 1 1 0 4 2 2 0 0 1 0-4zm6 0a2 2 0 1 1 0 4 2 2 0 0 1 0-4z",
	user: "M12 2a5 5 0 1 1 0 10 5 5 0 0 1 0-10zM3 22c0-4.4 4-8 9-8s9 3.6 9 8z",
	heart: "M12 21s-8-4.7-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 6.3-8 11-8 11z",
	medkit: "M4 8h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2v-8a2 2 0 0 1 2-2zm6-4h4v3h-4zM11 11h2v2h2v2h-2v2h-2v-2H9v-2h2z"
};
var LINES = {
	run: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "14",
		cy: "4",
		r: "2"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 8l3 2 4-1M12 8l-2 5-4 2M15 10l1 6-3 5M9 13l4 2" })] }),
	crouch: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "15",
		cy: "6",
		r: "2"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M15 8l-1 5 4 2M14 13l-3 3-4 1M14 13h4l2 4" })] }),
	prone: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "19",
		cy: "9",
		r: "2"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M17 11l-6 1-6 2M13 12l3 4H3" })] }),
	jump: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
		cx: "13",
		cy: "5",
		r: "2"
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M13 7l-2 4 3 2 3-3M11 11l-3 3-3-1M14 16l2 4" })] }),
	scope: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "12",
			cy: "12",
			r: "7"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", { d: "M12 2v5M12 17v5M2 12h5M17 12h5" }),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("circle", {
			cx: "12",
			cy: "12",
			r: "1.5",
			fill: "currentColor",
			stroke: "none"
		})
	] })
};
/** Inline SVG icon used by the HUD and the touch controls. */
function HudIcon({ name, className }) {
	const solid = SOLID[name];
	if (solid) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 24 24",
		className,
		"aria-hidden": "true",
		fill: "currentColor",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("path", {
			d: solid,
			fillRule: "evenodd"
		})
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("svg", {
		viewBox: "0 0 24 24",
		className,
		"aria-hidden": "true",
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 2,
		strokeLinecap: "round",
		strokeLinejoin: "round",
		children: LINES[name]
	});
}
/** Picks a weapon silhouette from the weapon display name. */
function weaponIcon(name) {
	const n = (name ?? "").toLowerCase();
	if (!n || n.includes("puño") || n.includes("vacía")) return "fist";
	if (n.includes("pistola")) return "pistol";
	if (n.includes("smg")) return "smg";
	if (n.includes("escopeta") || n.includes("shotgun")) return "shotgun";
	if (n.includes("sniper") || n.includes("awm")) return "sniper";
	return "rifle";
}
var COMPASS_LABELS = [
	[0, "N"],
	[45, "NE"],
	[90, "E"],
	[135, "SE"],
	[180, "S"],
	[225, "SO"],
	[270, "O"],
	[315, "NO"]
];
/** Horizontal compass strip that scrolls with the player's yaw. */
function Compass({ yaw }) {
	const deg = (-yaw * 180 / Math.PI % 360 + 360) % 360;
	const px = .62;
	const at = (angle) => {
		let d = angle - deg;
		if (d > 180) d -= 360;
		else if (d < -180) d += 360;
		return d;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "relative h-8 w-[min(48vw,24rem)] overflow-hidden rounded-md border border-white/15 bg-black/45 backdrop-blur-sm",
		children: [
			Array.from({ length: 24 }, (_, i) => i * 15).map((a) => {
				const d = at(a);
				if (Math.abs(d) > 80) return null;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute top-0 h-2 w-px bg-white/35",
					style: { left: `${50 + d * px}%` }
				}, `t${a}`);
			}),
			COMPASS_LABELS.map(([a, label]) => {
				const d = at(a);
				if (Math.abs(d) > 80) return null;
				const major = a % 90 === 0;
				return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: cn("absolute top-1.5 -translate-x-1/2 text-[10px] font-black leading-none", major ? "text-white" : "text-white/60"),
					style: { left: `${50 + d * px}%` },
					children: label
				}, `l${a}`);
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute left-1/2 top-0 h-2.5 w-0.5 -translate-x-1/2 bg-amber-300" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "absolute bottom-0.5 left-1/2 -translate-x-1/2 text-[10px] font-bold text-white/80",
				children: [Math.round(deg), "°"]
			})
		]
	});
}
/** Survivors / kills counters (dark bar under the compass). */
function TopCounters({ alive, kills }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-3 rounded-md border border-white/15 bg-black/55 px-3 py-1 text-sm font-black text-white backdrop-blur-sm",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: "user",
					className: "size-4 text-sky-300"
				}), alive ?? "–"]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-4 w-px bg-white/20" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex items-center gap-1.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: "skull",
					className: "size-4 text-red-400"
				}), kills ?? 0]
			})
		]
	});
}
/** Weapon card (ammo + reload bar) and the quick-switch slots. */
function WeaponPanel({ hud, input }) {
	const ammo = hud?.ammo ?? 0;
	const mag = hud?.mag ?? 0;
	const pct = mag > 0 ? Math.max(0, Math.min(100, ammo / mag * 100)) : 0;
	const slots = [{
		key: 0,
		name: hud?.primaryWeapon ?? null
	}, {
		key: 1,
		name: hud?.secondaryWeapon ?? null
	}];
	const pick = (key) => {
		if (!input) return;
		if (key === 0) input.weapon1 = true;
		else input.weapon2 = true;
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "pointer-events-auto w-[min(44vw,15rem)] origin-top-right",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "rounded-md border border-white/15 bg-black/60 p-2 backdrop-blur-sm",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex items-center gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: weaponIcon(hud?.weapon),
					className: "h-9 w-16 shrink-0 text-white/90"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 flex-1 text-right",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xl font-black leading-none text-white",
						children: [ammo, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs font-bold text-white/55",
							children: ["/", mag]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-[9px] font-bold uppercase tracking-wider text-white/60",
						children: hud?.reloading ? "Recargando…" : "Recarga"
					})]
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mt-1 h-1.5 overflow-hidden rounded bg-white/15",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: cn("h-full transition-all", hud?.reloading ? "bg-amber-300" : "bg-white/90"),
					style: { width: `${pct}%` }
				})
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-1 flex justify-end gap-1",
			children: [slots.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: () => pick(s.key),
				disabled: !s.name,
				"aria-label": `Cambiar a ${s.name ?? "ranura vacía"}`,
				className: cn("flex h-10 w-14 flex-col items-center justify-center rounded border border-white/15 bg-black/60 disabled:opacity-40", hud?.activeWeapon === s.key ? "border-amber-300 text-amber-300" : "text-white"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: weaponIcon(s.name),
					className: "h-5 w-9"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[8px] font-bold text-white/50",
					children: s.key + 1
				})]
			}, s.key)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex h-10 w-10 items-center justify-center rounded border border-white/15 bg-black/60 text-white/60",
				title: "Puños",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: "fist",
					className: "size-5"
				})
			})]
		})]
	});
}
/** Segmented HP bar with the medkit counter and healing progress. */
function VitalsBar({ hud }) {
	const hp = Math.max(0, Math.min(100, hud?.hp ?? 100));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "w-[min(64vw,28rem)]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1 text-[11px] font-black text-white drop-shadow",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
							name: "heart",
							className: "size-3.5 text-red-400"
						}),
						"HP ",
						Math.round(hp),
						"/100"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative h-3.5 flex-1 overflow-hidden rounded-sm border border-white/25 bg-black/60",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: cn("h-full transition-all", hp > 40 ? "bg-gradient-to-r from-emerald-400 to-lime-300" : "bg-red-500"),
						style: { width: `${hp}%` }
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "absolute inset-0 flex",
						children: Array.from({ length: 5 }, (_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "flex-1 border-r border-black/40 last:border-0" }, i))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex items-center gap-1 rounded border border-emerald-400/40 bg-black/60 px-2 py-0.5 text-[11px] font-black text-emerald-300",
					title: "Botiquines",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
						name: "medkit",
						className: "size-3.5"
					}), hud?.medkits ?? 0]
				})
			]
		}), !!hud?.healing && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mt-1.5",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-0.5 text-center text-[10px] font-black uppercase tracking-widest text-emerald-300",
				children: "Curando…"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "h-1.5 overflow-hidden rounded-full bg-black/50",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "h-full bg-emerald-400",
					style: { width: `${Math.round(hud.healing * 100)}%` }
				})
			})]
		})]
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
	"prone",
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
	prone: 56,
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
	prone: {
		x: .68,
		y: .66,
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
	},
	opacity: .85,
	sensitivity: 1,
	preset: "HUD 1"
};
var LAYOUT_PRESETS = [
	{
		name: "HUD 1",
		positions: {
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
			prone: {
				x: .68,
				y: .66,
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
		}
	},
	{
		name: "HUD 2",
		positions: {
			joystick: {
				x: .14,
				y: .8,
				scale: 1.05
			},
			fire: {
				x: .88,
				y: .68,
				scale: 1.1
			},
			aim: {
				x: .88,
				y: .42,
				scale: 1
			},
			jump: {
				x: .72,
				y: .82,
				scale: 1
			},
			crouch: {
				x: .62,
				y: .82,
				scale: 1
			},
			prone: {
				x: .67,
				y: .7,
				scale: 1
			},
			heal: {
				x: .82,
				y: .56,
				scale: 1
			},
			weapon1: {
				x: .74,
				y: .44,
				scale: 1
			},
			weapon2: {
				x: .84,
				y: .3,
				scale: 1
			},
			interact: {
				x: .5,
				y: .6,
				scale: 1
			}
		}
	},
	{
		name: "HUD 3",
		positions: {
			joystick: {
				x: .1,
				y: .76,
				scale: 1.15
			},
			fire: {
				x: .86,
				y: .74,
				scale: 1.25
			},
			aim: {
				x: .85,
				y: .46,
				scale: 1.05
			},
			jump: {
				x: .7,
				y: .84,
				scale: 1
			},
			crouch: {
				x: .6,
				y: .84,
				scale: 1
			},
			prone: {
				x: .65,
				y: .72,
				scale: 1
			},
			heal: {
				x: .8,
				y: .56,
				scale: 1
			},
			weapon1: {
				x: .72,
				y: .46,
				scale: 1
			},
			weapon2: {
				x: .83,
				y: .32,
				scale: 1
			},
			interact: {
				x: .5,
				y: .58,
				scale: 1
			}
		}
	},
	{
		name: "HUD 4",
		positions: {
			joystick: {
				x: .86,
				y: .8,
				scale: 1
			},
			fire: {
				x: .12,
				y: .68,
				scale: 1.1
			},
			aim: {
				x: .16,
				y: .42,
				scale: 1
			},
			jump: {
				x: .28,
				y: .82,
				scale: 1
			},
			crouch: {
				x: .38,
				y: .82,
				scale: 1
			},
			prone: {
				x: .32,
				y: .7,
				scale: 1
			},
			heal: {
				x: .18,
				y: .56,
				scale: 1
			},
			weapon1: {
				x: .26,
				y: .44,
				scale: 1
			},
			weapon2: {
				x: .16,
				y: .3,
				scale: 1
			},
			interact: {
				x: .5,
				y: .62,
				scale: 1
			}
		}
	}
];
var CONTROL_LABELS = {
	joystick: "Mover",
	fire: "Fuego",
	aim: "Mira",
	jump: "Salto",
	crouch: "Agachar",
	prone: "Echarse",
	heal: "Botiquín",
	weapon1: "Arma 1",
	weapon2: "Arma 2",
	interact: "Acción"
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
				scale: clamp(saved?.scale ?? 1, MIN_SCALE, MAX_SCALE),
				visible: saved?.visible
			};
		}
		if (typeof parsed.opacity === "number") next.opacity = clamp(parsed.opacity, .3, 1);
		if (typeof parsed.sensitivity === "number") next.sensitivity = clamp(parsed.sensitivity, .4, 2.5);
		if (typeof parsed.preset === "string") next.preset = parsed.preset;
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
	const applyPreset = (name) => {
		const preset = LAYOUT_PRESETS.find((p) => p.name === name);
		if (!preset) return;
		setLayout((l) => ({
			...l,
			...preset.positions,
			preset: name
		}));
	};
	const toggleVisible = (id) => setLayout((l) => ({
		...l,
		preset: "PERSONALIZADO",
		[id]: {
			...l[id],
			visible: l[id].visible === false
		}
	}));
	return {
		layout,
		update,
		save,
		reset,
		applyPreset,
		toggleVisible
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
	prone: false,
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
function HudControls({ input, canEnter, inVehicle, nearDoor, crouching, prone, nearHostage, rescuing, rescueProgress, medkits, healing, weapons, activeWeapon, layout, update, editing }) {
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
		transform: `translate(-50%, -50%) scale(${layout[id].scale})`,
		...layout[id].visible === false && !editing ? { display: "none" } : {},
		...layout[id].visible === false && editing ? { opacity: .3 } : {}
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
			input.lookDX += (e.clientX - last.x) * 1.6 * layout.sensitivity;
			input.lookDY += (e.clientY - last.y) * 1.6 * layout.sensitivity;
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
			preset: "PERSONALIZADO",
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
		style: { opacity: layout.opacity },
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
				className: cn("pointer-events-auto absolute flex size-24 items-center justify-center rounded-full border-2 border-white/60 bg-black/55 text-white shadow-xl backdrop-blur-sm active:scale-95 active:bg-red-500/70", editing && "ring-2 ring-amber-300"),
				"aria-label": "Disparar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: "bullet",
					className: "size-11"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				...bindControl("aim", hold("aim", true)),
				style: positionStyle("aim"),
				className: cn("pointer-events-auto absolute flex size-14 flex-col items-center justify-center rounded-full border-2 border-white/60 text-white", aimOn ? "bg-sky-500/80" : "bg-black/50", editing && "ring-2 ring-amber-300"),
				"aria-label": "Mira 2X",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: "scope",
					className: "size-6"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-[8px] font-black leading-none",
					children: "2X"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl("jump", tap(() => input.jump = true)),
				style: positionStyle("jump"),
				className: cn("pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/60 bg-black/50 text-white active:bg-white/30", editing && "ring-2 ring-amber-300"),
				"aria-label": "Saltar",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: "jump",
					className: "size-6"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl("crouch", tap(() => input.crouch = true)),
				style: positionStyle("crouch"),
				className: cn("pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/60 text-white active:bg-white/30", crouching ? "bg-amber-500/80" : "bg-black/50", editing && "ring-2 ring-amber-300"),
				"aria-label": "Agacharse",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: "crouch",
					className: "size-6"
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				...bindControl("prone", tap(() => input.prone = true)),
				style: positionStyle("prone"),
				className: cn("pointer-events-auto absolute flex size-14 items-center justify-center rounded-full border-2 border-white/60 text-white active:bg-white/30", prone ? "bg-amber-500/80" : "bg-black/50", editing && "ring-2 ring-amber-300"),
				"aria-label": "Echarse",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: "prone",
					className: "size-6"
				})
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
			["weapon1", "weapon2"].map((id, index) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				...bindControl(id, tap(() => input[id] = true)),
				style: positionStyle(id),
				disabled: !editing && (index === 1 ? !weapons[1] : !weapons[0]),
				"aria-label": `Equipar ${index === 0 ? "arma primaria" : "arma secundaria"}: ${weapons[index] ?? "vacía"}`,
				className: cn("pointer-events-auto absolute flex size-12 items-center justify-center rounded-full border-2 border-white/60 bg-black/60 text-xs font-bold text-white disabled:opacity-40", activeWeapon === index && "border-amber-300 bg-amber-500/70", editing && "ring-2 ring-amber-300"),
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudIcon, {
					name: weaponIcon(weapons[index]),
					className: "h-6 w-9"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute -bottom-1 right-0 rounded bg-black/80 px-1 text-[9px] leading-tight",
					children: index + 1
				})]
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
	const { layout, update, save, reset, applyPreset, toggleVisible } = useHudLayout();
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
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "pointer-events-auto absolute inset-x-3 top-20 z-30 flex flex-col gap-2 rounded-xl border border-white/10 bg-black/65 p-3 backdrop-blur-md sm:inset-x-auto sm:left-3 sm:w-96",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mr-1 text-[10px] font-black uppercase tracking-widest text-white/55",
								children: "Diseño"
							}),
							LAYOUT_PRESETS.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => applyPreset(p.name),
								className: cn("rounded px-2 py-1 text-[11px] font-bold", layout.preset === p.name ? "bg-amber-400 text-black" : "bg-white/10 text-white hover:bg-white/20"),
								children: p.name
							}, p.name)),
							layout.preset === "PERSONALIZADO" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded bg-emerald-400/20 px-2 py-1 text-[11px] font-bold text-emerald-200",
								children: "PERSONALIZADO"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-[11px] font-bold text-white/70",
						children: [
							"Opacidad",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 30,
								max: 100,
								value: Math.round(layout.opacity * 100),
								onChange: (e) => update((l) => ({
									...l,
									preset: "PERSONALIZADO",
									opacity: Number(e.target.value) / 100
								})),
								className: "flex-1 accent-amber-300"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "w-8 text-right",
								children: [Math.round(layout.opacity * 100), "%"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-[11px] font-bold text-white/70",
						children: [
							"Sensibilidad",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "range",
								min: 40,
								max: 250,
								value: Math.round(layout.sensitivity * 100),
								onChange: (e) => update((l) => ({
									...l,
									preset: "PERSONALIZADO",
									sensitivity: Number(e.target.value) / 100
								})),
								className: "flex-1 accent-amber-300"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "w-12 text-right",
								children: [Math.round(layout.sensitivity * 100), "%"]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-1.5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "mr-1 text-[10px] font-black uppercase tracking-widest text-white/55",
							children: "Mostrar"
						}), CONTROL_IDS.map((id) => {
							const hidden = layout[id].visible === false;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: () => toggleVisible(id),
								"aria-label": `${hidden ? "Mostrar" : "Ocultar"} ${CONTROL_LABELS[id]}`,
								className: cn("flex items-center gap-1 rounded px-2 py-1 text-[11px] font-bold", hidden ? "bg-white/5 text-white/40" : "bg-white/10 text-white hover:bg-white/20"),
								children: [hidden ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "size-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "size-3.5" }), CONTROL_LABELS[id]]
							}, id);
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HudControls, {
				input: PREVIEW_INPUT,
				canEnter: false,
				inVehicle: false,
				nearDoor: false,
				crouching: false,
				prone: false,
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
			if (e.code === "KeyZ") input.prone = true;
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
export { Compass, HudEditor, TopCounters, TouchControls, VitalsBar, WeaponPanel, ambienceSound, engineStart, engineStop, engineUpdate, hitSound, pickupSound, reloadSound, shot, stepSound, unlockAudio, useKeyboardMouse };
