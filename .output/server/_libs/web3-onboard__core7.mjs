import { __exportAll } from "../_runtime.mjs";
import { require_lib } from "./joi+web3-onboard__common.mjs";
import { init, require_eventemitter3, require_lodash_merge, require_lodash_partition } from "./@web3-onboard/core+[...].mjs";
// node_modules/.pnpm/@web3-onboard+core@2.24.1_typescript@6.0.3_zod@4.6.7/node_modules/@web3-onboard/core/dist/index.js
var dist_exports = /* @__PURE__ */ __exportAll({ default: () => init });
require_lib();
require_lodash_partition();
require_lodash_merge();
require_eventemitter3();
export { dist_exports };
