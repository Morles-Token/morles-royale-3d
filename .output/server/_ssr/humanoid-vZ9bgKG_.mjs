import { AVATAR_SKINS } from "./fixtures-BUTWHiAe.mjs";
import { AnimationMixer, Box3, BoxGeometry, Color, Group, MathUtils, Matrix4, Mesh, MeshBasicMaterial, MeshStandardMaterial, Object3D, SRGBColorSpace, TextureLoader, Vector3 } from "../_libs/three.mjs";
import { clone } from "../_libs/three2.mjs";
// node_modules/.nitro/vite/services/ssr/assets/humanoid-vZ9bgKG_.js
var promise = null;
async function loadFbx(url) {
	const { FBXLoader } = await import("../_libs/three4.mjs").then((n) => n.FBXLoader_exports);
	return new FBXLoader().loadAsync(url);
}
/** The clips come with names like "Root|Idle" / "Root|Run", so pick by name. */
function pickClip(group, keyword) {
	return (group.animations ?? []).find((c) => c.name.toLowerCase().includes(keyword));
}
function loadSkin(url) {
	return new Promise((resolve) => {
		new TextureLoader().load(url, (t) => {
			t.flipY = true;
			t.colorSpace = SRGBColorSpace;
			resolve(t);
		}, void 0, () => resolve(null));
	});
}
/** Loads the hero model, the Idle/Run/Jump clips and the skin textures. */
function loadAvatar() {
	if (!promise) promise = (async () => {
		try {
			const [model, idle, run, jump] = await Promise.all([
				loadFbx("/models/hero.fbx"),
				loadFbx("/models/animations/idle.fbx"),
				loadFbx("/models/animations/run.fbx"),
				loadFbx("/models/animations/jump.fbx")
			]);
			const clips = {
				idle: pickClip(idle, "idle"),
				run: pickClip(run, "run"),
				jump: pickClip(jump, "jump")
			};
			console.info("[avatar] clips:", Object.entries(clips).map(([k, c]) => k + "=" + (c ? c.name : "NONE")).join(", "));
			const skins = (await Promise.all(AVATAR_SKINS.map((name) => loadSkin("/models/skins/" + name + ".png")))).filter((t) => t !== null);
			console.info("[avatar] skins cargadas:", skins.length);
			return {
				scene: model,
				clips,
				skins
			};
		} catch (err) {
			console.warn("Avatar de Kenney no disponible; se usa el modelo procedural.", err);
			return null;
		}
	})();
	return promise;
}
var Humanoid = class {
	root = new Group();
	body = new Group();
	hips = new Group();
	torso = new Group();
	head = new Group();
	armL = new Group();
	armR = new Group();
	foreR = new Group();
	handR = new Group();
	legL = new Group();
	legR = new Group();
	kneeL = new Group();
	kneeR = new Group();
	gun = new Group();
	muzzle = new Object3D();
	gunBody;
	gunTip;
	gunAccent;
	gunGrip;
	materials = [];
	baseColors = [];
	state = "idle";
	aiming = false;
	crouching = false;
	phase = 0;
	recoilT = 0;
	hitT = 0;
	hitDir = 1;
	deathT = 0;
	crouchT = 0;
	avatar = null;
	constructor(def, gunColor = 3355443, skinIndex, useAvatar = true) {
		const mat = (c) => {
			const m = new MeshStandardMaterial({
				color: c,
				roughness: .7
			});
			this.materials.push(m);
			this.baseColors.push(new Color(c));
			return m;
		};
		const skin = mat(def.skin);
		const shirt = mat(def.shirt);
		const pants = mat(def.pants);
		const hair = mat(def.hair);
		const accent = mat(def.accent);
		const boots = mat(1710618);
		const box = (w, h, d, m, y = 0) => {
			const mesh = new Mesh(new BoxGeometry(w, h, d), m);
			mesh.position.y = y;
			mesh.castShadow = true;
			return mesh;
		};
		this.root.add(this.body);
		this.body.add(this.hips);
		this.hips.position.y = .95;
		this.hips.add(box(.5, .2, .28, pants));
		this.hips.add(this.torso);
		this.torso.position.y = .1;
		this.torso.add(box(.56, .62, .3, shirt, .31));
		this.torso.add(box(.58, .08, .32, accent, .05));
		const vest = box(.5, .35, .34, accent, .4);
		vest.scale.set(1, 1, .98);
		this.torso.add(vest);
		this.torso.add(this.head);
		this.head.position.y = .66;
		this.head.add(box(.1, .08, .1, skin, .02));
		this.head.add(box(.32, .34, .32, skin, .22));
		this.head.add(box(.34, .12, .34, hair, .4));
		this.head.add(box(.34, .2, .08, hair, .3).translateZ(-.14));
		const eyeM = new MeshBasicMaterial({ color: 1118481 });
		const eyeL = new Mesh(new BoxGeometry(.05, .04, .02), eyeM);
		eyeL.position.set(-.07, .25, .165);
		const eyeR = eyeL.clone();
		eyeR.position.x = .07;
		this.head.add(eyeL, eyeR);
		const arm = (g, x) => {
			g.position.set(x, .58, 0);
			g.add(box(.16, .34, .16, shirt, -.15));
			this.torso.add(g);
		};
		arm(this.armL, -.36);
		arm(this.armR, .36);
		const foreL = new Group();
		foreL.position.y = -.32;
		foreL.add(box(.14, .3, .14, skin, -.14));
		this.armL.add(foreL);
		this.foreR.position.y = -.32;
		this.foreR.add(box(.14, .3, .14, skin, -.14));
		this.handR.position.set(0, -.31, .02);
		this.handR.add(box(.14, .12, .14, skin, -.03));
		this.foreR.add(this.handR);
		this.armR.add(this.foreR);
		const leg = (g, k, x) => {
			g.position.set(x, -.08, 0);
			g.add(box(.2, .42, .2, pants, -.2));
			k.position.y = -.42;
			k.add(box(.18, .38, .18, pants, -.18));
			k.add(box(.2, .1, .3, boots, -.4).translateZ(.04));
			g.add(k);
			this.hips.add(g);
		};
		leg(this.legL, this.kneeL, -.14);
		leg(this.legR, this.kneeR, .14);
		const gunM = new MeshStandardMaterial({
			color: gunColor,
			roughness: .4,
			metalness: .5
		});
		this.gunAccent = new MeshStandardMaterial({
			color: 9133302,
			emissive: 2953806,
			emissiveIntensity: .35,
			metalness: .55,
			roughness: .35
		});
		this.gunGrip = new MeshStandardMaterial({
			color: 1512733,
			roughness: .82,
			metalness: .12
		});
		const g1 = new Mesh(new BoxGeometry(.07, .11, .6), gunM);
		const g2 = new Mesh(new BoxGeometry(.05, .13, .07), this.gunGrip);
		g2.position.set(0, -.11, -.12);
		const g3 = new Mesh(new BoxGeometry(.035, .035, .26), this.gunAccent);
		g3.position.set(0, .02, .42);
		const sidePlate = new Mesh(new BoxGeometry(.012, .045, .2), this.gunAccent);
		sidePlate.position.set(.041, .01, .05);
		this.gunBody = g1;
		this.gunTip = g3;
		this.gun.add(g1, g2, g3, sidePlate);
		this.muzzle.position.set(0, .02, .58);
		this.gun.add(this.muzzle);
		this.handR.attach(this.gun);
		this.gun.position.set(.02, -.02, .28);
		if (useAvatar) {
			this.body.visible = false;
			loadAvatar().then((asset) => {
				if (asset && !this.avatar) this.installAvatar(asset, skinIndex);
				else if (!asset && !this.avatar) this.body.visible = true;
			}).catch(() => {
				if (!this.avatar) this.body.visible = true;
			});
		}
	}
	setGunColor(c) {
		if (this.gunBody.material instanceof MeshStandardMaterial) this.gunBody.material.color.setHex(c);
	}
	/** Apply an original cosmetic finish while keeping the weapon's shape and stats. */
	setWeaponSkin(skinId) {
		const palette = skinId === "hysteria" ? {
			body: 3281986,
			accent: 16726484,
			glow: 7607134,
			grip: 1445147
		} : skinId === "tropical-volt" ? {
			body: 1194811,
			accent: 5111762,
			glow: 750948,
			grip: 1057310
		} : {
			body: 2433071,
			accent: 10980346,
			glow: 4988309,
			grip: 1183769
		};
		this.gunBody.material.color.setHex(palette.body);
		this.gunAccent.color.setHex(palette.accent);
		this.gunAccent.emissive.setHex(palette.glow);
		this.gunGrip.color.setHex(palette.grip);
	}
	/** Reshape the rifle so it roughly matches the equipped weapon. */
	setGunProfile(weaponId) {
		const len = weaponId === "sniper" ? 1.3 : weaponId === "shotgun" ? 1.15 : weaponId === "smg" ? .72 : weaponId === "pistol" ? .55 : .9;
		this.gunBody.scale.z = len;
		this.gunTip.scale.z = len;
		this.gunTip.position.z = .42 * len;
		this.muzzle.position.z = .58 * len;
	}
	recoil(strength = 1) {
		this.recoilT = Math.min(1, .6 + strength * .4);
	}
	hit(fromLeft) {
		this.hitT = 1;
		this.hitDir = fromLeft ? 1 : -1;
	}
	die() {
		this.state = "dead";
		this.deathT = 0;
	}
	/** Wounded/sitting pose used by the rescued hostage. */
	sit() {
		this.state = "sit";
	}
	installAvatar(asset, skinIndex) {
		const scene = clone(asset.scene);
		const size = new Box3().setFromObject(scene).getSize(new Vector3());
		const baseScale = size.y > 0 ? 1.8 / size.y : 1;
		scene.scale.setScalar(baseScale);
		const box2 = new Box3().setFromObject(scene);
		scene.position.y -= box2.min.y;
		const skinTex = skinIndex !== void 0 && asset.skins.length ? asset.skins[skinIndex % asset.skins.length] : void 0;
		scene.traverse((o) => {
			if (!(o instanceof Mesh)) return;
			if (Array.isArray(o.material)) o.material = o.material.map((m) => m.clone());
			else o.material = o.material.clone();
			if (!skinTex) return;
			for (const m of Array.isArray(o.material) ? o.material : [o.material]) if ("map" in m) {
				m.map = skinTex;
				m.color.set(16777215);
				m.needsUpdate = true;
			}
		});
		const mixer = new AnimationMixer(scene);
		const actions = {};
		for (const key of [
			"idle",
			"run",
			"jump"
		]) {
			const clip = asset.clips[key];
			if (!clip) continue;
			const bound = clip.tracks.filter((t) => scene.getObjectByName(t.name.split(".")[0])).length;
			console.info("[avatar] clip " + key + ": " + bound + "/" + clip.tracks.length + " tracks con hueso");
			actions[key] = mixer.clipAction(clip);
		}
		this.root.remove(this.body);
		this.root.add(scene);
		const hand = scene.getObjectByName("RightHand");
		if (hand) {
			hand.add(this.gun);
			const basis = new Matrix4().makeBasis(new Vector3(0, -1, 0), new Vector3(0, 0, 1), new Vector3(-1, 0, 0));
			this.gun.quaternion.setFromRotationMatrix(basis);
			this.gun.position.set(-.12, .04, .11);
		} else {
			scene.add(this.gun);
			this.gun.quaternion.identity();
			this.gun.position.set(.25, 1.15, .4);
		}
		console.info("[avatar] instalado:", "hand=" + (hand ? "RightHand" : "sin mano"));
		this.avatar = {
			scene,
			mixer,
			actions,
			current: null,
			baseScale,
			deathT: 0
		};
		const idle = actions.idle;
		if (idle) {
			idle.reset();
			idle.setEffectiveWeight(1);
			idle.play();
			this.avatar.current = idle;
			mixer.update(0);
		}
	}
	updateAvatar(dt, speed) {
		const a = this.avatar;
		let target;
		let timeScale = 1;
		if (this.state === "dead") {
			a.deathT = Math.min(1, a.deathT + dt * 2.5);
			a.scene.rotation.x = -a.deathT * Math.PI * .5;
			return;
		}
		if (this.state === "sit") {
			target = a.actions.idle;
			a.scene.rotation.x = -1.1;
			a.scene.position.y = -.35;
		} else if (this.state === "drive") {
			target = a.actions.idle;
			a.scene.rotation.x = 0;
		} else if (this.state === "prone") {
			target = a.actions.idle;
			a.scene.rotation.x = 1.25;
		} else if (this.state === "run") {
			target = a.actions.run ?? a.actions.idle;
			timeScale = .9 + speed * .3;
			a.scene.rotation.x = 0;
		} else if (this.state === "walk") {
			target = a.actions.run ?? a.actions.idle;
			timeScale = .4 + speed * .35;
			a.scene.rotation.x = 0;
		} else {
			target = a.actions.idle;
			a.scene.rotation.x = 0;
		}
		if (target) {
			if (a.current !== target) {
				target.reset().fadeIn(.15).play();
				if (a.current) a.current.fadeOut(.15);
				a.current = target;
			} else if (!target.isRunning()) target.play();
			target.timeScale = timeScale;
		}
		a.mixer.update(dt);
		const crouchTarget = this.crouching && this.state !== "prone" ? 1 : 0;
		this.crouchT = MathUtils.lerp(this.crouchT, crouchTarget, Math.min(1, dt * 14));
		a.scene.scale.y = a.baseScale * (1 - .3 * this.crouchT);
		a.scene.scale.x = a.baseScale;
		a.scene.scale.z = a.baseScale;
		this.gun.rotation.x = -this.recoilT * .3;
		this.recoilT = Math.max(0, this.recoilT - dt * 7);
	}
	update(dt, speed) {
		if (this.avatar) {
			this.updateAvatar(dt, speed);
			return;
		}
		if (this.state === "dead") {
			this.deathT = Math.min(1, this.deathT + dt * 2.5);
			this.body.rotation.x = -this.deathT * Math.PI * .5;
			this.body.position.y = this.deathT * .15;
			return;
		}
		this.gun.visible = this.state !== "sit" && this.state !== "drive";
		const running = this.state === "run";
		const moving = this.state === "walk" || running;
		const rate = running ? 11 : 7;
		if (moving) this.phase += dt * rate * Math.max(.6, speed);
		const amp = running ? .95 : moving ? .55 : 0;
		const s = Math.sin(this.phase);
		const lerp = (cur, target) => cur + (target - cur) * Math.min(1, dt * 14);
		if (this.state === "sit") {
			this.legL.rotation.x = lerp(this.legL.rotation.x, -1.35);
			this.legR.rotation.x = lerp(this.legR.rotation.x, -1.35);
			this.kneeL.rotation.x = lerp(this.kneeL.rotation.x, 1);
			this.kneeR.rotation.x = lerp(this.kneeR.rotation.x, 1);
			this.hips.position.y = lerp(this.hips.position.y, .42);
			this.torso.rotation.x = lerp(this.torso.rotation.x, -.18);
			this.head.rotation.x = lerp(this.head.rotation.x, .1);
			this.armL.rotation.x = lerp(this.armL.rotation.x, -.6);
			this.armR.rotation.x = lerp(this.armR.rotation.x, -.6);
			this.recoilT = Math.max(0, this.recoilT - dt * 7);
			this.hitT = Math.max(0, this.hitT - dt * 4);
			return;
		}
		const crouchTarget = this.crouching ? 1 : 0;
		this.crouchT = lerp(this.crouchT, crouchTarget);
		const crouch = this.crouchT;
		this.legL.rotation.x = lerp(this.legL.rotation.x, s * amp);
		this.legR.rotation.x = lerp(this.legR.rotation.x, -s * amp);
		this.kneeL.rotation.x = lerp(this.kneeL.rotation.x, Math.max(0, -s) * amp * 1.2 + crouch * .9);
		this.kneeR.rotation.x = lerp(this.kneeR.rotation.x, Math.max(0, s) * amp * 1.2 + crouch * .9);
		this.hips.position.y = .95 - crouch * .34 + (moving ? Math.abs(Math.cos(this.phase)) * (running ? .08 : .04) : 0);
		this.torso.rotation.x = lerp(this.torso.rotation.x, (running && !this.aiming ? .22 : .05) + crouch * .22);
		const holdX = this.aiming || !running ? -1.35 : -.6 + s * .2;
		this.armR.rotation.x = lerp(this.armR.rotation.x, holdX - this.recoilT * .35);
		this.armL.rotation.x = lerp(this.armL.rotation.x, holdX - .1 - this.recoilT * .25);
		this.armL.rotation.z = lerp(this.armL.rotation.z, -.45);
		this.armR.rotation.z = lerp(this.armR.rotation.z, .1);
		this.foreR.rotation.x = lerp(this.foreR.rotation.x, -.3);
		this.gun.rotation.x = -(this.armR.rotation.x + this.foreR.rotation.x) - this.recoilT * .25;
		this.head.rotation.x = -this.recoilT * .08;
		const h = this.hitT;
		this.torso.rotation.z = h * .35 * this.hitDir;
		this.body.rotation.x = -h * .25;
		this.materials.forEach((m, i) => m.color.copy(this.baseColors[i]).lerp(new Color(16719904), h * .8));
		if (this.state === "drive") {
			this.hips.position.y = lerp(this.hips.position.y, .55);
			this.legL.rotation.x = lerp(this.legL.rotation.x, -1.35);
			this.legR.rotation.x = lerp(this.legR.rotation.x, -1.35);
			this.kneeL.rotation.x = lerp(this.kneeL.rotation.x, .85);
			this.kneeR.rotation.x = lerp(this.kneeR.rotation.x, .85);
			this.torso.rotation.x = lerp(this.torso.rotation.x, -.05);
			this.armR.rotation.x = lerp(this.armR.rotation.x, -1.5);
			this.armL.rotation.x = lerp(this.armL.rotation.x, -1.5);
			this.armR.rotation.z = lerp(this.armR.rotation.z, .3);
			this.armL.rotation.z = lerp(this.armL.rotation.z, -.3);
			this.foreR.rotation.x = lerp(this.foreR.rotation.x, -.4);
		}
		this.recoilT = Math.max(0, this.recoilT - dt * 7);
		this.hitT = Math.max(0, this.hitT - dt * 4);
	}
};
export { Humanoid };
