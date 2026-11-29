import { __commonJSMin } from "../_runtime.mjs";
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/stringify.js
var require_stringify = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = function(...args) {
		try {
			return JSON.stringify(...args);
		} catch (err) {
			return "[Cannot display object: " + err.message + "]";
		}
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/error.js
var require_error = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Stringify = require_stringify();
	module.exports = class extends Error {
		constructor(args) {
			const msgs = args.filter((arg) => arg !== "").map((arg) => {
				return typeof arg === "string" ? arg : arg instanceof Error ? arg.message : Stringify(arg);
			});
			super(msgs.join(" ") || "Unknown error");
			if (typeof Error.captureStackTrace === "function") Error.captureStackTrace(this, exports.assert);
		}
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/assert.js
var require_assert = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var AssertError = require_error();
	module.exports = function(condition, ...args) {
		if (condition) return;
		if (args.length === 1 && args[0] instanceof Error) throw args[0];
		throw new AssertError(args);
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/reach.js
var require_reach = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Assert = require_assert();
	var internals = {};
	module.exports = function(obj, chain, options) {
		if (chain === false || chain === null || chain === void 0) return obj;
		options = options || {};
		if (typeof options === "string") options = { separator: options };
		const isChainArray = Array.isArray(chain);
		Assert(!isChainArray || !options.separator, "Separator option is not valid for array-based chain");
		const path = isChainArray ? chain : chain.split(options.separator || ".");
		let ref = obj;
		for (let i = 0; i < path.length; ++i) {
			let key = path[i];
			const type = options.iterables && internals.iterables(ref);
			if (Array.isArray(ref) || type === "set") {
				const number = Number(key);
				if (Number.isInteger(number)) key = number < 0 ? ref.length + number : number;
			}
			if (!ref || typeof ref === "function" && options.functions === false || !type && ref[key] === void 0) {
				Assert(!options.strict || i + 1 === path.length, "Missing segment", key, "in reach path ", chain);
				Assert(typeof ref === "object" || options.functions === true || typeof ref !== "function", "Invalid segment", key, "in reach path ", chain);
				ref = options.default;
				break;
			}
			if (!type) ref = ref[key];
			else if (type === "set") ref = [...ref][key];
			else ref = ref.get(key);
		}
		return ref;
	};
	internals.iterables = function(ref) {
		if (ref instanceof Set) return "set";
		if (ref instanceof Map) return "map";
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/types.js
var require_types = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var internals = {};
	exports = module.exports = {
		array: Array.prototype,
		buffer: Buffer && Buffer.prototype,
		date: Date.prototype,
		error: Error.prototype,
		generic: Object.prototype,
		map: Map.prototype,
		promise: Promise.prototype,
		regex: RegExp.prototype,
		set: Set.prototype,
		weakMap: WeakMap.prototype,
		weakSet: WeakSet.prototype
	};
	internals.typeMap = /* @__PURE__ */ new Map([
		["[object Error]", exports.error],
		["[object Map]", exports.map],
		["[object Promise]", exports.promise],
		["[object Set]", exports.set],
		["[object WeakMap]", exports.weakMap],
		["[object WeakSet]", exports.weakSet]
	]);
	exports.getInternalProto = function(obj) {
		if (Array.isArray(obj)) return exports.array;
		if (Buffer && obj instanceof Buffer) return exports.buffer;
		if (obj instanceof Date) return exports.date;
		if (obj instanceof RegExp) return exports.regex;
		if (obj instanceof Error) return exports.error;
		const objName = Object.prototype.toString.call(obj);
		return internals.typeMap.get(objName) || exports.generic;
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/utils.js
var require_utils = /* @__PURE__ */ __commonJSMin(((exports) => {
	exports.keys = function(obj, options = {}) {
		return options.symbols !== false ? Reflect.ownKeys(obj) : Object.getOwnPropertyNames(obj);
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/clone.js
var require_clone = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Reach = require_reach();
	var Types = require_types();
	var Utils = require_utils();
	var internals = { needsProtoHack: /* @__PURE__ */ new Set([
		Types.set,
		Types.map,
		Types.weakSet,
		Types.weakMap
	]) };
	module.exports = internals.clone = function(obj, options = {}, _seen = null) {
		if (typeof obj !== "object" || obj === null) return obj;
		let clone = internals.clone;
		let seen = _seen;
		if (options.shallow) {
			if (options.shallow !== true) return internals.cloneWithShallow(obj, options);
			clone = (value) => value;
		} else if (seen) {
			const lookup = seen.get(obj);
			if (lookup) return lookup;
		} else seen = /* @__PURE__ */ new Map();
		const baseProto = Types.getInternalProto(obj);
		if (baseProto === Types.buffer) return Buffer && Buffer.from(obj);
		if (baseProto === Types.date) return new Date(obj.getTime());
		if (baseProto === Types.regex) return new RegExp(obj);
		const newObj = internals.base(obj, baseProto, options);
		if (newObj === obj) return obj;
		if (seen) seen.set(obj, newObj);
		if (baseProto === Types.set) for (const value of obj) newObj.add(clone(value, options, seen));
		else if (baseProto === Types.map) for (const [key, value] of obj) newObj.set(key, clone(value, options, seen));
		const keys = Utils.keys(obj, options);
		for (const key of keys) {
			if (key === "__proto__") continue;
			if (baseProto === Types.array && key === "length") {
				newObj.length = obj.length;
				continue;
			}
			const descriptor = Object.getOwnPropertyDescriptor(obj, key);
			if (descriptor) {
				if (descriptor.get || descriptor.set) Object.defineProperty(newObj, key, descriptor);
				else if (descriptor.enumerable) newObj[key] = clone(obj[key], options, seen);
				else Object.defineProperty(newObj, key, {
					enumerable: false,
					writable: true,
					configurable: true,
					value: clone(obj[key], options, seen)
				});
			} else Object.defineProperty(newObj, key, {
				enumerable: true,
				writable: true,
				configurable: true,
				value: clone(obj[key], options, seen)
			});
		}
		return newObj;
	};
	internals.cloneWithShallow = function(source, options) {
		const keys = options.shallow;
		options = Object.assign({}, options);
		options.shallow = false;
		const seen = /* @__PURE__ */ new Map();
		for (const key of keys) {
			const ref = Reach(source, key);
			if (typeof ref === "object" || typeof ref === "function") seen.set(ref, ref);
		}
		return internals.clone(source, options, seen);
	};
	internals.base = function(obj, baseProto, options) {
		if (options.prototype === false) {
			if (internals.needsProtoHack.has(baseProto)) return new baseProto.constructor();
			return baseProto === Types.array ? [] : {};
		}
		const proto = Object.getPrototypeOf(obj);
		if (proto && proto.isImmutable) return obj;
		if (baseProto === Types.array) {
			const newObj = [];
			if (proto !== baseProto) Object.setPrototypeOf(newObj, proto);
			return newObj;
		}
		if (internals.needsProtoHack.has(baseProto)) {
			const newObj = new proto.constructor();
			if (proto !== baseProto) Object.setPrototypeOf(newObj, proto);
			return newObj;
		}
		return Object.create(proto);
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/escapeHtml.js
var require_escapeHtml = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var internals = {};
	module.exports = function(input) {
		if (!input) return "";
		let escaped = "";
		for (let i = 0; i < input.length; ++i) {
			const charCode = input.charCodeAt(i);
			if (internals.isSafe(charCode)) escaped += input[i];
			else escaped += internals.escapeHtmlChar(charCode);
		}
		return escaped;
	};
	internals.escapeHtmlChar = function(charCode) {
		const namedEscape = internals.namedHtml.get(charCode);
		if (namedEscape) return namedEscape;
		if (charCode >= 256) return "&#" + charCode + ";";
		return `&#x${charCode.toString(16).padStart(2, "0")};`;
	};
	internals.isSafe = function(charCode) {
		return internals.safeCharCodes.has(charCode);
	};
	internals.namedHtml = /* @__PURE__ */ new Map([
		[38, "&amp;"],
		[60, "&lt;"],
		[62, "&gt;"],
		[34, "&quot;"],
		[160, "&nbsp;"],
		[162, "&cent;"],
		[163, "&pound;"],
		[164, "&curren;"],
		[169, "&copy;"],
		[174, "&reg;"]
	]);
	internals.safeCharCodes = function() {
		const safe = /* @__PURE__ */ new Set();
		for (let i = 32; i < 123; ++i) if (i >= 97 || i >= 65 && i <= 90 || i >= 48 && i <= 57 || i === 32 || i === 46 || i === 44 || i === 45 || i === 58 || i === 95) safe.add(i);
		return safe;
	}();
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/deepEqual.js
var require_deepEqual = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Types = require_types();
	var internals = { mismatched: null };
	module.exports = function(obj, ref, options) {
		options = Object.assign({ prototype: true }, options);
		return !!internals.isDeepEqual(obj, ref, options, []);
	};
	internals.isDeepEqual = function(obj, ref, options, seen) {
		if (obj === ref) return obj !== 0 || 1 / obj === 1 / ref;
		const type = typeof obj;
		if (type !== typeof ref) return false;
		if (obj === null || ref === null) return false;
		if (type === "function") {
			if (!options.deepFunction || obj.toString() !== ref.toString()) return false;
		} else if (type !== "object") return obj !== obj && ref !== ref;
		const instanceType = internals.getSharedType(obj, ref, !!options.prototype);
		switch (instanceType) {
			case Types.buffer: return Buffer && Buffer.prototype.equals.call(obj, ref);
			case Types.promise: return obj === ref;
			case Types.regex: return obj.toString() === ref.toString();
			case internals.mismatched: return false;
		}
		for (let i = seen.length - 1; i >= 0; --i) if (seen[i].isSame(obj, ref)) return true;
		seen.push(new internals.SeenEntry(obj, ref));
		try {
			return !!internals.isDeepEqualObj(instanceType, obj, ref, options, seen);
		} finally {
			seen.pop();
		}
	};
	internals.getSharedType = function(obj, ref, checkPrototype) {
		if (checkPrototype) {
			if (Object.getPrototypeOf(obj) !== Object.getPrototypeOf(ref)) return internals.mismatched;
			return Types.getInternalProto(obj);
		}
		const type = Types.getInternalProto(obj);
		if (type !== Types.getInternalProto(ref)) return internals.mismatched;
		return type;
	};
	internals.valueOf = function(obj) {
		const objValueOf = obj.valueOf;
		if (objValueOf === void 0) return obj;
		try {
			return objValueOf.call(obj);
		} catch (err) {
			return err;
		}
	};
	internals.hasOwnEnumerableProperty = function(obj, key) {
		return Object.prototype.propertyIsEnumerable.call(obj, key);
	};
	internals.isSetSimpleEqual = function(obj, ref) {
		for (const entry of Set.prototype.values.call(obj)) if (!Set.prototype.has.call(ref, entry)) return false;
		return true;
	};
	internals.isDeepEqualObj = function(instanceType, obj, ref, options, seen) {
		const { isDeepEqual, valueOf, hasOwnEnumerableProperty } = internals;
		const { keys, getOwnPropertySymbols } = Object;
		if (instanceType === Types.array) {
			if (options.part) {
				for (const objValue of obj) for (const refValue of ref) if (isDeepEqual(objValue, refValue, options, seen)) return true;
			} else {
				if (obj.length !== ref.length) return false;
				for (let i = 0; i < obj.length; ++i) if (!isDeepEqual(obj[i], ref[i], options, seen)) return false;
				return true;
			}
		} else if (instanceType === Types.set) {
			if (obj.size !== ref.size) return false;
			if (!internals.isSetSimpleEqual(obj, ref)) {
				const ref2 = new Set(Set.prototype.values.call(ref));
				for (const objEntry of Set.prototype.values.call(obj)) {
					if (ref2.delete(objEntry)) continue;
					let found = false;
					for (const refEntry of ref2) if (isDeepEqual(objEntry, refEntry, options, seen)) {
						ref2.delete(refEntry);
						found = true;
						break;
					}
					if (!found) return false;
				}
			}
		} else if (instanceType === Types.map) {
			if (obj.size !== ref.size) return false;
			for (const [key, value] of Map.prototype.entries.call(obj)) {
				if (value === void 0 && !Map.prototype.has.call(ref, key)) return false;
				if (!isDeepEqual(value, Map.prototype.get.call(ref, key), options, seen)) return false;
			}
		} else if (instanceType === Types.error) {
			if (obj.name !== ref.name || obj.message !== ref.message) return false;
		}
		const valueOfObj = valueOf(obj);
		const valueOfRef = valueOf(ref);
		if ((obj !== valueOfObj || ref !== valueOfRef) && !isDeepEqual(valueOfObj, valueOfRef, options, seen)) return false;
		const objKeys = keys(obj);
		if (!options.part && objKeys.length !== keys(ref).length && !options.skip) return false;
		let skipped = 0;
		for (const key of objKeys) {
			if (options.skip && options.skip.includes(key)) {
				if (ref[key] === void 0) ++skipped;
				continue;
			}
			if (!hasOwnEnumerableProperty(ref, key)) return false;
			if (!isDeepEqual(obj[key], ref[key], options, seen)) return false;
		}
		if (!options.part && objKeys.length - skipped !== keys(ref).length) return false;
		if (options.symbols !== false) {
			const objSymbols = getOwnPropertySymbols(obj);
			const refSymbols = new Set(getOwnPropertySymbols(ref));
			for (const key of objSymbols) {
				if (!options.skip || !options.skip.includes(key)) {
					if (hasOwnEnumerableProperty(obj, key)) {
						if (!hasOwnEnumerableProperty(ref, key)) return false;
						if (!isDeepEqual(obj[key], ref[key], options, seen)) return false;
					} else if (hasOwnEnumerableProperty(ref, key)) return false;
				}
				refSymbols.delete(key);
			}
			for (const key of refSymbols) if (hasOwnEnumerableProperty(ref, key)) return false;
		}
		return true;
	};
	internals.SeenEntry = class {
		constructor(obj, ref) {
			this.obj = obj;
			this.ref = ref;
		}
		isSame(obj, ref) {
			return this.obj === obj && this.ref === ref;
		}
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/merge.js
var require_merge = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Assert = require_assert();
	var Clone = require_clone();
	var Utils = require_utils();
	var internals = {};
	module.exports = internals.merge = function(target, source, options) {
		Assert(target && typeof target === "object", "Invalid target value: must be an object");
		Assert(source === null || source === void 0 || typeof source === "object", "Invalid source value: must be null, undefined, or an object");
		if (!source) return target;
		options = Object.assign({
			nullOverride: true,
			mergeArrays: true
		}, options);
		if (Array.isArray(source)) {
			Assert(Array.isArray(target), "Cannot merge array onto an object");
			if (!options.mergeArrays) target.length = 0;
			for (let i = 0; i < source.length; ++i) target.push(Clone(source[i], { symbols: options.symbols }));
			return target;
		}
		const keys = Utils.keys(source, options);
		for (let i = 0; i < keys.length; ++i) {
			const key = keys[i];
			if (key === "__proto__" || !Object.prototype.propertyIsEnumerable.call(source, key)) continue;
			const value = source[key];
			if (value && typeof value === "object") {
				if (target[key] === value) continue;
				if (!target[key] || typeof target[key] !== "object" || Array.isArray(target[key]) !== Array.isArray(value) || value instanceof Date || Buffer && Buffer.isBuffer(value) || value instanceof RegExp) target[key] = Clone(value, { symbols: options.symbols });
				else internals.merge(target[key], value, options);
			} else if (value !== null && value !== void 0) target[key] = value;
			else if (options.nullOverride) target[key] = value;
		}
		return target;
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/ignore.js
var require_ignore = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = function() {};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/applyToDefaults.js
var require_applyToDefaults = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	var Assert = require_assert();
	var Clone = require_clone();
	var Merge = require_merge();
	var Reach = require_reach();
	var internals = {};
	module.exports = function(defaults, source, options = {}) {
		Assert(defaults && typeof defaults === "object", "Invalid defaults value: must be an object");
		Assert(!source || source === true || typeof source === "object", "Invalid source value: must be true, falsy or an object");
		Assert(typeof options === "object", "Invalid options: must be an object");
		if (!source) return null;
		if (options.shallow) return internals.applyToDefaultsWithShallow(defaults, source, options);
		const copy = Clone(defaults);
		if (source === true) return copy;
		return Merge(copy, source, {
			nullOverride: options.nullOverride !== void 0 ? options.nullOverride : false,
			mergeArrays: false
		});
	};
	internals.applyToDefaultsWithShallow = function(defaults, source, options) {
		const keys = options.shallow;
		Assert(Array.isArray(keys), "Invalid keys");
		const seen = /* @__PURE__ */ new Map();
		const merge = source === true ? null : /* @__PURE__ */ new Set();
		for (let key of keys) {
			key = Array.isArray(key) ? key : key.split(".");
			const ref = Reach(defaults, key);
			if (ref && typeof ref === "object") seen.set(ref, merge && Reach(source, key) || ref);
			else if (merge) merge.add(key);
		}
		const copy = Clone(defaults, {}, seen);
		if (!merge) return copy;
		for (const key of merge) internals.reachCopy(copy, source, key);
		return Merge(copy, source, {
			nullOverride: options.nullOverride !== void 0 ? options.nullOverride : false,
			mergeArrays: false
		});
	};
	internals.reachCopy = function(dst, src, path) {
		for (const segment of path) {
			if (!(segment in src)) return;
			const val = src[segment];
			if (typeof val !== "object" || val === null) return;
			src = val;
		}
		const value = src;
		let ref = dst;
		for (let i = 0; i < path.length - 1; ++i) {
			const segment = path[i];
			if (typeof ref[segment] !== "object") ref[segment] = {};
			ref = ref[segment];
		}
		ref[path[path.length - 1]] = value;
	};
}));
// node_modules/.pnpm/@hapi+hoek@9.3.0/node_modules/@hapi/hoek/lib/escapeRegex.js
var require_escapeRegex = /* @__PURE__ */ __commonJSMin(((exports, module) => {
	module.exports = function(string) {
		return string.replace(/[\^\$\.\*\+\-\?\=\!\:\|\\\/\(\)\[\]\{\}\,]/g, "\\$&");
	};
}));
export { require_applyToDefaults, require_assert, require_clone, require_deepEqual, require_error, require_escapeHtml, require_escapeRegex, require_ignore, require_merge, require_reach };
