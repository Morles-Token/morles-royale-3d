import { ambienceSound, engineStart, engineStop, engineUpdate, hitSound, pickupSound, reloadSound, shot, stepSound } from "./controls-CBj2rKA-.mjs";
import { CHARACTERS, ISLANDS, MEDKIT, WEAPONS, heroSkin } from "./fixtures-BUTWHiAe.mjs";
import { Box3, BoxGeometry, BufferAttribute, BufferGeometry, CanvasTexture, Color, ConeGeometry, CylinderGeometry, DirectionalLight, DodecahedronGeometry, Fog, Group, HemisphereLight, InstancedMesh, Line, LineBasicMaterial, MathUtils, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, OctahedronGeometry, PMREMGenerator, PerspectiveCamera, PlaneGeometry, PointLight, Points, PointsMaterial, Raycaster, RepeatWrapping, RingGeometry, SRGBColorSpace, Scene, Texture, Timer, TorusGeometry, Vector2, Vector3, WebGLRenderer } from "../_libs/three.mjs";
import { Humanoid } from "./humanoid-mmNtjCEW.mjs";
import { botAccuracy, damageAfterObstacleCheck, isBlockedByObstacle, isWithinWeaponRange, projectileDamage, spreadOffset } from "./combat-diagnostics-CR8qb5kN.mjs";
import { EffectComposer, GTAOPass, OutputPass, RenderPass, UnrealBloomPass } from "../_libs/three3.mjs";
// node_modules/.nitro/vite/services/ssr/assets/engine-CU3Lu64-.js
var MODEL_URLS = {};
var cache = /* @__PURE__ */ new Map();
async function loadGltf(url) {
	let p = cache.get(url);
	if (!p) {
		p = import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports).then(({ GLTFLoader }) => new GLTFLoader().loadAsync(url));
		cache.set(url, p);
	}
	return p;
}
/**
* Replaces the visible meshes in `group` with a clone of the model at `url`,
* scaled to fit the group's current bounding box. Children listed in `keep`
* (wheels, seats, other gameplay anchors) stay. Fails silently back to the
* primitive if the file is missing.
*/
async function swapWithModel(group, url, keep = []) {
	try {
		const gltf = await loadGltf(url);
		const size = new Box3().setFromObject(group).getSize(new Vector3());
		const model = gltf.scene.clone(true);
		const mBox = new Box3().setFromObject(model);
		const mSize = mBox.getSize(new Vector3());
		const k = Math.min(size.x / mSize.x, size.y / mSize.y, size.z / mSize.z);
		model.scale.setScalar(k);
		model.position.y = -mBox.min.y * k;
		model.traverse((o) => {
			if (o instanceof Mesh) o.castShadow = o.receiveShadow = true;
		});
		for (const child of [...group.children]) if (!keep.includes(child)) group.remove(child);
		group.add(model);
	} catch (err) {
		console.warn(`No se pudo cargar el modelo ${url}`, err);
	}
}
function suburbanCollisionLayout(x, z, width, depth, height, doorWidth = 2, wallThickness = .4) {
	const front = z + depth / 2 - wallThickness / 2;
	return {
		walls: [
			{
				minX: x - width / 2,
				maxX: x - doorWidth / 2,
				minZ: front - wallThickness / 2,
				maxZ: front + wallThickness / 2,
				height
			},
			{
				minX: x + doorWidth / 2,
				maxX: x + width / 2,
				minZ: front - wallThickness / 2,
				maxZ: front + wallThickness / 2,
				height
			},
			{
				minX: x - width / 2,
				maxX: x + width / 2,
				minZ: z - depth / 2 - wallThickness / 2,
				maxZ: z - depth / 2 + wallThickness / 2,
				height
			},
			{
				minX: x - width / 2 - wallThickness / 2,
				maxX: x - width / 2 + wallThickness / 2,
				minZ: z - depth / 2,
				maxZ: z + depth / 2,
				height
			},
			{
				minX: x + width / 2 - wallThickness / 2,
				maxX: x + width / 2 + wallThickness / 2,
				minZ: z - depth / 2,
				maxZ: z + depth / 2,
				height
			}
		],
		door: {
			minX: x - doorWidth / 2,
			maxX: x + doorWidth / 2,
			minZ: front - wallThickness / 2,
			maxZ: front + wallThickness / 2,
			height: Math.min(2.2, height)
		},
		hingeX: -doorWidth / 2 + .05,
		hingeZ: depth / 2 - wallThickness - .05,
		doorWidth,
		doorHeight: Math.min(2.2, height)
	};
}
var rng = (seed) => () => {
	seed |= 0;
	seed = seed + 1831565813 | 0;
	let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
	t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
	return ((t ^ t >>> 14) >>> 0) / 4294967296;
};
var hex = (c) => "#" + c.toString(16).padStart(6, "0");
function canvas(size, draw, seed) {
	const cv = document.createElement("canvas");
	cv.width = cv.height = size;
	draw(cv.getContext("2d", { willReadFrequently: true }), size, rng(seed));
	return cv;
}
function texture(cv, srgb) {
	const t = new CanvasTexture(cv);
	t.wrapS = t.wrapT = RepeatWrapping;
	t.anisotropy = 4;
	if (srgb) t.colorSpace = SRGBColorSpace;
	return t;
}
/** Tangent-space normal map from the red channel of a grayscale height canvas (tileable). */
function heightToNormal(height, strength) {
	const s = height.width;
	const src = height.getContext("2d").getImageData(0, 0, s, s).data;
	const out = document.createElement("canvas");
	out.width = out.height = s;
	const ctx = out.getContext("2d");
	const img = ctx.createImageData(s, s);
	const h = (x, y) => src[((y + s) % s * s + (x + s) % s) * 4] / 255;
	for (let y = 0; y < s; y++) for (let x = 0; x < s; x++) {
		const dx = (h(x + 1, y) - h(x - 1, y)) * strength;
		const dy = (h(x, y + 1) - h(x, y - 1)) * strength;
		const len = Math.hypot(dx, dy, 1);
		const i = (y * s + x) * 4;
		img.data[i] = -dx / len * 127 + 128;
		img.data[i + 1] = dy / len * 127 + 128;
		img.data[i + 2] = 1 / len * 127 + 128;
		img.data[i + 3] = 255;
	}
	ctx.putImageData(img, 0, 0);
	return out;
}
function surface(size, seed, color, height, roughness, normalStrength, repeat) {
	const maps = {
		map: texture(canvas(size, color, seed), true),
		normalMap: texture(heightToNormal(canvas(size, height, seed), normalStrength), false),
		roughnessMap: texture(canvas(size, roughness, seed), false)
	};
	Object.values(maps).forEach((t) => t.repeat.set(repeat, repeat));
	return maps;
}
var fill = (c, s, style) => {
	c.fillStyle = style;
	c.fillRect(0, 0, s, s);
};
/** Soft blotches: dirt, grime, puddles, melt patches. */
function blotches(c, s, r, n, rgba, min, max) {
	for (let i = 0; i < n; i++) {
		const x = r() * s;
		const y = r() * s;
		const rad = min + r() * (max - min);
		const g = c.createRadialGradient(x, y, 0, x, y, rad);
		g.addColorStop(0, rgba);
		g.addColorStop(1, "rgba(0,0,0,0)");
		c.fillStyle = g;
		c.fillRect(x - rad, y - rad, rad * 2, rad * 2);
	}
}
function specks(c, s, r, n, colors, min = 1, max = 3) {
	for (let i = 0; i < n; i++) {
		c.fillStyle = colors[i % colors.length];
		const w = min + r() * (max - min);
		c.fillRect(r() * s, r() * s, w, w);
	}
}
/** Jagged crack lines. */
function cracks(c, s, r, n, style, width = 1) {
	c.strokeStyle = style;
	c.lineWidth = width;
	for (let i = 0; i < n; i++) {
		let x = r() * s;
		let y = r() * s;
		c.beginPath();
		c.moveTo(x, y);
		for (let k = 0; k < 6; k++) {
			x += (r() - .5) * s * .12;
			y += (r() - .3) * s * .1;
			c.lineTo(x, y);
		}
		c.stroke();
	}
}
function scratches(c, s, r, n, style) {
	c.strokeStyle = style;
	c.lineWidth = 1;
	for (let i = 0; i < n; i++) {
		const x = r() * s;
		const y = r() * s;
		const a = r() * Math.PI;
		const l = 4 + r() * s * .15;
		c.beginPath();
		c.moveTo(x, y);
		c.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
		c.stroke();
	}
}
var GROUND_SPECKS = {
	tropical: [
		"#3e9142",
		"#5cbf60",
		"#2f7a33",
		"#7ccf5a"
	],
	snow: [
		"#dbe6f3",
		"#ffffff",
		"#c7d6e8",
		"#e8f0fa"
	],
	desert: [
		"#d6a764",
		"#edc78e",
		"#c99555",
		"#f2d3a0"
	]
};
function groundSurface(biome, base) {
	const urban = biome === "urban";
	const seed = biome.length * 99;
	const color = (c, s, r) => {
		fill(c, s, hex(base));
		if (urban) {
			specks(c, s, r, 900, [
				"#5a616d",
				"#6f7783",
				"#4a505b"
			], 1, 2);
			c.strokeStyle = "rgba(240,244,250,0.9)";
			c.lineWidth = 3;
			c.setLineDash([16, 12]);
			c.beginPath();
			c.moveTo(s / 2, 0);
			c.lineTo(s / 2, s);
			c.moveTo(0, s / 2);
			c.lineTo(s, s / 2);
			c.stroke();
			c.setLineDash([]);
			c.fillStyle = "#8b95a8";
			c.fillRect(0, 0, s, 18);
			c.fillRect(0, 0, 18, s);
			return;
		}
		specks(c, s, r, 2200, GROUND_SPECKS[biome], 2, 5);
		if (biome === "desert") {
			c.strokeStyle = "rgba(255,215,150,0.35)";
			for (let y = 0; y < s; y += 22) {
				c.beginPath();
				for (let x = 0; x <= s; x += 8) c.lineTo(x, y + Math.sin(x / 20) * 5);
				c.stroke();
			}
		}
	};
	const height = (c, s, r) => {
		fill(c, s, "#808080");
		if (urban) {
			specks(c, s, r, 1600, ["#6a6a6a", "#9a9a9a"], 1, 2);
			c.fillStyle = "#b0b0b0";
			c.fillRect(0, 0, s, 18);
			c.fillRect(0, 0, 18, s);
			return;
		}
		if (biome === "desert") {
			for (let y = 0; y < s; y++) {
				const v = 128 + Math.sin((y + Math.sin(y / 9) * 4) / 3.5) * 50;
				c.fillStyle = `rgb(${v},${v},${v})`;
				c.fillRect(0, y, s, 1);
			}
			blotches(c, s, r, 40, "rgba(40,40,40,0.4)", 4, 16);
			specks(c, s, r, 1400, ["#5a5a5a", "#a8a8a8"], 1, 3);
		} else if (biome === "tropical") {
			blotches(c, s, r, 30, "rgba(30,84,26,0.3)", 6, 22);
			blotches(c, s, r, 20, "rgba(168,230,112,0.25)", 5, 18);
			blotches(c, s, r, 10, "rgba(122,178,60,0.2)", 8, 26);
			c.strokeStyle = "rgba(28,72,24,0.5)";
			c.lineWidth = 1;
			for (let i = 0; i < 340; i++) {
				const x = r() * s;
				const y = r() * s;
				c.beginPath();
				c.moveTo(x, y);
				c.lineTo(x + (r() - .5) * 3, y - 2 - r() * 2);
				c.stroke();
			}
			specks(c, s, r, 900, ["#2f5e24", "#7ab04c"], 1, 2);
		} else {
			blotches(c, s, r, 40, "rgba(255,255,255,0.35)", 4, 16);
			blotches(c, s, r, 14, "rgba(150,180,205,0.18)", 6, 18);
			specks(c, s, r, 1400, ["#dfe9f2", "#b8c8d8"], 1, 3);
		}
	};
	const roughness = (c, s, r) => {
		const base = {
			tropical: 230,
			snow: 150,
			desert: 245,
			urban: 215
		}[biome];
		fill(c, s, `rgb(${base},${base},${base})`);
		if (biome === "snow") blotches(c, s, r, 12, "rgba(40,40,40,0.5)", 10, 34);
		specks(c, s, r, 600, ["#c8c8c8", "#ffffff"], 1, 3);
	};
	return surface(256, seed, color, height, roughness, urban ? 3 : 2.2, urban ? 10 : 18);
}
/** Log-cabin facade: horizontal timber planks, framed windows and snow at the base. */
function cabinSurface(wall, seed) {
	const windows = (cb) => {
		for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) cb(16 + i * 64, 22 + j * 56);
	};
	const color = (c, s) => {
		fill(c, s, hex(wall));
		for (let y = 0; y < 128; y += 16) {
			c.fillStyle = "rgba(0,0,0,0.2)";
			c.fillRect(0, y + 13, 128, 3);
			c.fillStyle = "rgba(255,255,255,0.12)";
			c.fillRect(0, y + 1, 128, 2);
		}
		for (let x = 0; x < 128; x += 32) {
			c.fillStyle = "rgba(0,0,0,0.14)";
			c.fillRect(x, 0, 2, 128);
		}
		windows((x, y) => {
			c.fillStyle = "#243a52";
			c.fillRect(x, y, 34, 30);
			c.strokeStyle = "#f6ecd6";
			c.lineWidth = 4;
			c.strokeRect(x, y, 34, 30);
			c.beginPath();
			c.moveTo(x + 17, y);
			c.lineTo(x + 17, y + 30);
			c.moveTo(x, y + 15);
			c.lineTo(x + 34, y + 15);
			c.stroke();
		});
		c.fillStyle = "rgba(255,255,255,0.9)";
		c.fillRect(0, 112, 128, 16);
	};
	const height = (c) => {
		for (let y = 0; y < 128; y += 16) {
			c.fillStyle = y % 32 === 0 ? "#d8d8d8" : "#a8a8a8";
			c.fillRect(0, y, 128, 13);
			c.fillStyle = "#505050";
			c.fillRect(0, y + 13, 128, 3);
		}
		windows((x, y) => {
			c.fillStyle = "#e8e8e8";
			c.fillRect(x - 3, y - 3, 40, 36);
			c.fillStyle = "#303030";
			c.fillRect(x, y, 34, 30);
		});
	};
	const roughness = (c, s) => {
		fill(c, s, "#e8e8e8");
		windows((x, y) => {
			c.fillStyle = "#202020";
			c.fillRect(x, y, 34, 30);
		});
	};
	return surface(128, seed, color, height, roughness, 2, 1);
}
/** Painted metal with scratches, mud splashes and rust: vehicle bodies. */
function paintedMetalSurface(paint, seed = 7) {
	const color = (c, s, r) => {
		fill(c, s, hex(paint));
		specks(c, s, r, 300, ["rgba(255,255,255,0.12)", "rgba(0,0,0,0.06)"], 1, 3);
		scratches(c, s, r, 16, "rgba(240,240,240,0.25)");
	};
	const height = (c, s, r) => {
		fill(c, s, "#808080");
		scratches(c, s, r, 16, "#606060");
	};
	const roughness = (c, s) => fill(c, s, "#808080");
	return surface(128, seed, color, height, roughness, 3, 1);
}
/** Weathered planks for bridges. */
function woodSurface(base, repeat) {
	const color = (c, s, r) => {
		fill(c, s, hex(base));
		for (let x = 0; x < s; x += 16) {
			c.fillStyle = `rgba(0,0,0,${.05 + r() * .15})`;
			c.fillRect(x, 0, 16, s);
			c.fillStyle = "rgba(30,15,5,0.6)";
			c.fillRect(x, 0, 1, s);
		}
		c.strokeStyle = "rgba(40,20,5,0.25)";
		for (let i = 0; i < 40; i++) {
			const x = r() * s;
			c.beginPath();
			c.moveTo(x, 0);
			c.bezierCurveTo(x + 3, s * .3, x - 3, s * .6, x + 1, s);
			c.stroke();
		}
	};
	const height = (c, s, r) => {
		fill(c, s, "#909090");
		c.fillStyle = "#303030";
		for (let x = 0; x < s; x += 16) c.fillRect(x, 0, 2, s);
		specks(c, s, r, 400, ["#808080", "#a0a0a0"], 1, 2);
	};
	const roughness = (c, s) => fill(c, s, "#e8e8e8");
	return surface(128, base, color, height, roughness, 3, repeat);
}
/** Generic bumpy stone: rocks and rubble. */
function stoneSurface(base) {
	const color = (c, s, r) => {
		fill(c, s, hex(base));
		specks(c, s, r, 700, ["rgba(255,255,255,0.18)", "rgba(0,0,0,0.08)"], 1, 4);
	};
	const height = (c, s, r) => {
		fill(c, s, "#808080");
		blotches(c, s, r, 50, "rgba(255,255,255,0.3)", 4, 18);
		blotches(c, s, r, 30, "rgba(0,0,0,0.3)", 4, 14);
		cracks(c, s, r, 4, "#303030", 2);
	};
	const roughness = (c, s, r) => {
		fill(c, s, "#e6e6e6");
		specks(c, s, r, 300, ["#c0c0c0"], 1, 3);
	};
	return surface(128, base, color, height, roughness, 3, 1);
}
/** Bark/foliage-style noise so vegetation isn't flat-shaded either. */
function foliageSurface(base) {
	const color = (c, s, r) => {
		fill(c, s, hex(base));
		specks(c, s, r, 700, ["rgba(0,0,0,0.18)", "rgba(255,255,255,0.1)"], 1, 4);
	};
	const height = (c, s, r) => {
		fill(c, s, "#808080");
		for (let x = 0; x < s; x += 6) {
			c.fillStyle = r() > .5 ? "#6a6a6a" : "#9a9a9a";
			c.fillRect(x, 0, 3, s);
		}
	};
	const roughness = (c, s) => fill(c, s, "#d8d8d8");
	return surface(64, base, color, height, roughness, 2, 1);
}
/** Clones a map set with its own tiling (the image data stays shared on the GPU). */
function tiled(maps, x, y) {
	const out = {};
	for (const [k, t] of Object.entries(maps)) {
		if (!t) continue;
		const c = t.clone();
		c.repeat.set(x, y);
		out[k] = c;
	}
	return out;
}
function pbr(maps, extra = {}) {
	return new MeshStandardMaterial({
		...maps,
		roughness: 1,
		...extra
	});
}
var GRAVITY = 22;
var BRIDGE_WIDTH = 9;
var PLAYER_SPAWN = {
	x: 0,
	z: -10,
	clear: 25
};
var AIM_ASSIST_ANGLE = .07;
var AIM_ASSIST_DISTANCE = 55;
var CITY_NEON = [
	58879,
	16727450,
	11032055,
	2282478
];
var CITY_MODELS = [
	"building-skyscraper-a",
	"building-skyscraper-b",
	"building-skyscraper-c",
	"building-skyscraper-d",
	"building-skyscraper-e",
	"building-a",
	"building-b",
	"building-c",
	"building-d"
];
var INDUSTRIAL_MODELS = [
	"building-a",
	"building-b",
	"building-c",
	"building-d",
	"building-e",
	"building-f",
	"building-g",
	"building-h",
	"building-i",
	"building-j",
	"building-k",
	"building-l"
];
var INDUSTRIAL_PROPS = [
	"shipping-container-a",
	"shipping-container-b",
	"shipping-container-c",
	"detail-tank",
	"detail-tank-large",
	"chimney-medium"
];
var FOREST_MODELS = [
	"tree",
	"tree-high",
	"plant",
	"rocks-low",
	"rocks-high",
	"stones",
	"patch-grass",
	"patch-dirt"
];
var SUBURBAN_MODELS = [
	"building-type-a",
	"building-type-b",
	"building-type-c",
	"building-type-d",
	"building-type-e",
	"building-type-f",
	"building-type-g",
	"building-type-h",
	"building-type-i",
	"building-type-j",
	"building-type-k",
	"building-type-l",
	"building-type-m",
	"building-type-n",
	"building-type-o",
	"building-type-p",
	"building-type-q",
	"building-type-r",
	"building-type-s",
	"building-type-t",
	"building-type-u"
];
var PLATFORMER_MODELS = [
	"tree",
	"tree-snow",
	"tree-pine-snow",
	"tree-pine-snow-small",
	"hedge",
	"plant",
	"flowers",
	"mushrooms",
	"rocks",
	"stones",
	"fence-straight",
	"sign",
	"crate",
	"barrel",
	"block-grass-low-large",
	"block-snow-low-large"
];
var PLATFORMER_TROPICAL = [
	"tree",
	"hedge",
	"plant",
	"flowers",
	"mushrooms",
	"rocks",
	"stones",
	"fence-straight",
	"sign",
	"crate",
	"barrel",
	"block-grass-low-large"
];
var PLATFORMER_SNOW = [
	"tree-snow",
	"tree-pine-snow",
	"tree-pine-snow-small",
	"rocks",
	"stones",
	"fence-straight",
	"sign",
	"crate",
	"barrel",
	"block-snow-low-large"
];
var PLATFORMER_SCALE = {
	tree: 7,
	"tree-snow": 7,
	"tree-pine-snow": 6,
	"tree-pine-snow-small": 3.2,
	hedge: 1.8,
	plant: 1.6,
	flowers: .9,
	mushrooms: .8,
	rocks: 1.5,
	stones: .8,
	"fence-straight": 2,
	sign: 2.6,
	crate: 1.4,
	barrel: 1.5,
	"block-grass-low-large": 2.4,
	"block-snow-low-large": 2.4
};
var HOLIDAY_MODELS = [
	"tree-snow-a",
	"tree-snow-b",
	"tree-snow-c",
	"tree-decorated-snow",
	"snowman",
	"snowman-hat",
	"lantern",
	"present-a-cube",
	"present-a-rectangle",
	"present-b-cube",
	"present-b-round",
	"reindeer",
	"sled",
	"sled-long",
	"candy-cane-red",
	"candy-cane-green",
	"snow-pile",
	"snow-flat",
	"snow-flat-large",
	"rocks-large",
	"rocks-medium",
	"rocks-small",
	"wreath",
	"nutcracker",
	"gingerbread-man"
];
var CABIN_PARTS = [
	"cabin-wall",
	"cabin-doorway",
	"cabin-window-a",
	"cabin-roof",
	"cabin-roof-snow",
	"cabin-roof-snow-chimney",
	"cabin-roof-top",
	"floor-wood-snow"
];
var HOLIDAY_SCALE = {
	"tree-snow-a": 5.5,
	"tree-snow-b": 5.5,
	"tree-snow-c": 5,
	"tree-decorated-snow": 6,
	snowman: 2.2,
	"snowman-hat": 2.4,
	lantern: 3.2,
	"present-a-cube": 1,
	"present-a-rectangle": 1,
	"present-b-cube": 1,
	"present-b-round": 1,
	reindeer: 2.2,
	sled: 1.6,
	"sled-long": 2.2,
	"candy-cane-red": 1.6,
	"candy-cane-green": 1.6,
	"snow-pile": 1.6,
	"snow-flat": 6,
	"snow-flat-large": 9,
	"rocks-large": 3,
	"rocks-medium": 2.2,
	"rocks-small": 1.4,
	wreath: 1.2,
	nutcracker: 2.6,
	"gingerbread-man": 1.6
};
var Game = class {
	renderer;
	composer;
	bloom;
	scene = new Scene();
	camera = new PerspectiveCamera(70, 1, .1, 2e3);
	timer = new Timer();
	sun;
	hemi;
	raf = 0;
	container;
	opts;
	disposed = false;
	mobile;
	trainingFpsTime = 0;
	trainingFrames = 0;
	trainingTarget = null;
	debugFrameMs = [];
	debugWindowMs = 0;
	debugVisionRaycasts = 0;
	input = {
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
	player;
	pos = new Vector3(PLAYER_SPAWN.x, 0, PLAYER_SPAWN.z);
	vy = 0;
	grounded = true;
	yaw = 0;
	pitch = .18;
	hp = 100;
	weapons = [WEAPONS[0], null];
	ammoBySlot = [WEAPONS[0].mag, 0];
	activeWeapon = 0;
	reloadT = 0;
	fireCd = 0;
	kills = 0;
	medkits = 0;
	healT = 0;
	vehicle = null;
	camKick = 0;
	over = null;
	character;
	crouching = false;
	prone = false;
	rescueTimer = 0;
	buildings = [];
	/** Trunk and rock-base footprints for decorative GLB props. */
	propColliders = [];
	trainingColliders = [];
	cityModelsPromise = null;
	industrialModelsPromise = null;
	industrialPropsPromise = null;
	forestModelsPromise = null;
	suburbanModelsPromise = null;
	platformerModelsPromise = null;
	holidayModelsPromise = null;
	cabinPartsPromise = null;
	debris = [];
	vehicles = [];
	bots = [];
	pickups = [];
	medkitPickups = [];
	batches = /* @__PURE__ */ new Map();
	tracers = [];
	sparks = [];
	flash;
	snow;
	biome = ISLANDS[0];
	hudTimer = 0;
	lightTimer = 0;
	raycaster = new Raycaster();
	solidTargets = [];
	matCache = /* @__PURE__ */ new Map();
	stepTimer = 0;
	ambienceTimer = 0;
	wood = woodSurface(9132587, 1);
	wallMaps = /* @__PURE__ */ new Map();
	unitBox = new BoxGeometry(1, 1, 1);
	unitRock = new DodecahedronGeometry(1);
	cones = [
		new ConeGeometry(2, 2, 7),
		new ConeGeometry(1.5, 2, 7),
		new ConeGeometry(1, 2, 7)
	];
	bridges = [];
	hostage = null;
	hills = [];
	groundMeshes = [];
	birds = [];
	get weapon() {
		return this.weapons[this.activeWeapon];
	}
	set weapon(value) {
		this.weapons[this.activeWeapon] = value;
	}
	get ammo() {
		return this.ammoBySlot[this.activeWeapon];
	}
	set ammo(value) {
		this.ammoBySlot[this.activeWeapon] = value;
	}
	constructor(container, opts) {
		this.container = container;
		this.opts = opts;
		this.mobile = matchMedia("(pointer: coarse)").matches;
		this.renderer = new WebGLRenderer({
			antialias: !this.mobile,
			powerPreference: "high-performance"
		});
		if (opts.debugFps) this.renderer.info.autoReset = false;
		this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, this.mobile ? 1.25 : 1.75));
		this.renderer.shadowMap.enabled = true;
		this.renderer.shadowMap.type = 1;
		this.renderer.outputColorSpace = SRGBColorSpace;
		this.renderer.toneMapping = 4;
		this.renderer.toneMappingExposure = .5;
		container.appendChild(this.renderer.domElement);
		this.renderer.domElement.style.touchAction = "none";
		this.composer = new EffectComposer(this.renderer);
		this.composer.addPass(new RenderPass(this.scene, this.camera));
		if (!this.mobile) {
			const ao = new GTAOPass(this.scene, this.camera, container.clientWidth, container.clientHeight);
			ao.updateGtaoMaterial({
				radius: .6,
				distanceExponent: 1,
				thickness: 1,
				scale: 1
			});
			ao.blendIntensity = .55;
			this.composer.addPass(ao);
		}
		this.bloom = new UnrealBloomPass(new Vector2(256, 256), .5, .45, .95);
		this.composer.addPass(this.bloom);
		this.composer.addPass(new OutputPass());
		this.scene.background = new Color(ISLANDS[0].sky);
		this.scene.fog = new Fog(ISLANDS[0].fog, 180, 1e3);
		this.hemi = new HemisphereLight(16777215, 10469258, 1.2);
		this.scene.add(this.hemi);
		this.sun = new DirectionalLight(16777215, 2);
		this.sun.castShadow = true;
		const sm = this.mobile ? 1024 : 2048;
		this.sun.shadow.mapSize.set(sm, sm);
		const sc = this.sun.shadow.camera;
		sc.left = sc.bottom = -45;
		sc.right = sc.top = 45;
		sc.far = 200;
		this.sun.shadow.bias = -5e-4;
		this.scene.add(this.sun, this.sun.target);
		if (!opts.training) this.loadEnvironment();
		if (opts.training) {
			const weapon = WEAPONS.find((item) => item.id === opts.training?.weaponId);
			if (weapon) {
				this.weapons = [weapon, null];
				this.ammoBySlot = [weapon.mag, 0];
			}
			this.pos.set(0, 0, 0);
			this.yaw = 0;
			this.pitch = 0;
		}
		this.character = CHARACTERS.find((c) => c.id === opts.characterId) ?? CHARACTERS[0];
		const def = opts.cosmetics?.shirt ? {
			...this.character,
			shirt: opts.cosmetics.shirt
		} : this.character;
		this.player = new Humanoid(def, opts.cosmetics?.gun ?? WEAPONS[0].color, heroSkin(this.character.id));
		this.player.setGunProfile(this.weapon.id);
		this.player.setWeaponSkin(opts.cosmetics?.weaponSkins?.[this.weapon.id] ?? "morles-void");
		this.scene.add(this.player.root);
		const flashMat = new MeshBasicMaterial({
			color: new Color(16765562).multiplyScalar(4),
			transparent: true,
			blending: 2,
			depthWrite: false
		});
		this.flash = new Mesh(new OctahedronGeometry(.18), flashMat);
		this.flash.visible = false;
		this.scene.add(this.flash);
		const snowGeo = new BufferGeometry();
		const pts = /* @__PURE__ */ new Float32Array(7800);
		for (let i = 0; i < pts.length; i++) pts[i] = (Math.random() - .5) * 60;
		snowGeo.setAttribute("position", new BufferAttribute(pts, 3));
		this.snow = new Points(snowGeo, new PointsMaterial({
			color: 16777215,
			size: .18,
			transparent: true,
			opacity: .85
		}));
		this.snow.visible = false;
		this.scene.add(this.snow);
		if (opts.training) this.buildTrainingWorld(opts.training);
		else {
			this.buildWorld();
			this.flushInstances();
			this.addBirds();
		}
		this.resize();
		window.addEventListener("resize", this.resize);
		this.loop();
	}
	buildTrainingWorld(training) {
		const floor = new Mesh(new PlaneGeometry(240, 240), new MeshStandardMaterial({
			color: 1976635,
			roughness: .92
		}));
		floor.rotation.x = -Math.PI / 2;
		floor.receiveShadow = true;
		this.scene.add(floor);
		this.scene.background = new Color(1120295);
		this.scene.fog = new Fog(1120295, 100, 240);
		this.hemi.color.set(14412542);
		this.sun.position.set(-20, 35, -10);
		this.sun.target.position.set(0, 0, 20);
		const distance = MathUtils.clamp(training.distance, 5, 100);
		if (training.obstacle !== "none") {
			const wall = new Mesh(new BoxGeometry(8, 4, .7), new MeshStandardMaterial({
				color: training.obstacle === "door" ? 9132587 : 6583435,
				roughness: .85
			}));
			wall.position.set(0, 2, distance * .5);
			wall.castShadow = true;
			wall.receiveShadow = true;
			wall.userData.trainingObstacle = training.obstacle;
			this.scene.add(wall);
			this.solidTargets.push(wall);
			this.trainingColliders.push({
				minX: -4,
				maxX: 4,
				minZ: distance * .5 - .35,
				maxZ: distance * .5 + .35,
				height: 4
			});
		}
		if (training.mode === "bots") {
			const botWeapon = WEAPONS.find((item) => item.id === training.botWeaponId) ?? WEAPONS[0];
			this.addBot(0, distance, ISLANDS[0], CHARACTERS[1], botWeapon);
			this.bots[0].cooldown = .2;
			return;
		}
		const target = new Mesh(new BoxGeometry(1, 2, .7), new MeshStandardMaterial({
			color: 2278750,
			emissive: 339478,
			roughness: .55
		}));
		target.position.set(0, 1, distance);
		target.castShadow = true;
		target.userData.trainingTarget = true;
		this.scene.add(target);
		this.trainingTarget = {
			mesh: target,
			hp: Math.max(1, training.targetHp),
			maxHp: Math.max(1, training.targetHp)
		};
	}
	mat(color) {
		let m = this.matCache.get(color);
		if (!m) {
			m = new MeshStandardMaterial({
				color,
				roughness: .85,
				metalness: 0
			});
			this.matCache.set(color, m);
		}
		return m;
	}
	boxMesh(w, h, d, m) {
		const mesh = new Mesh(this.unitBox, m);
		mesh.scale.set(w, h, d);
		mesh.castShadow = true;
		mesh.receiveShadow = true;
		return mesh;
	}
	islandAt(x, z) {
		return ISLANDS.find((i) => Math.hypot(x - i.center[0], z - i.center[1]) < i.radius) ?? null;
	}
	onLand(x, z) {
		if (this.islandAt(x, z)) return true;
		const p = new Vector2(x, z);
		return this.bridges.some(({ a, b }) => {
			const ab = b.clone().sub(a);
			const t = MathUtils.clamp(p.clone().sub(a).dot(ab) / ab.lengthSq(), 0, 1);
			return a.clone().addScaledVector(ab, t).distanceTo(p) < BRIDGE_WIDTH / 2;
		});
	}
	collides(x, z, r, y = 0) {
		for (const b of this.buildings) {
			if (!b.alive) continue;
			for (const c of b.colliders) {
				if (y > c.height) continue;
				if (x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
			}
		}
		for (const c of this.propColliders) if (y <= c.height && x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
		if (this.opts.training) {
			for (const c of this.trainingColliders) if (y <= c.height && x + r > c.minX && x - r < c.maxX && z + r > c.minZ && z - r < c.maxZ) return true;
		}
		return false;
	}
	switchWeapon(slot) {
		if (slot < 0 || slot > 1 || !this.weapons[slot] || slot === this.activeWeapon) return;
		this.activeWeapon = slot;
		this.reloadT = 0;
		this.player.setGunProfile(this.weapon.id);
		if (!this.opts.cosmetics?.gun) this.player.setGunColor(this.weapon.color);
		this.player.setWeaponSkin(this.opts.cosmetics?.weaponSkins?.[this.weapon.id] ?? "morles-void");
	}
	playSound(kind, weaponId) {
		switch (kind) {
			case "shot":
				shot(weaponId ?? this.weapon.id);
				break;
			case "reload":
				reloadSound();
				break;
			case "step":
				stepSound();
				break;
			case "hit":
				hitSound();
				break;
			case "pickup":
				pickupSound();
				break;
			case "ambience": ambienceSound();
		}
	}
	/** Random free point on an island, or null when it's too crowded. */
	freeSpot(island, r, margin, minDist = 0, clearSpawn = false) {
		for (let tries = 0; tries < 80; tries++) {
			const a = r() * Math.PI * 2;
			const d = minDist + Math.sqrt(r()) * (island.radius - margin - minDist);
			const x = island.center[0] + Math.cos(a) * d;
			const z = island.center[1] + Math.sin(a) * d;
			if (this.collides(x, z, margin)) continue;
			if (this.insideBuilding(x, z, 0)) continue;
			if (clearSpawn && Math.hypot(x - PLAYER_SPAWN.x, z - PLAYER_SPAWN.z) < PLAYER_SPAWN.clear) continue;
			if (this.groundHeight(x, z) > 1.2) continue;
			return [x, z];
		}
		return null;
	}
	/** Terrain height at a world point (0 on flat ground, rises over hills). */
	groundHeight(x, z) {
		let h = 0;
		for (const hill of this.hills) {
			const d = Math.hypot(x - hill.x, z - hill.z);
			if (d >= hill.r) continue;
			const k = 1 - d / hill.r;
			h += hill.h * k * k * (3 - 2 * k);
		}
		return h;
	}
	/** True when the point lies inside a building's footprint (plus a pad). */
	insideBuilding(x, z, pad = 0) {
		for (const b of this.buildings) {
			if (!b.alive) continue;
			if (x > b.group.position.x - b.w / 2 - pad && x < b.group.position.x + b.w / 2 + pad && z > b.group.position.z - b.d / 2 - pad && z < b.group.position.z + b.d / 2 + pad) return true;
		}
		return false;
	}
	/** Queues every mesh of a temporary prop group as an instance; the group itself is discarded. */
	instanceProp(g) {
		g.updateMatrixWorld(true);
		g.traverse((o) => {
			if (!(o instanceof Mesh)) return;
			const key = `${o.geometry.uuid}:${o.material.uuid}`;
			let b = this.batches.get(key);
			if (!b) this.batches.set(key, b = {
				geo: o.geometry,
				mat: o.material,
				matrices: []
			});
			b.matrices.push(o.matrixWorld.clone());
		});
	}
	flushInstances() {
		for (const b of this.batches.values()) {
			const im = new InstancedMesh(b.geo, b.mat, b.matrices.length);
			b.matrices.forEach((m, i) => im.setMatrixAt(i, m));
			im.castShadow = true;
			im.receiveShadow = true;
			im.computeBoundingSphere();
			this.scene.add(im);
			this.solidTargets.push(im);
		}
		this.batches.clear();
	}
	buildWorld() {
		const water = new Mesh(new PlaneGeometry(3600, 3600), new MeshStandardMaterial({
			color: 3127520,
			roughness: .2,
			metalness: .05,
			transparent: true,
			opacity: .9
		}));
		water.rotation.x = -Math.PI / 2;
		water.position.y = -.6;
		water.receiveShadow = true;
		water.name = "water";
		this.scene.add(water);
		const center = ISLANDS[0];
		for (const isl of ISLANDS) {
			const ground = new Mesh(new CylinderGeometry(isl.radius, isl.radius + 6, 2, 72), pbr(groundSurface(isl.id, isl.ground)));
			ground.position.set(isl.center[0], -1, isl.center[1]);
			ground.receiveShadow = true;
			ground.userData.island = isl;
			this.groundMeshes.push(ground);
			this.scene.add(ground);
			const beach = new Mesh(new TorusGeometry(isl.radius + 1.5, 1.6, 6, 72), this.mat(isl.id === "snow" ? 15398143 : isl.id === "urban" ? 8226712 : 16245680));
			beach.receiveShadow = true;
			beach.rotation.x = Math.PI / 2;
			beach.position.set(isl.center[0], -.5, isl.center[1]);
			this.scene.add(beach);
			if (isl !== center) this.addBridge(center, isl);
		}
		const r = rng(1337);
		for (const isl of ISLANDS) this.populateIsland(isl, r);
		this.placeHostage(r);
		this.deformGrounds();
	}
	addBridge(a, b) {
		const A = new Vector2(...a.center);
		const B = new Vector2(...b.center);
		const dir = B.clone().sub(A).normalize();
		const start = A.clone().addScaledVector(dir, a.radius - 4);
		const end = B.clone().addScaledVector(dir, -(b.radius - 4));
		this.bridges.push({
			a: start,
			b: end
		});
		const len = start.distanceTo(end);
		const mid = start.clone().add(end).multiplyScalar(.5);
		const deck = this.boxMesh(BRIDGE_WIDTH, .4, len, pbr(tiled(this.wood, 1, len / 8)));
		deck.position.set(mid.x, -.15, mid.y);
		deck.rotation.y = Math.atan2(dir.x, dir.y);
		this.scene.add(deck);
		for (let s = -1; s <= 1; s += 2) {
			const rail = this.boxMesh(.3, .8, len, this.mat(6044186));
			rail.position.set(mid.x + dir.y * s * (BRIDGE_WIDTH / 2), .4, mid.y - dir.x * s * (BRIDGE_WIDTH / 2));
			rail.rotation.y = deck.rotation.y;
			this.scene.add(rail);
		}
	}
	populateIsland(isl, r) {
		const style = {
			tropical: {
				walls: [
					16048577,
					14262374,
					10738121
				],
				roof: 10239278,
				count: 14,
				floors: [1, 2]
			},
			snow: {
				walls: [
					9132587,
					7160866,
					10506797
				],
				roof: 16317180,
				count: 14,
				floors: [1, 2]
			},
			desert: {
				walls: [
					13804652,
					12750422,
					15254671
				],
				roof: 11565635,
				count: 15,
				floors: [1, 2]
			},
			urban: {
				walls: [
					8141549,
					959977,
					15485081,
					3359061
				],
				roof: 2042167,
				count: 22,
				floors: [3, 7]
			}
		}[isl.id];
		const central = isl === ISLANDS[0];
		const spot = (margin, minDist, place, clearSpawn = false) => {
			const p = this.freeSpot(isl, r, margin, minDist, clearSpawn);
			if (p) place(p[0], p[1]);
		};
		for (let i = 0; i < style.count; i++) {
			const urban = isl.id === "urban";
			const desert = isl.id === "desert";
			if (urban) {
				const w = 10 + r() * 8;
				const d = 10 + r() * 8;
				const height = 30 + r() * 40;
				spot(Math.max(w, d) / 2 + 3, central ? 14 : 6, (x, z) => this.addCityBuilding(x, z, w, d, height, i), false);
				continue;
			}
			if (desert) {
				const w = 14 + r() * 10;
				const d = 12 + r() * 10;
				const height = 10 + r() * 14;
				spot(Math.max(w, d) / 2 + 3, central ? 14 : 6, (x, z) => this.addIndustrialBuilding(x, z, w, d, height, i), false);
				continue;
			}
			if (isl.id === "tropical") {
				const w = 12 + r() * 6;
				const d = 12 + r() * 6;
				const height = 7 + r() * 3;
				spot(Math.max(w, d) / 2 + 3, central ? 14 : 6, (x, z) => this.addSuburbanBuilding(x, z, w, d, height, i), true);
				continue;
			}
			const w = 12 + r() * 6;
			const d = 12 + r() * 6;
			const height = 5 + r() * 1.5;
			spot(Math.max(w, d) / 2 + 3, central ? 14 : 6, (x, z) => this.addCabinBuilding(x, z, w, d, height, i), true);
		}
		this.addHills(isl, r);
		const mats = this.propMaterials();
		const props = isl.id === "urban" ? 16 : isl.id === "tropical" ? 0 : 34;
		for (let i = 0; i < props; i++) {
			const p = this.freeSpot(isl, r, 1.5, 4);
			if (!p) continue;
			const g = new Group();
			const part = (geo, m) => {
				const mesh = new Mesh(geo, m);
				g.add(mesh);
				return mesh;
			};
			if (isl.id === "snow") {
				const trunk = part(this.unitBox, mats.pineTrunk);
				trunk.scale.set(.4, 1.2, .4);
				trunk.position.y = .6;
				this.cones.forEach((geo, k) => part(geo, k === 2 ? mats.snowCap : mats.pine).position.y = 1.8 + k * 1.2);
			} else if (isl.id === "desert") {
				if (r() < .6) {
					const body = part(this.unitBox, mats.cactus);
					body.scale.set(.6, 3, .6);
					body.position.y = 1.5;
					const arm1 = part(this.unitBox, mats.cactus);
					arm1.scale.set(.4, 1.2, .4);
					arm1.position.set(.6, 2, 0);
					const arm2 = part(this.unitBox, mats.cactus);
					arm2.scale.set(.4, 1, .4);
					arm2.position.set(-.6, 1.6, 0);
				} else {
					const rock = part(this.unitRock, mats.rock);
					rock.scale.setScalar(1 + r() * 1.2);
					rock.position.y = .5;
				}
			} else {
				const pole = part(this.unitBox, mats.pole);
				pole.scale.set(.2, 5, .2);
				pole.position.y = 2.5;
				const lamp = part(this.unitBox, i % 2 ? mats.neonPink : mats.neonCyan);
				lamp.scale.set(.8, .25, .4);
				lamp.position.set(.3, 5, 0);
			}
			g.position.set(p[0], 0, p[1]);
			g.rotation.y = r() * Math.PI * 2;
			this.instanceProp(g);
		}
		if (isl.id === "tropical") this.scatterForest(isl, r);
		if (isl.id === "tropical" || isl.id === "snow") this.scatterPlatformer(isl, r);
		if (isl.id === "snow") this.scatterHoliday(isl, r);
		if (isl.id === "desert") for (let i = 0; i < 18; i++) {
			const p = this.freeSpot(isl, r, 2.5, 5);
			if (p) this.addIndustrialProp(p[0], p[1], i);
		}
		for (let i = 0; i < 8; i++) {
			const p = this.freeSpot(isl, r, 1.5, 4);
			if (!p) continue;
			const g = new Group();
			const rock = new Mesh(this.unitRock, isl.id === "snow" ? mats.snowRock : mats.rock);
			rock.scale.set(.5 + r() * .8, .4 + r() * .5, .5 + r() * .8);
			rock.position.y = .2;
			g.add(rock);
			g.position.set(p[0], 0, p[1]);
			g.rotation.y = r() * Math.PI * 2;
			this.instanceProp(g);
		}
		for (let i = 0; i < 2; i++) spot(3.5, 8, (x, z) => this.addVehicle(x, z, r() * Math.PI * 2));
		for (let i = 0; i < 6; i++) spot(1.2, 3, (x, z) => this.addPickup(x, z, WEAPONS[1 + Math.floor(r() * (WEAPONS.length - 1))]));
		for (let i = 0; i < 4; i++) spot(1.2, 3, (x, z) => this.addMedkit(x, z));
		const botCount = central ? 10 : 8;
		const opponents = CHARACTERS.filter((character) => character.id !== this.character.id);
		for (let i = 0; i < botCount; i++) spot(1, central ? 30 : 5, (x, z) => this.addBot(x, z, isl, opponents[i % opponents.length], WEAPONS[Math.floor(r() * WEAPONS.length)]));
	}
	/** Gentle rolling hills so the map isn't completely flat. */
	addHills(isl, r) {
		const count = isl.id === "urban" ? 2 : isl.id === "tropical" ? 5 : 4;
		for (let i = 0; i < count; i++) {
			const hr = 16 + r() * 16;
			const hh = 3.5 + r() * 5;
			const p = this.freeSpot(isl, r, hr + 3, isl === ISLANDS[0] ? 30 : 12, isl === ISLANDS[0]);
			if (!p) continue;
			this.hills.push({
				x: p[0],
				z: p[1],
				r: hr,
				h: hh
			});
		}
	}
	/** Displaces each island's top surface to match the generated hills. */
	deformGrounds() {
		for (const mesh of this.groundMeshes) {
			const isl = mesh.userData.island;
			const geo = mesh.geometry;
			const pos = geo.attributes.position;
			const cx = isl.center[0];
			const cz = isl.center[1];
			for (let i = 0; i < pos.count; i++) {
				if (pos.getY(i) < .5) continue;
				const wx = cx + pos.getX(i);
				const wz = cz + pos.getZ(i);
				pos.setY(i, 1 + this.groundHeight(wx, wz));
			}
			pos.needsUpdate = true;
			geo.computeVertexNormals();
		}
	}
	/** Optional HDRI sky + image-based lighting (falls back to the biome sky). */
	async loadEnvironment() {
		try {
			const { RGBELoader } = await import("../_libs/three6.mjs").then((n) => n.RGBELoader_exports);
			const tex = await new RGBELoader().loadAsync("/textures/golden_gate_hills_2k.hdr");
			if (this.disposed) return;
			tex.mapping = 303;
			const pmrem = new PMREMGenerator(this.renderer);
			const env = pmrem.fromEquirectangular(tex).texture;
			pmrem.dispose();
			tex.dispose();
			this.scene.background = env;
			this.scene.backgroundIntensity = .45;
		} catch (err) {
			console.warn("HDRI no disponible; se mantiene el cielo por bioma.", err);
		}
	}
	/** Simple birds (two flapping wings) circling high in the sky. */
	addBirds() {
		const mat = new MeshBasicMaterial({ color: 3093824 });
		for (let i = 0; i < 7; i++) {
			const g = new Group();
			const wing = (side) => {
				const w = new Mesh(this.unitBox, mat);
				w.scale.set(1.6, .06, .5);
				w.position.x = side * .9;
				g.add(w);
				return w;
			};
			const wingL = wing(-1);
			const wingR = wing(1);
			g.position.set((Math.random() - .5) * 300, 34 + Math.random() * 20, (Math.random() - .5) * 300);
			this.scene.add(g);
			this.birds.push({
				group: g,
				wingL,
				wingR,
				radius: 30 + Math.random() * 60,
				angle: Math.random() * Math.PI * 2,
				speed: .05 + Math.random() * .1,
				height: 34 + Math.random() * 20
			});
		}
	}
	propMats = null;
	propMaterials() {
		return this.propMats ??= propMaterials(this.mat(2238513));
	}
	addBuilding(x, z, w, d, floors, color, roof) {
		const h = floors * 3;
		const group = new Group();
		group.position.set(x, 0, z);
		const key = String(color);
		let maps = this.wallMaps.get(key);
		if (!maps) this.wallMaps.set(key, maps = cabinSurface(color, color));
		const wallMat = pbr(tiled(maps, Math.max(1, Math.round(w / 3)), floors));
		const meshes = [];
		const colliders = [];
		const wall = (px, py, pz, sx, sy, sz, solid = true) => {
			if (sx <= 0 || sy <= 0 || sz <= 0) return;
			const mesh = this.boxMesh(sx, sy, sz, wallMat);
			mesh.position.set(px, py, pz);
			group.add(mesh);
			meshes.push(mesh);
			if (!solid) return;
			colliders.push({
				minX: x + px - sx / 2,
				maxX: x + px + sx / 2,
				minZ: z + pz - sz / 2,
				maxZ: z + pz + sz / 2,
				height: py + sy / 2
			});
		};
		const t = .35;
		const doorW = 2;
		const doorH = 2.2;
		const frontZ = d / 2 - t / 2;
		wall(-(w + doorW) / 4, h / 2, frontZ, (w - doorW) / 2, h, t);
		wall((w + doorW) / 4, h / 2, frontZ, (w - doorW) / 2, h, t);
		wall(0, (h + doorH) / 2, frontZ, doorW, h - doorH, t, false);
		const doorPanel = this.boxMesh(1.9, doorH * .94, .1, this.mat(7031339));
		const hinge = new Group();
		hinge.position.set(-.95, 0, frontZ - t / 2 - .05);
		doorPanel.position.set(1.9 / 2, doorH * .94 / 2, 0);
		hinge.add(doorPanel);
		group.add(hinge);
		const doorCollider = {
			minX: x - doorW / 2,
			maxX: x + doorW / 2,
			minZ: z + frontZ - .42,
			maxZ: z + frontZ - .05,
			height: doorH * .94
		};
		colliders.push(doorCollider);
		const door = {
			hinge,
			panel: doorPanel,
			collider: doorCollider,
			hp: 50,
			open: false,
			swing: 0
		};
		const interiorLight = new PointLight(16769976, 30, 30, 2);
		interiorLight.position.set(0, Math.min(h - .6, 3), 0);
		group.add(interiorLight);
		const windowW = Math.min(1.6, w * .28);
		const windowBottom = .9;
		const windowTop = 2.1;
		const backZ = -d / 2 + t / 2;
		wall(-(w + windowW) / 4, h / 2, backZ, (w - windowW) / 2, h, t);
		wall((w + windowW) / 4, h / 2, backZ, (w - windowW) / 2, h, t);
		wall(0, windowBottom / 2, backZ, windowW, windowBottom, t);
		wall(0, (windowTop + h) / 2, backZ, windowW, h - windowTop, t, false);
		for (const side of [-1, 1]) {
			const sideX = side * (w / 2 - t / 2);
			wall(sideX, h / 2, -(d + windowW) / 4, t, h, (d - windowW) / 2);
			wall(sideX, h / 2, (d + windowW) / 4, t, h, (d - windowW) / 2);
			wall(sideX, windowBottom / 2, 0, t, windowBottom, windowW);
			wall(sideX, (windowTop + h) / 2, 0, t, h - windowTop, windowW, false);
		}
		const partitionZ = 0;
		const partitionDoor = 1.8;
		wall(-(w + partitionDoor) / 4, h / 2, partitionZ, (w - partitionDoor) / 2, h, t);
		wall((w + partitionDoor) / 4, h / 2, partitionZ, (w - partitionDoor) / 2, h, t);
		wall(0, (h + doorH) / 2, partitionZ, partitionDoor, h - doorH, t, false);
		const roofMesh = this.boxMesh(w + .8, .6, d + .8, this.mat(roof));
		roofMesh.position.y = h + .2;
		group.add(roofMesh);
		const top = new Mesh(new ConeGeometry(Math.max(w, d) * .72, 2.2, 4), this.mat(roof));
		top.rotation.y = Math.PI / 4;
		top.position.y = h + 1.5;
		top.castShadow = true;
		group.add(top);
		const floor = new Mesh(new PlaneGeometry(w - .8, d - .8), this.mat(7035723));
		floor.rotation.x = -Math.PI / 2;
		floor.position.y = .02;
		floor.userData.building = void 0;
		group.add(floor);
		this.scene.add(group);
		const maxHp = 160;
		const b = {
			group,
			hp: maxHp,
			maxHp,
			color,
			wallMat,
			alive: true,
			w,
			d,
			h,
			meshes: group.children.filter((child) => child instanceof Mesh),
			colliders,
			doors: [door],
			light: interiorLight
		};
		doorPanel.userData.building = b;
		doorPanel.userData.door = door;
		b.meshes.push(doorPanel);
		b.meshes.forEach((mesh) => {
			mesh.userData.building = b;
			this.solidTargets.push(mesh);
		});
		this.buildings.push(b);
	}
	/** Loads the Kenney city models once (GLB), cached. */
	loadCityModels() {
		if (!this.cityModelsPromise) this.cityModelsPromise = (async () => {
			try {
				const { GLTFLoader } = await import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports);
				const loader = new GLTFLoader();
				return await Promise.all(CITY_MODELS.map(async (name) => {
					return (await loader.loadAsync("/models/city_commercial/" + name + ".glb")).scene;
				}));
			} catch (err) {
				console.warn("Modelos de ciudad no disponibles; se usan edificios procedurales.", err);
				return null;
			}
		})();
		return this.cityModelsPromise;
	}
	/** Skyscraper for the neon island: colliders first, GLB swapped in async. */
	addCityBuilding(x, z, w, d, height, index) {
		const group = new Group();
		group.position.set(x, 0, z);
		const neon = CITY_NEON[index % CITY_NEON.length];
		const light = new PointLight(neon, 26, 20, 2);
		light.position.set(0, 2, 0);
		group.add(light);
		const b = {
			group,
			hp: 300,
			maxHp: 300,
			color: neon,
			wallMat: null,
			alive: true,
			w,
			d,
			h: height,
			meshes: [],
			colliders: [{
				minX: x - w / 2,
				maxX: x + w / 2,
				minZ: z - d / 2,
				maxZ: z + d / 2,
				height
			}],
			doors: [],
			light
		};
		this.buildings.push(b);
		this.scene.add(group);
		this.loadCityModels().then((models) => {
			if (!models || !b.alive || this.disposed) return;
			this.applyCityModel(b, models[index % models.length], height, neon);
		});
	}
	/** Swaps the placeholder for a cloned, rotated, glowing GLB skyscraper. */
	applyCityModel(b, src, height, neon) {
		const model = src.clone(true);
		const raw = new Box3().setFromObject(model);
		const rawSize = raw.getSize(new Vector3());
		const rawCenter = raw.getCenter(new Vector3());
		const neonMat = new MeshBasicMaterial({ color: new Color(neon).multiplyScalar(3) });
		const stripY = () => raw.min.y + rawSize.y * (.2 + Math.random() * .6);
		const strip = (width, x, y, z, rotY = 0) => {
			const s = new Mesh(new BoxGeometry(width, rawSize.y * .012, .03), neonMat);
			s.position.set(x, y, z);
			s.rotation.y = rotY;
			model.add(s);
		};
		strip(rawSize.x * .5, rawCenter.x, stripY(), raw.max.z);
		strip(rawSize.x * .5, rawCenter.x, stripY(), raw.min.z);
		strip(rawSize.z * .5, raw.max.x, stripY(), rawCenter.z, Math.PI / 2);
		const size = new Box3().setFromObject(model).getSize(new Vector3());
		const scale = size.y > 0 ? height / size.y : 1;
		model.scale.setScalar(scale);
		model.rotation.y = b.doors.length ? 0 : Math.random() * Math.PI * 2;
		const box2 = new Box3().setFromObject(model);
		model.position.y -= box2.min.y;
		model.position.x -= (box2.min.x + box2.max.x) / 2;
		model.position.z -= (box2.min.z + box2.max.z) / 2;
		b.group.add(model);
		const meshes = [];
		const mats = [];
		model.traverse((o) => {
			if (!(o instanceof Mesh)) return;
			o.castShadow = true;
			o.receiveShadow = true;
			meshes.push(o);
			for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
				const sm = m;
				if (sm && "color" in sm && !mats.includes(sm)) mats.push(sm);
			}
		});
		meshes.forEach((m) => {
			m.userData.building = b;
			this.solidTargets.push(m);
		});
		b.meshes.push(...meshes);
		b.mats = mats;
		b.group.updateMatrixWorld(true);
		const wb = new Box3().setFromObject(model);
		b.w = wb.max.x - wb.min.x;
		b.d = wb.max.z - wb.min.z;
		b.h = wb.max.y - wb.min.y;
		b.group.position.x = (wb.min.x + wb.max.x) / 2;
		b.group.position.z = (wb.min.z + wb.max.z) / 2;
		b.colliders = [{
			minX: wb.min.x,
			maxX: wb.max.x,
			minZ: wb.min.z,
			maxZ: wb.max.z,
			height: wb.max.y
		}];
	}
	/** Loads the Kenney industrial models once (GLB), cached. */
	loadIndustrialModels() {
		if (!this.industrialModelsPromise) this.industrialModelsPromise = (async () => {
			try {
				const { GLTFLoader } = await import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports);
				const loader = new GLTFLoader();
				return await Promise.all(INDUSTRIAL_MODELS.map(async (name) => {
					return (await loader.loadAsync("/models/city_industrial/" + name + ".glb")).scene;
				}));
			} catch (err) {
				console.warn("Modelos industriales no disponibles; se usan edificios procedurales.", err);
				return null;
			}
		})();
		return this.industrialModelsPromise;
	}
	/** Loads the industrial debris props (containers, tanks, chimneys). */
	loadIndustrialProps() {
		if (!this.industrialPropsPromise) this.industrialPropsPromise = (async () => {
			try {
				const { GLTFLoader } = await import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports);
				const loader = new GLTFLoader();
				return await Promise.all(INDUSTRIAL_PROPS.map(async (name) => {
					return (await loader.loadAsync("/models/city_industrial/" + name + ".glb")).scene;
				}));
			} catch (err) {
				console.warn("Escombros industriales no disponibles.", err);
				return null;
			}
		})();
		return this.industrialPropsPromise;
	}
	/** Clones a GLB scene, scales it to the target height, rotates it randomly
	*  and seats it on the ground. The materials are left untouched. */
	placeGlbModel(b, src, height) {
		const model = src.clone(true);
		const size = new Box3().setFromObject(model).getSize(new Vector3());
		const scale = size.y > 0 ? height / size.y : 1;
		model.scale.setScalar(scale);
		model.rotation.y = b.doors.length > 0 ? 0 : Math.random() * Math.PI * 2;
		const box2 = new Box3().setFromObject(model);
		model.position.y -= box2.min.y;
		model.position.x -= (box2.min.x + box2.max.x) / 2;
		model.position.z -= (box2.min.z + box2.max.z) / 2;
		b.group.add(model);
		return model;
	}
	/** Registers a placed GLB clone: shadows, bullet targets, damage mats,
	*  real Box3 colliders and footprint. */
	registerGlbModel(b, model) {
		const meshes = [];
		const mats = [];
		model.traverse((o) => {
			if (!(o instanceof Mesh)) return;
			o.castShadow = true;
			o.receiveShadow = true;
			meshes.push(o);
			for (const m of Array.isArray(o.material) ? o.material : [o.material]) {
				const sm = m;
				if (sm && "color" in sm && !mats.includes(sm)) mats.push(sm);
			}
		});
		meshes.forEach((m) => {
			m.userData.building = b;
			this.solidTargets.push(m);
		});
		b.meshes.push(...meshes);
		b.mats = mats;
		b.group.updateMatrixWorld(true);
		const wb = new Box3().setFromObject(model);
		b.w = wb.max.x - wb.min.x;
		b.d = wb.max.z - wb.min.z;
		b.h = wb.max.y - wb.min.y;
		b.group.position.x = (wb.min.x + wb.max.x) / 2;
		b.group.position.z = (wb.min.z + wb.max.z) / 2;
		if (b.doors.length > 0) {
			const door = b.doors[0];
			const layout = suburbanCollisionLayout(b.group.position.x, b.group.position.z, b.w, b.d, b.h);
			b.colliders = [...layout.walls, door.collider];
			Object.assign(door.collider, layout.door);
			door.hinge.position.set(layout.hingeX, 0, layout.hingeZ);
		} else b.colliders = [{
			minX: wb.min.x,
			maxX: wb.max.x,
			minZ: wb.min.z,
			maxZ: wb.max.z,
			height: wb.max.y
		}];
	}
	/** Register only tree trunks and rock bases; leaves stay non-solid. */
	registerPropCollider(name, x, z, targetHeight) {
		const isTree = name.includes("tree");
		const isRock = name.includes("rock") || name.includes("stone") || name.includes("boulder");
		if (!isTree && !isRock) return;
		const radius = isTree ? Math.max(.38, targetHeight * .055) : Math.max(.45, targetHeight * .28);
		this.propColliders.push({
			minX: x - radius,
			maxX: x + radius,
			minZ: z - radius,
			maxZ: z + radius,
			height: isTree ? targetHeight * .62 : targetHeight
		});
	}
	/** Industrial factory/warehouse for Dunas Rojas: colliders first, then the
	*  GLB model is swapped in asynchronously. */
	addIndustrialBuilding(x, z, w, d, height, index) {
		const group = new Group();
		group.position.set(x, 0, z);
		const light = new PointLight(16755251, 12, 12, 2);
		light.position.set(0, 2, 0);
		group.add(light);
		const b = {
			group,
			hp: 260,
			maxHp: 260,
			color: 9067059,
			wallMat: null,
			alive: true,
			w,
			d,
			h: height,
			meshes: [],
			colliders: [{
				minX: x - w / 2,
				maxX: x + w / 2,
				minZ: z - d / 2,
				maxZ: z + d / 2,
				height
			}],
			doors: [],
			light
		};
		this.buildings.push(b);
		this.scene.add(group);
		this.loadIndustrialModels().then((models) => {
			if (!models || !b.alive || this.disposed) return;
			const model = this.placeGlbModel(b, models[index % models.length], height);
			this.registerGlbModel(b, model);
		});
	}
	/** Industrial debris (containers, tanks, chimneys) blocking movement. */
	addIndustrialProp(x, z, index) {
		const group = new Group();
		group.position.set(x, 0, z);
		const b = {
			group,
			hp: 80,
			maxHp: 80,
			color: 7041664,
			wallMat: null,
			alive: true,
			w: 4,
			d: 4,
			h: 3,
			meshes: [],
			colliders: [{
				minX: x - 2,
				maxX: x + 2,
				minZ: z - 2,
				maxZ: z + 2,
				height: 3
			}],
			doors: [],
			light: new PointLight(0, 0, 1, 2)
		};
		this.buildings.push(b);
		this.scene.add(group);
		this.loadIndustrialProps().then((models) => {
			if (!models || !b.alive || this.disposed) return;
			const model = this.placeGlbModel(b, models[index % models.length], 4.5);
			this.registerGlbModel(b, model);
		});
	}
	/** Loads the Kenney mini-forest models once (GLB), cached. */
	loadForestModels() {
		if (!this.forestModelsPromise) this.forestModelsPromise = (async () => {
			try {
				const { GLTFLoader } = await import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports);
				const loader = new GLTFLoader();
				return await Promise.all(FOREST_MODELS.map(async (name) => {
					const scene = (await loader.loadAsync("/models/mini_forest/" + name + ".glb")).scene;
					return {
						name,
						scene,
						size: new Box3().setFromObject(scene).getSize(new Vector3())
					};
				}));
			} catch (err) {
				console.warn("Mini-forest no disponible.", err);
				return null;
			}
		})();
		return this.forestModelsPromise;
	}
	/** Paints the tropical island with trees, plants, rocks and grass patches. */
	scatterForest(isl, r) {
		this.loadForestModels().then((models) => {
			if (!models || this.disposed) return;
			const of = (...names) => {
				const pool = models.filter((m) => names.includes(m.name));
				return pool.length ? pool : models;
			};
			const trees = of("tree", "tree-high");
			const plants = of("plant", "rocks-low", "rocks-high", "stones");
			const patches = of("patch-grass", "patch-dirt");
			const add = (model, target, patch, x, z) => {
				const clone = model.scene.clone(true);
				const denom = patch ? Math.max(model.size.x, model.size.z) : model.size.y;
				clone.scale.setScalar(denom > 0 ? target / denom : 1);
				clone.rotation.y = r() * Math.PI * 2;
				clone.traverse((o) => {
					if (o instanceof Mesh) {
						o.castShadow = true;
						o.receiveShadow = true;
					}
				});
				const box = new Box3().setFromObject(clone);
				clone.position.set(x - (box.min.x + box.max.x) / 2, this.groundHeight(x, z) - box.min.y + (patch ? .02 : 0), z - (box.min.z + box.max.z) / 2);
				this.scene.add(clone);
				this.registerPropCollider(model.name, x, z, target);
			};
			for (let i = 0; i < 44; i++) {
				const p = this.freeSpot(isl, r, 1.2, 4);
				if (!p) continue;
				if (i % 6 === 0) add(patches[i % patches.length], 7 + r() * 5, true, p[0], p[1]);
				else if (i % 3 === 0) add(plants[i % plants.length], 1.6 + r() * 1.8, false, p[0], p[1]);
				else add(trees[i % trees.length], 7 + r() * 4.5, false, p[0], p[1]);
			}
		});
	}
	/** Loads the Kenney suburban houses once (GLB), cached. */
	loadSuburbanModels() {
		if (!this.suburbanModelsPromise) this.suburbanModelsPromise = (async () => {
			try {
				const { GLTFLoader } = await import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports);
				const loader = new GLTFLoader();
				return await Promise.all(SUBURBAN_MODELS.map(async (name) => {
					return (await loader.loadAsync("/models/city_suburban/" + name + ".glb")).scene;
				}));
			} catch (err) {
				console.warn("Modelos suburbanos no disponibles; se usan casas procedurales.", err);
				return null;
			}
		})();
		return this.suburbanModelsPromise;
	}
	/** Suburban house for the central island: colliders first, GLB async. */
	addSuburbanBuilding(x, z, w, d, height, index) {
		const group = new Group();
		group.position.set(x, 0, z);
		const layout = suburbanCollisionLayout(x, z, w, d, height);
		const doorPanel = this.boxMesh(layout.doorWidth - .1, layout.doorHeight * .94, .1, this.mat(1581867));
		const hinge = new Group();
		hinge.position.set(layout.hingeX, 0, layout.hingeZ);
		doorPanel.position.set((layout.doorWidth - .1) / 2, layout.doorHeight * .94 / 2, 0);
		hinge.add(doorPanel);
		group.add(hinge);
		const door = {
			hinge,
			panel: doorPanel,
			collider: layout.door,
			hp: 50,
			open: false,
			swing: 0
		};
		const b = {
			group,
			hp: 220,
			maxHp: 220,
			color: 9071442,
			wallMat: null,
			alive: true,
			w,
			d,
			h: height,
			meshes: [doorPanel],
			colliders: [...layout.walls, door.collider],
			doors: [door],
			light: new PointLight(0, 0, 1, 2)
		};
		doorPanel.userData.building = b;
		doorPanel.userData.door = door;
		this.solidTargets.push(doorPanel);
		this.buildings.push(b);
		this.scene.add(group);
		this.loadSuburbanModels().then((models) => {
			if (!models || !b.alive || this.disposed) return;
			const model = this.placeGlbModel(b, models[index % models.length], height);
			this.registerGlbModel(b, model);
		});
	}
	/** Loads the Kenney platformer decorations once (GLB), cached. */
	loadPlatformerModels() {
		if (!this.platformerModelsPromise) this.platformerModelsPromise = (async () => {
			try {
				const { GLTFLoader } = await import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports);
				const loader = new GLTFLoader();
				return await Promise.all(PLATFORMER_MODELS.map(async (name) => {
					const scene = (await loader.loadAsync("/models/platformer/" + name + ".glb")).scene;
					return {
						name,
						scene,
						size: new Box3().setFromObject(scene).getSize(new Vector3())
					};
				}));
			} catch (err) {
				console.warn("Decoraciones del platformer no disponibles.", err);
				return null;
			}
		})();
		return this.platformerModelsPromise;
	}
	/** Scatters platformer trees, bushes, rocks, fences, crates and mounds. */
	scatterPlatformer(isl, r) {
		const names = isl.id === "snow" ? PLATFORMER_SNOW : PLATFORMER_TROPICAL;
		this.loadPlatformerModels().then((models) => {
			if (!models || this.disposed) return;
			const pool = models.filter((m) => names.includes(m.name));
			if (!pool.length) return;
			for (let i = 0; i < 30; i++) {
				const p = this.freeSpot(isl, r, 1.2, 4);
				if (!p) continue;
				const model = pool[i % pool.length];
				const target = PLATFORMER_SCALE[model.name] ?? 2;
				const clone = model.scene.clone(true);
				clone.scale.setScalar(model.size.y > 0 ? target / model.size.y : 1);
				clone.rotation.y = r() * Math.PI * 2;
				clone.traverse((o) => {
					if (o instanceof Mesh) {
						o.castShadow = true;
						o.receiveShadow = true;
					}
				});
				const box = new Box3().setFromObject(clone);
				clone.position.set(p[0] - (box.min.x + box.max.x) / 2, this.groundHeight(p[0], p[1]) - box.min.y, p[1] - (box.min.z + box.max.z) / 2);
				this.scene.add(clone);
				this.registerPropCollider(model.name, p[0], p[1], target);
			}
		});
	}
	/** Loads the Kenney holiday decorations once (GLB), cached. */
	loadHolidayModels() {
		if (!this.holidayModelsPromise) this.holidayModelsPromise = (async () => {
			try {
				const { GLTFLoader } = await import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports);
				const loader = new GLTFLoader();
				return await Promise.all(HOLIDAY_MODELS.map(async (name) => {
					const scene = (await loader.loadAsync("/models/holiday/" + name + ".glb")).scene;
					return {
						name,
						scene,
						size: new Box3().setFromObject(scene).getSize(new Vector3())
					};
				}));
			} catch (err) {
				console.warn("Decoraciones de invierno no disponibles.", err);
				return null;
			}
		})();
		return this.holidayModelsPromise;
	}
	/** Winter village: pines, snowmen, lanterns, presents, reindeer and sleds. */
	scatterHoliday(isl, r) {
		this.loadHolidayModels().then((models) => {
			if (!models || this.disposed) return;
			for (let i = 0; i < 40; i++) {
				const p = this.freeSpot(isl, r, 1.2, 4);
				if (!p) continue;
				const model = models[i % models.length];
				const target = HOLIDAY_SCALE[model.name] ?? 2;
				const patch = model.name.startsWith("snow-flat");
				const clone = model.scene.clone(true);
				const denom = patch ? Math.max(model.size.x, model.size.z) : model.size.y;
				clone.scale.setScalar(denom > 0 ? target / denom : 1);
				clone.rotation.y = r() * Math.PI * 2;
				clone.traverse((o) => {
					if (o instanceof Mesh) {
						o.castShadow = true;
						o.receiveShadow = true;
					}
				});
				const box = new Box3().setFromObject(clone);
				clone.position.set(p[0] - (box.min.x + box.max.x) / 2, this.groundHeight(p[0], p[1]) - box.min.y + (patch ? .03 : 0), p[1] - (box.min.z + box.max.z) / 2);
				this.scene.add(clone);
			}
		});
	}
	/** Loads the modular holiday-cabin parts once (GLB), cached. */
	loadHolidayCabins() {
		if (!this.cabinPartsPromise) this.cabinPartsPromise = (async () => {
			try {
				const { GLTFLoader } = await import("../_libs/three5.mjs").then((n) => n.GLTFLoader_exports);
				const loader = new GLTFLoader();
				const entries = await Promise.all(CABIN_PARTS.map(async (name) => {
					return [name, (await loader.loadAsync("/models/holiday/cabin/" + name + ".glb")).scene];
				}));
				const parts = {};
				for (const [name, scene] of entries) parts[name] = scene;
				return parts;
			} catch (err) {
				console.warn("Cabañas de invierno no disponibles.", err);
				return null;
			}
		})();
		return this.cabinPartsPromise;
	}
	/** Assembles a 2×1-cell log cabin from the holiday kit parts. */
	buildCabin(parts, index) {
		const g = new Group();
		const put = (name, x, z, quarters, y = 0) => {
			const src = parts[name];
			if (!src) return;
			const m = src.clone(true);
			m.position.set(x, y, z);
			m.rotation.y = quarters * Math.PI / 2;
			g.add(m);
		};
		put("floor-wood-snow", -.5, 0, 0);
		put("floor-wood-snow", .5, 0, 0);
		put("cabin-doorway", -.5, 0, 0);
		put("cabin-window-a", .5, 0, 0);
		put("cabin-wall", -.5, 0, 2);
		put("cabin-wall", .5, 0, 2);
		put("cabin-wall", -.5, 0, 3);
		put("cabin-wall", .5, 0, 1);
		const roofs = [
			"cabin-roof",
			"cabin-roof-snow",
			"cabin-roof-snow-chimney"
		];
		const roof = roofs[index % roofs.length];
		put(roof, .5, 0, 0, 1);
		put(roof, -.5, 0, 2, 1);
		put("cabin-roof-top", 0, 0, 0, 1 + 1.28);
		return g;
	}
	/** Log cabin for the snow island, assembled from the modular kit. */
	addCabinBuilding(x, z, w, d, height, index) {
		const group = new Group();
		group.position.set(x, 0, z);
		const b = {
			group,
			hp: 160,
			maxHp: 160,
			color: 9132587,
			wallMat: null,
			alive: true,
			w,
			d,
			h: height,
			meshes: [],
			colliders: [{
				minX: x - w / 2,
				maxX: x + w / 2,
				minZ: z - d / 2,
				maxZ: z + d / 2,
				height
			}],
			doors: [],
			light: new PointLight(0, 0, 1, 2)
		};
		this.buildings.push(b);
		this.scene.add(group);
		this.loadHolidayCabins().then((parts) => {
			if (this.disposed || !b.alive) return;
			if (!parts) {
				b.alive = false;
				this.scene.remove(group);
				const idx = this.buildings.indexOf(b);
				if (idx >= 0) this.buildings.splice(idx, 1);
				this.addBuilding(x, z, w, d, 2, 9132587, 16317180);
				return;
			}
			const model = this.buildCabin(parts, index);
			model.scale.setScalar(2.3 + Math.random() * .4);
			model.rotation.y = Math.random() * Math.PI * 2;
			b.group.add(model);
			this.registerGlbModel(b, model);
		});
	}
	vehicleMat = null;
	addVehicle(x, z, heading) {
		const g = new Group();
		const paint = this.vehicleMat ??= pbr(paintedMetalSurface(this.opts.cosmetics?.vehicle ?? 5070122), { metalness: .35 });
		const dark = this.mat(2303790);
		const glassMat = new MeshStandardMaterial({
			color: 12576511,
			transparent: true,
			opacity: .45,
			roughness: .05
		});
		const part = (w, h, d, m, px = 0, py = 0, pz = 0) => {
			const mesh = this.boxMesh(w, h, d, m);
			mesh.position.set(px, py, pz);
			g.add(mesh);
			return mesh;
		};
		part(1.9, .5, 3.8, paint, 0, .78);
		part(1.8, .28, 1.15, paint, 0, 1.05, 1.25);
		part(1.95, .16, .18, dark, 0, .6, 1.98);
		part(1.95, .16, .18, dark, 0, .6, -1.98);
		part(1.75, .1, 1.25, paint, 0, 2.28, -.1);
		for (const side of [-1, 1]) {
			part(.07, .72, 1.15, paint, side * .94, 1.34, -.1);
			part(.05, .07, .2, dark, side * .98, 1.28, -.42);
			part(.12, .12, .2, dark, side * .98, 1.5, .5);
			part(.52, .1, .56, dark, side * .42, .95, -.4);
			part(.52, .55, .1, dark, side * .42, 1.3, -.68);
		}
		part(1.8, .7, .09, paint, 0, 1.34, -.72);
		part(.09, .34, .09, paint, -.86, 1.34, .62);
		part(.09, .34, .09, paint, .86, 1.34, .62);
		part(1.62, .12, .26, dark, 0, 1.16, .55);
		const windshield = part(1.6, .52, .05, glassMat, 0, 1.72, .66);
		windshield.rotation.x = -.12;
		const wheel = new Mesh(new TorusGeometry(.16, .035, 6, 12), dark);
		wheel.position.set(-.42, 1.38, .36);
		wheel.rotation.x = .2;
		g.add(wheel);
		part(.06, .06, .34, dark, -.42, 1.2, .44);
		for (const side of [-1, 1]) {
			const light = new Mesh(this.unitBox, new MeshBasicMaterial({ color: new Color(16773808).multiplyScalar(3) }));
			light.scale.set(.24, .14, .05);
			light.position.set(side * .6, 1.02, 1.96);
			g.add(light);
		}
		const wheels = [];
		const wheelGeo = new CylinderGeometry(.42, .42, .3, 16);
		for (const [wx, wz] of [
			[-.88, 1.22],
			[.88, 1.22],
			[-.88, -1.22],
			[.88, -1.22]
		]) {
			const pivot = new Group();
			const wheelMesh = new Mesh(wheelGeo, this.mat(1381653));
			wheelMesh.rotation.z = Math.PI / 2;
			wheelMesh.castShadow = true;
			pivot.add(wheelMesh);
			pivot.position.set(wx, .42, wz);
			g.add(pivot);
			wheels.push(pivot);
		}
		const seat = new Object3D();
		seat.position.set(-.42, .35, -.35);
		g.add(seat);
		g.position.set(x, 0, z);
		g.rotation.y = heading;
		this.scene.add(g);
		g.traverse((object) => {
			if (object instanceof Mesh) this.solidTargets.push(object);
		});
		this.vehicles.push({
			group: g,
			wheels,
			heading,
			speed: 0,
			seat
		});
		if (MODEL_URLS.jeep) swapWithModel(g, MODEL_URLS.jeep, [seat]);
	}
	addMedkit(x, z) {
		const g = new Group();
		const box = this.boxMesh(.7, .45, .5, this.mat(15857145));
		const red = new MeshBasicMaterial({ color: new Color(16722474).multiplyScalar(2.5) });
		const crossA = new Mesh(this.unitBox, red);
		crossA.scale.set(.36, .1, .02);
		crossA.position.z = .26;
		const crossB = crossA.clone();
		crossB.scale.set(.1, .36, .02);
		const handle = this.boxMesh(.3, .08, .08, this.mat(3359061));
		handle.position.y = .27;
		const kit = new Group();
		kit.add(box, crossA, crossB, handle);
		const ring = new Mesh(new RingGeometry(.7, .9, 24), new MeshBasicMaterial({
			color: 4906624,
			transparent: true,
			opacity: .8,
			side: 2
		}));
		ring.rotation.x = -Math.PI / 2;
		ring.position.y = -.85;
		g.add(kit, ring);
		g.position.set(x, .9, z);
		this.scene.add(g);
		this.medkitPickups.push({
			group: g,
			taken: false
		});
	}
	addPickup(x, z, weapon) {
		const g = new Group();
		const m = this.mat(weapon.color);
		const len = weapon.id === "sniper" ? 1.4 : weapon.id === "smg" ? .7 : 1;
		const body = this.boxMesh(.14, .2, len, m);
		const grip = this.boxMesh(.1, .3, .14, m);
		grip.position.set(0, -.2, -len * .2);
		const ring = new Mesh(new RingGeometry(.7, .9, 24), new MeshBasicMaterial({
			color: weapon.id === "sniper" ? 16761095 : 6220500,
			transparent: true,
			opacity: .8,
			side: 2
		}));
		ring.rotation.x = -Math.PI / 2;
		ring.position.y = -.85;
		const gun = new Group();
		gun.add(body, grip);
		g.add(gun, ring);
		g.position.set(x, .9, z);
		this.scene.add(g);
		this.pickups.push({
			group: g,
			weapon,
			taken: false
		});
	}
	addBot(x, z, island, def, weapon) {
		const h = new Humanoid(def, weapon.color, this.bots.length % 4);
		h.root.position.set(x, this.groundHeight(x, z), z);
		const hitbox = new Mesh(new BoxGeometry(.9, 1.9, .7), new MeshBasicMaterial({ visible: false }));
		hitbox.position.y = .95;
		h.root.add(hitbox);
		this.scene.add(h.root);
		const bot = {
			h,
			hitbox,
			hp: 100,
			island,
			target: new Vector3(x, 0, z),
			lastSeen: new Vector3(x, 0, z),
			searchT: 0,
			sightT: Math.random() * .15,
			canSeePlayer: false,
			cooldown: 1 + Math.random() * 2,
			alive: true,
			deadTime: 0,
			weapon,
			name: def.name
		};
		hitbox.userData.bot = bot;
		this.bots.push(bot);
	}
	/** Hides the wounded hostage inside a snow-island house (walkable interior). */
	placeHostage(r) {
		const candidates = [ISLANDS[1]];
		const isl = candidates[Math.floor(r() * candidates.length)];
		const buildings = this.buildings.filter((b) => b.alive && this.islandAt(b.group.position.x, b.group.position.z) === isl);
		const h = new Humanoid(CHARACTERS[0], 3355443, void 0, false);
		h.sit();
		let pos;
		if (buildings.length) {
			const b = buildings[Math.floor(r() * buildings.length)];
			const offsets = [
				[b.w / 2 + 2, 0],
				[-b.w / 2 - 2, 0],
				[0, b.d / 2 + 2],
				[0, -b.d / 2 - 2]
			];
			pos = new Vector3();
			let found = false;
			for (const [ox, oz] of offsets) {
				const px = b.group.position.x + ox;
				const pz = b.group.position.z + oz;
				if (!this.collides(px, pz, 1)) {
					pos.set(px, 0, pz);
					found = true;
					break;
				}
			}
			if (!found) {
				const p = this.freeSpot(isl, r, 1.5, 12, false);
				pos = p ? new Vector3(p[0], 0, p[1]) : new Vector3(b.group.position.x, 0, b.group.position.z);
			}
		} else {
			const p = this.freeSpot(isl, r, 1.5, 12, false);
			pos = p ? new Vector3(p[0], 0, p[1]) : new Vector3(isl.center[0], 0, isl.center[1]);
		}
		h.root.position.copy(pos);
		h.root.rotation.y = Math.random() * Math.PI * 2;
		this.scene.add(h.root);
		const ring = new Mesh(new RingGeometry(.9, 1.3, 32), new MeshBasicMaterial({
			color: 4906624,
			transparent: true,
			opacity: .85,
			side: 2
		}));
		ring.rotation.x = -Math.PI / 2;
		ring.position.set(pos.x, .05, pos.z);
		this.scene.add(ring);
		this.hostage = {
			h,
			pos,
			island: isl,
			rescued: false
		};
	}
	resize = () => {
		const w = this.container.clientWidth;
		const h = this.container.clientHeight;
		this.renderer.setSize(w, h);
		this.composer.setPixelRatio(this.renderer.getPixelRatio());
		this.composer.setSize(w, h);
		this.bloom.resolution.set(w / 2, h / 2);
		this.camera.aspect = w / h;
		this.camera.updateProjectionMatrix();
	};
	loop = () => {
		if (this.disposed) return;
		this.raf = requestAnimationFrame(this.loop);
		this.timer.update();
		const frameDelta = this.timer.getDelta();
		const dt = Math.min(.05, frameDelta);
		if (this.opts.training) this.updateTrainingFps(dt);
		this.update(dt);
		if (this.opts.debugFps) this.renderer.info.reset();
		this.composer.render(dt);
		if (this.opts.debugFps) this.updateDebugDiagnostics(frameDelta * 1e3);
	};
	updateTrainingFps(dt) {
		this.trainingFpsTime += dt;
		this.trainingFrames++;
		if (this.trainingFpsTime < 1) return;
		this.opts.onDiagnostic?.({
			type: "fps",
			data: { fps: Math.round(this.trainingFrames / this.trainingFpsTime) }
		});
		this.trainingFpsTime = 0;
		this.trainingFrames = 0;
	}
	updateDebugDiagnostics(frameMs) {
		this.debugFrameMs.push(frameMs);
		this.debugWindowMs += frameMs;
		if (this.debugWindowMs < 5e3) return;
		const sortedFrameMs = [...this.debugFrameMs].sort((a, b) => a - b);
		const frameMsMean = this.debugWindowMs / Math.max(1, this.debugFrameMs.length);
		const frameMsP95 = sortedFrameMs[Math.min(sortedFrameMs.length - 1, Math.ceil(sortedFrameMs.length * .95) - 1)] ?? 0;
		this.opts.onDiagnostic?.({
			type: "fps",
			data: {
				fps: Math.round(this.debugFrameMs.length * 1e3 / this.debugWindowMs),
				frameMsMean: Number(frameMsMean.toFixed(1)),
				frameMsP95: Number(frameMsP95.toFixed(1)),
				drawCalls: this.renderer.info.render.calls,
				triangles: this.renderer.info.render.triangles,
				textureCount: this.renderer.info.memory.textures,
				textureMemoryMiB: Number((this.approximateVisibleTextureBytes() / 1024 / 1024).toFixed(1)),
				activeBots: this.bots.filter((bot) => bot.alive).length,
				visionRaycasts: this.debugVisionRaycasts
			}
		});
		this.debugFrameMs = [];
		this.debugWindowMs = 0;
		this.debugVisionRaycasts = 0;
	}
	approximateVisibleTextureBytes() {
		const textures = /* @__PURE__ */ new Set();
		const collectMaterialTextures = (material) => {
			for (const value of Object.values(material)) if (value instanceof Texture) textures.add(value);
		};
		this.scene.traverse((object) => {
			const material = object.material;
			if (Array.isArray(material)) material.forEach(collectMaterialTextures);
			else if (material) collectMaterialTextures(material);
		});
		if (this.scene.background instanceof Texture) textures.add(this.scene.background);
		if (this.scene.environment) textures.add(this.scene.environment);
		let bytes = 0;
		for (const texture of textures) {
			const images = Array.isArray(texture.image) ? texture.image : texture.image ? [texture.image] : [];
			const bytesPerPixel = texture.type === 1015 ? 16 : texture.type === 1016 ? 8 : 4;
			const mipFactor = texture.generateMipmaps ? 4 / 3 : 1;
			for (const image of images) {
				const width = image?.width ?? image?.videoWidth ?? 0;
				const height = image?.height ?? image?.videoHeight ?? 0;
				bytes += width * height * bytesPerPixel * mipFactor;
			}
		}
		return bytes;
	}
	update(dt) {
		const inp = this.input;
		if (inp.weapon1) this.switchWeapon(0);
		if (inp.weapon2) this.switchWeapon(1);
		inp.weapon1 = inp.weapon2 = false;
		if (inp.prone) {
			inp.prone = false;
			this.prone = !this.prone;
			if (this.prone) {
				this.crouching = false;
				this.player.crouching = false;
			}
		}
		if (inp.crouch) {
			inp.crouch = false;
			this.crouching = !this.crouching;
			if (this.crouching) this.prone = false;
			this.player.crouching = this.crouching;
		}
		if (this.ambienceTimer <= 0) {
			this.playSound("ambience");
			this.ambienceTimer = 4;
		}
		this.ambienceTimer -= dt;
		const lookScale = inp.aim ? .55 : 1;
		this.yaw -= inp.lookDX * .0042 * lookScale;
		this.pitch = MathUtils.clamp(this.pitch + inp.lookDY * .0032 * lookScale, -.6, .85);
		inp.lookDX = inp.lookDY = 0;
		if (!this.over) {
			this.updateAimAssist(dt);
			if (!this.vehicle) {
				const nearDoor = this.nearestClosedDoor(1.4);
				if (nearDoor) this.openDoor(nearDoor.b, nearDoor.d);
			}
			if (inp.interact) {
				inp.interact = false;
				const door = this.nearestClosedDoor(3.2);
				if (door) this.openDoor(door.b, door.d);
				else this.toggleVehicle();
			}
			if (this.vehicle) this.updateVehicle(dt);
			else this.updatePlayer(dt);
			this.updateShooting(dt);
			this.updateHealing(dt);
			this.updateRescue(dt);
		} else this.player.update(dt, 0);
		this.updateBots(dt);
		if (this.hostage && !this.hostage.rescued) this.hostage.h.update(dt, 0);
		this.updateEffects(dt);
		this.updateDoors(dt);
		this.lightTimer -= dt;
		if (this.lightTimer <= 0) {
			this.lightTimer = .25;
			this.updateInteriorLights();
		}
		this.updateBiome(dt);
		this.updateCamera(dt);
		this.hudTimer -= dt;
		if (this.hudTimer <= 0) {
			this.hudTimer = .1;
			this.emitHud();
		}
	}
	updatePlayer(dt) {
		const inp = this.input;
		const f = new Vector3(Math.sin(this.yaw), 0, Math.cos(this.yaw));
		const r = new Vector3(-Math.cos(this.yaw), 0, Math.sin(this.yaw));
		const move = f.multiplyScalar(inp.moveY).add(r.multiplyScalar(inp.moveX));
		const mag = Math.min(1, move.length());
		const running = inp.run && !inp.aim && mag > .3;
		const speed = (running ? 8.5 : inp.aim ? 3 : 5) * this.character.speed * mag * (this.healT > 0 ? .5 : 1) * (this.prone ? .35 : this.crouching ? .5 : 1);
		if (mag > .05) {
			move.normalize();
			const nx = this.pos.x + move.x * speed * dt;
			const nz = this.pos.z + move.z * speed * dt;
			if (this.onLand(nx, this.pos.z) && !this.collides(nx, this.pos.z, .35, this.pos.y)) this.pos.x = nx;
			if (this.onLand(this.pos.x, nz) && !this.collides(this.pos.x, nz, .35, this.pos.y)) this.pos.z = nz;
		}
		if (inp.jump && this.grounded && !this.prone) {
			this.vy = 8;
			this.grounded = false;
		}
		inp.jump = false;
		const ground = this.groundHeight(this.pos.x, this.pos.z);
		if (this.grounded) this.pos.y = ground;
		else {
			this.vy -= GRAVITY * dt;
			this.pos.y += this.vy * dt;
			if (this.pos.y <= ground) {
				this.pos.y = ground;
				this.vy = 0;
				this.grounded = true;
			}
		}
		let targetYaw = this.player.root.rotation.y;
		if (inp.aim || inp.fire) targetYaw = this.yaw;
		else if (mag > .05) targetYaw = Math.atan2(move.x, move.z);
		this.player.root.rotation.y = lerpAngle(this.player.root.rotation.y, targetYaw, Math.min(1, dt * 14));
		this.player.root.position.copy(this.pos);
		this.player.aiming = inp.aim || inp.fire;
		this.player.state = this.prone ? "prone" : mag > .05 ? running ? "run" : "walk" : "idle";
		this.player.update(dt, mag);
		if (mag > .05) {
			this.stepTimer -= dt;
			if (this.stepTimer <= 0) {
				this.playSound("step");
				this.stepTimer = running ? .34 : .52;
			}
		} else this.stepTimer = 0;
		for (const p of this.pickups) {
			if (p.taken) continue;
			if (p.group.position.distanceTo(new Vector3(this.pos.x, .9, this.pos.z)) < 1.6) {
				p.taken = true;
				this.scene.remove(p.group);
				const freeSlot = this.weapons.findIndex((w) => w === null);
				const slot = freeSlot >= 0 ? freeSlot : this.activeWeapon;
				this.weapons[slot] = p.weapon;
				this.ammoBySlot[slot] = p.weapon.mag;
				this.activeWeapon = slot;
				this.reloadT = 0;
				this.player.setGunProfile(p.weapon.id);
				if (!this.opts.cosmetics?.gun) this.player.setGunColor(p.weapon.color);
				this.player.setWeaponSkin(this.opts.cosmetics?.weaponSkins?.[p.weapon.id] ?? "morles-void");
				this.playSound("pickup");
				this.opts.onEvent?.({
					type: "pickup",
					text: `Recogiste ${p.weapon.name} (espacio ${slot + 1})`
				});
			}
		}
		for (const m of this.medkitPickups) {
			if (m.taken || this.medkits >= MEDKIT.max) continue;
			if (m.group.position.distanceTo(new Vector3(this.pos.x, .9, this.pos.z)) < 1.6) {
				m.taken = true;
				this.scene.remove(m.group);
				this.medkits++;
				this.playSound("pickup");
				this.opts.onEvent?.({
					type: "pickup",
					text: `Botiquín recogido (${this.medkits}/${MEDKIT.max})`
				});
			}
		}
	}
	/** Medkits take a moment to apply (you move at half speed); shooting cancels them. */
	updateHealing(dt) {
		const inp = this.input;
		if (inp.heal) {
			inp.heal = false;
			if (this.healT > 0) this.healT = 0;
			else if (this.medkits > 0 && this.hp < 100) this.healT = this.healDuration();
			else if (this.medkits === 0) this.opts.onEvent?.({
				type: "heal",
				text: "No tienes botiquines"
			});
			else this.opts.onEvent?.({
				type: "heal",
				text: "Ya tienes la vida al máximo"
			});
		}
		if (this.healT <= 0) return;
		if (inp.fire && !this.vehicle) {
			this.healT = 0;
			return;
		}
		this.healT -= dt;
		if (this.healT <= 0) {
			this.healT = 0;
			this.medkits--;
			this.hp = Math.min(100, this.hp + MEDKIT.heal);
			this.opts.onEvent?.({
				type: "heal",
				text: `+${MEDKIT.heal} de vida`
			});
		}
	}
	healDuration() {
		return MEDKIT.useTime;
	}
	/** Hold the action key near the hostage for 3s to win the rescue. */
	updateRescue(dt) {
		const h = this.hostage;
		if (!h || h.rescued) return;
		const near = !this.vehicle && Math.hypot(h.pos.x - this.pos.x, h.pos.z - this.pos.z) < 2.6;
		if (near && this.input.interactHeld) {
			this.rescueTimer += dt;
			if (this.rescueTimer >= 3) {
				this.rescueTimer = 3;
				h.rescued = true;
				this.over = "win";
				this.opts.onEvent?.({
					type: "rescue",
					text: "Misión cumplida: rehén extraído"
				});
			}
		} else if (!near) this.rescueTimer = 0;
		else this.rescueTimer = Math.max(0, this.rescueTimer - dt * 2);
	}
	/** Closed door nearest to the player, within maxDist; null when none. */
	nearestClosedDoor(maxDist) {
		let best = null;
		let bd = maxDist;
		for (const b of this.buildings) {
			if (!b.alive) continue;
			for (const d of b.doors) {
				if (d.open) continue;
				const dist = Math.hypot(b.group.position.x + d.hinge.position.x - this.pos.x, b.group.position.z + d.hinge.position.z - this.pos.z);
				if (dist < bd) {
					bd = dist;
					best = {
						b,
						d
					};
				}
			}
		}
		return best;
	}
	/** Opens a door: its collider is deactivated and dropped so the doorway
	* is free at once; the panel then swings inward. */
	openDoor(b, d) {
		if (d.open) return;
		d.open = true;
		d.collider.height = -1;
		b.colliders = b.colliders.filter((c) => c !== d.collider);
	}
	updateDoors(dt) {
		for (const b of this.buildings) for (const d of b.doors) {
			if (!d.open || d.swing >= 1) continue;
			d.swing = Math.min(1, d.swing + dt * 3.5);
			d.hinge.rotation.y = d.swing * 1.9;
		}
	}
	/** Only buildings near the player need their interior light enabled. */
	updateInteriorLights() {
		for (const b of this.buildings) {
			if (!b.alive) {
				b.light.visible = false;
				continue;
			}
			const dx = b.group.position.x - this.pos.x;
			const dz = b.group.position.z - this.pos.z;
			b.light.visible = dx * dx + dz * dz < 1600;
		}
	}
	/** Bot under the crosshair for aim assist, or null. */
	aimAssistTarget(maxAng = AIM_ASSIST_ANGLE) {
		const cam = this.camera.position;
		const fwd = this.camera.getWorldDirection(new Vector3());
		let best = null;
		let bestAng = maxAng;
		for (const b of this.bots) {
			if (!b.alive) continue;
			const chest = b.h.root.position.clone();
			chest.y += 1.15;
			const to = chest.sub(cam);
			const dist = to.length();
			if (dist > AIM_ASSIST_DISTANCE) continue;
			to.normalize();
			const ang = Math.acos(MathUtils.clamp(fwd.dot(to), -1, 1));
			if (ang > bestAng) continue;
			this.raycaster.set(cam, to);
			this.raycaster.far = dist - .4;
			if (this.raycaster.intersectObjects(this.solidTargets, false)[0]) continue;
			bestAng = ang;
			best = b;
		}
		return best;
	}
	/** Free Fire style aim assist: while aiming, the camera drifts softly to
	* the locked bot's chest. The bullet ray itself is redirected in
	* updateShooting so shots connect even if the cannon lags behind. */
	updateAimAssist(dt) {
		if (this.vehicle || !this.input.aim) return;
		const target = this.aimAssistTarget();
		if (!target) return;
		const cam = this.camera.position;
		const dir = target.h.root.position.clone().add(new Vector3(0, 1.15, 0)).sub(cam).normalize();
		const targetYaw = Math.atan2(dir.x, dir.z);
		const targetPitch = MathUtils.clamp(-Math.asin(dir.y), -.6, .85);
		const k = Math.min(1, dt * 9) * .55;
		this.yaw = lerpAngle(this.yaw, targetYaw, k);
		this.pitch += (targetPitch - this.pitch) * k;
	}
	nearestVehicle() {
		let best = null;
		let bd = 4;
		for (const v of this.vehicles) {
			const d = v.group.position.distanceTo(new Vector3(this.pos.x, 0, this.pos.z));
			if (d < bd) {
				bd = d;
				best = v;
			}
		}
		return best;
	}
	toggleVehicle() {
		if (this.vehicle) {
			const v = this.vehicle;
			const side = new Vector3(-Math.cos(v.heading), 0, Math.sin(v.heading)).multiplyScalar(-2.4);
			const out = v.group.position.clone().add(side);
			if (!this.onLand(out.x, out.z) || this.collides(out.x, out.z, .4)) out.copy(v.group.position).add(side.negate());
			v.seat.remove(this.player.root);
			this.scene.add(this.player.root);
			this.player.root.rotation.set(0, v.heading, 0);
			this.pos.set(out.x, 0, out.z);
			this.player.root.position.copy(this.pos);
			this.player.state = "idle";
			v.speed = 0;
			engineStop();
			this.vehicle = null;
			return;
		}
		const v = this.nearestVehicle();
		if (!v) return;
		this.vehicle = v;
		this.scene.remove(this.player.root);
		v.seat.add(this.player.root);
		this.player.root.position.set(0, 0, 0);
		this.player.root.rotation.set(0, 0, 0);
		this.player.state = "drive";
		this.yaw = v.heading;
		engineStart();
	}
	updateVehicle(dt) {
		const v = this.vehicle;
		const inp = this.input;
		const throttle = inp.moveY;
		const maxSpeed = inp.run ? 26 : 18;
		v.speed += throttle * (throttle * v.speed < 0 ? 30 : 12) * dt;
		v.speed -= v.speed * .9 * dt;
		v.speed = MathUtils.clamp(v.speed, -8, maxSpeed);
		const steer = -inp.moveX;
		v.heading += steer * 1.8 * dt * Math.sign(v.speed) * Math.min(1, Math.abs(v.speed) / 4);
		const fwd = new Vector3(Math.sin(v.heading), 0, Math.cos(v.heading));
		const next = v.group.position.clone().addScaledVector(fwd, v.speed * dt);
		const probe = v.group.position.clone().addScaledVector(fwd, Math.sign(v.speed) * 2.2 + v.speed * dt);
		if (!this.onLand(probe.x, probe.z) || this.collides(probe.x, probe.z, 1.1)) {
			if (Math.abs(v.speed) > 10) this.opts.onEvent?.({
				type: "damage",
				text: "¡Choque!"
			});
			v.speed *= -.25;
		} else {
			next.y = this.groundHeight(next.x, next.z);
			v.group.position.copy(next);
		}
		v.group.rotation.y = v.heading;
		v.wheels.forEach((w, i) => {
			w.children[0].rotation.x += v.speed * dt * 2;
			if (i < 2) w.rotation.y = steer * .45;
		});
		this.pos.set(v.group.position.x, this.groundHeight(v.group.position.x, v.group.position.z), v.group.position.z);
		this.player.update(dt, 0);
		engineUpdate(Math.abs(v.speed) / 26);
		if (Math.abs(v.speed) > 7) {
			for (const b of this.bots) if (b.alive && b.h.root.position.distanceTo(v.group.position) < 2.4) this.damageBot(b, 100, v.group.position);
		}
	}
	updateShooting(dt) {
		this.fireCd -= dt;
		if (this.reloadT > 0) {
			this.reloadT -= dt;
			if (this.reloadT <= 0) {
				this.ammo = this.weapon.mag;
				this.playSound("reload");
			}
			return;
		}
		if (!this.input.fire || this.fireCd > 0 || this.vehicle) return;
		if (this.ammo <= 0) {
			this.reloadT = 1.6;
			this.playSound("reload");
			return;
		}
		this.fireCd = 1 / this.weapon.fireRate;
		this.ammo--;
		if (this.ammo === 0) {
			this.reloadT = 1.6;
			this.playSound("reload");
		}
		this.player.recoil(this.weapon.recoil);
		this.playSound("shot", this.weapon.id);
		this.camKick += this.weapon.recoil * .025;
		this.pitch = Math.max(-.6, this.pitch - this.weapon.recoil * .012);
		const muzzle = this.player.muzzle.getWorldPosition(new Vector3());
		this.flash.position.copy(muzzle);
		this.flash.visible = true;
		this.flash.userData.t = .05;
		const pellets = this.weapon.id === "shotgun" ? 6 : 1;
		const weapon = this.weapon;
		const camDir = this.camera.getWorldDirection(new Vector3());
		const origin = muzzle.clone();
		const spread = this.weapon.spread * (this.input.aim ? .4 : 1) * (this.player.state === "run" ? 2 : 1);
		const targets = [...this.solidTargets];
		if (this.trainingTarget) targets.push(this.trainingTarget.mesh);
		this.bots.forEach((b) => b.alive && targets.push(b.hitbox));
		const assist = this.aimAssistTarget(this.input.aim ? AIM_ASSIST_ANGLE : AIM_ASSIST_ANGLE * 2);
		const damagePerPellet = projectileDamage(this.weapon.damage, pellets);
		const diagnostic = this.opts.training ? {
			weapon: this.weapon.id,
			aimed: this.input.aim,
			distance: 0,
			damage: 0,
			pelletCount: pellets,
			hits: 0,
			fireRate: weapon.fireRate,
			spread: weapon.spread,
			recoil: weapon.recoil,
			range: weapon.range,
			impacts: []
		} : null;
		for (let p = 0; p < pellets; p++) {
			const shotDir = assist ? assist.h.root.position.clone().add(new Vector3(0, 1.15, 0)).sub(origin).normalize() : camDir.clone();
			const effectiveSpread = assist ? spread * .15 : spread;
			const dir = shotDir.add(new Vector3(spreadOffset(Math.random(), effectiveSpread), spreadOffset(Math.random(), effectiveSpread), spreadOffset(Math.random(), effectiveSpread))).normalize();
			this.raycaster.set(origin, dir);
			this.raycaster.far = this.weapon.range;
			const hit = this.raycaster.intersectObjects(targets, false)[0];
			const end = hit ? hit.point : origin.clone().addScaledVector(dir, this.weapon.range);
			this.addTracer(muzzle, end, 16769126);
			const hitDistance = hit ? hit.distance : this.weapon.range;
			let targetType = "miss";
			if (diagnostic) diagnostic.impacts.push({
				x: end.x,
				y: end.y,
				z: end.z,
				distance: Number(hitDistance.toFixed(2)),
				damage: 0,
				target: targetType
			});
			if (!hit) continue;
			this.playSound("hit");
			let impactDamage = 0;
			const bot = hit.object.userData.bot;
			const door = hit.object.userData.door;
			const building = hit.object.userData.building;
			if (bot) {
				const headshot = hit.point.y - bot.h.root.position.y > 1.5;
				const damage = damagePerPellet * (headshot ? 1.8 : 1);
				impactDamage = damage;
				this.damageBot(bot, damage, this.pos);
				targetType = "bot";
				this.spawnSparks(hit.point, 16724016, 6);
				this.opts.onEvent?.({
					type: "hit",
					text: headshot ? "headshot" : void 0
				});
			} else if (door && building) {
				targetType = "door";
				impactDamage = damagePerPellet;
				this.spawnSparks(hit.point, 9132587, 5);
				door.hp -= damagePerPellet;
				if (door.hp <= 0) this.openDoor(building, door);
			} else if (building) {
				targetType = "building";
				impactDamage = damagePerPellet;
				this.spawnSparks(hit.point, 13421772, 4);
				this.damageBuilding(building, damagePerPellet);
			} else if (hit.object.userData.trainingObstacle) targetType = String(hit.object.userData.trainingObstacle);
			else if (hit.object.userData.trainingTarget && this.trainingTarget) {
				targetType = "target";
				this.trainingTarget.hp = Math.max(0, this.trainingTarget.hp - damagePerPellet);
				impactDamage = damagePerPellet;
				const ratio = this.trainingTarget.hp / this.trainingTarget.maxHp;
				this.trainingTarget.mesh.material.color.setHSL(ratio * .32, .8, .48);
				this.spawnSparks(hit.point, 4906624, 6);
			}
			if (diagnostic) {
				diagnostic.hits++;
				diagnostic.damage += impactDamage;
				const impact = diagnostic.impacts[diagnostic.impacts.length - 1];
				if (impact) {
					impact.damage = impactDamage;
					impact.target = targetType;
				}
			}
		}
		if (diagnostic) {
			const hitDistances = diagnostic.impacts.filter((impact) => impact.target !== "miss").map((impact) => impact.distance);
			diagnostic.distance = Number((hitDistances.length ? hitDistances.reduce((total, value) => total + value, 0) / hitDistances.length : this.weapon.range).toFixed(2));
			if (this.trainingTarget) diagnostic.targetHp = this.trainingTarget.hp;
			this.opts.onDiagnostic?.({
				type: "shot",
				data: diagnostic
			});
		}
	}
	damageBot(bot, dmg, from) {
		if (!bot.alive) return;
		bot.hp -= dmg;
		const local = bot.h.root.worldToLocal(from.clone());
		bot.h.hit(local.x > 0);
		bot.cooldown = Math.max(bot.cooldown, .35);
		if (bot.hp <= 0) {
			bot.alive = false;
			bot.h.die();
			if (Math.random() < .5) this.addMedkit(bot.h.root.position.x + .8, bot.h.root.position.z);
			this.kills++;
			this.opts.onEvent?.({
				type: "kill",
				text: `Eliminaste a ${bot.name}`
			});
		}
	}
	damageBuilding(b, dmg) {
		b.hp -= dmg;
		const ratio = Math.max(0, b.hp / b.maxHp);
		if (b.wallMat) b.wallMat.color.setScalar(.45 + ratio * .55);
		if (b.mats) for (const m of b.mats) m.color.setScalar(.45 + ratio * .55);
		if (b.hp > 0) return;
		b.alive = false;
		this.scene.remove(b.group);
		this.solidTargets = this.solidTargets.filter((target) => !b.meshes.includes(target));
		const rubble = this.boxMesh(b.w * .9, .6, b.d * .9, this.propMaterials().rock);
		rubble.position.set(b.group.position.x, .3, b.group.position.z);
		this.scene.add(rubble);
		const chunks = Math.min(22, 8 + Math.round(b.h));
		const m = this.mat(b.color);
		for (let i = 0; i < chunks; i++) {
			const s = .6 + Math.random() * 1.4;
			const mesh = this.boxMesh(s, s, s, m);
			mesh.position.set(b.group.position.x + (Math.random() - .5) * b.w, Math.random() * b.h, b.group.position.z + (Math.random() - .5) * b.d);
			this.scene.add(mesh);
			this.debris.push({
				mesh,
				vel: new Vector3((Math.random() - .5) * 12, 4 + Math.random() * 8, (Math.random() - .5) * 12),
				spin: new Vector3(Math.random() * 6, Math.random() * 6, Math.random() * 6),
				life: 5 + Math.random() * 2
			});
		}
		this.spawnSparks(new Vector3(b.group.position.x, 2, b.group.position.z), 10265519, 20);
		this.opts.onEvent?.({
			type: "destroy",
			text: "Edificio destruido"
		});
	}
	updateBots(dt) {
		const playerPos = this.vehicle ? this.vehicle.group.position : this.pos;
		for (const b of this.bots) {
			const root = b.h.root;
			if (!b.alive) {
				b.deadTime += dt;
				b.h.update(dt, 0);
				if (b.deadTime > 8 && root.parent) this.scene.remove(root);
				continue;
			}
			const toPlayer = playerPos.clone().sub(root.position);
			toPlayer.y = 0;
			const dist = toPlayer.length();
			b.sightT -= dt;
			if (dist >= 38 || dist < .1) b.canSeePlayer = false;
			else if (b.sightT <= 0) {
				b.sightT = .15 + Math.random() * .1;
				const eye = root.position.clone().add(new Vector3(0, 1.25, 0));
				const sight = playerPos.clone().add(new Vector3(0, 1.15, 0)).clone().sub(eye);
				this.raycaster.set(eye, sight.clone().normalize());
				this.raycaster.far = sight.length();
				if (this.opts.debugFps) this.debugVisionRaycasts++;
				const blocked = this.raycaster.intersectObjects(this.solidTargets, false)[0];
				b.canSeePlayer = !blocked || blocked.distance >= sight.length() - .6;
				if (this.opts.training) this.opts.onDiagnostic?.({
					type: "bot",
					data: {
						weapon: b.weapon.id,
						distance: Number(dist.toFixed(2)),
						visible: b.canSeePlayer,
						searching: !b.canSeePlayer && b.searchT > 0,
						blocked: !b.canSeePlayer,
						hitChance: Number(botAccuracy(b.weapon.spread, dist, b.weapon.range).toFixed(3)),
						hit: false,
						damage: 0
					}
				});
			}
			const seesPlayer = b.canSeePlayer;
			const engaged = !this.over && dist < 38 && seesPlayer;
			let moveDir = new Vector3();
			let running = false;
			if (engaged) {
				b.lastSeen.copy(playerPos);
				b.searchT = 4;
				const desired = MathUtils.clamp(b.weapon.range * .35, 7, 20);
				if (dist > desired + 3) moveDir = toPlayer.clone().normalize();
				else if (dist < desired - 4) moveDir = toPlayer.clone().normalize().negate();
				else moveDir = new Vector3(-toPlayer.z, 0, toPlayer.x).normalize().multiplyScalar(Math.sin(performance.now() / 900 + root.id) > 0 ? 1 : -1);
				running = dist > 24;
				root.rotation.y = lerpAngle(root.rotation.y, Math.atan2(toPlayer.x, toPlayer.z), Math.min(1, dt * 8));
				b.h.aiming = true;
				b.cooldown -= dt;
				if (b.cooldown <= 0 && isWithinWeaponRange(dist, b.weapon.range)) {
					b.cooldown = 1 / b.weapon.fireRate + .6 + Math.random() * 1.2;
					this.botShoot(b, playerPos, dist);
				}
			} else {
				b.h.aiming = false;
				b.searchT = Math.max(0, b.searchT - dt);
				const searchTarget = !this.over && b.searchT > 0;
				const toT = (searchTarget ? b.lastSeen : b.target).clone().sub(root.position);
				toT.y = 0;
				if (searchTarget && toT.length() < 2) {
					b.searchT = 0;
					b.target.copy(root.position);
				} else if (toT.length() < 1.5) {
					const hostage = this.hostage;
					if (hostage && !hostage.rescued && b.island === hostage.island && Math.random() < .6) {
						const a = Math.random() * Math.PI * 2;
						const d = 6 + Math.random() * 26;
						b.target.set(hostage.pos.x + Math.cos(a) * d, 0, hostage.pos.z + Math.sin(a) * d);
					} else {
						const a = Math.random() * Math.PI * 2;
						const d = Math.random() * b.island.radius * .8;
						b.target.set(b.island.center[0] + Math.cos(a) * d, 0, b.island.center[1] + Math.sin(a) * d);
					}
				} else {
					moveDir = toT.normalize();
					root.rotation.y = lerpAngle(root.rotation.y, Math.atan2(moveDir.x, moveDir.z), Math.min(1, dt * 5));
				}
			}
			const sp = (running ? 6.5 : 3.2) * moveDir.length();
			if (sp > 0) {
				const nx = root.position.x + moveDir.x * sp * dt;
				const nz = root.position.z + moveDir.z * sp * dt;
				if (this.islandAt(nx, nz) === b.island && !this.collides(nx, nz, .4)) root.position.set(nx, this.groundHeight(nx, nz), nz);
				else b.target.copy(root.position);
			}
			b.h.state = sp > 0 ? running ? "run" : "walk" : "idle";
			b.h.update(dt, sp > 0 ? 1 : 0);
		}
	}
	botShoot(b, target, dist) {
		b.h.recoil(b.weapon.recoil);
		const muzzle = b.h.muzzle.getWorldPosition(new Vector3());
		const hitChance = botAccuracy(b.weapon.spread, dist, b.weapon.range) * (this.vehicle ? .6 : 1) * (this.prone ? .3 : this.crouching ? .35 : 1);
		let hit = Math.random() < hitChance;
		const aim = target.clone().add(new Vector3(0, this.prone ? .5 : this.crouching ? 1.45 : 1.2, 0));
		if (!hit) aim.add(new Vector3((Math.random() - .5) * 4, (Math.random() - .2) * 2, (Math.random() - .5) * 4));
		const shotDir = aim.clone().sub(muzzle).normalize();
		const shotDistance = muzzle.distanceTo(aim);
		this.raycaster.set(muzzle, shotDir);
		this.raycaster.far = shotDistance;
		const obstruction = this.raycaster.intersectObjects(this.solidTargets, false)[0];
		const blocked = isBlockedByObstacle(obstruction?.distance, shotDistance, .8);
		const damage = damageAfterObstacleCheck(Math.round(b.weapon.damage * .45), obstruction?.distance, shotDistance, .8);
		if (blocked && obstruction) {
			aim.copy(obstruction.point);
			hit = false;
			this.playSound("hit");
		}
		if (this.opts.training) this.opts.onDiagnostic?.({
			type: "bot",
			data: {
				weapon: b.weapon.id,
				distance: Number(dist.toFixed(2)),
				visible: b.canSeePlayer,
				searching: !b.canSeePlayer && b.searchT > 0,
				blocked,
				hitChance: Number(hitChance.toFixed(3)),
				hit,
				damage: hit ? Math.round(b.weapon.damage * .45) : 0
			}
		});
		this.addTracer(muzzle, aim, 16739179);
		if (!hit) return;
		this.playSound("hit");
		this.hp -= damage;
		const local = this.player.root.worldToLocal(b.h.root.position.clone());
		this.player.hit(local.x > 0);
		this.opts.onEvent?.({ type: "damage" });
		if (this.hp <= 0) {
			this.hp = 0;
			if (this.vehicle) this.toggleVehicle();
			this.player.die();
			this.over = "lose";
		}
	}
	addTracer(a, b, color) {
		const geo = new BufferGeometry().setFromPoints([a, b]);
		const line = new Line(geo, new LineBasicMaterial({
			color: new Color(color).multiplyScalar(2.5),
			transparent: true,
			opacity: .9
		}));
		this.scene.add(line);
		this.tracers.push({
			line,
			life: .08
		});
	}
	spawnSparks(p, color, n) {
		const m = new MeshBasicMaterial({ color });
		for (let i = 0; i < n; i++) {
			const mesh = new Mesh(this.unitBox, m);
			mesh.scale.setScalar(.08 + Math.random() * .1);
			mesh.position.copy(p);
			this.scene.add(mesh);
			this.sparks.push({
				mesh,
				vel: new Vector3((Math.random() - .5) * 6, Math.random() * 5, (Math.random() - .5) * 6),
				life: .4 + Math.random() * .3
			});
		}
	}
	updateEffects(dt) {
		if (this.flash.visible) {
			this.flash.userData.t -= dt;
			this.flash.rotation.z += 1.3;
			if (this.flash.userData.t <= 0) this.flash.visible = false;
		}
		this.tracers = this.tracers.filter((t) => {
			t.life -= dt;
			t.line.material.opacity = Math.max(0, t.life / .08);
			if (t.life > 0) return true;
			this.scene.remove(t.line);
			t.line.geometry.dispose();
			t.line.material.dispose();
			return false;
		});
		this.sparks = this.sparks.filter((s) => {
			s.life -= dt;
			s.vel.y -= GRAVITY * .6 * dt;
			s.mesh.position.addScaledVector(s.vel, dt);
			if (s.life > 0) return true;
			this.scene.remove(s.mesh);
			return false;
		});
		this.debris = this.debris.filter((d) => {
			d.life -= dt;
			d.vel.y -= GRAVITY * dt;
			d.mesh.position.addScaledVector(d.vel, dt);
			const half = d.mesh.scale.y / 2;
			if (d.mesh.position.y < half) {
				d.mesh.position.y = half;
				d.vel.y *= -.3;
				d.vel.x *= .7;
				d.vel.z *= .7;
				d.spin.multiplyScalar(.6);
			}
			d.mesh.rotation.x += d.spin.x * dt;
			d.mesh.rotation.y += d.spin.y * dt;
			if (d.life < 1) d.mesh.scale.multiplyScalar(1 - dt * 2);
			if (d.life > 0) return true;
			this.scene.remove(d.mesh);
			return false;
		});
		const t = performance.now() / 1e3;
		for (const p of [...this.pickups, ...this.medkitPickups]) {
			if (p.taken) continue;
			p.group.children[0].rotation.y = t * 1.5;
			p.group.position.y = .9 + Math.sin(t * 2 + p.group.position.x) * .12;
		}
		if (this.snow.visible) {
			const arr = this.snow.geometry.attributes.position;
			for (let i = 0; i < arr.count; i++) {
				let y = arr.getY(i) - dt * 2.2;
				if (y < -5) y = 30;
				arr.setY(i, y);
				arr.setX(i, arr.getX(i) + Math.sin(t + i) * dt * .3);
			}
			arr.needsUpdate = true;
			this.snow.position.set(this.pos.x, 0, this.pos.z);
		}
		for (const b of this.birds) {
			b.angle += b.speed * dt;
			const cx = this.pos.x + Math.cos(b.angle) * b.radius;
			const cz = this.pos.z + Math.sin(b.angle) * b.radius;
			b.group.position.set(cx, b.height + Math.sin(t * 1.4 + b.angle * 2) * 1.5, cz);
			b.group.rotation.y = -b.angle;
			const flap = Math.sin(t * 9 + b.angle * 3) * .5;
			b.wingL.rotation.z = .25 + flap;
			b.wingR.rotation.z = -.25 - flap;
		}
	}
	updateBiome(dt) {
		const isl = this.islandAt(this.pos.x, this.pos.z);
		if (isl && isl !== this.biome) {
			this.biome = isl;
			this.opts.onEvent?.({
				type: "biome",
				text: isl.name
			});
		}
		const b = this.biome;
		const k = Math.min(1, dt * 1.5);
		if (this.scene.background instanceof Color) this.scene.background.lerp(new Color(b.sky), k);
		this.scene.fog.color.lerp(new Color(b.fog), k);
		this.sun.color.lerp(new Color(b.sun), k);
		this.sun.intensity += (b.sunIntensity - this.sun.intensity) * k;
		this.hemi.intensity += (b.ambient - this.hemi.intensity) * k;
		this.hemi.groundColor.lerp(new Color(b.ground).multiplyScalar(.5), k);
		this.snow.visible = b.id === "snow";
		this.sun.position.set(this.pos.x + 30, 60, this.pos.z + 20);
		this.sun.target.position.set(this.pos.x, 0, this.pos.z);
	}
	updateCamera(dt) {
		const aim = this.input.aim && !this.vehicle;
		const dist = this.vehicle ? 11.5 : aim ? 2.4 : 3.8;
		const shoulder = this.vehicle ? 0 : aim ? .55 : .8;
		const height = this.vehicle ? 4.8 : this.prone ? 1 : this.crouching ? 1.4 : 1.9;
		const fov = aim ? this.weapon.id === "sniper" ? 30 : 50 : 68;
		this.camera.fov += (fov - this.camera.fov) * Math.min(1, dt * 10);
		this.camera.updateProjectionMatrix();
		const yaw = this.yaw;
		const pitch = this.pitch + this.camKick;
		this.camKick *= Math.max(0, 1 - dt * 12);
		const d = new Vector3(Math.sin(yaw) * Math.cos(pitch), -Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch));
		const right = new Vector3(-Math.cos(yaw), 0, Math.sin(yaw));
		const target = (this.vehicle ? this.vehicle.group.position : this.pos).clone().add(new Vector3(0, height, 0)).addScaledVector(right, shoulder);
		const cam = target.clone().addScaledVector(d, -dist);
		if (cam.y < .3) cam.y = .3;
		this.camera.position.lerp(cam, Math.min(1, dt * 18));
		this.camera.lookAt(target.clone().addScaledVector(d, 20));
		if (this.vehicle && Math.abs(this.vehicle.speed) > 2) this.yaw = lerpAngle(this.yaw, this.vehicle.heading, Math.min(1, dt * 2));
	}
	emitHud() {
		const hostage = this.hostage;
		const hdx = hostage ? hostage.pos.x - this.pos.x : 0;
		const hdz = hostage ? hostage.pos.z - this.pos.z : 0;
		const hDist = Math.hypot(hdx, hdz);
		const hAngle = normalizeAngle(Math.atan2(hdx, hdz) - this.yaw);
		const hNear = !!hostage && !hostage.rescued && !this.vehicle && hDist < 2.6;
		const hRescuing = hNear && this.input.interactHeld;
		this.opts.onHud({
			hp: this.hp,
			ammo: this.ammo,
			mag: this.weapon.mag,
			reloading: this.reloadT > 0,
			weapon: this.weapon.name,
			primaryWeapon: this.weapons[0].name,
			secondaryWeapon: this.weapons[1]?.name ?? null,
			activeWeapon: this.activeWeapon,
			kills: this.kills,
			alive: this.bots.filter((b) => b.alive).length + (this.hp > 0 ? 1 : 0),
			biome: this.biome.name,
			biomeId: this.biome.id,
			canEnter: !this.vehicle && !!this.nearestVehicle(),
			inVehicle: !!this.vehicle,
			nearDoor: !this.vehicle && !!this.nearestClosedDoor(3),
			crouching: this.crouching,
			prone: this.prone,
			hostageDist: hDist,
			hostageAngle: hAngle,
			nearHostage: hNear,
			rescuing: hRescuing,
			rescueProgress: this.rescueTimer / 3,
			speed: this.vehicle ? Math.abs(Math.round(this.vehicle.speed * 3.6)) : 0,
			medkits: this.medkits,
			healing: this.healT > 0 ? 1 - this.healT / this.healDuration() : 0,
			x: this.pos.x,
			z: this.pos.z,
			yaw: this.yaw,
			over: this.over
		});
	}
	dispose() {
		this.disposed = true;
		engineStop();
		cancelAnimationFrame(this.raf);
		window.removeEventListener("resize", this.resize);
		this.scene.traverse((o) => {
			if (o instanceof Mesh) o.geometry.dispose();
		});
		this.composer.dispose();
		this.renderer.dispose();
		this.renderer.domElement.remove();
	}
};
function propMaterials(pole) {
	const glow = (c) => new MeshBasicMaterial({ color: new Color(c).multiplyScalar(3.5) });
	return {
		palmTrunk: pbr(foliageSurface(9136958)),
		palmLeaf: pbr(foliageSurface(3050302)),
		pineTrunk: pbr(foliageSurface(5978654)),
		pine: pbr(foliageSurface(2055999)),
		snowCap: pbr(stoneSurface(16317180), { roughness: .6 }),
		cactus: pbr(foliageSurface(4165447)),
		rock: pbr(stoneSurface(10512186)),
		snowRock: pbr(stoneSurface(9082534)),
		pole,
		neonPink: glow(16727212),
		neonCyan: glow(2282478)
	};
}
function lerpAngle(a, b, t) {
	let d = b - a;
	while (d > Math.PI) d -= Math.PI * 2;
	while (d < -Math.PI) d += Math.PI * 2;
	return a + d * t;
}
function normalizeAngle(a) {
	while (a > Math.PI) a -= Math.PI * 2;
	while (a < -Math.PI) a += Math.PI * 2;
	return a;
}
export { Game };
