import { __commonJSMin, __exportAll, __toESM } from "../../_runtime.mjs";
import { createEIP1193Provider } from "../web3-onboard__common.mjs";
import { require_lib, validate } from "../joi+web3-onboard__common.mjs";
// node_modules/.pnpm/@web3-onboard+injected-wall_ad3c8430aa0299a553872caeded9c481/node_modules/@web3-onboard/injected-wallets/dist/types.js
var import_lodash_uniqby = /* @__PURE__ */ __toESM((/* @__PURE__ */ __commonJSMin(((exports, module) => {
	/**
	* lodash (Custom Build) <https://lodash.com/>
	* Build: `lodash modularize exports="npm" -o ./`
	* Copyright jQuery Foundation and other contributors <https://jquery.org/>
	* Released under MIT license <https://lodash.com/license>
	* Based on Underscore.js 1.8.3 <http://underscorejs.org/LICENSE>
	* Copyright Jeremy Ashkenas, DocumentCloud and Investigative Reporters & Editors
	*/
	/** Used as the size to enable large array optimizations. */
	var LARGE_ARRAY_SIZE = 200;
	/** Used as the `TypeError` message for "Functions" methods. */
	var FUNC_ERROR_TEXT = "Expected a function";
	/** Used to stand-in for `undefined` hash values. */
	var HASH_UNDEFINED = "__lodash_hash_undefined__";
	/** Used to compose bitmasks for comparison styles. */
	var UNORDERED_COMPARE_FLAG = 1;
	var PARTIAL_COMPARE_FLAG = 2;
	/** Used as references for various `Number` constants. */
	var INFINITY = 1 / 0;
	var MAX_SAFE_INTEGER = 9007199254740991;
	/** `Object#toString` result references. */
	var argsTag = "[object Arguments]";
	var arrayTag = "[object Array]";
	var boolTag = "[object Boolean]";
	var dateTag = "[object Date]";
	var errorTag = "[object Error]";
	var funcTag = "[object Function]";
	var genTag = "[object GeneratorFunction]";
	var mapTag = "[object Map]";
	var numberTag = "[object Number]";
	var objectTag = "[object Object]";
	var promiseTag = "[object Promise]";
	var regexpTag = "[object RegExp]";
	var setTag = "[object Set]";
	var stringTag = "[object String]";
	var symbolTag = "[object Symbol]";
	var weakMapTag = "[object WeakMap]";
	var arrayBufferTag = "[object ArrayBuffer]";
	var dataViewTag = "[object DataView]";
	var float32Tag = "[object Float32Array]";
	var float64Tag = "[object Float64Array]";
	var int8Tag = "[object Int8Array]";
	var int16Tag = "[object Int16Array]";
	var int32Tag = "[object Int32Array]";
	var uint8Tag = "[object Uint8Array]";
	var uint8ClampedTag = "[object Uint8ClampedArray]";
	var uint16Tag = "[object Uint16Array]";
	var uint32Tag = "[object Uint32Array]";
	/** Used to match property names within property paths. */
	var reIsDeepProp = /\.|\[(?:[^[\]]*|(["'])(?:(?!\1)[^\\]|\\.)*?\1)\]/;
	var reIsPlainProp = /^\w*$/;
	var reLeadingDot = /^\./;
	var rePropName = /[^.[\]]+|\[(?:(-?\d+(?:\.\d+)?)|(["'])((?:(?!\2)[^\\]|\\.)*?)\2)\]|(?=(?:\.|\[\])(?:\.|\[\]|$))/g;
	/**
	* Used to match `RegExp`
	* [syntax characters](http://ecma-international.org/ecma-262/7.0/#sec-patterns).
	*/
	var reRegExpChar = /[\\^$.*+?()[\]{}|]/g;
	/** Used to match backslashes in property paths. */
	var reEscapeChar = /\\(\\)?/g;
	/** Used to detect host constructors (Safari). */
	var reIsHostCtor = /^\[object .+?Constructor\]$/;
	/** Used to detect unsigned integer values. */
	var reIsUint = /^(?:0|[1-9]\d*)$/;
	/** Used to identify `toStringTag` values of typed arrays. */
	var typedArrayTags = {};
	typedArrayTags[float32Tag] = typedArrayTags[float64Tag] = typedArrayTags[int8Tag] = typedArrayTags[int16Tag] = typedArrayTags[int32Tag] = typedArrayTags[uint8Tag] = typedArrayTags[uint8ClampedTag] = typedArrayTags[uint16Tag] = typedArrayTags[uint32Tag] = true;
	typedArrayTags[argsTag] = typedArrayTags[arrayTag] = typedArrayTags[arrayBufferTag] = typedArrayTags[boolTag] = typedArrayTags[dataViewTag] = typedArrayTags[dateTag] = typedArrayTags[errorTag] = typedArrayTags[funcTag] = typedArrayTags[mapTag] = typedArrayTags[numberTag] = typedArrayTags[objectTag] = typedArrayTags[regexpTag] = typedArrayTags[setTag] = typedArrayTags[stringTag] = typedArrayTags[weakMapTag] = false;
	/** Detect free variable `global` from Node.js. */
	var freeGlobal = typeof global == "object" && global && global.Object === Object && global;
	/** Detect free variable `self`. */
	var freeSelf = typeof self == "object" && self && self.Object === Object && self;
	/** Used as a reference to the global object. */
	var root = freeGlobal || freeSelf || Function("return this")();
	/** Detect free variable `exports`. */
	var freeExports = typeof exports == "object" && exports && !exports.nodeType && exports;
	/** Detect free variable `module`. */
	var freeModule = freeExports && typeof module == "object" && module && !module.nodeType && module;
	/** Detect free variable `process` from Node.js. */
	var freeProcess = freeModule && freeModule.exports === freeExports && freeGlobal.process;
	/** Used to access faster Node.js helpers. */
	var nodeUtil = function() {
		try {
			return freeProcess && freeProcess.binding("util");
		} catch (e) {}
	}();
	var nodeIsTypedArray = nodeUtil && nodeUtil.isTypedArray;
	/**
	* A specialized version of `_.includes` for arrays without support for
	* specifying an index to search from.
	*
	* @private
	* @param {Array} [array] The array to inspect.
	* @param {*} target The value to search for.
	* @returns {boolean} Returns `true` if `target` is found, else `false`.
	*/
	function arrayIncludes(array, value) {
		return !!(array ? array.length : 0) && baseIndexOf(array, value, 0) > -1;
	}
	/**
	* This function is like `arrayIncludes` except that it accepts a comparator.
	*
	* @private
	* @param {Array} [array] The array to inspect.
	* @param {*} target The value to search for.
	* @param {Function} comparator The comparator invoked per element.
	* @returns {boolean} Returns `true` if `target` is found, else `false`.
	*/
	function arrayIncludesWith(array, value, comparator) {
		var index = -1, length = array ? array.length : 0;
		while (++index < length) if (comparator(value, array[index])) return true;
		return false;
	}
	/**
	* A specialized version of `_.some` for arrays without support for iteratee
	* shorthands.
	*
	* @private
	* @param {Array} [array] The array to iterate over.
	* @param {Function} predicate The function invoked per iteration.
	* @returns {boolean} Returns `true` if any element passes the predicate check,
	*  else `false`.
	*/
	function arraySome(array, predicate) {
		var index = -1, length = array ? array.length : 0;
		while (++index < length) if (predicate(array[index], index, array)) return true;
		return false;
	}
	/**
	* The base implementation of `_.findIndex` and `_.findLastIndex` without
	* support for iteratee shorthands.
	*
	* @private
	* @param {Array} array The array to inspect.
	* @param {Function} predicate The function invoked per iteration.
	* @param {number} fromIndex The index to search from.
	* @param {boolean} [fromRight] Specify iterating from right to left.
	* @returns {number} Returns the index of the matched value, else `-1`.
	*/
	function baseFindIndex(array, predicate, fromIndex, fromRight) {
		var length = array.length, index = fromIndex + (fromRight ? 1 : -1);
		while (fromRight ? index-- : ++index < length) if (predicate(array[index], index, array)) return index;
		return -1;
	}
	/**
	* The base implementation of `_.indexOf` without `fromIndex` bounds checks.
	*
	* @private
	* @param {Array} array The array to inspect.
	* @param {*} value The value to search for.
	* @param {number} fromIndex The index to search from.
	* @returns {number} Returns the index of the matched value, else `-1`.
	*/
	function baseIndexOf(array, value, fromIndex) {
		if (value !== value) return baseFindIndex(array, baseIsNaN, fromIndex);
		var index = fromIndex - 1, length = array.length;
		while (++index < length) if (array[index] === value) return index;
		return -1;
	}
	/**
	* The base implementation of `_.isNaN` without support for number objects.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is `NaN`, else `false`.
	*/
	function baseIsNaN(value) {
		return value !== value;
	}
	/**
	* The base implementation of `_.property` without support for deep paths.
	*
	* @private
	* @param {string} key The key of the property to get.
	* @returns {Function} Returns the new accessor function.
	*/
	function baseProperty(key) {
		return function(object) {
			return object == null ? void 0 : object[key];
		};
	}
	/**
	* The base implementation of `_.times` without support for iteratee shorthands
	* or max array length checks.
	*
	* @private
	* @param {number} n The number of times to invoke `iteratee`.
	* @param {Function} iteratee The function invoked per iteration.
	* @returns {Array} Returns the array of results.
	*/
	function baseTimes(n, iteratee) {
		var index = -1, result = Array(n);
		while (++index < n) result[index] = iteratee(index);
		return result;
	}
	/**
	* The base implementation of `_.unary` without support for storing metadata.
	*
	* @private
	* @param {Function} func The function to cap arguments for.
	* @returns {Function} Returns the new capped function.
	*/
	function baseUnary(func) {
		return function(value) {
			return func(value);
		};
	}
	/**
	* Checks if a cache value for `key` exists.
	*
	* @private
	* @param {Object} cache The cache to query.
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function cacheHas(cache, key) {
		return cache.has(key);
	}
	/**
	* Gets the value at `key` of `object`.
	*
	* @private
	* @param {Object} [object] The object to query.
	* @param {string} key The key of the property to get.
	* @returns {*} Returns the property value.
	*/
	function getValue(object, key) {
		return object == null ? void 0 : object[key];
	}
	/**
	* Checks if `value` is a host object in IE < 9.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a host object, else `false`.
	*/
	function isHostObject(value) {
		var result = false;
		if (value != null && typeof value.toString != "function") try {
			result = !!(value + "");
		} catch (e) {}
		return result;
	}
	/**
	* Converts `map` to its key-value pairs.
	*
	* @private
	* @param {Object} map The map to convert.
	* @returns {Array} Returns the key-value pairs.
	*/
	function mapToArray(map) {
		var index = -1, result = Array(map.size);
		map.forEach(function(value, key) {
			result[++index] = [key, value];
		});
		return result;
	}
	/**
	* Creates a unary function that invokes `func` with its argument transformed.
	*
	* @private
	* @param {Function} func The function to wrap.
	* @param {Function} transform The argument transform.
	* @returns {Function} Returns the new function.
	*/
	function overArg(func, transform) {
		return function(arg) {
			return func(transform(arg));
		};
	}
	/**
	* Converts `set` to an array of its values.
	*
	* @private
	* @param {Object} set The set to convert.
	* @returns {Array} Returns the values.
	*/
	function setToArray(set) {
		var index = -1, result = Array(set.size);
		set.forEach(function(value) {
			result[++index] = value;
		});
		return result;
	}
	/** Used for built-in method references. */
	var arrayProto = Array.prototype;
	var funcProto = Function.prototype;
	var objectProto = Object.prototype;
	/** Used to detect overreaching core-js shims. */
	var coreJsData = root["__core-js_shared__"];
	/** Used to detect methods masquerading as native. */
	var maskSrcKey = function() {
		var uid = /[^.]+$/.exec(coreJsData && coreJsData.keys && coreJsData.keys.IE_PROTO || "");
		return uid ? "Symbol(src)_1." + uid : "";
	}();
	/** Used to resolve the decompiled source of functions. */
	var funcToString = funcProto.toString;
	/** Used to check objects for own properties. */
	var hasOwnProperty = objectProto.hasOwnProperty;
	/**
	* Used to resolve the
	* [`toStringTag`](http://ecma-international.org/ecma-262/7.0/#sec-object.prototype.tostring)
	* of values.
	*/
	var objectToString = objectProto.toString;
	/** Used to detect if a method is native. */
	var reIsNative = RegExp("^" + funcToString.call(hasOwnProperty).replace(reRegExpChar, "\\$&").replace(/hasOwnProperty|(function).*?(?=\\\()| for .+?(?=\\\])/g, "$1.*?") + "$");
	/** Built-in value references. */
	var Symbol = root.Symbol;
	var Uint8Array = root.Uint8Array;
	var propertyIsEnumerable = objectProto.propertyIsEnumerable;
	var splice = arrayProto.splice;
	var nativeKeys = overArg(Object.keys, Object);
	var DataView = getNative(root, "DataView");
	var Map = getNative(root, "Map");
	var Promise = getNative(root, "Promise");
	var Set = getNative(root, "Set");
	var WeakMap = getNative(root, "WeakMap");
	var nativeCreate = getNative(Object, "create");
	/** Used to detect maps, sets, and weakmaps. */
	var dataViewCtorString = toSource(DataView);
	var mapCtorString = toSource(Map);
	var promiseCtorString = toSource(Promise);
	var setCtorString = toSource(Set);
	var weakMapCtorString = toSource(WeakMap);
	/** Used to convert symbols to primitives and strings. */
	var symbolProto = Symbol ? Symbol.prototype : void 0;
	var symbolValueOf = symbolProto ? symbolProto.valueOf : void 0;
	var symbolToString = symbolProto ? symbolProto.toString : void 0;
	/**
	* Creates a hash object.
	*
	* @private
	* @constructor
	* @param {Array} [entries] The key-value pairs to cache.
	*/
	function Hash(entries) {
		var index = -1, length = entries ? entries.length : 0;
		this.clear();
		while (++index < length) {
			var entry = entries[index];
			this.set(entry[0], entry[1]);
		}
	}
	/**
	* Removes all key-value entries from the hash.
	*
	* @private
	* @name clear
	* @memberOf Hash
	*/
	function hashClear() {
		this.__data__ = nativeCreate ? nativeCreate(null) : {};
	}
	/**
	* Removes `key` and its value from the hash.
	*
	* @private
	* @name delete
	* @memberOf Hash
	* @param {Object} hash The hash to modify.
	* @param {string} key The key of the value to remove.
	* @returns {boolean} Returns `true` if the entry was removed, else `false`.
	*/
	function hashDelete(key) {
		return this.has(key) && delete this.__data__[key];
	}
	/**
	* Gets the hash value for `key`.
	*
	* @private
	* @name get
	* @memberOf Hash
	* @param {string} key The key of the value to get.
	* @returns {*} Returns the entry value.
	*/
	function hashGet(key) {
		var data = this.__data__;
		if (nativeCreate) {
			var result = data[key];
			return result === HASH_UNDEFINED ? void 0 : result;
		}
		return hasOwnProperty.call(data, key) ? data[key] : void 0;
	}
	/**
	* Checks if a hash value for `key` exists.
	*
	* @private
	* @name has
	* @memberOf Hash
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function hashHas(key) {
		var data = this.__data__;
		return nativeCreate ? data[key] !== void 0 : hasOwnProperty.call(data, key);
	}
	/**
	* Sets the hash `key` to `value`.
	*
	* @private
	* @name set
	* @memberOf Hash
	* @param {string} key The key of the value to set.
	* @param {*} value The value to set.
	* @returns {Object} Returns the hash instance.
	*/
	function hashSet(key, value) {
		var data = this.__data__;
		data[key] = nativeCreate && value === void 0 ? HASH_UNDEFINED : value;
		return this;
	}
	Hash.prototype.clear = hashClear;
	Hash.prototype["delete"] = hashDelete;
	Hash.prototype.get = hashGet;
	Hash.prototype.has = hashHas;
	Hash.prototype.set = hashSet;
	/**
	* Creates an list cache object.
	*
	* @private
	* @constructor
	* @param {Array} [entries] The key-value pairs to cache.
	*/
	function ListCache(entries) {
		var index = -1, length = entries ? entries.length : 0;
		this.clear();
		while (++index < length) {
			var entry = entries[index];
			this.set(entry[0], entry[1]);
		}
	}
	/**
	* Removes all key-value entries from the list cache.
	*
	* @private
	* @name clear
	* @memberOf ListCache
	*/
	function listCacheClear() {
		this.__data__ = [];
	}
	/**
	* Removes `key` and its value from the list cache.
	*
	* @private
	* @name delete
	* @memberOf ListCache
	* @param {string} key The key of the value to remove.
	* @returns {boolean} Returns `true` if the entry was removed, else `false`.
	*/
	function listCacheDelete(key) {
		var data = this.__data__, index = assocIndexOf(data, key);
		if (index < 0) return false;
		if (index == data.length - 1) data.pop();
		else splice.call(data, index, 1);
		return true;
	}
	/**
	* Gets the list cache value for `key`.
	*
	* @private
	* @name get
	* @memberOf ListCache
	* @param {string} key The key of the value to get.
	* @returns {*} Returns the entry value.
	*/
	function listCacheGet(key) {
		var data = this.__data__, index = assocIndexOf(data, key);
		return index < 0 ? void 0 : data[index][1];
	}
	/**
	* Checks if a list cache value for `key` exists.
	*
	* @private
	* @name has
	* @memberOf ListCache
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function listCacheHas(key) {
		return assocIndexOf(this.__data__, key) > -1;
	}
	/**
	* Sets the list cache `key` to `value`.
	*
	* @private
	* @name set
	* @memberOf ListCache
	* @param {string} key The key of the value to set.
	* @param {*} value The value to set.
	* @returns {Object} Returns the list cache instance.
	*/
	function listCacheSet(key, value) {
		var data = this.__data__, index = assocIndexOf(data, key);
		if (index < 0) data.push([key, value]);
		else data[index][1] = value;
		return this;
	}
	ListCache.prototype.clear = listCacheClear;
	ListCache.prototype["delete"] = listCacheDelete;
	ListCache.prototype.get = listCacheGet;
	ListCache.prototype.has = listCacheHas;
	ListCache.prototype.set = listCacheSet;
	/**
	* Creates a map cache object to store key-value pairs.
	*
	* @private
	* @constructor
	* @param {Array} [entries] The key-value pairs to cache.
	*/
	function MapCache(entries) {
		var index = -1, length = entries ? entries.length : 0;
		this.clear();
		while (++index < length) {
			var entry = entries[index];
			this.set(entry[0], entry[1]);
		}
	}
	/**
	* Removes all key-value entries from the map.
	*
	* @private
	* @name clear
	* @memberOf MapCache
	*/
	function mapCacheClear() {
		this.__data__ = {
			"hash": new Hash(),
			"map": new (Map || ListCache)(),
			"string": new Hash()
		};
	}
	/**
	* Removes `key` and its value from the map.
	*
	* @private
	* @name delete
	* @memberOf MapCache
	* @param {string} key The key of the value to remove.
	* @returns {boolean} Returns `true` if the entry was removed, else `false`.
	*/
	function mapCacheDelete(key) {
		return getMapData(this, key)["delete"](key);
	}
	/**
	* Gets the map value for `key`.
	*
	* @private
	* @name get
	* @memberOf MapCache
	* @param {string} key The key of the value to get.
	* @returns {*} Returns the entry value.
	*/
	function mapCacheGet(key) {
		return getMapData(this, key).get(key);
	}
	/**
	* Checks if a map value for `key` exists.
	*
	* @private
	* @name has
	* @memberOf MapCache
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function mapCacheHas(key) {
		return getMapData(this, key).has(key);
	}
	/**
	* Sets the map `key` to `value`.
	*
	* @private
	* @name set
	* @memberOf MapCache
	* @param {string} key The key of the value to set.
	* @param {*} value The value to set.
	* @returns {Object} Returns the map cache instance.
	*/
	function mapCacheSet(key, value) {
		getMapData(this, key).set(key, value);
		return this;
	}
	MapCache.prototype.clear = mapCacheClear;
	MapCache.prototype["delete"] = mapCacheDelete;
	MapCache.prototype.get = mapCacheGet;
	MapCache.prototype.has = mapCacheHas;
	MapCache.prototype.set = mapCacheSet;
	/**
	*
	* Creates an array cache object to store unique values.
	*
	* @private
	* @constructor
	* @param {Array} [values] The values to cache.
	*/
	function SetCache(values) {
		var index = -1, length = values ? values.length : 0;
		this.__data__ = new MapCache();
		while (++index < length) this.add(values[index]);
	}
	/**
	* Adds `value` to the array cache.
	*
	* @private
	* @name add
	* @memberOf SetCache
	* @alias push
	* @param {*} value The value to cache.
	* @returns {Object} Returns the cache instance.
	*/
	function setCacheAdd(value) {
		this.__data__.set(value, HASH_UNDEFINED);
		return this;
	}
	/**
	* Checks if `value` is in the array cache.
	*
	* @private
	* @name has
	* @memberOf SetCache
	* @param {*} value The value to search for.
	* @returns {number} Returns `true` if `value` is found, else `false`.
	*/
	function setCacheHas(value) {
		return this.__data__.has(value);
	}
	SetCache.prototype.add = SetCache.prototype.push = setCacheAdd;
	SetCache.prototype.has = setCacheHas;
	/**
	* Creates a stack cache object to store key-value pairs.
	*
	* @private
	* @constructor
	* @param {Array} [entries] The key-value pairs to cache.
	*/
	function Stack(entries) {
		this.__data__ = new ListCache(entries);
	}
	/**
	* Removes all key-value entries from the stack.
	*
	* @private
	* @name clear
	* @memberOf Stack
	*/
	function stackClear() {
		this.__data__ = new ListCache();
	}
	/**
	* Removes `key` and its value from the stack.
	*
	* @private
	* @name delete
	* @memberOf Stack
	* @param {string} key The key of the value to remove.
	* @returns {boolean} Returns `true` if the entry was removed, else `false`.
	*/
	function stackDelete(key) {
		return this.__data__["delete"](key);
	}
	/**
	* Gets the stack value for `key`.
	*
	* @private
	* @name get
	* @memberOf Stack
	* @param {string} key The key of the value to get.
	* @returns {*} Returns the entry value.
	*/
	function stackGet(key) {
		return this.__data__.get(key);
	}
	/**
	* Checks if a stack value for `key` exists.
	*
	* @private
	* @name has
	* @memberOf Stack
	* @param {string} key The key of the entry to check.
	* @returns {boolean} Returns `true` if an entry for `key` exists, else `false`.
	*/
	function stackHas(key) {
		return this.__data__.has(key);
	}
	/**
	* Sets the stack `key` to `value`.
	*
	* @private
	* @name set
	* @memberOf Stack
	* @param {string} key The key of the value to set.
	* @param {*} value The value to set.
	* @returns {Object} Returns the stack cache instance.
	*/
	function stackSet(key, value) {
		var cache = this.__data__;
		if (cache instanceof ListCache) {
			var pairs = cache.__data__;
			if (!Map || pairs.length < 199) {
				pairs.push([key, value]);
				return this;
			}
			cache = this.__data__ = new MapCache(pairs);
		}
		cache.set(key, value);
		return this;
	}
	Stack.prototype.clear = stackClear;
	Stack.prototype["delete"] = stackDelete;
	Stack.prototype.get = stackGet;
	Stack.prototype.has = stackHas;
	Stack.prototype.set = stackSet;
	/**
	* Creates an array of the enumerable property names of the array-like `value`.
	*
	* @private
	* @param {*} value The value to query.
	* @param {boolean} inherited Specify returning inherited property names.
	* @returns {Array} Returns the array of property names.
	*/
	function arrayLikeKeys(value, inherited) {
		var result = isArray(value) || isArguments(value) ? baseTimes(value.length, String) : [];
		var length = result.length, skipIndexes = !!length;
		for (var key in value) if ((inherited || hasOwnProperty.call(value, key)) && !(skipIndexes && (key == "length" || isIndex(key, length)))) result.push(key);
		return result;
	}
	/**
	* Gets the index at which the `key` is found in `array` of key-value pairs.
	*
	* @private
	* @param {Array} array The array to inspect.
	* @param {*} key The key to search for.
	* @returns {number} Returns the index of the matched value, else `-1`.
	*/
	function assocIndexOf(array, key) {
		var length = array.length;
		while (length--) if (eq(array[length][0], key)) return length;
		return -1;
	}
	/**
	* The base implementation of `_.get` without support for default values.
	*
	* @private
	* @param {Object} object The object to query.
	* @param {Array|string} path The path of the property to get.
	* @returns {*} Returns the resolved value.
	*/
	function baseGet(object, path) {
		path = isKey(path, object) ? [path] : castPath(path);
		var index = 0, length = path.length;
		while (object != null && index < length) object = object[toKey(path[index++])];
		return index && index == length ? object : void 0;
	}
	/**
	* The base implementation of `getTag`.
	*
	* @private
	* @param {*} value The value to query.
	* @returns {string} Returns the `toStringTag`.
	*/
	function baseGetTag(value) {
		return objectToString.call(value);
	}
	/**
	* The base implementation of `_.hasIn` without support for deep paths.
	*
	* @private
	* @param {Object} [object] The object to query.
	* @param {Array|string} key The key to check.
	* @returns {boolean} Returns `true` if `key` exists, else `false`.
	*/
	function baseHasIn(object, key) {
		return object != null && key in Object(object);
	}
	/**
	* The base implementation of `_.isEqual` which supports partial comparisons
	* and tracks traversed objects.
	*
	* @private
	* @param {*} value The value to compare.
	* @param {*} other The other value to compare.
	* @param {Function} [customizer] The function to customize comparisons.
	* @param {boolean} [bitmask] The bitmask of comparison flags.
	*  The bitmask may be composed of the following flags:
	*     1 - Unordered comparison
	*     2 - Partial comparison
	* @param {Object} [stack] Tracks traversed `value` and `other` objects.
	* @returns {boolean} Returns `true` if the values are equivalent, else `false`.
	*/
	function baseIsEqual(value, other, customizer, bitmask, stack) {
		if (value === other) return true;
		if (value == null || other == null || !isObject(value) && !isObjectLike(other)) return value !== value && other !== other;
		return baseIsEqualDeep(value, other, baseIsEqual, customizer, bitmask, stack);
	}
	/**
	* A specialized version of `baseIsEqual` for arrays and objects which performs
	* deep comparisons and tracks traversed objects enabling objects with circular
	* references to be compared.
	*
	* @private
	* @param {Object} object The object to compare.
	* @param {Object} other The other object to compare.
	* @param {Function} equalFunc The function to determine equivalents of values.
	* @param {Function} [customizer] The function to customize comparisons.
	* @param {number} [bitmask] The bitmask of comparison flags. See `baseIsEqual`
	*  for more details.
	* @param {Object} [stack] Tracks traversed `object` and `other` objects.
	* @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
	*/
	function baseIsEqualDeep(object, other, equalFunc, customizer, bitmask, stack) {
		var objIsArr = isArray(object), othIsArr = isArray(other), objTag = arrayTag, othTag = arrayTag;
		if (!objIsArr) {
			objTag = getTag(object);
			objTag = objTag == argsTag ? objectTag : objTag;
		}
		if (!othIsArr) {
			othTag = getTag(other);
			othTag = othTag == argsTag ? objectTag : othTag;
		}
		var objIsObj = objTag == objectTag && !isHostObject(object), othIsObj = othTag == objectTag && !isHostObject(other), isSameTag = objTag == othTag;
		if (isSameTag && !objIsObj) {
			stack || (stack = new Stack());
			return objIsArr || isTypedArray(object) ? equalArrays(object, other, equalFunc, customizer, bitmask, stack) : equalByTag(object, other, objTag, equalFunc, customizer, bitmask, stack);
		}
		if (!(bitmask & PARTIAL_COMPARE_FLAG)) {
			var objIsWrapped = objIsObj && hasOwnProperty.call(object, "__wrapped__"), othIsWrapped = othIsObj && hasOwnProperty.call(other, "__wrapped__");
			if (objIsWrapped || othIsWrapped) {
				var objUnwrapped = objIsWrapped ? object.value() : object, othUnwrapped = othIsWrapped ? other.value() : other;
				stack || (stack = new Stack());
				return equalFunc(objUnwrapped, othUnwrapped, customizer, bitmask, stack);
			}
		}
		if (!isSameTag) return false;
		stack || (stack = new Stack());
		return equalObjects(object, other, equalFunc, customizer, bitmask, stack);
	}
	/**
	* The base implementation of `_.isMatch` without support for iteratee shorthands.
	*
	* @private
	* @param {Object} object The object to inspect.
	* @param {Object} source The object of property values to match.
	* @param {Array} matchData The property names, values, and compare flags to match.
	* @param {Function} [customizer] The function to customize comparisons.
	* @returns {boolean} Returns `true` if `object` is a match, else `false`.
	*/
	function baseIsMatch(object, source, matchData, customizer) {
		var index = matchData.length, length = index, noCustomizer = !customizer;
		if (object == null) return !length;
		object = Object(object);
		while (index--) {
			var data = matchData[index];
			if (noCustomizer && data[2] ? data[1] !== object[data[0]] : !(data[0] in object)) return false;
		}
		while (++index < length) {
			data = matchData[index];
			var key = data[0], objValue = object[key], srcValue = data[1];
			if (noCustomizer && data[2]) {
				if (objValue === void 0 && !(key in object)) return false;
			} else {
				var stack = new Stack();
				if (customizer) var result = customizer(objValue, srcValue, key, object, source, stack);
				if (!(result === void 0 ? baseIsEqual(srcValue, objValue, customizer, 3, stack) : result)) return false;
			}
		}
		return true;
	}
	/**
	* The base implementation of `_.isNative` without bad shim checks.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a native function,
	*  else `false`.
	*/
	function baseIsNative(value) {
		if (!isObject(value) || isMasked(value)) return false;
		return (isFunction(value) || isHostObject(value) ? reIsNative : reIsHostCtor).test(toSource(value));
	}
	/**
	* The base implementation of `_.isTypedArray` without Node.js optimizations.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a typed array, else `false`.
	*/
	function baseIsTypedArray(value) {
		return isObjectLike(value) && isLength(value.length) && !!typedArrayTags[objectToString.call(value)];
	}
	/**
	* The base implementation of `_.iteratee`.
	*
	* @private
	* @param {*} [value=_.identity] The value to convert to an iteratee.
	* @returns {Function} Returns the iteratee.
	*/
	function baseIteratee(value) {
		if (typeof value == "function") return value;
		if (value == null) return identity;
		if (typeof value == "object") return isArray(value) ? baseMatchesProperty(value[0], value[1]) : baseMatches(value);
		return property(value);
	}
	/**
	* The base implementation of `_.keys` which doesn't treat sparse arrays as dense.
	*
	* @private
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of property names.
	*/
	function baseKeys(object) {
		if (!isPrototype(object)) return nativeKeys(object);
		var result = [];
		for (var key in Object(object)) if (hasOwnProperty.call(object, key) && key != "constructor") result.push(key);
		return result;
	}
	/**
	* The base implementation of `_.matches` which doesn't clone `source`.
	*
	* @private
	* @param {Object} source The object of property values to match.
	* @returns {Function} Returns the new spec function.
	*/
	function baseMatches(source) {
		var matchData = getMatchData(source);
		if (matchData.length == 1 && matchData[0][2]) return matchesStrictComparable(matchData[0][0], matchData[0][1]);
		return function(object) {
			return object === source || baseIsMatch(object, source, matchData);
		};
	}
	/**
	* The base implementation of `_.matchesProperty` which doesn't clone `srcValue`.
	*
	* @private
	* @param {string} path The path of the property to get.
	* @param {*} srcValue The value to match.
	* @returns {Function} Returns the new spec function.
	*/
	function baseMatchesProperty(path, srcValue) {
		if (isKey(path) && isStrictComparable(srcValue)) return matchesStrictComparable(toKey(path), srcValue);
		return function(object) {
			var objValue = get(object, path);
			return objValue === void 0 && objValue === srcValue ? hasIn(object, path) : baseIsEqual(srcValue, objValue, void 0, 3);
		};
	}
	/**
	* A specialized version of `baseProperty` which supports deep paths.
	*
	* @private
	* @param {Array|string} path The path of the property to get.
	* @returns {Function} Returns the new accessor function.
	*/
	function basePropertyDeep(path) {
		return function(object) {
			return baseGet(object, path);
		};
	}
	/**
	* The base implementation of `_.toString` which doesn't convert nullish
	* values to empty strings.
	*
	* @private
	* @param {*} value The value to process.
	* @returns {string} Returns the string.
	*/
	function baseToString(value) {
		if (typeof value == "string") return value;
		if (isSymbol(value)) return symbolToString ? symbolToString.call(value) : "";
		var result = value + "";
		return result == "0" && 1 / value == -INFINITY ? "-0" : result;
	}
	/**
	* The base implementation of `_.uniqBy` without support for iteratee shorthands.
	*
	* @private
	* @param {Array} array The array to inspect.
	* @param {Function} [iteratee] The iteratee invoked per element.
	* @param {Function} [comparator] The comparator invoked per element.
	* @returns {Array} Returns the new duplicate free array.
	*/
	function baseUniq(array, iteratee, comparator) {
		var index = -1, includes = arrayIncludes, length = array.length, isCommon = true, result = [], seen = result;
		if (comparator) {
			isCommon = false;
			includes = arrayIncludesWith;
		} else if (length >= LARGE_ARRAY_SIZE) {
			var set = iteratee ? null : createSet(array);
			if (set) return setToArray(set);
			isCommon = false;
			includes = cacheHas;
			seen = new SetCache();
		} else seen = iteratee ? [] : result;
		outer: while (++index < length) {
			var value = array[index], computed = iteratee ? iteratee(value) : value;
			value = comparator || value !== 0 ? value : 0;
			if (isCommon && computed === computed) {
				var seenIndex = seen.length;
				while (seenIndex--) if (seen[seenIndex] === computed) continue outer;
				if (iteratee) seen.push(computed);
				result.push(value);
			} else if (!includes(seen, computed, comparator)) {
				if (seen !== result) seen.push(computed);
				result.push(value);
			}
		}
		return result;
	}
	/**
	* Casts `value` to a path array if it's not one.
	*
	* @private
	* @param {*} value The value to inspect.
	* @returns {Array} Returns the cast property path array.
	*/
	function castPath(value) {
		return isArray(value) ? value : stringToPath(value);
	}
	/**
	* Creates a set object of `values`.
	*
	* @private
	* @param {Array} values The values to add to the set.
	* @returns {Object} Returns the new set.
	*/
	var createSet = !(Set && 1 / setToArray(new Set([, -0]))[1] == INFINITY) ? noop : function(values) {
		return new Set(values);
	};
	/**
	* A specialized version of `baseIsEqualDeep` for arrays with support for
	* partial deep comparisons.
	*
	* @private
	* @param {Array} array The array to compare.
	* @param {Array} other The other array to compare.
	* @param {Function} equalFunc The function to determine equivalents of values.
	* @param {Function} customizer The function to customize comparisons.
	* @param {number} bitmask The bitmask of comparison flags. See `baseIsEqual`
	*  for more details.
	* @param {Object} stack Tracks traversed `array` and `other` objects.
	* @returns {boolean} Returns `true` if the arrays are equivalent, else `false`.
	*/
	function equalArrays(array, other, equalFunc, customizer, bitmask, stack) {
		var isPartial = bitmask & PARTIAL_COMPARE_FLAG, arrLength = array.length, othLength = other.length;
		if (arrLength != othLength && !(isPartial && othLength > arrLength)) return false;
		var stacked = stack.get(array);
		if (stacked && stack.get(other)) return stacked == other;
		var index = -1, result = true, seen = bitmask & UNORDERED_COMPARE_FLAG ? new SetCache() : void 0;
		stack.set(array, other);
		stack.set(other, array);
		while (++index < arrLength) {
			var arrValue = array[index], othValue = other[index];
			if (customizer) var compared = isPartial ? customizer(othValue, arrValue, index, other, array, stack) : customizer(arrValue, othValue, index, array, other, stack);
			if (compared !== void 0) {
				if (compared) continue;
				result = false;
				break;
			}
			if (seen) {
				if (!arraySome(other, function(othValue, othIndex) {
					if (!seen.has(othIndex) && (arrValue === othValue || equalFunc(arrValue, othValue, customizer, bitmask, stack))) return seen.add(othIndex);
				})) {
					result = false;
					break;
				}
			} else if (!(arrValue === othValue || equalFunc(arrValue, othValue, customizer, bitmask, stack))) {
				result = false;
				break;
			}
		}
		stack["delete"](array);
		stack["delete"](other);
		return result;
	}
	/**
	* A specialized version of `baseIsEqualDeep` for comparing objects of
	* the same `toStringTag`.
	*
	* **Note:** This function only supports comparing values with tags of
	* `Boolean`, `Date`, `Error`, `Number`, `RegExp`, or `String`.
	*
	* @private
	* @param {Object} object The object to compare.
	* @param {Object} other The other object to compare.
	* @param {string} tag The `toStringTag` of the objects to compare.
	* @param {Function} equalFunc The function to determine equivalents of values.
	* @param {Function} customizer The function to customize comparisons.
	* @param {number} bitmask The bitmask of comparison flags. See `baseIsEqual`
	*  for more details.
	* @param {Object} stack Tracks traversed `object` and `other` objects.
	* @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
	*/
	function equalByTag(object, other, tag, equalFunc, customizer, bitmask, stack) {
		switch (tag) {
			case dataViewTag:
				if (object.byteLength != other.byteLength || object.byteOffset != other.byteOffset) return false;
				object = object.buffer;
				other = other.buffer;
			case arrayBufferTag:
				if (object.byteLength != other.byteLength || !equalFunc(new Uint8Array(object), new Uint8Array(other))) return false;
				return true;
			case boolTag:
			case dateTag:
			case numberTag: return eq(+object, +other);
			case errorTag: return object.name == other.name && object.message == other.message;
			case regexpTag:
			case stringTag: return object == other + "";
			case mapTag: var convert = mapToArray;
			case setTag:
				var isPartial = bitmask & PARTIAL_COMPARE_FLAG;
				convert || (convert = setToArray);
				if (object.size != other.size && !isPartial) return false;
				var stacked = stack.get(object);
				if (stacked) return stacked == other;
				bitmask |= UNORDERED_COMPARE_FLAG;
				stack.set(object, other);
				var result = equalArrays(convert(object), convert(other), equalFunc, customizer, bitmask, stack);
				stack["delete"](object);
				return result;
			case symbolTag: if (symbolValueOf) return symbolValueOf.call(object) == symbolValueOf.call(other);
		}
		return false;
	}
	/**
	* A specialized version of `baseIsEqualDeep` for objects with support for
	* partial deep comparisons.
	*
	* @private
	* @param {Object} object The object to compare.
	* @param {Object} other The other object to compare.
	* @param {Function} equalFunc The function to determine equivalents of values.
	* @param {Function} customizer The function to customize comparisons.
	* @param {number} bitmask The bitmask of comparison flags. See `baseIsEqual`
	*  for more details.
	* @param {Object} stack Tracks traversed `object` and `other` objects.
	* @returns {boolean} Returns `true` if the objects are equivalent, else `false`.
	*/
	function equalObjects(object, other, equalFunc, customizer, bitmask, stack) {
		var isPartial = bitmask & PARTIAL_COMPARE_FLAG, objProps = keys(object), objLength = objProps.length;
		if (objLength != keys(other).length && !isPartial) return false;
		var index = objLength;
		while (index--) {
			var key = objProps[index];
			if (!(isPartial ? key in other : hasOwnProperty.call(other, key))) return false;
		}
		var stacked = stack.get(object);
		if (stacked && stack.get(other)) return stacked == other;
		var result = true;
		stack.set(object, other);
		stack.set(other, object);
		var skipCtor = isPartial;
		while (++index < objLength) {
			key = objProps[index];
			var objValue = object[key], othValue = other[key];
			if (customizer) var compared = isPartial ? customizer(othValue, objValue, key, other, object, stack) : customizer(objValue, othValue, key, object, other, stack);
			if (!(compared === void 0 ? objValue === othValue || equalFunc(objValue, othValue, customizer, bitmask, stack) : compared)) {
				result = false;
				break;
			}
			skipCtor || (skipCtor = key == "constructor");
		}
		if (result && !skipCtor) {
			var objCtor = object.constructor, othCtor = other.constructor;
			if (objCtor != othCtor && "constructor" in object && "constructor" in other && !(typeof objCtor == "function" && objCtor instanceof objCtor && typeof othCtor == "function" && othCtor instanceof othCtor)) result = false;
		}
		stack["delete"](object);
		stack["delete"](other);
		return result;
	}
	/**
	* Gets the data for `map`.
	*
	* @private
	* @param {Object} map The map to query.
	* @param {string} key The reference key.
	* @returns {*} Returns the map data.
	*/
	function getMapData(map, key) {
		var data = map.__data__;
		return isKeyable(key) ? data[typeof key == "string" ? "string" : "hash"] : data.map;
	}
	/**
	* Gets the property names, values, and compare flags of `object`.
	*
	* @private
	* @param {Object} object The object to query.
	* @returns {Array} Returns the match data of `object`.
	*/
	function getMatchData(object) {
		var result = keys(object), length = result.length;
		while (length--) {
			var key = result[length], value = object[key];
			result[length] = [
				key,
				value,
				isStrictComparable(value)
			];
		}
		return result;
	}
	/**
	* Gets the native function at `key` of `object`.
	*
	* @private
	* @param {Object} object The object to query.
	* @param {string} key The key of the method to get.
	* @returns {*} Returns the function if it's native, else `undefined`.
	*/
	function getNative(object, key) {
		var value = getValue(object, key);
		return baseIsNative(value) ? value : void 0;
	}
	/**
	* Gets the `toStringTag` of `value`.
	*
	* @private
	* @param {*} value The value to query.
	* @returns {string} Returns the `toStringTag`.
	*/
	var getTag = baseGetTag;
	if (DataView && getTag(new DataView(/* @__PURE__ */ new ArrayBuffer(1))) != dataViewTag || Map && getTag(new Map()) != mapTag || Promise && getTag(Promise.resolve()) != promiseTag || Set && getTag(new Set()) != setTag || WeakMap && getTag(new WeakMap()) != weakMapTag) getTag = function(value) {
		var result = objectToString.call(value), Ctor = result == objectTag ? value.constructor : void 0, ctorString = Ctor ? toSource(Ctor) : void 0;
		if (ctorString) switch (ctorString) {
			case dataViewCtorString: return dataViewTag;
			case mapCtorString: return mapTag;
			case promiseCtorString: return promiseTag;
			case setCtorString: return setTag;
			case weakMapCtorString: return weakMapTag;
		}
		return result;
	};
	/**
	* Checks if `path` exists on `object`.
	*
	* @private
	* @param {Object} object The object to query.
	* @param {Array|string} path The path to check.
	* @param {Function} hasFunc The function to check properties.
	* @returns {boolean} Returns `true` if `path` exists, else `false`.
	*/
	function hasPath(object, path, hasFunc) {
		path = isKey(path, object) ? [path] : castPath(path);
		var result, index = -1, length = path.length;
		while (++index < length) {
			var key = toKey(path[index]);
			if (!(result = object != null && hasFunc(object, key))) break;
			object = object[key];
		}
		if (result) return result;
		var length = object ? object.length : 0;
		return !!length && isLength(length) && isIndex(key, length) && (isArray(object) || isArguments(object));
	}
	/**
	* Checks if `value` is a valid array-like index.
	*
	* @private
	* @param {*} value The value to check.
	* @param {number} [length=MAX_SAFE_INTEGER] The upper bounds of a valid index.
	* @returns {boolean} Returns `true` if `value` is a valid index, else `false`.
	*/
	function isIndex(value, length) {
		length = length == null ? MAX_SAFE_INTEGER : length;
		return !!length && (typeof value == "number" || reIsUint.test(value)) && value > -1 && value % 1 == 0 && value < length;
	}
	/**
	* Checks if `value` is a property name and not a property path.
	*
	* @private
	* @param {*} value The value to check.
	* @param {Object} [object] The object to query keys on.
	* @returns {boolean} Returns `true` if `value` is a property name, else `false`.
	*/
	function isKey(value, object) {
		if (isArray(value)) return false;
		var type = typeof value;
		if (type == "number" || type == "symbol" || type == "boolean" || value == null || isSymbol(value)) return true;
		return reIsPlainProp.test(value) || !reIsDeepProp.test(value) || object != null && value in Object(object);
	}
	/**
	* Checks if `value` is suitable for use as unique object key.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is suitable, else `false`.
	*/
	function isKeyable(value) {
		var type = typeof value;
		return type == "string" || type == "number" || type == "symbol" || type == "boolean" ? value !== "__proto__" : value === null;
	}
	/**
	* Checks if `func` has its source masked.
	*
	* @private
	* @param {Function} func The function to check.
	* @returns {boolean} Returns `true` if `func` is masked, else `false`.
	*/
	function isMasked(func) {
		return !!maskSrcKey && maskSrcKey in func;
	}
	/**
	* Checks if `value` is likely a prototype object.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a prototype, else `false`.
	*/
	function isPrototype(value) {
		var Ctor = value && value.constructor;
		return value === (typeof Ctor == "function" && Ctor.prototype || objectProto);
	}
	/**
	* Checks if `value` is suitable for strict equality comparisons, i.e. `===`.
	*
	* @private
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` if suitable for strict
	*  equality comparisons, else `false`.
	*/
	function isStrictComparable(value) {
		return value === value && !isObject(value);
	}
	/**
	* A specialized version of `matchesProperty` for source values suitable
	* for strict equality comparisons, i.e. `===`.
	*
	* @private
	* @param {string} key The key of the property to get.
	* @param {*} srcValue The value to match.
	* @returns {Function} Returns the new spec function.
	*/
	function matchesStrictComparable(key, srcValue) {
		return function(object) {
			if (object == null) return false;
			return object[key] === srcValue && (srcValue !== void 0 || key in Object(object));
		};
	}
	/**
	* Converts `string` to a property path array.
	*
	* @private
	* @param {string} string The string to convert.
	* @returns {Array} Returns the property path array.
	*/
	var stringToPath = memoize(function(string) {
		string = toString(string);
		var result = [];
		if (reLeadingDot.test(string)) result.push("");
		string.replace(rePropName, function(match, number, quote, string) {
			result.push(quote ? string.replace(reEscapeChar, "$1") : number || match);
		});
		return result;
	});
	/**
	* Converts `value` to a string key if it's not a string or symbol.
	*
	* @private
	* @param {*} value The value to inspect.
	* @returns {string|symbol} Returns the key.
	*/
	function toKey(value) {
		if (typeof value == "string" || isSymbol(value)) return value;
		var result = value + "";
		return result == "0" && 1 / value == -INFINITY ? "-0" : result;
	}
	/**
	* Converts `func` to its source code.
	*
	* @private
	* @param {Function} func The function to process.
	* @returns {string} Returns the source code.
	*/
	function toSource(func) {
		if (func != null) {
			try {
				return funcToString.call(func);
			} catch (e) {}
			try {
				return func + "";
			} catch (e) {}
		}
		return "";
	}
	/**
	* This method is like `_.uniq` except that it accepts `iteratee` which is
	* invoked for each element in `array` to generate the criterion by which
	* uniqueness is computed. The iteratee is invoked with one argument: (value).
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Array
	* @param {Array} array The array to inspect.
	* @param {Function} [iteratee=_.identity]
	*  The iteratee invoked per element.
	* @returns {Array} Returns the new duplicate free array.
	* @example
	*
	* _.uniqBy([2.1, 1.2, 2.3], Math.floor);
	* // => [2.1, 1.2]
	*
	* // The `_.property` iteratee shorthand.
	* _.uniqBy([{ 'x': 1 }, { 'x': 2 }, { 'x': 1 }], 'x');
	* // => [{ 'x': 1 }, { 'x': 2 }]
	*/
	function uniqBy(array, iteratee) {
		return array && array.length ? baseUniq(array, baseIteratee(iteratee, 2)) : [];
	}
	/**
	* Creates a function that memoizes the result of `func`. If `resolver` is
	* provided, it determines the cache key for storing the result based on the
	* arguments provided to the memoized function. By default, the first argument
	* provided to the memoized function is used as the map cache key. The `func`
	* is invoked with the `this` binding of the memoized function.
	*
	* **Note:** The cache is exposed as the `cache` property on the memoized
	* function. Its creation may be customized by replacing the `_.memoize.Cache`
	* constructor with one whose instances implement the
	* [`Map`](http://ecma-international.org/ecma-262/7.0/#sec-properties-of-the-map-prototype-object)
	* method interface of `delete`, `get`, `has`, and `set`.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Function
	* @param {Function} func The function to have its output memoized.
	* @param {Function} [resolver] The function to resolve the cache key.
	* @returns {Function} Returns the new memoized function.
	* @example
	*
	* var object = { 'a': 1, 'b': 2 };
	* var other = { 'c': 3, 'd': 4 };
	*
	* var values = _.memoize(_.values);
	* values(object);
	* // => [1, 2]
	*
	* values(other);
	* // => [3, 4]
	*
	* object.a = 2;
	* values(object);
	* // => [1, 2]
	*
	* // Modify the result cache.
	* values.cache.set(object, ['a', 'b']);
	* values(object);
	* // => ['a', 'b']
	*
	* // Replace `_.memoize.Cache`.
	* _.memoize.Cache = WeakMap;
	*/
	function memoize(func, resolver) {
		if (typeof func != "function" || resolver && typeof resolver != "function") throw new TypeError(FUNC_ERROR_TEXT);
		var memoized = function() {
			var args = arguments, key = resolver ? resolver.apply(this, args) : args[0], cache = memoized.cache;
			if (cache.has(key)) return cache.get(key);
			var result = func.apply(this, args);
			memoized.cache = cache.set(key, result);
			return result;
		};
		memoized.cache = new (memoize.Cache || MapCache)();
		return memoized;
	}
	memoize.Cache = MapCache;
	/**
	* Performs a
	* [`SameValueZero`](http://ecma-international.org/ecma-262/7.0/#sec-samevaluezero)
	* comparison between two values to determine if they are equivalent.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to compare.
	* @param {*} other The other value to compare.
	* @returns {boolean} Returns `true` if the values are equivalent, else `false`.
	* @example
	*
	* var object = { 'a': 1 };
	* var other = { 'a': 1 };
	*
	* _.eq(object, object);
	* // => true
	*
	* _.eq(object, other);
	* // => false
	*
	* _.eq('a', 'a');
	* // => true
	*
	* _.eq('a', Object('a'));
	* // => false
	*
	* _.eq(NaN, NaN);
	* // => true
	*/
	function eq(value, other) {
		return value === other || value !== value && other !== other;
	}
	/**
	* Checks if `value` is likely an `arguments` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an `arguments` object,
	*  else `false`.
	* @example
	*
	* _.isArguments(function() { return arguments; }());
	* // => true
	*
	* _.isArguments([1, 2, 3]);
	* // => false
	*/
	function isArguments(value) {
		return isArrayLikeObject(value) && hasOwnProperty.call(value, "callee") && (!propertyIsEnumerable.call(value, "callee") || objectToString.call(value) == argsTag);
	}
	/**
	* Checks if `value` is classified as an `Array` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an array, else `false`.
	* @example
	*
	* _.isArray([1, 2, 3]);
	* // => true
	*
	* _.isArray(document.body.children);
	* // => false
	*
	* _.isArray('abc');
	* // => false
	*
	* _.isArray(_.noop);
	* // => false
	*/
	var isArray = Array.isArray;
	/**
	* Checks if `value` is array-like. A value is considered array-like if it's
	* not a function and has a `value.length` that's an integer greater than or
	* equal to `0` and less than or equal to `Number.MAX_SAFE_INTEGER`.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is array-like, else `false`.
	* @example
	*
	* _.isArrayLike([1, 2, 3]);
	* // => true
	*
	* _.isArrayLike(document.body.children);
	* // => true
	*
	* _.isArrayLike('abc');
	* // => true
	*
	* _.isArrayLike(_.noop);
	* // => false
	*/
	function isArrayLike(value) {
		return value != null && isLength(value.length) && !isFunction(value);
	}
	/**
	* This method is like `_.isArrayLike` except that it also checks if `value`
	* is an object.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an array-like object,
	*  else `false`.
	* @example
	*
	* _.isArrayLikeObject([1, 2, 3]);
	* // => true
	*
	* _.isArrayLikeObject(document.body.children);
	* // => true
	*
	* _.isArrayLikeObject('abc');
	* // => false
	*
	* _.isArrayLikeObject(_.noop);
	* // => false
	*/
	function isArrayLikeObject(value) {
		return isObjectLike(value) && isArrayLike(value);
	}
	/**
	* Checks if `value` is classified as a `Function` object.
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a function, else `false`.
	* @example
	*
	* _.isFunction(_);
	* // => true
	*
	* _.isFunction(/abc/);
	* // => false
	*/
	function isFunction(value) {
		var tag = isObject(value) ? objectToString.call(value) : "";
		return tag == funcTag || tag == genTag;
	}
	/**
	* Checks if `value` is a valid array-like length.
	*
	* **Note:** This method is loosely based on
	* [`ToLength`](http://ecma-international.org/ecma-262/7.0/#sec-tolength).
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a valid length, else `false`.
	* @example
	*
	* _.isLength(3);
	* // => true
	*
	* _.isLength(Number.MIN_VALUE);
	* // => false
	*
	* _.isLength(Infinity);
	* // => false
	*
	* _.isLength('3');
	* // => false
	*/
	function isLength(value) {
		return typeof value == "number" && value > -1 && value % 1 == 0 && value <= MAX_SAFE_INTEGER;
	}
	/**
	* Checks if `value` is the
	* [language type](http://www.ecma-international.org/ecma-262/7.0/#sec-ecmascript-language-types)
	* of `Object`. (e.g. arrays, functions, objects, regexes, `new Number(0)`, and `new String('')`)
	*
	* @static
	* @memberOf _
	* @since 0.1.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is an object, else `false`.
	* @example
	*
	* _.isObject({});
	* // => true
	*
	* _.isObject([1, 2, 3]);
	* // => true
	*
	* _.isObject(_.noop);
	* // => true
	*
	* _.isObject(null);
	* // => false
	*/
	function isObject(value) {
		var type = typeof value;
		return !!value && (type == "object" || type == "function");
	}
	/**
	* Checks if `value` is object-like. A value is object-like if it's not `null`
	* and has a `typeof` result of "object".
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is object-like, else `false`.
	* @example
	*
	* _.isObjectLike({});
	* // => true
	*
	* _.isObjectLike([1, 2, 3]);
	* // => true
	*
	* _.isObjectLike(_.noop);
	* // => false
	*
	* _.isObjectLike(null);
	* // => false
	*/
	function isObjectLike(value) {
		return !!value && typeof value == "object";
	}
	/**
	* Checks if `value` is classified as a `Symbol` primitive or object.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a symbol, else `false`.
	* @example
	*
	* _.isSymbol(Symbol.iterator);
	* // => true
	*
	* _.isSymbol('abc');
	* // => false
	*/
	function isSymbol(value) {
		return typeof value == "symbol" || isObjectLike(value) && objectToString.call(value) == symbolTag;
	}
	/**
	* Checks if `value` is classified as a typed array.
	*
	* @static
	* @memberOf _
	* @since 3.0.0
	* @category Lang
	* @param {*} value The value to check.
	* @returns {boolean} Returns `true` if `value` is a typed array, else `false`.
	* @example
	*
	* _.isTypedArray(new Uint8Array);
	* // => true
	*
	* _.isTypedArray([]);
	* // => false
	*/
	var isTypedArray = nodeIsTypedArray ? baseUnary(nodeIsTypedArray) : baseIsTypedArray;
	/**
	* Converts `value` to a string. An empty string is returned for `null`
	* and `undefined` values. The sign of `-0` is preserved.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Lang
	* @param {*} value The value to process.
	* @returns {string} Returns the string.
	* @example
	*
	* _.toString(null);
	* // => ''
	*
	* _.toString(-0);
	* // => '-0'
	*
	* _.toString([1, 2, 3]);
	* // => '1,2,3'
	*/
	function toString(value) {
		return value == null ? "" : baseToString(value);
	}
	/**
	* Gets the value at `path` of `object`. If the resolved value is
	* `undefined`, the `defaultValue` is returned in its place.
	*
	* @static
	* @memberOf _
	* @since 3.7.0
	* @category Object
	* @param {Object} object The object to query.
	* @param {Array|string} path The path of the property to get.
	* @param {*} [defaultValue] The value returned for `undefined` resolved values.
	* @returns {*} Returns the resolved value.
	* @example
	*
	* var object = { 'a': [{ 'b': { 'c': 3 } }] };
	*
	* _.get(object, 'a[0].b.c');
	* // => 3
	*
	* _.get(object, ['a', '0', 'b', 'c']);
	* // => 3
	*
	* _.get(object, 'a.b.c', 'default');
	* // => 'default'
	*/
	function get(object, path, defaultValue) {
		var result = object == null ? void 0 : baseGet(object, path);
		return result === void 0 ? defaultValue : result;
	}
	/**
	* Checks if `path` is a direct or inherited property of `object`.
	*
	* @static
	* @memberOf _
	* @since 4.0.0
	* @category Object
	* @param {Object} object The object to query.
	* @param {Array|string} path The path to check.
	* @returns {boolean} Returns `true` if `path` exists, else `false`.
	* @example
	*
	* var object = _.create({ 'a': _.create({ 'b': 2 }) });
	*
	* _.hasIn(object, 'a');
	* // => true
	*
	* _.hasIn(object, 'a.b');
	* // => true
	*
	* _.hasIn(object, ['a', 'b']);
	* // => true
	*
	* _.hasIn(object, 'b');
	* // => false
	*/
	function hasIn(object, path) {
		return object != null && hasPath(object, path, baseHasIn);
	}
	/**
	* Creates an array of the own enumerable property names of `object`.
	*
	* **Note:** Non-object values are coerced to objects. See the
	* [ES spec](http://ecma-international.org/ecma-262/7.0/#sec-object.keys)
	* for more details.
	*
	* @static
	* @since 0.1.0
	* @memberOf _
	* @category Object
	* @param {Object} object The object to query.
	* @returns {Array} Returns the array of property names.
	* @example
	*
	* function Foo() {
	*   this.a = 1;
	*   this.b = 2;
	* }
	*
	* Foo.prototype.c = 3;
	*
	* _.keys(new Foo);
	* // => ['a', 'b'] (iteration order is not guaranteed)
	*
	* _.keys('hi');
	* // => ['0', '1']
	*/
	function keys(object) {
		return isArrayLike(object) ? arrayLikeKeys(object) : baseKeys(object);
	}
	/**
	* This method returns the first argument it receives.
	*
	* @static
	* @since 0.1.0
	* @memberOf _
	* @category Util
	* @param {*} value Any value.
	* @returns {*} Returns `value`.
	* @example
	*
	* var object = { 'a': 1 };
	*
	* console.log(_.identity(object) === object);
	* // => true
	*/
	function identity(value) {
		return value;
	}
	/**
	* This method returns `undefined`.
	*
	* @static
	* @memberOf _
	* @since 2.3.0
	* @category Util
	* @example
	*
	* _.times(2, _.noop);
	* // => [undefined, undefined]
	*/
	function noop() {}
	/**
	* Creates a function that returns the value at `path` of a given object.
	*
	* @static
	* @memberOf _
	* @since 2.4.0
	* @category Util
	* @param {Array|string} path The path of the property to get.
	* @returns {Function} Returns the new accessor function.
	* @example
	*
	* var objects = [
	*   { 'a': { 'b': 2 } },
	*   { 'a': { 'b': 1 } }
	* ];
	*
	* _.map(objects, _.property('a.b'));
	* // => [2, 1]
	*
	* _.map(_.sortBy(objects, _.property(['a', 'b'])), 'a.b');
	* // => [1, 2]
	*/
	function property(path) {
		return isKey(path) ? baseProperty(toKey(path)) : basePropertyDeep(path);
	}
	module.exports = uniqBy;
})))(), 1);
/**
* The `ProviderIdentityFlag` is a property on an injected provider
* that uniquely identifies that provider
*/
var ProviderIdentityFlag;
(function(ProviderIdentityFlag) {
	ProviderIdentityFlag["AlphaWallet"] = "isAlphaWallet";
	ProviderIdentityFlag["ApexWallet"] = "isApexWallet";
	ProviderIdentityFlag["AToken"] = "isAToken";
	ProviderIdentityFlag["BifrostWallet"] = "isBifrost";
	ProviderIdentityFlag["Binance"] = "bbcSignTx";
	ProviderIdentityFlag["Bitpie"] = "isBitpie";
	ProviderIdentityFlag["BlockWallet"] = "isBlockWallet";
	ProviderIdentityFlag["Coinbase"] = "isToshi";
	ProviderIdentityFlag["CoinbaseExtension"] = "isCoinbaseWallet";
	ProviderIdentityFlag["Detected"] = "request";
	ProviderIdentityFlag["Dcent"] = "isDcentWallet";
	ProviderIdentityFlag["Exodus"] = "isExodus";
	ProviderIdentityFlag["Frontier"] = "isFrontier";
	ProviderIdentityFlag["Frame"] = "isFrame";
	ProviderIdentityFlag["HuobiWallet"] = "isHbWallet";
	ProviderIdentityFlag["HyperPay"] = "isHyperPay";
	ProviderIdentityFlag["ImToken"] = "isImToken";
	ProviderIdentityFlag["InfinityWallet"] = "isInfinityWallet";
	ProviderIdentityFlag["Liquality"] = "isLiquality";
	ProviderIdentityFlag["MeetOne"] = "wallet";
	ProviderIdentityFlag["MetaMask"] = "isMetaMask";
	ProviderIdentityFlag["MyKey"] = "isMYKEY";
	ProviderIdentityFlag["OwnBit"] = "isOwnbit";
	ProviderIdentityFlag["Status"] = "isStatus";
	ProviderIdentityFlag["Trust"] = "isTrust";
	ProviderIdentityFlag["TokenPocket"] = "isTokenPocket";
	ProviderIdentityFlag["TP"] = "isTp";
	ProviderIdentityFlag["WalletIo"] = "isWalletIO";
	ProviderIdentityFlag["XDEFI"] = "isXDEFI";
	ProviderIdentityFlag["OneInch"] = "isOneInchIOSWallet";
	ProviderIdentityFlag["Tokenary"] = "isTokenary";
	ProviderIdentityFlag["Tally"] = "isTally";
	ProviderIdentityFlag["BraveWallet"] = "isBraveWallet";
	ProviderIdentityFlag["Rabby"] = "isRabby";
	ProviderIdentityFlag["MathWallet"] = "isMathWallet";
	ProviderIdentityFlag["Bitget"] = "isBitKeep";
	ProviderIdentityFlag["Sequence"] = "isSequence";
	ProviderIdentityFlag["Core"] = "isAvalanche";
	ProviderIdentityFlag["Opera"] = "isOpera";
	ProviderIdentityFlag["Bitski"] = "isBitski";
	ProviderIdentityFlag["Enkrypt"] = "isEnkrypt";
	ProviderIdentityFlag["Phantom"] = "isPhantom";
	ProviderIdentityFlag["OKXWallet"] = "isOkxWallet";
	ProviderIdentityFlag["Zeal"] = "isZeal";
	ProviderIdentityFlag["Zerion"] = "isZerion";
	ProviderIdentityFlag["Rainbow"] = "isRainbow";
	ProviderIdentityFlag["SafePal"] = "isSafePal";
	ProviderIdentityFlag["DeFiWallet"] = "isDeficonnectProvider";
	ProviderIdentityFlag["Safeheron"] = "isSafeheron";
	ProviderIdentityFlag["Talisman"] = "isTalisman";
	ProviderIdentityFlag["OneKey"] = "isOneKey";
	ProviderIdentityFlag["Fordefi"] = "isFordefi";
	ProviderIdentityFlag["Coin98Wallet"] = "isCoin98";
	ProviderIdentityFlag["SubWallet"] = "isSubWallet";
	ProviderIdentityFlag["Kayros"] = "isKayros";
	ProviderIdentityFlag["FoxWallet"] = "isFoxWallet";
	ProviderIdentityFlag["Lif3Wallet"] = "isLif3Wallet";
	ProviderIdentityFlag["ZodiacPilot"] = "isZodiacPilot";
	ProviderIdentityFlag["StableWallet"] = "isStableWallet";
	ProviderIdentityFlag["Echooo"] = "isEchooo";
	ProviderIdentityFlag["Keplr"] = "keplr";
})(ProviderIdentityFlag || (ProviderIdentityFlag = {}));
/**
* The ProviderExternalUrl enum represents the external URLs associated
* with different injected providers. It is used to direct end users who
* do not have a wallet installed to the corresponding wallet installation page.
* For this to be displayed a dapp must set `displayUnavailable`
* to an array (to specify displayed unavailable wallets) or
* true (to display all unavailable wallets) and a user select that wallet.
*/
var ProviderExternalUrl;
(function(ProviderExternalUrl) {
	ProviderExternalUrl["Binance"] = "https://www.bnbchain.org/ru/blog/binance-extension-wallet/";
	ProviderExternalUrl["Bitget"] = "https://web3.bitget.com/en/wallet-download";
	ProviderExternalUrl["Coinbase"] = "https://www.coinbase.com/wallet/downloads";
	ProviderExternalUrl["MetaMask"] = "https://metamask.io/download/";
	ProviderExternalUrl["OKXWallet"] = "https://okx.com/download";
	ProviderExternalUrl["Phantom"] = "https://phantom.app/ul/v1/connect";
	ProviderExternalUrl["Talisman"] = "https://www.talisman.xyz/";
	ProviderExternalUrl["Trust"] = "https://link.trustwallet.com";
	ProviderExternalUrl["OneKey"] = "https://onekey.so/download/";
	ProviderExternalUrl["RoninWallet"] = "https://wallet.skymavis.com/";
	ProviderExternalUrl["Coin98Wallet"] = "https://coin98.com/wallet/";
	ProviderExternalUrl["SubWallet"] = "https://www.subwallet.app/";
	ProviderExternalUrl["Kayros"] = "https://www.kayros.games/wallet/";
	ProviderExternalUrl["XDEFI"] = "https://xdefi.io/";
	ProviderExternalUrl["FoxWallet"] = "https://foxwallet.com/download";
	ProviderExternalUrl["Lif3Wallet"] = "https://lif3.com";
	ProviderExternalUrl["Rabby"] = "https://rabby.io";
	ProviderExternalUrl["ZodiacPilot"] = "https://pilot.gnosisguild.org/";
	ProviderExternalUrl["Echooo"] = "https://www.echooo.xyz";
	ProviderExternalUrl["Keplr"] = "https://www.keplr.app/download";
})(ProviderExternalUrl || (ProviderExternalUrl = {}));
var ProviderLabel;
(function(ProviderLabel) {
	ProviderLabel["AlphaWallet"] = "AlphaWallet";
	ProviderLabel["ApexWallet"] = "Apex Wallet";
	ProviderLabel["AToken"] = "AToken";
	ProviderLabel["BifrostWallet"] = "Bifrost Wallet";
	ProviderLabel["Binance"] = "Binance Smart Wallet";
	ProviderLabel["Bitpie"] = "Bitpie";
	ProviderLabel["Bitski"] = "Bitski";
	ProviderLabel["BlockWallet"] = "BlockWallet";
	ProviderLabel["Brave"] = "Brave Wallet";
	ProviderLabel["Coinbase"] = "Coinbase Wallet";
	ProviderLabel["Dcent"] = "D'CENT";
	ProviderLabel["Detected"] = "Detected Wallet";
	ProviderLabel["Exodus"] = "Exodus";
	ProviderLabel["Frame"] = "Frame";
	ProviderLabel["Frontier"] = "Frontier";
	ProviderLabel["HuobiWallet"] = "Huobi Wallet";
	ProviderLabel["HyperPay"] = "HyperPay";
	ProviderLabel["ImToken"] = "imToken";
	ProviderLabel["InfinityWallet"] = "Infinity Wallet";
	ProviderLabel["Liquality"] = "Liquality";
	ProviderLabel["MeetOne"] = "MeetOne";
	ProviderLabel["MetaMask"] = "MetaMask";
	ProviderLabel["MyKey"] = "MyKey";
	ProviderLabel["Opera"] = "Opera Wallet";
	ProviderLabel["OwnBit"] = "OwnBit";
	ProviderLabel["Status"] = "Status Wallet";
	ProviderLabel["Trust"] = "Trust Wallet";
	ProviderLabel["TokenPocket"] = "TokenPocket";
	ProviderLabel["TP"] = "TP Wallet";
	ProviderLabel["WalletIo"] = "Wallet.io";
	ProviderLabel["XDEFI"] = "XDEFI Wallet";
	ProviderLabel["OneInch"] = "1inch Wallet";
	ProviderLabel["Tokenary"] = "Tokenary Wallet";
	ProviderLabel["Tally"] = "Taho";
	ProviderLabel["Rabby"] = "Rabby Wallet";
	ProviderLabel["MathWallet"] = "MathWallet";
	ProviderLabel["Bitget"] = "Bitget Wallet";
	ProviderLabel["Sequence"] = "Sequence";
	ProviderLabel["Core"] = "Core";
	ProviderLabel["Enkrypt"] = "Enkrypt";
	ProviderLabel["Zeal"] = "Zeal";
	ProviderLabel["Phantom"] = "Phantom";
	ProviderLabel["OKXWallet"] = "OKX Wallet";
	ProviderLabel["Zerion"] = "Zerion";
	ProviderLabel["Rainbow"] = "Rainbow";
	ProviderLabel["SafePal"] = "SafePal";
	ProviderLabel["DeFiWallet"] = "DeFi Wallet";
	ProviderLabel["Safeheron"] = "Safeheron";
	ProviderLabel["Talisman"] = "Talisman";
	ProviderLabel["OneKey"] = "OneKey";
	ProviderLabel["Fordefi"] = "Fordefi";
	ProviderLabel["RoninWallet"] = "Ronin Wallet";
	ProviderLabel["Coin98Wallet"] = "Coin98 Wallet";
	ProviderLabel["SubWallet"] = "SubWallet";
	ProviderLabel["Kayros"] = "Kayros";
	ProviderLabel["FoxWallet"] = "FoxWallet";
	ProviderLabel["Lif3Wallet"] = "Lif3 Wallet";
	ProviderLabel["ZodiacPilot"] = "Zodiac Pilot";
	ProviderLabel["StableWallet"] = "StableWallet";
	ProviderLabel["Echooo"] = "Echooo";
	ProviderLabel["Keplr"] = "Keplr";
})(ProviderLabel || (ProviderLabel = {}));
var InjectedNameSpace;
(function(InjectedNameSpace) {
	InjectedNameSpace["Ethereum"] = "ethereum";
	InjectedNameSpace["Binance"] = "BinanceChain";
	InjectedNameSpace["Tally"] = "tally";
	InjectedNameSpace["Web3"] = "web3";
	InjectedNameSpace["Arbitrum"] = "arbitrum";
	InjectedNameSpace["XFI"] = "xfi";
	InjectedNameSpace["Bitget"] = "bitkeep";
	InjectedNameSpace["Avalanche"] = "avalanche";
	InjectedNameSpace["Bitski"] = "Bitski";
	InjectedNameSpace["Enkrypt"] = "enkrypt";
	InjectedNameSpace["Zeal"] = "zeal";
	InjectedNameSpace["Phantom"] = "phantom";
	InjectedNameSpace["OKXWallet"] = "okxwallet";
	InjectedNameSpace["Trust"] = "trustwallet";
	InjectedNameSpace["Frontier"] = "frontier";
	InjectedNameSpace["DeFiConnectProvider"] = "deficonnectProvider";
	InjectedNameSpace["Safeheron"] = "safeheron";
	InjectedNameSpace["Talisman"] = "talismanEth";
	InjectedNameSpace["OneKey"] = "$onekey";
	InjectedNameSpace["RoninWallet"] = "ronin";
	InjectedNameSpace["Coin98Wallet"] = "coin98";
	InjectedNameSpace["SubWallet"] = "SubWallet";
	InjectedNameSpace["Kayros"] = "kayros";
	InjectedNameSpace["FoxWallet"] = "foxwallet";
	InjectedNameSpace["Echooo"] = "echooo";
})(InjectedNameSpace || (InjectedNameSpace = {}));
// node_modules/.pnpm/@web3-onboard+injected-wall_ad3c8430aa0299a553872caeded9c481/node_modules/@web3-onboard/injected-wallets/dist/wallets.js
var UNSUPPORTED_METHOD = null;
function getInjectedInterface(identity, checkOtherProviderFlags) {
	return async () => ({ provider: window.ethereum.providers && Array.isArray(window.ethereum.providers) ? getInterfaceFromProvidersArray(identity, checkOtherProviderFlags) : window.ethereum });
}
function getInterfaceFromProvidersArray(identity, checkOtherProviderFlags) {
	return window.ethereum.providers.find((provider) => {
		return checkOtherProviderFlags ? !!provider[identity] && !otherProviderFlagsExist(identity, provider) : !!provider[identity];
	});
}
function otherProviderFlagsExist(identity, provider) {
	return Object.values(ProviderIdentityFlag).filter((id) => id !== identity && id !== ProviderIdentityFlag.Detected).some((id) => !!provider[id]);
}
var metamask = {
	label: ProviderLabel.MetaMask,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.MetaMask] && !otherProviderFlagsExist(ProviderIdentityFlag.MetaMask, provider),
	getIcon: async () => (await import("../web3-onboard__injected-wallets33.mjs").then((n) => n.metamask_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.MetaMask, true),
	platforms: ["all"],
	externalUrl: ProviderExternalUrl.MetaMask
};
var infinitywallet = {
	label: ProviderLabel.InfinityWallet,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.InfinityWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets26.mjs").then((n) => n.infinitywallet_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.InfinityWallet),
	platforms: ["desktop"]
};
var exodus = {
	label: ProviderLabel.Exodus,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Exodus],
	getIcon: async () => (await import("../web3-onboard__injected-wallets18.mjs").then((n) => n.exodus_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.Exodus),
	platforms: ["all"]
};
var frontier = {
	label: ProviderLabel.Frontier,
	injectedNamespace: InjectedNameSpace.Frontier,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider["ethereum"] && !!provider["ethereum"][ProviderIdentityFlag.Frontier],
	getIcon: async () => (await import("../web3-onboard__injected-wallets22.mjs").then((n) => n.frontier_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.frontier.ethereum) }),
	platforms: ["all"]
};
var brave = {
	label: ProviderLabel.Brave,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.BraveWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets10.mjs").then((n) => n.brave_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.BraveWallet),
	platforms: ["all"]
};
var binance = {
	label: ProviderLabel.Binance,
	injectedNamespace: InjectedNameSpace.Binance,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Binance],
	getIcon: async () => (await import("../web3-onboard__injected-wallets5.mjs").then((n) => n.binance_exports)).default,
	getInterface: async () => {
		let tempBNBProvider = { ...window.BinanceChain };
		window.BinanceChain = tempBNBProvider;
		const addListener = window.BinanceChain.on.bind(window.BinanceChain);
		window.BinanceChain.on = (event, func) => {
			if (event === "chainChanged") addListener(event, (chainId) => {
				func(`0x${parseInt(chainId).toString(16)}`);
			});
			else addListener(event, func);
		};
		const provider = createEIP1193Provider(window.BinanceChain, {
			eth_chainId: ({ baseRequest }) => baseRequest({ method: "eth_chainId" }).then((id) => `0x${parseInt(id).toString(16)}`),
			eth_selectAccounts: UNSUPPORTED_METHOD,
			wallet_switchEthereumChain: UNSUPPORTED_METHOD
		});
		provider.removeListener = (event, func) => {};
		return { provider };
	},
	platforms: ["desktop"],
	externalUrl: ProviderExternalUrl.Binance
};
var coinbase = {
	label: ProviderLabel.Coinbase,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Coinbase] || !!provider && !!provider[ProviderIdentityFlag.CoinbaseExtension],
	getIcon: async () => (await import("../web3-onboard__injected-wallets12.mjs").then((n) => n.coinbase_exports)).default,
	getInterface: async () => {
		const { provider } = await getInjectedInterface(ProviderIdentityFlag.CoinbaseExtension)();
		const addListener = provider.on.bind(provider);
		provider.on = (event, func) => {
			if (event === "chainChanged") addListener(event, (chainId) => {
				func(`0x${parseInt(chainId).toString(16)}`);
			});
			else addListener(event, func);
		};
		return { provider };
	},
	platforms: ["all"],
	externalUrl: ProviderExternalUrl.Coinbase
};
var detected = {
	label: ProviderLabel.Detected,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Detected],
	getIcon: async () => (await import("../web3-onboard__injected-wallets15.mjs").then((n) => n.detected_exports)).default,
	getInterface: async () => ({ provider: window.ethereum }),
	platforms: ["all"]
};
var trust = {
	label: ProviderLabel.Trust,
	injectedNamespace: InjectedNameSpace.Trust,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Trust],
	getIcon: async () => (await import("../web3-onboard__injected-wallets55.mjs").then((n) => n.trust_exports)).default,
	getInterface: async () => {
		const ethereumInjectionExists = window.hasOwnProperty(InjectedNameSpace.Ethereum);
		let provider;
		if (ethereumInjectionExists && window[InjectedNameSpace.Ethereum].isTrust) provider = window[InjectedNameSpace.Ethereum];
		else provider = window[InjectedNameSpace.Trust];
		return { provider };
	},
	platforms: ["all"],
	externalUrl: ProviderExternalUrl.Trust
};
var opera = {
	label: ProviderLabel.Opera,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Opera],
	getIcon: async () => (await import("../web3-onboard__injected-wallets38.mjs").then((n) => n.opera_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum, {
		eth_requestAccounts: async ({ baseRequest }) => baseRequest({ method: "eth_accounts" }),
		eth_selectAccounts: UNSUPPORTED_METHOD
	}) }),
	platforms: ["all"]
};
var status = {
	label: ProviderLabel.Status,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Status],
	getIcon: async () => (await import("../web3-onboard__injected-wallets48.mjs").then((n) => n.status_exports)).default,
	getInterface: async () => {
		return { provider: window.ethereum };
	},
	platforms: ["mobile"]
};
var alphawallet = {
	label: ProviderLabel.AlphaWallet,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.AlphaWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets.mjs").then((n) => n.alphawallet_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum, {
		wallet_switchEthereumChain: UNSUPPORTED_METHOD,
		eth_selectAccounts: UNSUPPORTED_METHOD
	}) }),
	platforms: ["mobile"]
};
var apexwallet = {
	label: ProviderLabel.ApexWallet,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.ApexWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets2.mjs").then((n) => n.apexwallet_exports)).default,
	getInterface: async () => ({ provider: window.ethereum }),
	platforms: [
		"desktop",
		"Chrome",
		"Chromium",
		"Microsoft Edge"
	]
};
var atoken = {
	label: ProviderLabel.AToken,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.AToken],
	getIcon: async () => (await import("../web3-onboard__injected-wallets3.mjs").then((n) => n.atoken_exports)).default,
	getInterface: async () => ({ provider: window.ethereum }),
	platforms: ["mobile"]
};
var bifrostwallet = {
	label: ProviderLabel.BifrostWallet,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.BifrostWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets4.mjs").then((n) => n.bifrostwallet_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.BifrostWallet),
	platforms: ["all"]
};
var bitpie = {
	label: ProviderLabel.Bitpie,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: () => !!window.Bitpie,
	getIcon: async () => (await import("../web3-onboard__injected-wallets7.mjs").then((n) => n.bitpie_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum, {
		wallet_switchEthereumChain: UNSUPPORTED_METHOD,
		eth_selectAccounts: UNSUPPORTED_METHOD
	}) }),
	platforms: ["mobile"]
};
var blockwallet = {
	label: ProviderLabel.BlockWallet,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.BlockWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets9.mjs").then((n) => n.blockwallet_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.BlockWallet),
	platforms: ["desktop"]
};
var frame = {
	label: ProviderLabel.Frame,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Frame],
	getIcon: async () => (await import("../web3-onboard__injected-wallets21.mjs").then((n) => n.frame_exports)).default,
	getInterface: async () => {
		const provider = window.ethereum;
		if (!provider || !provider.connected) throw new Error("Frame App must be open with a hot wallet connected. If not installed first download the Frame App.");
		return { provider };
	},
	platforms: ["desktop"]
};
var huobiwallet = {
	label: ProviderLabel.HuobiWallet,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.HuobiWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets23.mjs").then((n) => n.huobiwallet_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum, {
		wallet_switchEthereumChain: UNSUPPORTED_METHOD,
		eth_selectAccounts: UNSUPPORTED_METHOD
	}) }),
	platforms: ["mobile"]
};
var hyperpay = {
	label: ProviderLabel.HyperPay,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: () => !!window.hiWallet,
	getIcon: async () => (await import("../web3-onboard__injected-wallets24.mjs").then((n) => n.hyperpay_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum, {
		wallet_switchEthereumChain: UNSUPPORTED_METHOD,
		eth_selectAccounts: UNSUPPORTED_METHOD
	}) }),
	platforms: ["mobile"]
};
var imtoken = {
	label: ProviderLabel.ImToken,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.ImToken],
	getIcon: async () => (await import("../web3-onboard__injected-wallets25.mjs").then((n) => n.imtoken_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum, { eth_selectAccounts: UNSUPPORTED_METHOD }) }),
	platforms: ["mobile"]
};
var liquality = {
	label: ProviderLabel.Liquality,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Liquality],
	getIcon: async () => (await import("../web3-onboard__injected-wallets30.mjs").then((n) => n.liquality_exports)).default,
	getInterface: async () => {
		const provider = createEIP1193Provider(window.ethereum, {
			wallet_switchEthereumChain: UNSUPPORTED_METHOD,
			eth_selectAccounts: UNSUPPORTED_METHOD
		});
		provider.removeListener = (event, func) => {};
		return { provider };
	},
	platforms: ["desktop"]
};
var meetone = {
	label: ProviderLabel.MeetOne,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && provider[ProviderIdentityFlag.MeetOne] === "MEETONE",
	getIcon: async () => (await import("../web3-onboard__injected-wallets32.mjs").then((n) => n.meetone_exports)).default,
	getInterface: async () => ({ provider: window.ethereum }),
	platforms: ["mobile"]
};
var mykey = {
	label: ProviderLabel.MyKey,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.MyKey],
	getIcon: async () => (await import("../web3-onboard__injected-wallets34.mjs").then((n) => n.mykey_exports)).default,
	getInterface: async () => ({ provider: window.ethereum }),
	platforms: ["mobile"]
};
var ownbit = {
	label: ProviderLabel.OwnBit,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.OwnBit],
	getIcon: async () => (await import("../web3-onboard__injected-wallets39.mjs").then((n) => n.ownbit_exports)).default,
	getInterface: async () => {
		const provider = createEIP1193Provider(window.ethereum, {
			eth_chainId: ({ baseRequest }) => baseRequest({ method: "eth_chainId" }).then((id) => `0x${parseInt(id).toString(16)}`),
			wallet_switchEthereumChain: UNSUPPORTED_METHOD,
			eth_selectAccounts: UNSUPPORTED_METHOD
		});
		provider.removeListener = (event, listener) => {};
		provider.on = (event, listener) => {};
		return { provider };
	},
	platforms: ["mobile"]
};
var tokenpocket = {
	label: ProviderLabel.TokenPocket,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.TokenPocket] && !provider[ProviderIdentityFlag.TP],
	getIcon: async () => (await import("../web3-onboard__injected-wallets53.mjs").then((n) => n.tokenpocket_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.TokenPocket),
	platforms: ["all"]
};
var tp = {
	label: ProviderLabel.TP,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.TP],
	getIcon: async () => (await import("../web3-onboard__injected-wallets54.mjs").then((n) => n.tp_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum, {
		wallet_switchEthereumChain: UNSUPPORTED_METHOD,
		eth_selectAccounts: UNSUPPORTED_METHOD
	}) }),
	platforms: ["mobile"]
};
var xdefi = {
	label: ProviderLabel.XDEFI,
	injectedNamespace: InjectedNameSpace.XFI,
	checkProviderIdentity: ({ provider }) => provider && provider.ethereum && provider.ethereum[ProviderIdentityFlag.XDEFI],
	getIcon: async () => (await import("../web3-onboard__injected-wallets56.mjs").then((n) => n.xdefi_exports)).default,
	getInterface: async () => ({ provider: window.xfi && window.xfi.ethereum }),
	platforms: ["all"],
	externalUrl: ProviderExternalUrl.XDEFI
};
var oneInch = {
	label: ProviderLabel.OneInch,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.OneInch],
	getIcon: async () => (await import("../web3-onboard__injected-wallets36.mjs").then((n) => n.oneInch_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum) }),
	platforms: ["mobile"]
};
var tokenary = {
	label: ProviderLabel.Tokenary,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Tokenary],
	getIcon: async () => (await import("../web3-onboard__injected-wallets52.mjs").then((n) => n.tokenary_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum) }),
	platforms: ["all"]
};
var tally = {
	label: ProviderLabel.Tally,
	injectedNamespace: InjectedNameSpace.Tally,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Tally],
	getIcon: async () => (await import("../web3-onboard__injected-wallets51.mjs").then((n) => n.tallywallet_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.tally) }),
	platforms: ["desktop"]
};
var zeal = {
	label: ProviderLabel.Zeal,
	injectedNamespace: InjectedNameSpace.Zeal,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Zeal],
	getIcon: async () => (await import("../web3-onboard__injected-wallets57.mjs").then((n) => n.zeal_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.zeal) }),
	platforms: ["desktop"]
};
var rabby = {
	label: ProviderLabel.Rabby,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Rabby],
	getIcon: async () => (await import("../web3-onboard__injected-wallets41.mjs").then((n) => n.rabby_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum) }),
	platforms: ["desktop", "mobile"]
};
var mathwallet = {
	label: ProviderLabel.MathWallet,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.MathWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets31.mjs").then((n) => n.mathwallet_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.MathWallet),
	platforms: ["all"]
};
var bitget = {
	label: ProviderLabel.Bitget,
	injectedNamespace: InjectedNameSpace.Bitget,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider["ethereum"] && !!provider["ethereum"][ProviderIdentityFlag.Bitget],
	getIcon: async () => (await import("../web3-onboard__injected-wallets6.mjs").then((n) => n.bitget_exports)).default,
	getInterface: async () => ({ provider: window.bitkeep && window.bitkeep.ethereum }),
	platforms: ["all"],
	externalUrl: ProviderExternalUrl.Bitget
};
var sequence = {
	label: ProviderLabel.Sequence,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Sequence],
	getIcon: async () => (await import("../web3-onboard__injected-wallets46.mjs").then((n) => n.sequence_exports)).default,
	getInterface: async () => ({ provider: window.ethereum }),
	platforms: ["all"]
};
var core = {
	label: ProviderLabel.Core,
	injectedNamespace: InjectedNameSpace.Avalanche,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Core],
	getIcon: async () => (await import("../web3-onboard__injected-wallets13.mjs").then((n) => n.core_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.Core),
	platforms: [
		"desktop",
		"Chrome",
		"Chromium",
		"Microsoft Edge"
	]
};
var bitski = {
	label: ProviderLabel.Bitski,
	injectedNamespace: InjectedNameSpace.Bitski,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider.getProvider && !!provider.getProvider().isBitski,
	getIcon: async () => (await import("../web3-onboard__injected-wallets8.mjs").then((n) => n.bitski_exports)).default,
	getInterface: async () => ({ provider: window.Bitski && window.Bitski.getProvider && window.Bitski.getProvider() }),
	platforms: ["all"]
};
var zerion = {
	label: ProviderLabel.Zerion,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Zerion],
	getIcon: async () => (await import("../web3-onboard__injected-wallets58.mjs").then((n) => n.zerion_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum) }),
	platforms: ["all"]
};
var enkrypt = {
	label: ProviderLabel.Enkrypt,
	injectedNamespace: InjectedNameSpace.Enkrypt,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider.providers && !!provider.providers.ethereum,
	getIcon: async () => (await import("../web3-onboard__injected-wallets17.mjs").then((n) => n.enkrypt_exports)).default,
	getInterface: async () => {
		const addListener = window.enkrypt.providers.ethereum.on.bind(window.enkrypt.providers.ethereum);
		window.enkrypt.providers.ethereum.on = (event, func) => {
			if (event === "chainChanged") addListener(event, (chainId) => {
				func(`0x${parseInt(chainId).toString(16)}`);
			});
			else addListener(event, func);
		};
		const provider = createEIP1193Provider(window.enkrypt.providers.ethereum, { eth_chainId: ({ baseRequest }) => baseRequest({ method: "eth_chainId" }).then((id) => `0x${parseInt(id).toString(16)}`) });
		provider.removeListener = (event, func) => {};
		return { provider };
	},
	platforms: ["all"]
};
var phantom = {
	label: ProviderLabel.Phantom,
	injectedNamespace: InjectedNameSpace.Phantom,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider["ethereum"] && !!provider["ethereum"][ProviderIdentityFlag.Phantom],
	getIcon: async () => (await import("../web3-onboard__injected-wallets40.mjs").then((n) => n.phantom_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.phantom.ethereum) }),
	platforms: ["all"],
	externalUrl: ProviderExternalUrl.Phantom
};
var safepal = {
	label: ProviderLabel.SafePal,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.SafePal],
	getIcon: async () => (await import("../web3-onboard__injected-wallets45.mjs").then((n) => n.safepal_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum) }),
	platforms: ["all"]
};
var rainbow = {
	label: ProviderLabel.Rainbow,
	injectedNamespace: InjectedNameSpace.Ethereum,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Rainbow],
	getIcon: async () => (await import("../web3-onboard__injected-wallets42.mjs").then((n) => n.rainbow_exports)).default,
	getInterface: getInjectedInterface(ProviderIdentityFlag.Rainbow),
	platforms: ["all"]
};
var okxwallet = {
	label: ProviderLabel.OKXWallet,
	injectedNamespace: InjectedNameSpace.OKXWallet,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.OKXWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets35.mjs").then((n) => n.okxwallet_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.okxwallet) }),
	platforms: ["all"],
	externalUrl: ProviderExternalUrl.OKXWallet
};
var defiwallet = {
	label: ProviderLabel.DeFiWallet,
	injectedNamespace: InjectedNameSpace.DeFiConnectProvider,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.DeFiWallet],
	getIcon: async () => (await import("../web3-onboard__injected-wallets14.mjs").then((n) => n.defiwallet_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.deficonnectProvider) }),
	platforms: ["all"]
};
var safeheron = {
	label: ProviderLabel.Safeheron,
	injectedNamespace: InjectedNameSpace.Safeheron,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Safeheron],
	getIcon: async () => (await import("../web3-onboard__injected-wallets44.mjs").then((n) => n.safeheron_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.safeheron) }),
	platforms: [
		"desktop",
		"Chrome",
		"Chromium",
		"Microsoft Edge"
	]
};
var talisman = {
	label: ProviderLabel.Talisman,
	injectedNamespace: InjectedNameSpace.Talisman,
	checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Talisman],
	getIcon: async () => (await import("../web3-onboard__injected-wallets50.mjs").then((n) => n.talisman_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.talismanEth) }),
	platforms: ["desktop"],
	externalUrl: ProviderExternalUrl.Talisman
};
var ronin = {
	label: ProviderLabel.RoninWallet,
	injectedNamespace: InjectedNameSpace.RoninWallet,
	checkProviderIdentity: ({ provider }) => !!provider,
	getIcon: async () => (await import("../web3-onboard__injected-wallets43.mjs").then((n) => n.roninwallet_exports)).default,
	getInterface: async () => ({ provider: createEIP1193Provider(window.ronin.provider) }),
	platforms: ["all"],
	externalUrl: ProviderExternalUrl.RoninWallet
};
var wallets$1 = [
	zeal,
	exodus,
	frontier,
	metamask,
	bifrostwallet,
	binance,
	coinbase,
	detected,
	trust,
	opera,
	status,
	alphawallet,
	apexwallet,
	atoken,
	bitget,
	bitpie,
	blockwallet,
	brave,
	frame,
	huobiwallet,
	hyperpay,
	imtoken,
	liquality,
	meetone,
	mykey,
	ownbit,
	tokenpocket,
	tp,
	xdefi,
	oneInch,
	tokenary,
	tally,
	rabby,
	mathwallet,
	sequence,
	core,
	bitski,
	enkrypt,
	phantom,
	okxwallet,
	zerion,
	rainbow,
	safepal,
	defiwallet,
	infinitywallet,
	safeheron,
	talisman,
	{
		label: ProviderLabel.OneKey,
		injectedNamespace: InjectedNameSpace.OneKey,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider.ethereum && !!provider.ethereum[ProviderIdentityFlag.OneKey],
		getIcon: async () => (await import("../web3-onboard__injected-wallets37.mjs").then((n) => n.onekey_exports)).default,
		getInterface: async () => ({ provider: createEIP1193Provider(window.$onekey.ethereum) }),
		platforms: ["all"],
		externalUrl: ProviderExternalUrl.OneKey
	},
	{
		label: ProviderLabel.Fordefi,
		injectedNamespace: InjectedNameSpace.Ethereum,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Fordefi],
		getIcon: async () => (await import("../web3-onboard__injected-wallets19.mjs").then((n) => n.fordefi_exports)).default,
		getInterface: getInjectedInterface(ProviderIdentityFlag.Fordefi, true),
		platforms: ["desktop"]
	},
	ronin,
	{
		label: ProviderLabel.Coin98Wallet,
		injectedNamespace: InjectedNameSpace.Ethereum,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Coin98Wallet],
		getIcon: async () => (await import("../web3-onboard__injected-wallets11.mjs").then((n) => n.coin98wallet_exports)).default,
		getInterface: async () => {
			const ethereumInjectionExists = window.hasOwnProperty(InjectedNameSpace.Ethereum);
			let provider;
			if (ethereumInjectionExists && window[InjectedNameSpace.Ethereum].isCoin98) provider = window[InjectedNameSpace.Ethereum];
			else provider = window[InjectedNameSpace.Coin98Wallet].provider;
			return { provider };
		},
		platforms: ["all"],
		externalUrl: ProviderExternalUrl.Coin98Wallet
	},
	{
		label: ProviderLabel.SubWallet,
		injectedNamespace: InjectedNameSpace.SubWallet,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.SubWallet],
		getIcon: async () => (await import("../web3-onboard__injected-wallets49.mjs").then((n) => n.subwallet_exports)).default,
		getInterface: async () => ({ provider: createEIP1193Provider(window.SubWallet) }),
		platforms: ["all"],
		externalUrl: ProviderExternalUrl.SubWallet
	},
	{
		label: ProviderLabel.Kayros,
		injectedNamespace: InjectedNameSpace.Kayros,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Kayros],
		getIcon: async () => (await import("../web3-onboard__injected-wallets27.mjs").then((n) => n.kayros_exports)).default,
		getInterface: async () => ({ provider: createEIP1193Provider(window.kayros) }),
		platforms: ["desktop"]
	},
	{
		label: ProviderLabel.FoxWallet,
		injectedNamespace: InjectedNameSpace.FoxWallet,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.FoxWallet],
		getIcon: async () => (await import("../web3-onboard__injected-wallets20.mjs").then((n) => n.foxwallet_exports)).default,
		getInterface: async () => ({ provider: createEIP1193Provider(window.foxwallet) }),
		platforms: ["mobile"]
	},
	{
		label: ProviderLabel.Lif3Wallet,
		injectedNamespace: InjectedNameSpace.Ethereum,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Lif3Wallet],
		getIcon: async () => (await import("../web3-onboard__injected-wallets29.mjs").then((n) => n.lif3wallet_exports)).default,
		getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum, {
			wallet_switchEthereumChain: UNSUPPORTED_METHOD,
			eth_selectAccounts: UNSUPPORTED_METHOD
		}) }),
		platforms: ["mobile"]
	},
	{
		label: ProviderLabel.ZodiacPilot,
		injectedNamespace: InjectedNameSpace.Ethereum,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.ZodiacPilot],
		getIcon: async () => (await import("../web3-onboard__injected-wallets59.mjs").then((n) => n.zodiacpilot_exports)).default,
		getInterface: async () => ({ provider: createEIP1193Provider(window.ethereum) }),
		platforms: ["desktop"],
		externalUrl: ProviderExternalUrl.ZodiacPilot
	},
	{
		label: ProviderLabel.StableWallet,
		injectedNamespace: InjectedNameSpace.Ethereum,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.StableWallet],
		getIcon: async () => (await import("../web3-onboard__injected-wallets47.mjs").then((n) => n.stablewallet_exports)).default,
		getInterface: getInjectedInterface(ProviderIdentityFlag.StableWallet),
		platforms: ["mobile"]
	},
	{
		label: ProviderLabel.Echooo,
		injectedNamespace: InjectedNameSpace.Ethereum,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Echooo],
		getIcon: async () => (await import("../web3-onboard__injected-wallets16.mjs").then((n) => n.echooo_exports)).default,
		getInterface: getInjectedInterface(ProviderIdentityFlag.Echooo),
		platforms: ["all"],
		externalUrl: ProviderExternalUrl.Echooo
	},
	{
		label: ProviderLabel.Keplr,
		injectedNamespace: InjectedNameSpace.Ethereum,
		checkProviderIdentity: ({ provider }) => !!provider && !!provider[ProviderIdentityFlag.Keplr],
		getIcon: async () => (await import("../web3-onboard__injected-wallets28.mjs").then((n) => n.keplr_exports)).default,
		getInterface: getInjectedInterface(ProviderIdentityFlag.Keplr),
		platforms: ["all"],
		externalUrl: ProviderExternalUrl.Keplr
	}
];
// node_modules/.pnpm/@web3-onboard+injected-wall_ad3c8430aa0299a553872caeded9c481/node_modules/@web3-onboard/injected-wallets/dist/validation.js
var import_lib = /* @__PURE__ */ __toESM(require_lib(), 1);
var walletModule = import_lib.default.object({
	label: import_lib.default.string().required(),
	getIcon: import_lib.default.function().arity(0).required(),
	getInterface: import_lib.default.function().maxArity(1).required(),
	injectedNamespace: import_lib.default.string().required(),
	checkProviderIdentity: import_lib.default.function().arity(1).required(),
	platforms: import_lib.default.array().items(import_lib.default.string()),
	externalUrl: import_lib.default.string()
});
var wallets = import_lib.default.array().items(walletModule);
var filter = import_lib.default.object().pattern(/\w+/, import_lib.default.any().allow(import_lib.default.boolean(), import_lib.default.array().items(import_lib.default.string())));
var walletOptions = import_lib.default.object({
	custom: wallets,
	filter,
	displayUnavailable: [import_lib.default.boolean(), import_lib.default.array().items(import_lib.default.string())],
	walletUnavailableMessage: import_lib.default.function(),
	sort: import_lib.default.function(),
	externalUrl: import_lib.default.string(),
	disable6963Support: import_lib.default.boolean()
});
var validateWalletOptions = (data) => validate(walletOptions, data);
var eip6963ProviderInfo = import_lib.default.object({
	uuid: import_lib.default.string().required(),
	name: import_lib.default.string().required(),
	icon: import_lib.default.string().required(),
	rdns: import_lib.default.string().required()
});
var eip6963ProviderDetail = import_lib.default.object({
	info: eip6963ProviderInfo.required(),
	provider: import_lib.default.object().required()
});
var validateEIP6963ProviderDetail = (data) => validate(eip6963ProviderDetail, data);
// node_modules/.pnpm/@web3-onboard+injected-wall_ad3c8430aa0299a553872caeded9c481/node_modules/@web3-onboard/injected-wallets/dist/helpers.js
var defaultWalletUnavailableMsg = ({ label, externalUrl }) => externalUrl ? `Please <a href="${externalUrl}" target="_blank">install or switch to</a> ${label} to continue` : `Please install or enable ${label} to continue`;
var isWalletAvailable = (provider, checkProviderIdentity, device) => {
	if (!provider) return false;
	if (checkProviderIdentity({
		provider,
		device
	})) return true;
	return Array.isArray(provider.providers) && !!provider.providers?.some((provider) => checkProviderIdentity({
		provider,
		device
	}));
};
function containsExecutableJavaScript(svgString) {
	if (!svgString) return false;
	const scriptTagRegex = /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi;
	const eventHandlerRegex = /\bon[a-z]+\s*=\s*["']?(?:javascript:)?/gi;
	const hrefJavaScriptRegex = /\b(href|xlink:href)\s*=\s*["']?javascript:/gi;
	if (scriptTagRegex.test(svgString)) return true;
	if (eventHandlerRegex.test(svgString)) return true;
	if (hrefJavaScriptRegex.test(svgString)) return true;
	return false;
}
// node_modules/.pnpm/@web3-onboard+injected-wall_ad3c8430aa0299a553872caeded9c481/node_modules/@web3-onboard/injected-wallets/dist/index.js
var dist_exports = /* @__PURE__ */ __exportAll({
	ProviderIdentityFlag: () => ProviderIdentityFlag,
	ProviderLabel: () => ProviderLabel,
	default: () => injected
});
var providers6963 = [];
function checkFor6963Providers() {
	window.addEventListener("eip6963:announceProvider", (event) => {
		const eipEvent = event;
		const { detail } = eipEvent;
		if (!detail) return;
		if (eipEvent) {
			const result = validateEIP6963ProviderDetail(detail);
			if (result && result.error) throw result.error;
		}
		const { info, provider } = detail;
		const { name, icon } = info;
		if (containsExecutableJavaScript(icon)) {
			console.error(`The icon for injected wallet: ${name} contains executable JavaScript and has been blocked.`);
			return;
		}
		providers6963.push({
			label: name,
			getIcon: async () => icon,
			getInterface: async () => ({ provider }),
			platforms: ["all"],
			eip6963Provider: provider,
			checkProviderIdentity: ({ provider }) => !!provider
		});
	});
	window.dispatchEvent(new CustomEvent("eip6963:requestProvider"));
}
function injected(options) {
	if (typeof window === "undefined") return () => null;
	if (options) {
		const result = validateWalletOptions(options);
		if (result && result.error) throw result.error;
	}
	!options?.disable6963Support && checkFor6963Providers();
	return (helpers) => {
		const { device } = helpers;
		const { custom = [], filter = {}, displayUnavailable, sort, walletUnavailableMessage } = options || {};
		const wallets = (0, import_lodash_uniqby.default)([
			...custom,
			...providers6963,
			...wallets$1
		], ({ label }) => label).reduce((acc, wallet) => {
			const { label, platforms, injectedNamespace, checkProviderIdentity, eip6963Provider } = wallet;
			const walletFilters = filter[label];
			const filteredWallet = walletFilters === false;
			const walletAvailable = isWalletAvailable(eip6963Provider || window[injectedNamespace], checkProviderIdentity, device);
			let excludedDevice = false;
			if (Array.isArray(walletFilters) && (walletFilters.includes(device.type) || device.os && walletFilters.includes(device.os.name))) excludedDevice = true;
			if (walletFilters === "unavailable" && !walletAvailable) excludedDevice = true;
			const invalidPlatform = !platforms.includes("all") && device.type !== null && !platforms.includes(device.type) && !platforms.includes(device.os.name);
			if (!filteredWallet && !excludedDevice && !invalidPlatform && (walletAvailable || displayUnavailable === true || Array.isArray(displayUnavailable) && displayUnavailable.length && displayUnavailable.includes(wallet.label))) acc.push((displayUnavailable === true || Array.isArray(displayUnavailable) && displayUnavailable.length && displayUnavailable.includes(wallet.label)) && !walletAvailable ? {
				...wallet,
				getInterface: async () => {
					throw new Error(walletUnavailableMessage ? walletUnavailableMessage(wallet) : defaultWalletUnavailableMsg(wallet));
				}
			} : wallet);
			return acc;
		}, []);
		if (wallets.length) {
			const moreThanOneWallet = wallets.length > 1;
			const formattedWallets = wallets.filter((wallet) => {
				const { label } = wallet;
				return !(label === ProviderLabel.Detected && moreThanOneWallet);
			}).map(({ label, getIcon, getInterface }) => ({
				label,
				getIcon,
				getInterface
			})).sort((a, b) => a.label < b.label ? -1 : a.label > b.label ? 1 : 0);
			return sort ? sort(formattedWallets) : formattedWallets;
		}
		return [];
	};
}
export { dist_exports };
