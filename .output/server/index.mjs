globalThis.__nitro_main__ = import.meta.url;
import { H3Core, HTTPError, NodeResponse, composeMiddleware, defineHandler, defineLazyEventHandler, serve, toEventHandler } from "./_libs/h3+rou3+srvx.mjs";
import { createMatcherFromFind, headers, memoizeRouteRulesMatcher } from "./_libs/h3.mjs";
import { promises } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/internal/polyfills/fast-response.mjs
if (globalThis.Response !== NodeResponse) globalThis.Response = NodeResponse;
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/_libs/hookable.mjs
function e$1(t, n, r, i) {
	for (let a = r; a < t.length; a += 1) try {
		let r = i ? i.run(() => t[a](...n)) : t[a](...n);
		if (r && typeof r.then == `function`) return Promise.resolve(r).then(() => e$1(t, n, a + 1, i));
	} catch (e) {
		return Promise.reject(e);
	}
}
var t$1 = class {
	_hooks;
	constructor() {
		this._hooks = {};
	}
	hook(e, t) {
		return !e || typeof t != `function` ? () => {} : (this._hooks[e] = this._hooks[e] || [], this._hooks[e].push(t), () => {
			t &&= (this.removeHook(e, t), void 0);
		});
	}
	removeHook(e, t) {
		let n = this._hooks[e];
		if (n) {
			let r = n.indexOf(t);
			r !== -1 && n.splice(r, 1), n.length === 0 && (this._hooks[e] = void 0);
		}
	}
	callHook(t, ...n) {
		let r = this._hooks[t];
		if (r && r.length !== 0) return e$1(r.slice(), n, 0);
	}
};
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/_libs/ufo.mjs
String.fromCharCode;
var e = /%2f/gi;
function t(e = ``) {
	try {
		return decodeURIComponent(`` + e);
	} catch {
		return `` + e;
	}
}
function n(n) {
	return t(n.replace(e, `%252F`));
}
var r = /\/$|\/\?|\/#/;
var i = /^\.?\//;
function a(e = ``, t) {
	return t ? r.test(e) : e.endsWith(`/`);
}
function o(e = ``, t) {
	if (!t) return (a(e) ? e.slice(0, -1) : e) || `/`;
	if (!a(e, !0)) return e || `/`;
	let n = e, r = ``, i = e.indexOf(`#`);
	i !== -1 && (n = e.slice(0, i), r = e.slice(i));
	let [o, ...s] = n.split(`?`);
	return ((o.endsWith(`/`) ? o.slice(0, -1) : o) || `/`) + (s.length > 0 ? `?${s.join(`?`)}` : ``) + r;
}
function s(e = ``, t) {
	if (!t) return e.endsWith(`/`) ? e : e + `/`;
	if (a(e, !0)) return e || `/`;
	let n = e, r = ``, i = e.indexOf(`#`);
	if (i !== -1 && (n = e.slice(0, i), r = e.slice(i), !n)) return r;
	let [o, ...s] = n.split(`?`);
	return o + `/` + (s.length > 0 ? `?${s.join(`?`)}` : ``) + r;
}
function c(e = ``) {
	return e.startsWith(`/`);
}
function l(e = ``) {
	return c(e) ? e : `/` + e;
}
function u(e) {
	return e && e !== `/`;
}
function d(e, ...t) {
	let n = e || ``;
	for (let e of t.filter((e) => u(e))) if (n) {
		let t = e.replace(i, ``);
		n = s(n) + t;
	} else n = e;
	return n;
}
// #nitro/virtual/public-assets-data
var public_assets_data_default = {
	"/assets/FBXLoader-B6MgEal7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c2ba-y74AggKFLhlCHkU6EirakoXxx4k\"",
		"mtime": "2026-12-23T04:49:25.377Z",
		"size": 49850,
		"path": "../public/assets/FBXLoader-B6MgEal7.js"
	},
	"/assets/GLTFLoader-DGX4cGEm.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"af24-saEuHGqOapooA2ZUwCGeEs9LZKY\"",
		"mtime": "2026-12-23T04:49:25.378Z",
		"size": 44836,
		"path": "../public/assets/GLTFLoader-DGX4cGEm.js"
	},
	"/assets/Index-1e31d199-hCOp_JvJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"fe83-AdWJzj8HMgW39iEWOyh04u2a5rs\"",
		"mtime": "2026-12-23T04:49:25.379Z",
		"size": 65155,
		"path": "../public/assets/Index-1e31d199-hCOp_JvJ.js"
	},
	"/assets/Index-6078f122-_6uGvlbR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"570c-IWU8gTdxoU3oEwBdQvJRobLKXSs\"",
		"mtime": "2026-12-23T04:49:25.381Z",
		"size": 22284,
		"path": "../public/assets/Index-6078f122-_6uGvlbR.js"
	},
	"/assets/RGBELoader-BlSnJLfX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d54-9yNs41AUHI0Z01wqLhvSYYrZ2hs\"",
		"mtime": "2026-12-23T04:49:25.382Z",
		"size": 3412,
		"path": "../public/assets/RGBELoader-BlSnJLfX.js"
	},
	"/assets/SkeletonUtils-CHxfGqZJ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1c1-JO3QtyS5bDkV3tUWU/k5FUNegzw\"",
		"mtime": "2026-12-23T04:49:25.383Z",
		"size": 449,
		"path": "../public/assets/SkeletonUtils-CHxfGqZJ.js"
	},
	"/assets/_esm-Im63Rifc.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e7fb-d9Hb59+Jl1uQrQocVIG84wjcWck\"",
		"mtime": "2026-12-23T04:49:25.384Z",
		"size": 59387,
		"path": "../public/assets/_esm-Im63Rifc.js"
	},
	"/assets/alphawallet-B82JL9-q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"14b5-Qi9NFNr/5qpTCtvHj30MSBBVRQE\"",
		"mtime": "2026-12-23T04:49:25.385Z",
		"size": 5301,
		"path": "../public/assets/alphawallet-B82JL9-q.js"
	},
	"/assets/apexwallet-CYpGRiyp.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1cfb-YNY9Z8Tbb2WNgAaNLr4incmfXFw\"",
		"mtime": "2026-12-23T04:49:25.385Z",
		"size": 7419,
		"path": "../public/assets/apexwallet-CYpGRiyp.js"
	},
	"/assets/arrow-left-D0FLX8lt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"cd-36fO2OYUTYtn+VJLAT5A4LHyTUw\"",
		"mtime": "2026-12-23T04:49:25.386Z",
		"size": 205,
		"path": "../public/assets/arrow-left-D0FLX8lt.js"
	},
	"/assets/atoken-Bu0h7aNF.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6b6-VEA5oZJ+QvKaNmgL0MBTcRQefjo\"",
		"mtime": "2026-12-23T04:49:25.387Z",
		"size": 1718,
		"path": "../public/assets/atoken-Bu0h7aNF.js"
	},
	"/assets/audio-CCCWjwOq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12fe-C0P/DQUyG+suI35VGJITlc3JvGY\"",
		"mtime": "2026-12-23T04:49:25.389Z",
		"size": 4862,
		"path": "../public/assets/audio-CCCWjwOq.js"
	},
	"/assets/bifrostwallet-B_nislga.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"36a-72WEdCfHT2N9EqgqrEDDDNu1vmI\"",
		"mtime": "2026-12-23T04:49:25.389Z",
		"size": 874,
		"path": "../public/assets/bifrostwallet-B_nislga.js"
	},
	"/assets/binance-CtWqVCIo.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"57c6-FFELi+K34X6hpCofsdhynGOEqII\"",
		"mtime": "2026-12-23T04:49:25.390Z",
		"size": 22470,
		"path": "../public/assets/binance-CtWqVCIo.js"
	},
	"/assets/bitget-DPZTkK15.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"d6e-FQf2L2UzPJyyWSud8KhsK7DQdHE\"",
		"mtime": "2026-12-23T04:49:25.391Z",
		"size": 3438,
		"path": "../public/assets/bitget-DPZTkK15.js"
	},
	"/assets/bitpie-2mzhNC-6.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ccd-ySW/tsGLQbJK+iZzH9VYEIkAyXs\"",
		"mtime": "2026-12-23T04:49:25.392Z",
		"size": 3277,
		"path": "../public/assets/bitpie-2mzhNC-6.js"
	},
	"/assets/bitski-DRMxPNNB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c28-WDbRN4w4B81dcuk5GMH/SRQml/k\"",
		"mtime": "2026-12-23T04:49:25.395Z",
		"size": 3112,
		"path": "../public/assets/bitski-DRMxPNNB.js"
	},
	"/assets/blockwallet-DVsfIYVb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"170-IsPCx64u6fzAuntVxbCmzR2B46g\"",
		"mtime": "2026-12-23T04:49:25.397Z",
		"size": 368,
		"path": "../public/assets/blockwallet-DVsfIYVb.js"
	},
	"/assets/brave-Csi1jj11.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1cb7-kIgq2VJLJEJ9trEZ0mqYYHtEft4\"",
		"mtime": "2026-12-23T04:49:25.397Z",
		"size": 7351,
		"path": "../public/assets/brave-Csi1jj11.js"
	},
	"/assets/ccip-c78d2f16-DBeSrr-7.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b3c-4P2eAK5giPJ29DtSEuId+FNEDhM\"",
		"mtime": "2026-12-23T04:49:25.398Z",
		"size": 2876,
		"path": "../public/assets/ccip-c78d2f16-DBeSrr-7.js"
	},
	"/assets/ccip-ndO7Lp9a.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"910c-ZlA1aLwHqO7LnzOgnW7JTltOIWo\"",
		"mtime": "2026-12-23T04:49:25.399Z",
		"size": 37132,
		"path": "../public/assets/ccip-ndO7Lp9a.js"
	},
	"/assets/chain-BrNuy3q3.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5bfb-W2VePb88pEuPkbgwywYmqJOThkE\"",
		"mtime": "2026-12-23T04:49:25.400Z",
		"size": 23547,
		"path": "../public/assets/chain-BrNuy3q3.js"
	},
	"/assets/chains-CrPADQu_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1dd6a-QZ9Bz1Ohmn94i6Q6u5yBLm67bDU\"",
		"mtime": "2026-12-23T04:49:25.401Z",
		"size": 122218,
		"path": "../public/assets/chains-CrPADQu_.js"
	},
	"/assets/coin98wallet-2aZLXw_s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"49a-JORS37R4RYVlm6rhEiADUaKQkp8\"",
		"mtime": "2026-12-23T04:49:25.402Z",
		"size": 1178,
		"path": "../public/assets/coin98wallet-2aZLXw_s.js"
	},
	"/assets/coinbase-CWgjS4pV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"315-FvYbuQdyCHJ97tTwwy2XZ+9L8n4\"",
		"mtime": "2026-12-23T04:49:25.403Z",
		"size": 789,
		"path": "../public/assets/coinbase-CWgjS4pV.js"
	},
	"/assets/combat-diagnostics-FZ1AQhLZ.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"181-XjF2UnQeX4xfWcMF+MGomadBzT8\"",
		"mtime": "2026-12-23T04:49:25.404Z",
		"size": 385,
		"path": "../public/assets/combat-diagnostics-FZ1AQhLZ.js"
	},
	"/assets/controls-BRbhvSLz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"675a-wR9+sYov1s0XjFO1vI4stJMr1/Q\"",
		"mtime": "2026-12-23T04:49:25.405Z",
		"size": 26458,
		"path": "../public/assets/controls-BRbhvSLz.js"
	},
	"/assets/core-CbI-VHGI.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"82d-7A3HabJc1U/Qpfsp+lxWI8iY7tc\"",
		"mtime": "2026-12-23T04:49:25.405Z",
		"size": 2093,
		"path": "../public/assets/core-CbI-VHGI.js"
	},
	"/assets/createLucideIcon-C6avOtuw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1905e-c+3UP3QB0unV8u/Hju3TeKmUkTU\"",
		"mtime": "2026-12-23T04:49:25.406Z",
		"size": 102494,
		"path": "../public/assets/createLucideIcon-C6avOtuw.js"
	},
	"/assets/crosshair-Cy7lhZJK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"189-iYa0uxCXjyoFhKowxefAiDur00k\"",
		"mtime": "2026-12-23T04:49:25.407Z",
		"size": 393,
		"path": "../public/assets/crosshair-Cy7lhZJK.js"
	},
	"/assets/defiwallet-DN-huHg2.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2dc-yf3fYaqa9AbbUXJOc/5Ob1HeHiQ\"",
		"mtime": "2026-12-23T04:49:25.408Z",
		"size": 732,
		"path": "../public/assets/defiwallet-DN-huHg2.js"
	},
	"/assets/detected-Cuwpc0Rt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ca-Ix/KRzqxAM7RT8Kni3pRogANWm0\"",
		"mtime": "2026-12-23T04:49:25.408Z",
		"size": 458,
		"path": "../public/assets/detected-Cuwpc0Rt.js"
	},
	"/assets/dist-48YhlKJr.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a1e3-c8mE0M5uVyJoLyL7fdjuIsp3VqY\"",
		"mtime": "2026-12-23T04:49:25.410Z",
		"size": 41443,
		"path": "../public/assets/dist-48YhlKJr.js"
	},
	"/assets/dist-AkUHXyfN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c8-0EEfRVNHYCs9E3a871GWcJucK64\"",
		"mtime": "2026-12-23T04:49:25.411Z",
		"size": 200,
		"path": "../public/assets/dist-AkUHXyfN.js"
	},
	"/assets/dist-BOXgH1CK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"91e3-g1VyM3kXsJyzdwhTG09UEkpiesk\"",
		"mtime": "2026-12-23T04:49:25.413Z",
		"size": 37347,
		"path": "../public/assets/dist-BOXgH1CK.js"
	},
	"/assets/dist-DkYuFOqG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"130f-Qe5cRXI5GO8TqciQsY8v9QOqhTY\"",
		"mtime": "2026-12-23T04:49:25.414Z",
		"size": 4879,
		"path": "../public/assets/dist-DkYuFOqG.js"
	},
	"/assets/dist-zp0QLpo_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"253a1-Hm39S3k0WEI4gqMhU2V7wSxZbhY\"",
		"mtime": "2026-12-23T04:49:25.415Z",
		"size": 152481,
		"path": "../public/assets/dist-zp0QLpo_.js"
	},
	"/assets/echooo-CZqW6PKl.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"62dc-Cl6ebZhdNmCxAOOwNXioKGBDmH8\"",
		"mtime": "2026-12-23T04:49:25.416Z",
		"size": 25308,
		"path": "../public/assets/echooo-CZqW6PKl.js"
	},
	"/assets/engine-GbdM-c4T.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a909-mKZ+QNQph0cGsxvbZG/PNQ1l6tM\"",
		"mtime": "2026-12-23T04:49:25.417Z",
		"size": 108809,
		"path": "../public/assets/engine-GbdM-c4T.js"
	},
	"/assets/enkrypt-CeD_SeDA.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4f4-B5Tyq3MfkdTtdJHsaZO5MNOIvnE\"",
		"mtime": "2026-12-23T04:49:25.417Z",
		"size": 1268,
		"path": "../public/assets/enkrypt-CeD_SeDA.js"
	},
	"/assets/exodus-wb_dM_1G.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a20-1ePxKJDb/vajZyor61+8ATl0rAQ\"",
		"mtime": "2026-12-23T04:49:25.419Z",
		"size": 2592,
		"path": "../public/assets/exodus-wb_dM_1G.js"
	},
	"/assets/fixtures-Ddz7UF_s.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"eb0-Ljwgwpkjbd9tgBdVeu/spdMaXqw\"",
		"mtime": "2026-12-23T04:49:25.420Z",
		"size": 3760,
		"path": "../public/assets/fixtures-Ddz7UF_s.js"
	},
	"/assets/fordefi-C92uqWAE.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"202-9vuXXqZLym0h/4Q8deAbH9mnEfM\"",
		"mtime": "2026-12-23T04:49:25.421Z",
		"size": 514,
		"path": "../public/assets/fordefi-C92uqWAE.js"
	},
	"/assets/foxwallet-CoUEiknu.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3e7-Bfsyg4f7uJ7eLr0Irjc/zh19okY\"",
		"mtime": "2026-12-23T04:49:25.422Z",
		"size": 999,
		"path": "../public/assets/foxwallet-CoUEiknu.js"
	},
	"/assets/frame-Bka35YU0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2f9-FSzuHYty3YB5P09FXfhpCcznvvk\"",
		"mtime": "2026-12-23T04:49:25.423Z",
		"size": 761,
		"path": "../public/assets/frame-Bka35YU0.js"
	},
	"/assets/frontier-sgNX9eZb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"36f-GY4PggjfDe/P/UYxkSqAFLwxp74\"",
		"mtime": "2026-12-23T04:49:25.424Z",
		"size": 879,
		"path": "../public/assets/frontier-sgNX9eZb.js"
	},
	"/assets/humanoid-hg1sL3qG.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"278b-rfgbnv4xOM1QYp7frzAaWP3To04\"",
		"mtime": "2026-12-23T04:49:25.424Z",
		"size": 10123,
		"path": "../public/assets/humanoid-hg1sL3qG.js"
	},
	"/assets/huobiwallet-N8RFyHMM.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"54d-4IFela2kJPFNsxfxAg/JbRWRHok\"",
		"mtime": "2026-12-23T04:49:25.425Z",
		"size": 1357,
		"path": "../public/assets/huobiwallet-N8RFyHMM.js"
	},
	"/assets/hyperpay-CWtTokqy.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"29f-XvPwZsNtIiLts0r6kZtkNay5bIo\"",
		"mtime": "2026-12-23T04:49:25.426Z",
		"size": 671,
		"path": "../public/assets/hyperpay-CWtTokqy.js"
	},
	"/assets/imtoken-EpobPSyB.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"622-L+cHhXzFvTmbdNUYF5HFe2bjCCo\"",
		"mtime": "2026-12-23T04:49:25.428Z",
		"size": 1570,
		"path": "../public/assets/imtoken-EpobPSyB.js"
	},
	"/assets/index-021f6a62-I-cryvbn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12dcd-J653dqJ+OYRQMA8QaIHGHG4dQu0\"",
		"mtime": "2026-12-23T04:49:25.430Z",
		"size": 77261,
		"path": "../public/assets/index-021f6a62-I-cryvbn.js"
	},
	"/assets/index-40a497ea-Bc_7nkTw.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6662-Q/Jxw/QdH4WGnFDRlmAOg1zZorI\"",
		"mtime": "2026-12-23T04:49:25.431Z",
		"size": 26210,
		"path": "../public/assets/index-40a497ea-Bc_7nkTw.js"
	},
	"/assets/index-6ae5acf7-BOwscnac.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4e3dd-opzfJFiPmOvx05NcHoRa9ijIP0w\"",
		"mtime": "2026-12-23T04:49:25.434Z",
		"size": 320477,
		"path": "../public/assets/index-6ae5acf7-BOwscnac.js"
	},
	"/assets/index-CB3R2ZJ4.css": {
		"type": "text/css; charset=utf-8",
		"etag": "\"16996-wniCQCc7wUqyX7iTvwpRBFA8sCA\"",
		"mtime": "2026-12-23T04:49:25.479Z",
		"size": 92566,
		"path": "../public/assets/index-CB3R2ZJ4.css"
	},
	"/assets/index-KSFZc2J1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"42c87-WXaZqgAZpHwgPaCQWFTDBuDgJsQ\"",
		"mtime": "2026-12-23T04:49:25.376Z",
		"size": 273543,
		"path": "../public/assets/index-KSFZc2J1.js"
	},
	"/assets/infinitywallet-DfOlw_XV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"16af-mIaI7/F2ZsZtac1/X4Bh+3IYWFQ\"",
		"mtime": "2026-12-23T04:49:25.435Z",
		"size": 5807,
		"path": "../public/assets/infinitywallet-DfOlw_XV.js"
	},
	"/assets/jugar-DoPR73V0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"db15-5VOt0YNWxaVCFnm1UgCO4XzrUVQ\"",
		"mtime": "2026-12-23T04:49:25.436Z",
		"size": 56085,
		"path": "../public/assets/jugar-DoPR73V0.js"
	},
	"/assets/kayros-BPyEMRcb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a0c-49VgEqRZn0T2TQnq6idNOap4dI8\"",
		"mtime": "2026-12-23T04:49:25.436Z",
		"size": 2572,
		"path": "../public/assets/kayros-BPyEMRcb.js"
	},
	"/assets/keplr-B_aQhgka.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"a42-vGophZiQ0X7CWNanZpJBB+24kIk\"",
		"mtime": "2026-12-23T04:49:25.437Z",
		"size": 2626,
		"path": "../public/assets/keplr-B_aQhgka.js"
	},
	"/assets/laboratorio-0w7XXLN8.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2843-vesd1ilndsymzTJKSV6AA6EFWMU\"",
		"mtime": "2026-12-23T04:49:25.437Z",
		"size": 10307,
		"path": "../public/assets/laboratorio-0w7XXLN8.js"
	},
	"/assets/lib.esm-CEHnFgSz.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3700b-xJ600QsbTeNoDUQzCX4FIhASgis\"",
		"mtime": "2026-12-23T04:49:25.438Z",
		"size": 225291,
		"path": "../public/assets/lib.esm-CEHnFgSz.js"
	},
	"/assets/lif3wallet-fJSYO4Se.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"93e-V5a65lv+jxnqFw08Jx5XoWp8Wpc\"",
		"mtime": "2026-12-23T04:49:25.439Z",
		"size": 2366,
		"path": "../public/assets/lif3wallet-fJSYO4Se.js"
	},
	"/assets/liquality-BTVTjyXK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"59a-+bmSI1YgqfAP/7pzAUqM15QBvqk\"",
		"mtime": "2026-12-23T04:49:25.439Z",
		"size": 1434,
		"path": "../public/assets/liquality-BTVTjyXK.js"
	},
	"/assets/mathwallet-De9g83ED.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1ca6-gZ4R+8M/HMoi392FlVbe8TfQkzk\"",
		"mtime": "2026-12-23T04:49:25.441Z",
		"size": 7334,
		"path": "../public/assets/mathwallet-De9g83ED.js"
	},
	"/assets/meetone-CGar8BKW.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b7a-CTjAUTyGRIVbGUspIuSOdjvR3Nw\"",
		"mtime": "2026-12-23T04:49:25.441Z",
		"size": 2938,
		"path": "../public/assets/meetone-CGar8BKW.js"
	},
	"/assets/metamask-ClW1CUla.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"f63-8wFOwqd0ejSKER+I49CrLqidvic\"",
		"mtime": "2026-12-23T04:49:25.443Z",
		"size": 3939,
		"path": "../public/assets/metamask-ClW1CUla.js"
	},
	"/assets/mykey-CzFOcBTP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"4d9d-KqDJIdvkIgMPT6EP/bU9PnkRi1E\"",
		"mtime": "2026-12-23T04:49:25.444Z",
		"size": 19869,
		"path": "../public/assets/mykey-CzFOcBTP.js"
	},
	"/assets/okxwallet-B96OgFAt.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5a1-8n/E86T0P7Ll9OojMQcjA61BmZQ\"",
		"mtime": "2026-12-23T04:49:25.445Z",
		"size": 1441,
		"path": "../public/assets/okxwallet-B96OgFAt.js"
	},
	"/assets/oneInch-DpLz4SmP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1a8f-kBHPcMj7CCOKkVcb60WRcTJAz8Y\"",
		"mtime": "2026-12-23T04:49:25.446Z",
		"size": 6799,
		"path": "../public/assets/oneInch-DpLz4SmP.js"
	},
	"/assets/onekey-C8_rkKug.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3d6-gB2pIfwqIjXUFT6uqC4zSWoaC+g\"",
		"mtime": "2026-12-23T04:49:25.447Z",
		"size": 982,
		"path": "../public/assets/onekey-C8_rkKug.js"
	},
	"/assets/opera-BEb19v1z.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"77e-qk7Z+Xqtbsv2Xbbl3MV16f7Iq58\"",
		"mtime": "2026-12-23T04:49:25.447Z",
		"size": 1918,
		"path": "../public/assets/opera-BEb19v1z.js"
	},
	"/assets/ownbit-BL0jOpLX.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6d5-z48XSZQHDk38bMA1mjX4cTFWWj0\"",
		"mtime": "2026-12-23T04:49:25.448Z",
		"size": 1749,
		"path": "../public/assets/ownbit-BL0jOpLX.js"
	},
	"/assets/phantom-B5gn1KdY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"8bf-W88cGsD0W9GvcwdoWjVSdjCeo2A\"",
		"mtime": "2026-12-23T04:49:25.449Z",
		"size": 2239,
		"path": "../public/assets/phantom-B5gn1KdY.js"
	},
	"/assets/play-BvRca0Z_.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"e6-M1t5Y0BiYEaf4xmwGj5tOumwQik\"",
		"mtime": "2026-12-23T04:49:25.450Z",
		"size": 230,
		"path": "../public/assets/play-BvRca0Z_.js"
	},
	"/assets/preload-helper-BLdHbfdN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5ef-Il+yCunPAyR+2RrWvue0GrVQy8k\"",
		"mtime": "2026-12-23T04:49:25.451Z",
		"size": 1519,
		"path": "../public/assets/preload-helper-BLdHbfdN.js"
	},
	"/assets/rabby-Dy_27BY1.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"c46-q1HuwJgsTevW7s2LSVm4XWbRZ18\"",
		"mtime": "2026-12-23T04:49:25.452Z",
		"size": 3142,
		"path": "../public/assets/rabby-Dy_27BY1.js"
	},
	"/assets/rainbow-D1b0ZLT4.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"12ac-LEj2wJkHUa1y087MBL386VfbIs4\"",
		"mtime": "2026-12-23T04:49:25.452Z",
		"size": 4780,
		"path": "../public/assets/rainbow-D1b0ZLT4.js"
	},
	"/assets/rolldown-runtime-XKyaHtl9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2d6-O6HZFG2UmBdwOn6kqbWB0vaNqS8\"",
		"mtime": "2026-12-23T04:49:25.453Z",
		"size": 726,
		"path": "../public/assets/rolldown-runtime-XKyaHtl9.js"
	},
	"/assets/roninwallet-CcfrDChs.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"987-lht5USbelFbS8nSXITlMrYG2qXs\"",
		"mtime": "2026-12-23T04:49:25.454Z",
		"size": 2439,
		"path": "../public/assets/roninwallet-CcfrDChs.js"
	},
	"/assets/routes-wECTZr06.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"232f-ixV550Hf3qftuPr5Ul+eJKmK+pI\"",
		"mtime": "2026-12-23T04:49:25.454Z",
		"size": 9007,
		"path": "../public/assets/routes-wECTZr06.js"
	},
	"/assets/safeheron-DB9vTwPf.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"88d-+adV2/lziAecVG2fHX9neGly+So\"",
		"mtime": "2026-12-23T04:49:25.455Z",
		"size": 2189,
		"path": "../public/assets/safeheron-DB9vTwPf.js"
	},
	"/assets/safepal-CUVyDnNq.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1f70-yUk6FOwPlLDgNwI6+Dib4RJbXW8\"",
		"mtime": "2026-12-23T04:49:25.456Z",
		"size": 8048,
		"path": "../public/assets/safepal-CUVyDnNq.js"
	},
	"/assets/secp256k1-C1UriNEa.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"5acd-aHuRwxhNCKN8hRMRimtXC2w6D2s\"",
		"mtime": "2026-12-23T04:49:25.457Z",
		"size": 23245,
		"path": "../public/assets/secp256k1-C1UriNEa.js"
	},
	"/assets/sequence-CFQwFBST.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"13a2-QANmufR+fsEV/2qLEI2V87gwOqA\"",
		"mtime": "2026-12-23T04:49:25.458Z",
		"size": 5026,
		"path": "../public/assets/sequence-CFQwFBST.js"
	},
	"/assets/sha256--6mvKEez.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"dba-sIHTeVMpPU/C0I44Gf7rBsBsJmw\"",
		"mtime": "2026-12-23T04:49:25.459Z",
		"size": 3514,
		"path": "../public/assets/sha256--6mvKEez.js"
	},
	"/assets/sha3-BLsXBafT.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"165b-bJLx8zHJf9/XCadRuaASRO2zzlo\"",
		"mtime": "2026-12-23T04:49:25.460Z",
		"size": 5723,
		"path": "../public/assets/sha3-BLsXBafT.js"
	},
	"/assets/shop-DEVRgfpb.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"197e-M+ow7j0PggADXV9v1NbTbAjjUKs\"",
		"mtime": "2026-12-23T04:49:25.461Z",
		"size": 6526,
		"path": "../public/assets/shop-DEVRgfpb.js"
	},
	"/assets/stablewallet-DjJwlFwV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9da-m/JkFOrUBDwFaTjra+JY1Y2Icpw\"",
		"mtime": "2026-12-23T04:49:25.462Z",
		"size": 2522,
		"path": "../public/assets/stablewallet-DjJwlFwV.js"
	},
	"/assets/status-CAb_wzBn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"226-vRS3cDItxBxSGGzE9xj64CQ5QP0\"",
		"mtime": "2026-12-23T04:49:25.463Z",
		"size": 550,
		"path": "../public/assets/status-CAb_wzBn.js"
	},
	"/assets/subwallet-9B_cGtfL.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"3ce-rJh62WyXOPhD00m3CjqOIIQMQgI\"",
		"mtime": "2026-12-23T04:49:25.464Z",
		"size": 974,
		"path": "../public/assets/subwallet-9B_cGtfL.js"
	},
	"/assets/talisman--oiP2d7Q.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"7fb-t4qsYatDlBzZC1xB8viq+ElHfTc\"",
		"mtime": "2026-12-23T04:49:25.466Z",
		"size": 2043,
		"path": "../public/assets/talisman--oiP2d7Q.js"
	},
	"/assets/tallywallet-CF3TBQfK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"274a-+ZJJe/k6AUSKwsfu2CS5OS0xSlA\"",
		"mtime": "2026-12-23T04:49:25.466Z",
		"size": 10058,
		"path": "../public/assets/tallywallet-CF3TBQfK.js"
	},
	"/assets/three.module-CxmcpKlP.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"b4104-gwzXjmXEWMqXu8hx6mmXjRe1eKY\"",
		"mtime": "2026-12-23T04:49:25.467Z",
		"size": 737540,
		"path": "../public/assets/three.module-CxmcpKlP.js"
	},
	"/assets/tienda-YNLVjdwN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"6c5-hAy8Ixfyh8Maigcy1LnLZmkW0mI\"",
		"mtime": "2026-12-23T04:49:25.468Z",
		"size": 1733,
		"path": "../public/assets/tienda-YNLVjdwN.js"
	},
	"/assets/tokenary-ByW6zUmV.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"2dc-pMIKR6kAuVUyp/Ysm06E2flj+YE\"",
		"mtime": "2026-12-23T04:49:25.469Z",
		"size": 732,
		"path": "../public/assets/tokenary-ByW6zUmV.js"
	},
	"/assets/tokenpocket-B9oQfGmD.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"9b3-ffB7Kkht+l2ezgBkv+J1ZhXOAV8\"",
		"mtime": "2026-12-23T04:49:25.470Z",
		"size": 2483,
		"path": "../public/assets/tokenpocket-B9oQfGmD.js"
	},
	"/assets/tp-BiEbkpM9.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"494c-F/lCEXObpzf7okFixM+5rA7rcts\"",
		"mtime": "2026-12-23T04:49:25.471Z",
		"size": 18764,
		"path": "../public/assets/tp-BiEbkpM9.js"
	},
	"/assets/transactionReceipt-BF8pvmzK.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"18ad-4uRPsY/6mDEnEiYi47peGuKh31w\"",
		"mtime": "2026-12-23T04:49:25.471Z",
		"size": 6317,
		"path": "../public/assets/transactionReceipt-BF8pvmzK.js"
	},
	"/assets/transactionRequest-be6a8ea9-CanR1Hg-.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"668d-ryPLh8roXdbz5WUTIRdV7uuv4ao\"",
		"mtime": "2026-12-23T04:49:25.472Z",
		"size": 26253,
		"path": "../public/assets/transactionRequest-be6a8ea9-CanR1Hg-.js"
	},
	"/assets/trust-CHGQpUx0.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"411-oJk0aioZsV9OUeuAykNOQvK2nGM\"",
		"mtime": "2026-12-23T04:49:25.473Z",
		"size": 1041,
		"path": "../public/assets/trust-CHGQpUx0.js"
	},
	"/assets/tslib.es6-BgElsgfY.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"11ea-lhZUKmeyqSxagSlZOc+IA5VPzXc\"",
		"mtime": "2026-12-23T04:49:25.473Z",
		"size": 4586,
		"path": "../public/assets/tslib.es6-BgElsgfY.js"
	},
	"/assets/wallet-button-CNUh7N5u.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"210f-NS5aT5lzuGg64keoDF4iGVVcaBY\"",
		"mtime": "2026-12-23T04:49:25.474Z",
		"size": 8463,
		"path": "../public/assets/wallet-button-CNUh7N5u.js"
	},
	"/assets/xdefi-Bg_Um6TR.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"ab3-orfRn150fe9TiuZZwyE6zh4EvPM\"",
		"mtime": "2026-12-23T04:49:25.475Z",
		"size": 2739,
		"path": "../public/assets/xdefi-Bg_Um6TR.js"
	},
	"/assets/zeal-DuM9WtWe.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"1bb-XYiPEiiGO9EG4zMD2m1tU9pqDaI\"",
		"mtime": "2026-12-23T04:49:25.475Z",
		"size": 443,
		"path": "../public/assets/zeal-DuM9WtWe.js"
	},
	"/assets/zerion-BEq0lsQn.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"43d-+JVwxSMSzqZNuNg3fsJUW7atgbk\"",
		"mtime": "2026-12-23T04:49:25.477Z",
		"size": 1085,
		"path": "../public/assets/zerion-BEq0lsQn.js"
	},
	"/assets/zodiacpilot-Dgz8dIdN.js": {
		"type": "text/javascript; charset=utf-8",
		"etag": "\"258f-OfCqU2tioIRykL29CuAuVsY7ZVI\"",
		"mtime": "2026-12-23T04:49:25.478Z",
		"size": 9615,
		"path": "../public/assets/zodiacpilot-Dgz8dIdN.js"
	},
	"/audio/weapons/pistol.mp3": {
		"type": "audio/mpeg",
		"etag": "\"99c0-imGtQ2YSSpir/J2fUXUWpNiiYWU\"",
		"mtime": "2026-12-23T03:45:33.452Z",
		"size": 39360,
		"path": "../public/audio/weapons/pistol.mp3"
	},
	"/audio/weapons/rifle.mp3": {
		"type": "audio/mpeg",
		"etag": "\"163eb-e+nbutn3UHF//qITL7i3m0DZT+o\"",
		"mtime": "2026-12-23T03:45:33.454Z",
		"size": 91115,
		"path": "../public/audio/weapons/rifle.mp3"
	},
	"/audio/weapons/shotgun.mp3": {
		"type": "audio/mpeg",
		"etag": "\"17400-xQ3czMjG8kxKjRykLTNu25Lv0Jg\"",
		"mtime": "2026-12-23T03:45:33.456Z",
		"size": 95232,
		"path": "../public/audio/weapons/shotgun.mp3"
	},
	"/audio/weapons/smg.mp3": {
		"type": "audio/mpeg",
		"etag": "\"db60-Y/60ZVD0/L1T1VnzzYhN3R6M76w\"",
		"mtime": "2026-12-23T03:45:33.458Z",
		"size": 56160,
		"path": "../public/audio/weapons/smg.mp3"
	},
	"/audio/weapons/sniper.mp3": {
		"type": "audio/mpeg",
		"etag": "\"1f397-JB8bDSACTo0TnkTMXfPpGmNM16U\"",
		"mtime": "2026-12-23T03:45:33.459Z",
		"size": 127895,
		"path": "../public/audio/weapons/sniper.mp3"
	},
	"/favicon.ico": {
		"type": "image/vnd.microsoft.icon",
		"etag": "\"3aee-JckObXLTAe3A6+myIgdybrrPxqQ\"",
		"mtime": "2026-11-25T03:37:31.954Z",
		"size": 15086,
		"path": "../public/favicon.ico"
	},
	"/img/desert.png": {
		"type": "image/png",
		"etag": "\"1905b0-GuSscC5LhDCu8BG7G0AwbcifMeA\"",
		"mtime": "2026-11-25T03:37:31.964Z",
		"size": 1639856,
		"path": "../public/img/desert.png"
	},
	"/img/hero.png": {
		"type": "image/png",
		"etag": "\"192a98-RziqtTQsKkUt7o3kRUWzG1H11ro\"",
		"mtime": "2026-11-25T03:37:31.974Z",
		"size": 1649304,
		"path": "../public/img/hero.png"
	},
	"/img/snow.png": {
		"type": "image/png",
		"etag": "\"18c055-27LJJNW8U6A3G5yPvK0N9TjtahQ\"",
		"mtime": "2026-11-25T03:37:31.984Z",
		"size": 1622101,
		"path": "../public/img/snow.png"
	},
	"/img/urban.png": {
		"type": "image/png",
		"etag": "\"1abfb6-ZNlUXvk5qDr7TNTOKKucbqJnAsI\"",
		"mtime": "2026-11-25T03:37:31.993Z",
		"size": 1753014,
		"path": "../public/img/urban.png"
	},
	"/models/animations/idle.fbx": {
		"type": "application/vnd.autodesk.fbx",
		"etag": "\"947bc-fkrhmNdAOWKDTDIkVfJ8/7gH/e8\"",
		"mtime": "2026-11-29T03:12:51.913Z",
		"size": 608188,
		"path": "../public/models/animations/idle.fbx"
	},
	"/models/animations/jump.fbx": {
		"type": "application/vnd.autodesk.fbx",
		"etag": "\"8966c-OUaiowbnyFjokpwIfQbbD38AMwQ\"",
		"mtime": "2026-11-29T03:12:51.933Z",
		"size": 562796,
		"path": "../public/models/animations/jump.fbx"
	},
	"/models/animations/run.fbx": {
		"type": "application/vnd.autodesk.fbx",
		"etag": "\"8bd3c-Kk9Khcca1o89YokttTHUiVLSPks\"",
		"mtime": "2026-11-29T03:12:51.948Z",
		"size": 572732,
		"path": "../public/models/animations/run.fbx"
	},
	"/models/city_commercial/LICENSE.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"2c4-wJNb86w+8BeXAM65w3XHJT0qua0\"",
		"mtime": "2025-07-21T23:16:38.000Z",
		"size": 708,
		"path": "../public/models/city_commercial/LICENSE.txt"
	},
	"/models/city_commercial/Textures/colormap.png": {
		"type": "image/png",
		"etag": "\"2afa-C1HBD7JJlMjaKLvym/DSIZKF9Oo\"",
		"mtime": "2026-11-29T23:27:02.694Z",
		"size": 11002,
		"path": "../public/models/city_commercial/Textures/colormap.png"
	},
	"/models/city_commercial/building-a.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1a988-dJYJjTq3yRyQgfHzKzEUIU6U7Ao\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 108936,
		"path": "../public/models/city_commercial/building-a.glb"
	},
	"/models/city_commercial/building-b.glb": {
		"type": "model/gltf-binary",
		"etag": "\"19fa8-suk3WS0usVM0L1jLAWed/PtTMlY\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 106408,
		"path": "../public/models/city_commercial/building-b.glb"
	},
	"/models/city_commercial/building-c.glb": {
		"type": "model/gltf-binary",
		"etag": "\"19184-SsD9v3dWJdadU1/r3HV6dP2osYc\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 102788,
		"path": "../public/models/city_commercial/building-c.glb"
	},
	"/models/city_commercial/building-d.glb": {
		"type": "model/gltf-binary",
		"etag": "\"173b8-7L6qn4vWCWdRo3FUopXu7JBeA6k\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 95160,
		"path": "../public/models/city_commercial/building-d.glb"
	},
	"/models/city_commercial/building-skyscraper-a.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1b2e8-decTd4WTk4YPVcEi1ekcpYSx3O8\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 111336,
		"path": "../public/models/city_commercial/building-skyscraper-a.glb"
	},
	"/models/city_commercial/building-skyscraper-b.glb": {
		"type": "model/gltf-binary",
		"etag": "\"21cf0-OCFsYSUcvXugJ7FZcuLUId5XzBo\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 138480,
		"path": "../public/models/city_commercial/building-skyscraper-b.glb"
	},
	"/models/city_commercial/building-skyscraper-c.glb": {
		"type": "model/gltf-binary",
		"etag": "\"24814-Xkwpbqh6uMxoRF3vAV7fSzGFaLc\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 149524,
		"path": "../public/models/city_commercial/building-skyscraper-c.glb"
	},
	"/models/city_commercial/building-skyscraper-d.glb": {
		"type": "model/gltf-binary",
		"etag": "\"28cec-oWscGXPn+7Zt7Ok/14CpS/WeX7E\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 167148,
		"path": "../public/models/city_commercial/building-skyscraper-d.glb"
	},
	"/models/city_commercial/building-skyscraper-e.glb": {
		"type": "model/gltf-binary",
		"etag": "\"18df8-YVAmUSrHzNuDtMk/dgTamStcnpQ\"",
		"mtime": "2025-07-21T23:22:50.000Z",
		"size": 101880,
		"path": "../public/models/city_commercial/building-skyscraper-e.glb"
	},
	"/models/city_industrial/LICENSE.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"2c4-jsz/5DqGrVzdp7NeU756xQWt03M\"",
		"mtime": "2026-11-30T01:18:45.404Z",
		"size": 708,
		"path": "../public/models/city_industrial/LICENSE.txt"
	},
	"/models/city_industrial/Textures/colormap.png": {
		"type": "image/png",
		"etag": "\"2ed2-bTiTaNeaN1fhhVg9szkwC85lCDU\"",
		"mtime": "2026-11-30T01:18:46.464Z",
		"size": 11986,
		"path": "../public/models/city_industrial/Textures/colormap.png"
	},
	"/models/city_industrial/building-a.glb": {
		"type": "model/gltf-binary",
		"etag": "\"2b4a4-jspReEqKnr2lngf+RlVsI/ZZuwc\"",
		"mtime": "2026-11-30T01:18:45.942Z",
		"size": 177316,
		"path": "../public/models/city_industrial/building-a.glb"
	},
	"/models/city_industrial/building-b.glb": {
		"type": "model/gltf-binary",
		"etag": "\"33c48-qriOxzpBYFpMmjPrqWFjsC6zTxU\"",
		"mtime": "2026-11-30T01:18:45.954Z",
		"size": 212040,
		"path": "../public/models/city_industrial/building-b.glb"
	},
	"/models/city_industrial/building-c.glb": {
		"type": "model/gltf-binary",
		"etag": "\"2aee4-B8XmLCt/4b9EksMoWELhOBsN2+k\"",
		"mtime": "2026-11-30T01:18:45.964Z",
		"size": 175844,
		"path": "../public/models/city_industrial/building-c.glb"
	},
	"/models/city_industrial/building-d.glb": {
		"type": "model/gltf-binary",
		"etag": "\"189a0-iTdApiWB1vbGCbyQdpaSJ4knixE\"",
		"mtime": "2026-11-30T01:18:45.974Z",
		"size": 100768,
		"path": "../public/models/city_industrial/building-d.glb"
	},
	"/models/city_industrial/building-e.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1f978-pYDpDhM7h78lhvTgSyzJnYbRYN0\"",
		"mtime": "2026-11-30T01:18:45.994Z",
		"size": 129400,
		"path": "../public/models/city_industrial/building-e.glb"
	},
	"/models/city_industrial/building-f.glb": {
		"type": "model/gltf-binary",
		"etag": "\"20f04-WmBqjiB62lv14JrOvxdm528I6yM\"",
		"mtime": "2026-11-30T01:18:46.006Z",
		"size": 134916,
		"path": "../public/models/city_industrial/building-f.glb"
	},
	"/models/city_industrial/building-g.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1a1bc-LK8vM7VoOGD1aWwQ8nzqt0KyDIw\"",
		"mtime": "2026-11-30T01:18:46.014Z",
		"size": 106940,
		"path": "../public/models/city_industrial/building-g.glb"
	},
	"/models/city_industrial/building-h.glb": {
		"type": "model/gltf-binary",
		"etag": "\"f89c-Eo32+SmqBa7bBzPvrIBjY8FuINA\"",
		"mtime": "2026-11-30T01:18:46.029Z",
		"size": 63644,
		"path": "../public/models/city_industrial/building-h.glb"
	},
	"/models/city_industrial/building-i.glb": {
		"type": "model/gltf-binary",
		"etag": "\"12078-Lv3ClLslblucS/jhA8i8MJkWZb4\"",
		"mtime": "2026-11-30T01:18:46.038Z",
		"size": 73848,
		"path": "../public/models/city_industrial/building-i.glb"
	},
	"/models/city_industrial/building-j.glb": {
		"type": "model/gltf-binary",
		"etag": "\"13b98-593wOWl75j4myNWmB4/QTvKZIKU\"",
		"mtime": "2026-11-30T01:18:46.054Z",
		"size": 80792,
		"path": "../public/models/city_industrial/building-j.glb"
	},
	"/models/city_industrial/building-k.glb": {
		"type": "model/gltf-binary",
		"etag": "\"ffc0-aYrCbGZ/5x66XgdEWUAtU4QPk7A\"",
		"mtime": "2026-11-30T01:18:46.064Z",
		"size": 65472,
		"path": "../public/models/city_industrial/building-k.glb"
	},
	"/models/city_industrial/building-l.glb": {
		"type": "model/gltf-binary",
		"etag": "\"27a78-lf8kAf94wO1pym8U4qDDAAaQ/rk\"",
		"mtime": "2026-11-30T01:18:46.074Z",
		"size": 162424,
		"path": "../public/models/city_industrial/building-l.glb"
	},
	"/models/city_industrial/chimney-medium.glb": {
		"type": "model/gltf-binary",
		"etag": "\"3aac-oWlVEAhZPWaqfE/Kh2GaWCEfcr4\"",
		"mtime": "2026-11-30T01:18:46.214Z",
		"size": 15020,
		"path": "../public/models/city_industrial/chimney-medium.glb"
	},
	"/models/city_industrial/detail-tank-large.glb": {
		"type": "model/gltf-binary",
		"etag": "\"b95c-Eh1anXCsE5T2fliHwnVMK1VL03Q\"",
		"mtime": "2026-11-30T01:18:46.234Z",
		"size": 47452,
		"path": "../public/models/city_industrial/detail-tank-large.glb"
	},
	"/models/city_industrial/detail-tank.glb": {
		"type": "model/gltf-binary",
		"etag": "\"7acc-7fpYSF08CssbP1switshgM8qe80\"",
		"mtime": "2026-11-30T01:18:46.244Z",
		"size": 31436,
		"path": "../public/models/city_industrial/detail-tank.glb"
	},
	"/models/city_industrial/shipping-container-a.glb": {
		"type": "model/gltf-binary",
		"etag": "\"8f10-iS8wo/xUb8bp8be59ylQ5j9oBxU\"",
		"mtime": "2026-11-30T01:18:46.259Z",
		"size": 36624,
		"path": "../public/models/city_industrial/shipping-container-a.glb"
	},
	"/models/city_industrial/shipping-container-b.glb": {
		"type": "model/gltf-binary",
		"etag": "\"90bc-4Dc/9IwH+aCvr9FaGoBUT5gZfFk\"",
		"mtime": "2026-11-30T01:18:46.280Z",
		"size": 37052,
		"path": "../public/models/city_industrial/shipping-container-b.glb"
	},
	"/models/city_industrial/shipping-container-c.glb": {
		"type": "model/gltf-binary",
		"etag": "\"8f0c-q2g+MxwWfSnhCwUaJxAFhSEblIk\"",
		"mtime": "2026-11-30T01:18:46.296Z",
		"size": 36620,
		"path": "../public/models/city_industrial/shipping-container-c.glb"
	},
	"/models/city_suburban/LICENSE.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"2c2-9vVChLO8IIqBJ+wQDLj+mpRHsYY\"",
		"mtime": "2026-12-01T03:21:53.380Z",
		"size": 706,
		"path": "../public/models/city_suburban/LICENSE.txt"
	},
	"/models/city_suburban/Textures/colormap.png": {
		"type": "image/png",
		"etag": "\"2e08-a8MDAyVK5YWreBcPx25H1JvnlU8\"",
		"mtime": "2026-12-01T03:21:54.393Z",
		"size": 11784,
		"path": "../public/models/city_suburban/Textures/colormap.png"
	},
	"/models/city_suburban/building-type-a.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1812c-+I/iCZIRIqdu84Wru8Hhw8DSHlM\"",
		"mtime": "2026-12-01T03:21:53.876Z",
		"size": 98604,
		"path": "../public/models/city_suburban/building-type-a.glb"
	},
	"/models/city_suburban/building-type-b.glb": {
		"type": "model/gltf-binary",
		"etag": "\"23d20-kVK+fL85GkM9amTTc4gYdpzqwpY\"",
		"mtime": "2026-12-01T03:21:53.885Z",
		"size": 146720,
		"path": "../public/models/city_suburban/building-type-b.glb"
	},
	"/models/city_suburban/building-type-c.glb": {
		"type": "model/gltf-binary",
		"etag": "\"18508-D0Woz8eXLgAK1AcUDfSUoFiBNsw\"",
		"mtime": "2026-12-01T03:21:53.903Z",
		"size": 99592,
		"path": "../public/models/city_suburban/building-type-c.glb"
	},
	"/models/city_suburban/building-type-d.glb": {
		"type": "model/gltf-binary",
		"etag": "\"23fa8-iT4aIaVqk1rbacDue5TcrbjQsQg\"",
		"mtime": "2026-12-01T03:21:53.910Z",
		"size": 147368,
		"path": "../public/models/city_suburban/building-type-d.glb"
	},
	"/models/city_suburban/building-type-e.glb": {
		"type": "model/gltf-binary",
		"etag": "\"23868-D/YBAHHoOuLPYJHl/xiodS2vQ6w\"",
		"mtime": "2026-12-01T03:21:53.919Z",
		"size": 145512,
		"path": "../public/models/city_suburban/building-type-e.glb"
	},
	"/models/city_suburban/building-type-f.glb": {
		"type": "model/gltf-binary",
		"etag": "\"21d28-+GrBG/mEERxKvBeowb8E2m/LBEU\"",
		"mtime": "2026-12-01T03:21:53.935Z",
		"size": 138536,
		"path": "../public/models/city_suburban/building-type-f.glb"
	},
	"/models/city_suburban/building-type-g.glb": {
		"type": "model/gltf-binary",
		"etag": "\"16d9c-c44ENXX5ixojaY0Q0p3Np0lLi+Y\"",
		"mtime": "2026-12-01T03:21:53.949Z",
		"size": 93596,
		"path": "../public/models/city_suburban/building-type-g.glb"
	},
	"/models/city_suburban/building-type-h.glb": {
		"type": "model/gltf-binary",
		"etag": "\"ff54-YgZTBcVkmLx/aU7o/lUV6+Hlplg\"",
		"mtime": "2026-12-01T03:21:53.960Z",
		"size": 65364,
		"path": "../public/models/city_suburban/building-type-h.glb"
	},
	"/models/city_suburban/building-type-i.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1108c-AWtjWnkiAX2KwNuB4CSvMlxt7uY\"",
		"mtime": "2026-12-01T03:21:53.993Z",
		"size": 69772,
		"path": "../public/models/city_suburban/building-type-i.glb"
	},
	"/models/city_suburban/building-type-j.glb": {
		"type": "model/gltf-binary",
		"etag": "\"184b8-ghNduYg2F8iq5XQbN+t687TpwLs\"",
		"mtime": "2026-12-01T03:21:54.004Z",
		"size": 99512,
		"path": "../public/models/city_suburban/building-type-j.glb"
	},
	"/models/city_suburban/building-type-k.glb": {
		"type": "model/gltf-binary",
		"etag": "\"15c40-BNv2M5Yi8LqyN/CMGOo/YoCZjZ8\"",
		"mtime": "2026-12-01T03:21:54.015Z",
		"size": 89152,
		"path": "../public/models/city_suburban/building-type-k.glb"
	},
	"/models/city_suburban/building-type-l.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1aab0-zXRyhgtzfyr+n9ZJ7BOUteAmLR0\"",
		"mtime": "2026-12-01T03:21:54.019Z",
		"size": 109232,
		"path": "../public/models/city_suburban/building-type-l.glb"
	},
	"/models/city_suburban/building-type-m.glb": {
		"type": "model/gltf-binary",
		"etag": "\"17ae4-k/RiV4N3uowwkWPO8BfTQXhbZ7I\"",
		"mtime": "2026-12-01T03:21:54.040Z",
		"size": 96996,
		"path": "../public/models/city_suburban/building-type-m.glb"
	},
	"/models/city_suburban/building-type-n.glb": {
		"type": "model/gltf-binary",
		"etag": "\"220c8-GNrkXwA1wsoQgUOyajZq75piakU\"",
		"mtime": "2026-12-01T03:21:54.049Z",
		"size": 139464,
		"path": "../public/models/city_suburban/building-type-n.glb"
	},
	"/models/city_suburban/building-type-o.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1bef8-w2QMIHVUb3xkgbM67A4jb6tVeVM\"",
		"mtime": "2026-12-01T03:21:54.059Z",
		"size": 114424,
		"path": "../public/models/city_suburban/building-type-o.glb"
	},
	"/models/city_suburban/building-type-p.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1aacc-zkfG3Rxrm1DRPkx/1+XeTdSpqrQ\"",
		"mtime": "2026-12-01T03:21:54.069Z",
		"size": 109260,
		"path": "../public/models/city_suburban/building-type-p.glb"
	},
	"/models/city_suburban/building-type-q.glb": {
		"type": "model/gltf-binary",
		"etag": "\"18148-qDzNX0jOLJ0xeZ3OxGKsW4mXKP0\"",
		"mtime": "2026-12-01T03:21:54.080Z",
		"size": 98632,
		"path": "../public/models/city_suburban/building-type-q.glb"
	},
	"/models/city_suburban/building-type-r.glb": {
		"type": "model/gltf-binary",
		"etag": "\"159e0-X1OoVOOZgD919a4H1eXv+xJhlCo\"",
		"mtime": "2026-12-01T03:21:54.099Z",
		"size": 88544,
		"path": "../public/models/city_suburban/building-type-r.glb"
	},
	"/models/city_suburban/building-type-s.glb": {
		"type": "model/gltf-binary",
		"etag": "\"19304-YF8Wlkjk/l0f9KRXbvP8lFetcR4\"",
		"mtime": "2026-12-01T03:21:54.111Z",
		"size": 103172,
		"path": "../public/models/city_suburban/building-type-s.glb"
	},
	"/models/city_suburban/building-type-t.glb": {
		"type": "model/gltf-binary",
		"etag": "\"28e58-4UnD45uObsmcNLP0+9H21bYirIg\"",
		"mtime": "2026-12-01T03:21:54.120Z",
		"size": 167512,
		"path": "../public/models/city_suburban/building-type-t.glb"
	},
	"/models/city_suburban/building-type-u.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1cc98-ct3fWPjZQRg/82C/6RSxiolTqho\"",
		"mtime": "2026-12-01T03:21:54.133Z",
		"size": 117912,
		"path": "../public/models/city_suburban/building-type-u.glb"
	},
	"/models/hero.fbx": {
		"type": "application/vnd.autodesk.fbx",
		"etag": "\"28d2c-Q+PBkgpsojh9IiMbi0Kf70sbvWI\"",
		"mtime": "2026-11-29T03:12:51.602Z",
		"size": 167212,
		"path": "../public/models/hero.fbx"
	},
	"/models/holiday/LICENSE.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"2ca-SbCr4BBLwumvpG84zSLLnwYF+JI\"",
		"mtime": "2026-12-01T04:01:07.191Z",
		"size": 714,
		"path": "../public/models/holiday/LICENSE.txt"
	},
	"/models/holiday/Textures/colormap.png": {
		"type": "image/png",
		"etag": "\"31e9-u3fcBmgxo1XLFl1eggWVSgTOwAU\"",
		"mtime": "2026-12-01T04:01:09.879Z",
		"size": 12777,
		"path": "../public/models/holiday/Textures/colormap.png"
	},
	"/models/holiday/cabin/Textures/colormap.png": {
		"type": "image/png",
		"etag": "\"31e9-u3fcBmgxo1XLFl1eggWVSgTOwAU\"",
		"mtime": "2026-12-01T04:01:09.879Z",
		"size": 12777,
		"path": "../public/models/holiday/cabin/Textures/colormap.png"
	},
	"/models/holiday/cabin/cabin-doorway.glb": {
		"type": "model/gltf-binary",
		"etag": "\"46cc-674n/seT7Vk7LfJZ2xviGZmxvrM\"",
		"mtime": "2026-12-01T04:01:08.621Z",
		"size": 18124,
		"path": "../public/models/holiday/cabin/cabin-doorway.glb"
	},
	"/models/holiday/cabin/cabin-roof-snow-chimney.glb": {
		"type": "model/gltf-binary",
		"etag": "\"495c-VCO2jaLbKNed525600RkqYoEBiA\"",
		"mtime": "2026-12-01T04:01:08.735Z",
		"size": 18780,
		"path": "../public/models/holiday/cabin/cabin-roof-snow-chimney.glb"
	},
	"/models/holiday/cabin/cabin-roof-snow.glb": {
		"type": "model/gltf-binary",
		"etag": "\"3094-beHsNxrErj0qIKRa8gh3bLecmjQ\"",
		"mtime": "2026-12-01T04:01:08.789Z",
		"size": 12436,
		"path": "../public/models/holiday/cabin/cabin-roof-snow.glb"
	},
	"/models/holiday/cabin/cabin-roof-top.glb": {
		"type": "model/gltf-binary",
		"etag": "\"b7c-kul1GEllqWJkdLYp678HMPUDf6s\"",
		"mtime": "2026-12-01T04:01:08.801Z",
		"size": 2940,
		"path": "../public/models/holiday/cabin/cabin-roof-top.glb"
	},
	"/models/holiday/cabin/cabin-roof.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1480-1vSbySfME0vw5CE0h7Ln0Q8cn6A\"",
		"mtime": "2026-12-01T04:01:08.811Z",
		"size": 5248,
		"path": "../public/models/holiday/cabin/cabin-roof.glb"
	},
	"/models/holiday/cabin/cabin-wall.glb": {
		"type": "model/gltf-binary",
		"etag": "\"206c-15P820ua390WVs7OP36c02XHew4\"",
		"mtime": "2026-12-01T04:01:08.873Z",
		"size": 8300,
		"path": "../public/models/holiday/cabin/cabin-wall.glb"
	},
	"/models/holiday/cabin/cabin-window-a.glb": {
		"type": "model/gltf-binary",
		"etag": "\"5570-tz7bTVJaodni+phPOmgI8ors2Ng\"",
		"mtime": "2026-12-01T04:01:08.886Z",
		"size": 21872,
		"path": "../public/models/holiday/cabin/cabin-window-a.glb"
	},
	"/models/holiday/cabin/floor-wood-snow.glb": {
		"type": "model/gltf-binary",
		"etag": "\"29ac-eJGjxg/Sxmrg9SmwzKb2/dSxSBw\"",
		"mtime": "2026-12-01T04:01:08.998Z",
		"size": 10668,
		"path": "../public/models/holiday/cabin/floor-wood-snow.glb"
	},
	"/models/holiday/candy-cane-green.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1f3c-najw8Y6Lcw4XlfIy6ExTcTspE9Q\"",
		"mtime": "2026-12-01T04:01:08.941Z",
		"size": 7996,
		"path": "../public/models/holiday/candy-cane-green.glb"
	},
	"/models/holiday/candy-cane-red.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1f14-BxbeTMbgDwGK8kl7ZMrG6pGZ32g\"",
		"mtime": "2026-12-01T04:01:08.956Z",
		"size": 7956,
		"path": "../public/models/holiday/candy-cane-red.glb"
	},
	"/models/holiday/gingerbread-man.glb": {
		"type": "model/gltf-binary",
		"etag": "\"35f0-cxGecoSxc9moGSMI1q2cKgJPFhE\"",
		"mtime": "2026-12-01T04:01:09.021Z",
		"size": 13808,
		"path": "../public/models/holiday/gingerbread-man.glb"
	},
	"/models/holiday/lantern.glb": {
		"type": "model/gltf-binary",
		"etag": "\"44e4-dinJJU1MqRZ1FnI3s2siiKXB5UY\"",
		"mtime": "2026-12-01T04:01:09.149Z",
		"size": 17636,
		"path": "../public/models/holiday/lantern.glb"
	},
	"/models/holiday/nutcracker.glb": {
		"type": "model/gltf-binary",
		"etag": "\"12320-H4xO+rKiNAH8gMncB0mk25DlIWU\"",
		"mtime": "2026-12-01T04:01:09.206Z",
		"size": 74528,
		"path": "../public/models/holiday/nutcracker.glb"
	},
	"/models/holiday/present-a-cube.glb": {
		"type": "model/gltf-binary",
		"etag": "\"4a00-jmzCfAT5LIglh8kf5fWN1Tso5Io\"",
		"mtime": "2026-12-01T04:01:09.224Z",
		"size": 18944,
		"path": "../public/models/holiday/present-a-cube.glb"
	},
	"/models/holiday/present-a-rectangle.glb": {
		"type": "model/gltf-binary",
		"etag": "\"4a10-4qmXom+1IhRsMK9zpQpyrZSc6UY\"",
		"mtime": "2026-12-01T04:01:09.237Z",
		"size": 18960,
		"path": "../public/models/holiday/present-a-rectangle.glb"
	},
	"/models/holiday/present-b-cube.glb": {
		"type": "model/gltf-binary",
		"etag": "\"5300-LStYES3Oir87+VzPI/rLbhCS1WA\"",
		"mtime": "2026-12-01T04:01:09.263Z",
		"size": 21248,
		"path": "../public/models/holiday/present-b-cube.glb"
	},
	"/models/holiday/present-b-round.glb": {
		"type": "model/gltf-binary",
		"etag": "\"5314-unOL1SabNN9J1pm+DFOKkbpRE+E\"",
		"mtime": "2026-12-01T04:01:09.286Z",
		"size": 21268,
		"path": "../public/models/holiday/present-b-round.glb"
	},
	"/models/holiday/reindeer.glb": {
		"type": "model/gltf-binary",
		"etag": "\"146c8-ZwCRYnFT/zoLtWf7WEBnU6uRYOc\"",
		"mtime": "2026-12-01T04:01:09.301Z",
		"size": 83656,
		"path": "../public/models/holiday/reindeer.glb"
	},
	"/models/holiday/rocks-large.glb": {
		"type": "model/gltf-binary",
		"etag": "\"11178-w8Gj2ipP6fh2kLITb0jwkpqJdVs\"",
		"mtime": "2026-12-01T04:01:09.311Z",
		"size": 70008,
		"path": "../public/models/holiday/rocks-large.glb"
	},
	"/models/holiday/rocks-medium.glb": {
		"type": "model/gltf-binary",
		"etag": "\"8740-l3DRCLjoo+w4dJO4e9H9FpCL34A\"",
		"mtime": "2026-12-01T04:01:09.330Z",
		"size": 34624,
		"path": "../public/models/holiday/rocks-medium.glb"
	},
	"/models/holiday/rocks-small.glb": {
		"type": "model/gltf-binary",
		"etag": "\"8730-xL1WthUWMyDWYltlkpGiYA2U4j4\"",
		"mtime": "2026-12-01T04:01:09.344Z",
		"size": 34608,
		"path": "../public/models/holiday/rocks-small.glb"
	},
	"/models/holiday/sled-long.glb": {
		"type": "model/gltf-binary",
		"etag": "\"52a4-CgxVvp0zC3lg5Qm+LjEHM9NMnTQ\"",
		"mtime": "2026-12-01T04:01:09.356Z",
		"size": 21156,
		"path": "../public/models/holiday/sled-long.glb"
	},
	"/models/holiday/sled.glb": {
		"type": "model/gltf-binary",
		"etag": "\"5a30-lj50K6xFWYNpnrBwK4wKWVPHCFQ\"",
		"mtime": "2026-12-01T04:01:09.365Z",
		"size": 23088,
		"path": "../public/models/holiday/sled.glb"
	},
	"/models/holiday/snow-flat-large.glb": {
		"type": "model/gltf-binary",
		"etag": "\"2818-VTwrXwbJeyF/e2hz+WW9OtYx5ac\"",
		"mtime": "2026-12-01T04:01:09.398Z",
		"size": 10264,
		"path": "../public/models/holiday/snow-flat-large.glb"
	},
	"/models/holiday/snow-flat.glb": {
		"type": "model/gltf-binary",
		"etag": "\"3cc0-y0owiR25vEJ2TBijgryc+rGvDSY\"",
		"mtime": "2026-12-01T04:01:09.408Z",
		"size": 15552,
		"path": "../public/models/holiday/snow-flat.glb"
	},
	"/models/holiday/snow-pile.glb": {
		"type": "model/gltf-binary",
		"etag": "\"35e4-4IIIStxfNatIXtmZRZPn1qe9Di4\"",
		"mtime": "2026-12-01T04:01:09.421Z",
		"size": 13796,
		"path": "../public/models/holiday/snow-pile.glb"
	},
	"/models/holiday/snowman-hat.glb": {
		"type": "model/gltf-binary",
		"etag": "\"dbdc-YLrkT5QZdnOE9Vi+xnO3n2Y5C4Y\"",
		"mtime": "2026-12-01T04:01:09.480Z",
		"size": 56284,
		"path": "../public/models/holiday/snowman-hat.glb"
	},
	"/models/holiday/snowman.glb": {
		"type": "model/gltf-binary",
		"etag": "\"b59c-ZYmGY3NhZseNnAkp6D6+19G1cD8\"",
		"mtime": "2026-12-01T04:01:09.493Z",
		"size": 46492,
		"path": "../public/models/holiday/snowman.glb"
	},
	"/models/holiday/tree-decorated-snow.glb": {
		"type": "model/gltf-binary",
		"etag": "\"14cd4-0jfbZ40F6+BN+dJh+9gvHCkd0R8\"",
		"mtime": "2026-12-01T04:01:09.751Z",
		"size": 85204,
		"path": "../public/models/holiday/tree-decorated-snow.glb"
	},
	"/models/holiday/tree-snow-a.glb": {
		"type": "model/gltf-binary",
		"etag": "\"86b4-k8b3h3ef4PzvO+6u+hOMzem1WeA\"",
		"mtime": "2026-12-01T04:01:09.783Z",
		"size": 34484,
		"path": "../public/models/holiday/tree-snow-a.glb"
	},
	"/models/holiday/tree-snow-b.glb": {
		"type": "model/gltf-binary",
		"etag": "\"9598-QSYd8ft3qwSemYPykl5jferIXe8\"",
		"mtime": "2026-12-01T04:01:09.796Z",
		"size": 38296,
		"path": "../public/models/holiday/tree-snow-b.glb"
	},
	"/models/holiday/tree-snow-c.glb": {
		"type": "model/gltf-binary",
		"etag": "\"5f50-czUBgkdy0ziW+wR2QDA9CNPrDyg\"",
		"mtime": "2026-12-01T04:01:09.801Z",
		"size": 24400,
		"path": "../public/models/holiday/tree-snow-c.glb"
	},
	"/models/holiday/wreath.glb": {
		"type": "model/gltf-binary",
		"etag": "\"73d8-OAzH0yh1nQ0JmKGhd6Y94v2CBAM\"",
		"mtime": "2026-12-01T04:01:09.849Z",
		"size": 29656,
		"path": "../public/models/holiday/wreath.glb"
	},
	"/models/mini_forest/LICENSE.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"2bc-g6GjlIfRbIQ+7Vg8UFdG9CUMS0I\"",
		"mtime": "2026-12-01T02:53:56.618Z",
		"size": 700,
		"path": "../public/models/mini_forest/LICENSE.txt"
	},
	"/models/mini_forest/Textures/colormap.png": {
		"type": "image/png",
		"etag": "\"29a3-bcwkDhVJ5q5VpJims2A/O+ABAn0\"",
		"mtime": "2026-12-01T02:53:57.203Z",
		"size": 10659,
		"path": "../public/models/mini_forest/Textures/colormap.png"
	},
	"/models/mini_forest/patch-dirt.glb": {
		"type": "model/gltf-binary",
		"etag": "\"27c0-jbj2u0+XsqH+sH519TmdKdr+nvo\"",
		"mtime": "2026-12-01T02:53:57.023Z",
		"size": 10176,
		"path": "../public/models/mini_forest/patch-dirt.glb"
	},
	"/models/mini_forest/patch-grass.glb": {
		"type": "model/gltf-binary",
		"etag": "\"7424-5HPub0VFfG6bvPK2d7uqCq069iM\"",
		"mtime": "2026-12-01T02:53:57.027Z",
		"size": 29732,
		"path": "../public/models/mini_forest/patch-grass.glb"
	},
	"/models/mini_forest/plant.glb": {
		"type": "model/gltf-binary",
		"etag": "\"5798-xMHrOIeSmT1jI5StY7F5jwHoK88\"",
		"mtime": "2026-12-01T02:53:57.039Z",
		"size": 22424,
		"path": "../public/models/mini_forest/plant.glb"
	},
	"/models/mini_forest/rocks-high.glb": {
		"type": "model/gltf-binary",
		"etag": "\"7cd0-HRu0j0OKxVJ0yIfIcBbdFXH9VU8\"",
		"mtime": "2026-12-01T02:53:57.060Z",
		"size": 31952,
		"path": "../public/models/mini_forest/rocks-high.glb"
	},
	"/models/mini_forest/rocks-low.glb": {
		"type": "model/gltf-binary",
		"etag": "\"7cdc-sDAEc/aYSZEycr4VhPWACHd1qpA\"",
		"mtime": "2026-12-01T02:53:57.071Z",
		"size": 31964,
		"path": "../public/models/mini_forest/rocks-low.glb"
	},
	"/models/mini_forest/stones.glb": {
		"type": "model/gltf-binary",
		"etag": "\"5a54-vRmfz2wzzciExtaAnpkidBcYTOY\"",
		"mtime": "2026-12-01T02:53:57.102Z",
		"size": 23124,
		"path": "../public/models/mini_forest/stones.glb"
	},
	"/models/mini_forest/tree-high.glb": {
		"type": "model/gltf-binary",
		"etag": "\"79c8-c6Z3QJCRfC//csG3/5QM+TSVJH0\"",
		"mtime": "2026-12-01T02:53:57.136Z",
		"size": 31176,
		"path": "../public/models/mini_forest/tree-high.glb"
	},
	"/models/mini_forest/tree.glb": {
		"type": "model/gltf-binary",
		"etag": "\"5bb4-U5lcibFGOuBHPMkpAbFunjRD1DQ\"",
		"mtime": "2026-12-01T02:53:57.150Z",
		"size": 23476,
		"path": "../public/models/mini_forest/tree.glb"
	},
	"/models/platformer/LICENSE.txt": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"2bf-3/MeiH3mLZkKrWuEKQLRSv3ynJU\"",
		"mtime": "2026-12-01T03:42:23.745Z",
		"size": 703,
		"path": "../public/models/platformer/LICENSE.txt"
	},
	"/models/platformer/Textures/colormap.png": {
		"type": "image/png",
		"etag": "\"2b84-FqmPULh6To3QwKl9ju+rg2o1Tnw\"",
		"mtime": "2026-12-01T03:42:27.798Z",
		"size": 11140,
		"path": "../public/models/platformer/Textures/colormap.png"
	},
	"/models/platformer/barrel.glb": {
		"type": "model/gltf-binary",
		"etag": "\"370c-hyamtteIAFYDSV7U5E839YID6cE\"",
		"mtime": "2026-12-01T03:42:25.800Z",
		"size": 14092,
		"path": "../public/models/platformer/barrel.glb"
	},
	"/models/platformer/block-grass-low-large.glb": {
		"type": "model/gltf-binary",
		"etag": "\"27d8-FJwJND/9rWhJftE+A6zDdv1ZYz8\"",
		"mtime": "2026-12-01T03:42:26.030Z",
		"size": 10200,
		"path": "../public/models/platformer/block-grass-low-large.glb"
	},
	"/models/platformer/block-snow-low-large.glb": {
		"type": "model/gltf-binary",
		"etag": "\"27d8-PJBRCKiu98FcPzuBUBl5zP3QCiA\"",
		"mtime": "2026-12-01T03:42:26.591Z",
		"size": 10200,
		"path": "../public/models/platformer/block-snow-low-large.glb"
	},
	"/models/platformer/crate.glb": {
		"type": "model/gltf-binary",
		"etag": "\"3800-WgOId8vnnRtSD3apjYXdNuTeGSk\"",
		"mtime": "2026-12-01T03:42:27.100Z",
		"size": 14336,
		"path": "../public/models/platformer/crate.glb"
	},
	"/models/platformer/fence-straight.glb": {
		"type": "model/gltf-binary",
		"etag": "\"1944-tXxxc2ohfRiLghcdympf3sRh+OM\"",
		"mtime": "2026-12-01T03:42:27.268Z",
		"size": 6468,
		"path": "../public/models/platformer/fence-straight.glb"
	},
	"/models/platformer/flowers.glb": {
		"type": "model/gltf-binary",
		"etag": "\"6548-8QVZ8w3A2WhC7Dsbtyy5Qur9soA\"",
		"mtime": "2026-12-01T03:42:27.314Z",
		"size": 25928,
		"path": "../public/models/platformer/flowers.glb"
	},
	"/models/platformer/hedge.glb": {
		"type": "model/gltf-binary",
		"etag": "\"22d4-5+LxOX8yj2CEGSaZeJc+9fJY2UE\"",
		"mtime": "2026-12-01T03:42:27.368Z",
		"size": 8916,
		"path": "../public/models/platformer/hedge.glb"
	},
	"/models/platformer/mushrooms.glb": {
		"type": "model/gltf-binary",
		"etag": "\"35a0-LbCtoDe6FpkTIgSl6gTW5yuZviY\"",
		"mtime": "2026-12-01T03:42:27.472Z",
		"size": 13728,
		"path": "../public/models/platformer/mushrooms.glb"
	},
	"/models/platformer/plant.glb": {
		"type": "model/gltf-binary",
		"etag": "\"3344-cTERCnlVKCoY/KX2KZBJ8sG8z98\"",
		"mtime": "2026-12-01T03:42:27.500Z",
		"size": 13124,
		"path": "../public/models/platformer/plant.glb"
	},
	"/models/platformer/rocks.glb": {
		"type": "model/gltf-binary",
		"etag": "\"2554-X1JrCyEn/gLzm7CkYWoaEhAX2II\"",
		"mtime": "2026-12-01T03:42:27.571Z",
		"size": 9556,
		"path": "../public/models/platformer/rocks.glb"
	},
	"/models/platformer/sign.glb": {
		"type": "model/gltf-binary",
		"etag": "\"228c-K4SH2jiEOqB9jZivtHTb+Kg2OCA\"",
		"mtime": "2026-12-01T03:42:27.600Z",
		"size": 8844,
		"path": "../public/models/platformer/sign.glb"
	},
	"/models/platformer/stones.glb": {
		"type": "model/gltf-binary",
		"etag": "\"35b8-qcLNJoFqJBIvJ2x3dfFDM7apFuw\"",
		"mtime": "2026-12-01T03:42:27.660Z",
		"size": 13752,
		"path": "../public/models/platformer/stones.glb"
	},
	"/models/platformer/tree-pine-snow-small.glb": {
		"type": "model/gltf-binary",
		"etag": "\"57b4-SKkNG6xarwsrzxxJKKwcVXBoxws\"",
		"mtime": "2026-12-01T03:42:27.717Z",
		"size": 22452,
		"path": "../public/models/platformer/tree-pine-snow-small.glb"
	},
	"/models/platformer/tree-pine-snow.glb": {
		"type": "model/gltf-binary",
		"etag": "\"578c-RRTlpoAf3Gp6V5v2+/Xtf9s/wIc\"",
		"mtime": "2026-12-01T03:42:27.730Z",
		"size": 22412,
		"path": "../public/models/platformer/tree-pine-snow.glb"
	},
	"/models/platformer/tree-snow.glb": {
		"type": "model/gltf-binary",
		"etag": "\"a6c8-UrJTytxiANOEDEnGH3rsMii384I\"",
		"mtime": "2026-12-01T03:42:27.753Z",
		"size": 42696,
		"path": "../public/models/platformer/tree-snow.glb"
	},
	"/models/platformer/tree.glb": {
		"type": "model/gltf-binary",
		"etag": "\"a6b8-YD7KH4XZ9HFRfGnc6WmlahqYSMY\"",
		"mtime": "2026-12-01T03:42:27.769Z",
		"size": 42680,
		"path": "../public/models/platformer/tree.glb"
	},
	"/models/skins/criminalMaleA.png": {
		"type": "image/png",
		"etag": "\"88d9-k6FCURNDGH9fFOcrEIuRsPEMiMM\"",
		"mtime": "2026-11-29T03:12:51.640Z",
		"size": 35033,
		"path": "../public/models/skins/criminalMaleA.png"
	},
	"/models/skins/cyborgFemaleA.png": {
		"type": "image/png",
		"etag": "\"c972-STNaI/p0UowAe0KSmVne+36fDwI\"",
		"mtime": "2026-11-29T03:12:51.663Z",
		"size": 51570,
		"path": "../public/models/skins/cyborgFemaleA.png"
	},
	"/models/skins/skaterFemaleA.png": {
		"type": "image/png",
		"etag": "\"9c89-xFq/JABqgcXapzCNbUm4WP4161w\"",
		"mtime": "2026-11-29T03:12:51.685Z",
		"size": 40073,
		"path": "../public/models/skins/skaterFemaleA.png"
	},
	"/models/skins/skaterMaleA.png": {
		"type": "image/png",
		"etag": "\"a2e9-CcZq5a79c+9BRIWgzxfpt6r2vi0\"",
		"mtime": "2026-11-29T03:12:51.705Z",
		"size": 41705,
		"path": "../public/models/skins/skaterMaleA.png"
	},
	"/textures/golden_gate_hills_2k.hdr": {
		"type": "text/plain; charset=utf-8",
		"etag": "\"632eaa-hf59NhesvkcEBx4w/tYvZ/0Ere0\"",
		"mtime": "2026-11-29T04:24:37.710Z",
		"size": 6500010,
		"path": "../public/textures/golden_gate_hills_2k.hdr"
	}
};
// #nitro/virtual/public-assets-node
function readAsset(id) {
	const serverDir = dirname(fileURLToPath(globalThis.__nitro_main__));
	return promises.readFile(resolve(serverDir, public_assets_data_default[id].path)).catch((error) => {
		if (error?.code !== "ENOENT") throw error;
	});
}
// #nitro/virtual/public-assets
var publicAssetBases = { "/assets/": { "maxAge": 31536e3 } };
function isPublicAssetURL(id = "") {
	if (public_assets_data_default[id]) return true;
	for (const base in publicAssetBases) if (id.startsWith(base)) return true;
	return false;
}
function getAsset(id) {
	return public_assets_data_default[id];
}
function hasAsset(id = "") {
	return !!(public_assets_data_default[id] || public_assets_data_default[id + ".gz"] || public_assets_data_default[id + ".br"] || public_assets_data_default[id + ".zst"]);
}
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/internal/static.mjs
var METHODS = /* @__PURE__ */ new Set(["HEAD", "GET"]);
var EncodingMap = {
	gzip: ".gz",
	br: ".br",
	zstd: ".zst"
};
var noCacheHeaders = { "cache-control": "no-store" };
var static_default = defineHandler((event) => {
	if (event.req.method && !METHODS.has(event.req.method)) return;
	const path = l(o(event.url.pathname));
	let id = path.includes("%") ? n(path) : path;
	if (!hasAsset(id) && !hasAsset(d(id, "index.html")) && !isPublicAssetURL(id)) return;
	let asset;
	const encodings = [...(event.req.headers.get("accept-encoding") || "").split(",").map((entry) => {
		const [name, ...parameters] = entry.split(";");
		const quality = parameters.map((parameter) => parameter.trim().split("=")).find(([key]) => key.toLowerCase() === "q")?.[1];
		const weight = quality === void 0 ? 1 : Number.parseFloat(quality);
		return {
			ext: EncodingMap[name.trim().toLowerCase()],
			weight: Number.isNaN(weight) ? 1 : weight
		};
	}).filter((entry) => entry.ext && entry.weight > 0).sort((a, b) => b.weight - a.weight || (a.ext < b.ext ? -1 : a.ext > b.ext ? 1 : 0)).map((entry) => entry.ext), ""];
	for (const encoding of encodings) for (const _id of [id + encoding, d(id, "index.html" + encoding)]) {
		const _asset = getAsset(_id);
		if (_asset) {
			asset = _asset;
			id = _id;
			break;
		}
	}
	if (!asset) {
		if (isPublicAssetURL(id)) throw new HTTPError({
			status: 404,
			headers: noCacheHeaders
		});
		return;
	}
	if (encodings.length > 1) event.res.headers.append("Vary", "Accept-Encoding");
	if (event.req.headers.get("if-none-match") === asset.etag) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	const ifModifiedSinceH = event.req.headers.get("if-modified-since");
	const mtimeDate = new Date(asset.mtime);
	if (ifModifiedSinceH && asset.mtime && new Date(ifModifiedSinceH) >= mtimeDate) {
		event.res.status = 304;
		event.res.statusText = "Not Modified";
		return "";
	}
	if (asset.type) event.res.headers.set("Content-Type", asset.type);
	if (asset.etag && !event.res.headers.has("ETag")) event.res.headers.set("ETag", asset.etag);
	if (asset.mtime && !event.res.headers.has("Last-Modified")) event.res.headers.set("Last-Modified", mtimeDate.toUTCString());
	if (asset.encoding && !event.res.headers.has("Content-Encoding")) event.res.headers.set("Content-Encoding", asset.encoding);
	if (asset.size > 0 && !event.res.headers.has("Content-Length")) event.res.headers.set("Content-Length", asset.size.toString());
	const data = readAsset(id);
	return typeof data?.then === "function" ? data.then((resolved) => assertAssetData(resolved)) : assertAssetData(data);
});
function assertAssetData(data) {
	if (data === null || data === void 0) throw new HTTPError({
		status: 404,
		headers: noCacheHeaders
	});
	return data;
}
// #nitro/virtual/routing
var findRouteRules = /* @__PURE__ */ (() => {
	const $0 = {
		route: "/assets/**",
		rank: 0,
		rules: [{
			name: "headers",
			route: "/assets/**",
			handler: headers,
			options: { "cache-control": "public, max-age=31536000, immutable" }
		}]
	};
	return (m, p) => {
		let r = [];
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
		let s = p.split("/");
		let l = s.length;
		let _w;
		if (l > 1) {
			if (s[1] === "assets") r.push(l > 2 ? {
				data: $0,
				params: {
					"0": _w = p.slice(8),
					_: _w
				}
			} : {
				data: $0,
				params: {}
			});
		}
		return r.reverse();
	};
})();
var _lazy_e087c63d82955d5f = defineLazyEventHandler(() => import("./_chunks/ssr-renderer.mjs"));
var findRoute = /* @__PURE__ */ (() => {
	const data = {
		route: "/**",
		handler: _lazy_e087c63d82955d5f
	};
	return ((_m, p) => {
		if (p.charCodeAt(p.length - 1) === 47) p = p.slice(0, -1);
		const w = p.slice(1);
		return {
			data,
			params: w ? {
				"0": w,
				_: w
			} : {}
		};
	});
})();
var globalMiddleware = [toEventHandler(static_default)].filter(Boolean);
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/internal/error/utils.mjs
function createErrorHeaders(error, event, unhandled) {
	const headers = new Headers(unhandled ? {} : error.headers);
	const errHeaders = event.res?.errHeaders;
	if (errHeaders) for (const [name, value] of errHeaders) if (name === "set-cookie") headers.append(name, value);
	else headers.set(name, value);
	return headers;
}
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/internal/error/prod.mjs
var errorHandler = (error, event) => {
	const res = defaultHandler(error, event);
	return new NodeResponse(typeof res.body === "string" ? res.body : JSON.stringify(res.body, null, 2), res);
};
function defaultHandler(error, event) {
	const unhandled = error.unhandled ?? !HTTPError.isError(error);
	const { status = 500, statusText = "" } = unhandled ? {} : error;
	if (status === 404) {
		const url = event.url || new URL(event.req.url);
		const baseURL = "/";
		if (/^\/[^/]/.test(baseURL) && !url.pathname.startsWith(baseURL)) return {
			status: 302,
			headers: new Headers({ location: `${baseURL}${url.pathname.slice(1)}${url.search}` })
		};
	}
	const headers = createErrorHeaders(error, event, unhandled);
	headers.set("content-type", "application/json; charset=utf-8");
	return {
		status,
		statusText,
		headers,
		body: {
			error: true,
			...unhandled ? {
				status,
				unhandled: true
			} : typeof error.toJSON === "function" ? error.toJSON() : {
				status,
				statusText,
				message: error.message
			}
		}
	};
}
// #nitro/virtual/error-handler
var errorHandlers = [errorHandler];
async function error_handler_default(error, event) {
	for (const handler of errorHandlers) try {
		const response = await handler(error, event, { defaultHandler });
		if (response) return response;
	} catch (error) {
		console.error(error);
	}
}
// #nitro/virtual/app
function createNitroApp() {
	const captureError = (error, errorCtx) => {
		if (errorCtx?.event) {
			const errors = errorCtx.event.req.context?.nitro?.errors;
			if (errors) errors.push({
				error,
				context: errorCtx
			});
		}
	};
	const h3App = createH3App({ onError(error, event) {
		return error_handler_default(error, event);
	} });
	let appHandler = (req) => {
		req.context ||= {};
		req.context.nitro = req.context.nitro || { errors: [] };
		return h3App.fetch(req);
	};
	return {
		fetch: appHandler,
		h3: h3App,
		hooks: void 0,
		captureError
	};
}
function createH3App(config) {
	const h3App = new H3Core(config);
	h3App["~findRoute"] = (event) => {
		event.context.routeRules = getRouteRules(event.req.method, event.url.pathname).routeRules;
		if (event.req.method === "HEAD") {
			const route = findRoute("HEAD", event.url.pathname);
			return route?.data.method ? route : findRoute("GET", event.url.pathname);
		}
		return findRoute(event.req.method, event.url.pathname);
	};
	h3App["~middleware"].push(createRouteRulesMiddleware());
	h3App["~middleware"].push(...globalMiddleware);
	h3App["~middleware"].push(createCacheRuleMiddleware());
	return h3App;
}
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/internal/app.mjs
var APP_ID = "default";
function useNitroApp() {
	let instance = useNitroApp._instance;
	if (instance) return instance;
	instance = useNitroApp._instance = createNitroApp();
	globalThis.__nitro__ = globalThis.__nitro__ || {};
	globalThis.__nitro__[APP_ID] = instance;
	return instance;
}
function useNitroHooks() {
	const nitroApp = useNitroApp();
	const hooks = nitroApp.hooks;
	if (hooks) return hooks;
	return nitroApp.hooks = new t$1();
}
function getRouteRules(method, pathname) {
	return matchRouteRules(method, pathname);
}
function createRouteRulesMiddleware() {
	const middleware = (event, next) => {
		const { rules, cache } = resolveRouteRuleChains(event.req.method, event.url.pathname);
		if (cache) event[kCacheRule] = cache;
		return rules ? rules(event, next) : next();
	};
	return markUntraced(middleware);
}
function createCacheRuleMiddleware() {
	const middleware = (event, next) => {
		const cache = event[kCacheRule];
		return cache ? cache(event, next) : next();
	};
	return markUntraced(middleware);
}
var _matchRouteRules;
function matchRouteRules(method, pathname) {
	return (_matchRouteRules ??= memoizeRouteRulesMatcher(createMatcherFromFind(findRouteRules)))(method, pathname);
}
var kCacheRule = /* @__PURE__ */ Symbol("nitro.cacheRule");
var _routeRuleChains = /* @__PURE__ */ new WeakMap();
function resolveRouteRuleChains(method, pathname) {
	const { matchedRules, routeRuleMiddleware } = matchRouteRules(method, pathname);
	if (routeRuleMiddleware.length === 0) return {};
	let chains = _routeRuleChains.get(routeRuleMiddleware);
	if (!chains) {
		const hasCache = !!matchedRules.cache?.handler;
		const rules = hasCache ? routeRuleMiddleware.slice(0, -1) : routeRuleMiddleware;
		chains = {
			rules: rules.length > 0 ? composeMiddleware(rules) : void 0,
			cache: hasCache ? routeRuleMiddleware.at(-1) : void 0
		};
		_routeRuleChains.set(routeRuleMiddleware, chains);
	}
	return chains;
}
function markUntraced(middleware) {
	middleware.__traced__ = true;
	return middleware;
}
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/internal/error/hooks.mjs
function _captureError(error, type) {
	console.error(`[${type}]`, error);
	useNitroApp().captureError?.(error, { tags: [type] });
}
function trapUnhandledErrors() {
	process.on("unhandledRejection", (error) => _captureError(error, "unhandledRejection"));
	process.on("uncaughtException", (error) => _captureError(error, "uncaughtException"));
}
// #nitro/virtual/server-entry
var serverEntryOptions = {};
// #nitro/virtual/tracing
var tracingSrvxPlugins = [];
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/internal/serve.mjs
function resolveServeOptions(opts) {
	const { port, hostname, tls, ...entryOptions } = serverEntryOptions;
	const env = globalThis.process?.env || {};
	const _parsedPort = Number.parseInt(env.NITRO_PORT ?? env.PORT ?? "");
	const cert = env.NITRO_SSL_CERT;
	const key = env.NITRO_SSL_KEY;
	const socketPath = env.NITRO_UNIX_SOCKET;
	const resolved = {
		...entryOptions,
		port: Number.isNaN(_parsedPort) ? port ?? 3e3 : _parsedPort,
		hostname: env.NITRO_HOST || env.HOST || hostname,
		tls: cert && key ? {
			cert,
			key
		} : tls,
		...opts,
		plugins: [...tracingSrvxPlugins, ...opts.plugins || []]
	};
	for (const runtime of [
		"node",
		"bun",
		"deno"
	]) if (entryOptions[runtime] && opts[runtime]) resolved[runtime] = {
		...entryOptions[runtime],
		...opts[runtime]
	};
	if (socketPath) {
		resolved.node = {
			...resolved.node,
			path: socketPath
		};
		resolved.bun = {
			...resolved.bun,
			unix: socketPath
		};
		resolved.deno = {
			...resolved.deno,
			path: socketPath
		};
	}
	return resolved;
}
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/runtime/internal/shutdown.mjs
function setupCloseHooks(server) {
	const closeServer = server.close.bind(server);
	let closeHooks;
	server.close = (closeActiveConnections) => closeServer(closeActiveConnections).finally(() => closeHooks ??= callCloseHooks());
}
async function callCloseHooks() {
	try {
		await useNitroHooks().callHook("close");
	} catch (error) {
		console.error("[nitro] Error while calling `close` hooks:", error);
	}
}
// node_modules/.pnpm/nitro@3.0.261103-rc/node_modules/nitro/dist/presets/node/runtime/node-server.mjs
var nitroApp = useNitroApp();
var server = serve(resolveServeOptions({ fetch: nitroApp.fetch }));
server.ready().catch((error) => {
	console.error("[nitro] Failed to start server:", error);
	process.exit(1);
});
setupCloseHooks(server);
trapUnhandledErrors();
var node_server_default = {};
export { node_server_default as default };
