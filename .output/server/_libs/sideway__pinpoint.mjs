import { __commonJSMin } from "../_runtime.mjs";
// node_modules/.pnpm/@sideway+pinpoint@2.0.0/node_modules/@sideway/pinpoint/lib/index.js
var require_lib = /* @__PURE__ */ __commonJSMin(((exports) => {
	exports.location = function(depth = 0) {
		const orig = Error.prepareStackTrace;
		Error.prepareStackTrace = (ignore, stack) => stack;
		const capture = {};
		Error.captureStackTrace(capture, this);
		const line = capture.stack[depth + 1];
		Error.prepareStackTrace = orig;
		return {
			filename: line.getFileName(),
			line: line.getLineNumber()
		};
	};
}));
export { require_lib };
