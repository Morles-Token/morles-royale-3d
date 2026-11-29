import { __exportAll } from "../_runtime.mjs";
import { BaseError, FeeCapTooHighError, Hash, InvalidAddressError, InvalidChainIdError, InvalidLegacyVError, InvalidSerializableTransactionError, InvalidStorageKeySizeError, TipAboveFeeCapError, bytesToHex, concatHex, createCursor, createView, defineFormatter, defineTransactionRequest, exists, hexToBigInt, hexToBytes, hexToNumber, isAddress, isHex, output, pad, rotr, size, slice, toBytes, toBytes$1, toHex, trim, wrapConstructor } from "./web3-onboard__core3.mjs";
// node_modules/.pnpm/@web3-onboard+core@2.24.1_typescript@6.0.3_zod@4.6.7/node_modules/@web3-onboard/core/dist/index-40a497ea.js
var index_40a497ea_exports = /* @__PURE__ */ __exportAll({
	mainnet: () => mainnet,
	sepolia: () => sepolia
});
function defineChain(chain) {
	return {
		formatters: void 0,
		fees: void 0,
		serializers: void 0,
		...chain
	};
}
/**
* Predeploy contracts for OP Stack.
* @see https://github.com/ethereum-optimism/optimism/blob/develop/specs/predeploys.md
*/
var contracts = {
	gasPriceOracle: { address: "0x420000000000000000000000000000000000000F" },
	l1Block: { address: "0x4200000000000000000000000000000000000015" },
	l2CrossDomainMessenger: { address: "0x4200000000000000000000000000000000000007" },
	l2Erc721Bridge: { address: "0x4200000000000000000000000000000000000014" },
	l2StandardBridge: { address: "0x4200000000000000000000000000000000000010" },
	l2ToL1MessagePasser: { address: "0x4200000000000000000000000000000000000016" }
};
var transactionType = {
	"0x0": "legacy",
	"0x1": "eip2930",
	"0x2": "eip1559",
	"0x3": "eip4844"
};
function formatTransaction(transaction) {
	const transaction_ = {
		...transaction,
		blockHash: transaction.blockHash ? transaction.blockHash : null,
		blockNumber: transaction.blockNumber ? BigInt(transaction.blockNumber) : null,
		chainId: transaction.chainId ? hexToNumber(transaction.chainId) : void 0,
		gas: transaction.gas ? BigInt(transaction.gas) : void 0,
		gasPrice: transaction.gasPrice ? BigInt(transaction.gasPrice) : void 0,
		maxFeePerBlobGas: transaction.maxFeePerBlobGas ? BigInt(transaction.maxFeePerBlobGas) : void 0,
		maxFeePerGas: transaction.maxFeePerGas ? BigInt(transaction.maxFeePerGas) : void 0,
		maxPriorityFeePerGas: transaction.maxPriorityFeePerGas ? BigInt(transaction.maxPriorityFeePerGas) : void 0,
		nonce: transaction.nonce ? hexToNumber(transaction.nonce) : void 0,
		to: transaction.to ? transaction.to : null,
		transactionIndex: transaction.transactionIndex ? Number(transaction.transactionIndex) : null,
		type: transaction.type ? transactionType[transaction.type] : void 0,
		typeHex: transaction.type ? transaction.type : void 0,
		value: transaction.value ? BigInt(transaction.value) : void 0,
		v: transaction.v ? BigInt(transaction.v) : void 0
	};
	transaction_.yParity = (() => {
		if (transaction.yParity) return Number(transaction.yParity);
		if (typeof transaction_.v === "bigint") {
			if (transaction_.v === 0n || transaction_.v === 27n) return 0;
			if (transaction_.v === 1n || transaction_.v === 28n) return 1;
			if (transaction_.v >= 35n) return transaction_.v % 2n === 0n ? 1 : 0;
		}
	})();
	if (transaction_.type === "legacy") {
		delete transaction_.accessList;
		delete transaction_.maxFeePerBlobGas;
		delete transaction_.maxFeePerGas;
		delete transaction_.maxPriorityFeePerGas;
		delete transaction_.yParity;
	}
	if (transaction_.type === "eip2930") {
		delete transaction_.maxFeePerBlobGas;
		delete transaction_.maxFeePerGas;
		delete transaction_.maxPriorityFeePerGas;
	}
	if (transaction_.type === "eip1559") delete transaction_.maxFeePerBlobGas;
	return transaction_;
}
var defineTransaction = /*#__PURE__*/ defineFormatter("transaction", formatTransaction);
function formatBlock(block) {
	const transactions = block.transactions?.map((transaction) => {
		if (typeof transaction === "string") return transaction;
		return formatTransaction(transaction);
	});
	return {
		...block,
		baseFeePerGas: block.baseFeePerGas ? BigInt(block.baseFeePerGas) : null,
		blobGasUsed: block.blobGasUsed ? BigInt(block.blobGasUsed) : void 0,
		difficulty: block.difficulty ? BigInt(block.difficulty) : void 0,
		excessBlobGas: block.excessBlobGas ? BigInt(block.excessBlobGas) : void 0,
		gasLimit: block.gasLimit ? BigInt(block.gasLimit) : void 0,
		gasUsed: block.gasUsed ? BigInt(block.gasUsed) : void 0,
		hash: block.hash ? block.hash : null,
		logsBloom: block.logsBloom ? block.logsBloom : null,
		nonce: block.nonce ? block.nonce : null,
		number: block.number ? BigInt(block.number) : null,
		size: block.size ? BigInt(block.size) : void 0,
		timestamp: block.timestamp ? BigInt(block.timestamp) : void 0,
		transactions,
		totalDifficulty: block.totalDifficulty ? BigInt(block.totalDifficulty) : null
	};
}
var defineBlock = /*#__PURE__*/ defineFormatter("block", formatBlock);
function formatLog(log, { args, eventName } = {}) {
	return {
		...log,
		blockHash: log.blockHash ? log.blockHash : null,
		blockNumber: log.blockNumber ? BigInt(log.blockNumber) : null,
		logIndex: log.logIndex ? Number(log.logIndex) : null,
		transactionHash: log.transactionHash ? log.transactionHash : null,
		transactionIndex: log.transactionIndex ? Number(log.transactionIndex) : null,
		...eventName ? {
			args,
			eventName
		} : {}
	};
}
var receiptStatuses = {
	"0x0": "reverted",
	"0x1": "success"
};
function formatTransactionReceipt(transactionReceipt) {
	const receipt = {
		...transactionReceipt,
		blockNumber: transactionReceipt.blockNumber ? BigInt(transactionReceipt.blockNumber) : null,
		contractAddress: transactionReceipt.contractAddress ? transactionReceipt.contractAddress : null,
		cumulativeGasUsed: transactionReceipt.cumulativeGasUsed ? BigInt(transactionReceipt.cumulativeGasUsed) : null,
		effectiveGasPrice: transactionReceipt.effectiveGasPrice ? BigInt(transactionReceipt.effectiveGasPrice) : null,
		gasUsed: transactionReceipt.gasUsed ? BigInt(transactionReceipt.gasUsed) : null,
		logs: transactionReceipt.logs ? transactionReceipt.logs.map((log) => formatLog(log)) : null,
		to: transactionReceipt.to ? transactionReceipt.to : null,
		transactionIndex: transactionReceipt.transactionIndex ? hexToNumber(transactionReceipt.transactionIndex) : null,
		status: transactionReceipt.status ? receiptStatuses[transactionReceipt.status] : null,
		type: transactionReceipt.type ? transactionType[transactionReceipt.type] || transactionReceipt.type : null
	};
	if (transactionReceipt.blobGasPrice) receipt.blobGasPrice = BigInt(transactionReceipt.blobGasPrice);
	if (transactionReceipt.blobGasUsed) receipt.blobGasUsed = BigInt(transactionReceipt.blobGasUsed);
	return receipt;
}
var defineTransactionReceipt = /*#__PURE__*/ defineFormatter("transactionReceipt", formatTransactionReceipt);
var formatters$2 = {
	block: /*#__PURE__*/ defineBlock({ format(args) {
		return {
			transactions: args.transactions?.map((transaction) => {
				if (typeof transaction === "string") return transaction;
				const formatted = formatTransaction(transaction);
				if (formatted.typeHex === "0x7e") {
					formatted.isSystemTx = transaction.isSystemTx;
					formatted.mint = transaction.mint ? hexToBigInt(transaction.mint) : void 0;
					formatted.sourceHash = transaction.sourceHash;
					formatted.type = "deposit";
				}
				return formatted;
			}),
			stateRoot: args.stateRoot
		};
	} }),
	transaction: /*#__PURE__*/ defineTransaction({ format(args) {
		const transaction = {};
		if (args.type === "0x7e") {
			transaction.isSystemTx = args.isSystemTx;
			transaction.mint = args.mint ? hexToBigInt(args.mint) : void 0;
			transaction.sourceHash = args.sourceHash;
			transaction.type = "deposit";
		}
		return transaction;
	} }),
	transactionReceipt: /*#__PURE__*/ defineTransactionReceipt({ format(args) {
		return {
			l1GasPrice: args.l1GasPrice ? hexToBigInt(args.l1GasPrice) : null,
			l1GasUsed: args.l1GasUsed ? hexToBigInt(args.l1GasUsed) : null,
			l1Fee: args.l1Fee ? hexToBigInt(args.l1Fee) : null,
			l1FeeScalar: args.l1FeeScalar ? Number(args.l1FeeScalar) : null
		};
	} })
};
function toRlp(bytes, to = "hex") {
	const encodable = getEncodable(bytes);
	const cursor = createCursor(new Uint8Array(encodable.length));
	encodable.encode(cursor);
	if (to === "hex") return bytesToHex(cursor.bytes);
	return cursor.bytes;
}
function getEncodable(bytes) {
	if (Array.isArray(bytes)) return getEncodableList(bytes.map((x) => getEncodable(x)));
	return getEncodableBytes(bytes);
}
function getEncodableList(list) {
	const bodyLength = list.reduce((acc, x) => acc + x.length, 0);
	const sizeOfBodyLength = getSizeOfLength(bodyLength);
	return {
		length: (() => {
			if (bodyLength <= 55) return 1 + bodyLength;
			return 1 + sizeOfBodyLength + bodyLength;
		})(),
		encode(cursor) {
			if (bodyLength <= 55) cursor.pushByte(192 + bodyLength);
			else {
				cursor.pushByte(247 + sizeOfBodyLength);
				if (sizeOfBodyLength === 1) cursor.pushUint8(bodyLength);
				else if (sizeOfBodyLength === 2) cursor.pushUint16(bodyLength);
				else if (sizeOfBodyLength === 3) cursor.pushUint24(bodyLength);
				else cursor.pushUint32(bodyLength);
			}
			for (const { encode } of list) encode(cursor);
		}
	};
}
function getEncodableBytes(bytesOrHex) {
	const bytes = typeof bytesOrHex === "string" ? hexToBytes(bytesOrHex) : bytesOrHex;
	const sizeOfBytesLength = getSizeOfLength(bytes.length);
	return {
		length: (() => {
			if (bytes.length === 1 && bytes[0] < 128) return 1;
			if (bytes.length <= 55) return 1 + bytes.length;
			return 1 + sizeOfBytesLength + bytes.length;
		})(),
		encode(cursor) {
			if (bytes.length === 1 && bytes[0] < 128) cursor.pushBytes(bytes);
			else if (bytes.length <= 55) {
				cursor.pushByte(128 + bytes.length);
				cursor.pushBytes(bytes);
			} else {
				cursor.pushByte(183 + sizeOfBytesLength);
				if (sizeOfBytesLength === 1) cursor.pushUint8(bytes.length);
				else if (sizeOfBytesLength === 2) cursor.pushUint16(bytes.length);
				else if (sizeOfBytesLength === 3) cursor.pushUint24(bytes.length);
				else cursor.pushUint32(bytes.length);
				cursor.pushBytes(bytes);
			}
		}
	};
}
function getSizeOfLength(length) {
	if (length < 256) return 1;
	if (length < 2 ** 16) return 2;
	if (length < 2 ** 24) return 3;
	if (length < 2 ** 32) return 4;
	throw new BaseError("Length is too large.");
}
/**
* Compute commitments from a list of blobs.
*
* @example
* ```ts
* import { blobsToCommitments, toBlobs } from 'viem'
* import { kzg } from './kzg'
*
* const blobs = toBlobs({ data: '0x1234' })
* const commitments = blobsToCommitments({ blobs, kzg })
* ```
*/
function blobsToCommitments(parameters) {
	const { kzg } = parameters;
	const to = parameters.to ?? (typeof parameters.blobs[0] === "string" ? "hex" : "bytes");
	const blobs = typeof parameters.blobs[0] === "string" ? parameters.blobs.map((x) => hexToBytes(x)) : parameters.blobs;
	const commitments = [];
	for (const blob of blobs) commitments.push(Uint8Array.from(kzg.blobToKzgCommitment(blob)));
	return to === "bytes" ? commitments : commitments.map((x) => bytesToHex(x));
}
/**
* Compute the proofs for a list of blobs and their commitments.
*
* @example
* ```ts
* import {
*   blobsToCommitments,
*   toBlobs
* } from 'viem'
* import { kzg } from './kzg'
*
* const blobs = toBlobs({ data: '0x1234' })
* const commitments = blobsToCommitments({ blobs, kzg })
* const proofs = blobsToProofs({ blobs, commitments, kzg })
* ```
*/
function blobsToProofs(parameters) {
	const { kzg } = parameters;
	const to = parameters.to ?? (typeof parameters.blobs[0] === "string" ? "hex" : "bytes");
	const blobs = typeof parameters.blobs[0] === "string" ? parameters.blobs.map((x) => hexToBytes(x)) : parameters.blobs;
	const commitments = typeof parameters.commitments[0] === "string" ? parameters.commitments.map((x) => hexToBytes(x)) : parameters.commitments;
	const proofs = [];
	for (let i = 0; i < blobs.length; i++) {
		const blob = blobs[i];
		const commitment = commitments[i];
		proofs.push(Uint8Array.from(kzg.computeBlobKzgProof(blob, commitment)));
	}
	return to === "bytes" ? proofs : proofs.map((x) => bytesToHex(x));
}
function setBigUint64(view, byteOffset, value, isLE) {
	if (typeof view.setBigUint64 === "function") return view.setBigUint64(byteOffset, value, isLE);
	const _32n = BigInt(32);
	const _u32_max = BigInt(4294967295);
	const wh = Number(value >> _32n & _u32_max);
	const wl = Number(value & _u32_max);
	const h = isLE ? 4 : 0;
	const l = isLE ? 0 : 4;
	view.setUint32(byteOffset + h, wh, isLE);
	view.setUint32(byteOffset + l, wl, isLE);
}
var SHA2 = class extends Hash {
	constructor(blockLen, outputLen, padOffset, isLE) {
		super();
		this.blockLen = blockLen;
		this.outputLen = outputLen;
		this.padOffset = padOffset;
		this.isLE = isLE;
		this.finished = false;
		this.length = 0;
		this.pos = 0;
		this.destroyed = false;
		this.buffer = new Uint8Array(blockLen);
		this.view = createView(this.buffer);
	}
	update(data) {
		exists(this);
		const { view, buffer, blockLen } = this;
		data = toBytes(data);
		const len = data.length;
		for (let pos = 0; pos < len;) {
			const take = Math.min(blockLen - this.pos, len - pos);
			if (take === blockLen) {
				const dataView = createView(data);
				for (; blockLen <= len - pos; pos += blockLen) this.process(dataView, pos);
				continue;
			}
			buffer.set(data.subarray(pos, pos + take), this.pos);
			this.pos += take;
			pos += take;
			if (this.pos === blockLen) {
				this.process(view, 0);
				this.pos = 0;
			}
		}
		this.length += data.length;
		this.roundClean();
		return this;
	}
	digestInto(out) {
		exists(this);
		output(out, this);
		this.finished = true;
		const { buffer, view, blockLen, isLE } = this;
		let { pos } = this;
		buffer[pos++] = 128;
		this.buffer.subarray(pos).fill(0);
		if (this.padOffset > blockLen - pos) {
			this.process(view, 0);
			pos = 0;
		}
		for (let i = pos; i < blockLen; i++) buffer[i] = 0;
		setBigUint64(view, blockLen - 8, BigInt(this.length * 8), isLE);
		this.process(view, 0);
		const oview = createView(out);
		const len = this.outputLen;
		if (len % 4) throw new Error("_sha2: outputLen should be aligned to 32bit");
		const outLen = len / 4;
		const state = this.get();
		if (outLen > state.length) throw new Error("_sha2: outputLen bigger than state");
		for (let i = 0; i < outLen; i++) oview.setUint32(4 * i, state[i], isLE);
	}
	digest() {
		const { buffer, outputLen } = this;
		this.digestInto(buffer);
		const res = buffer.slice(0, outputLen);
		this.destroy();
		return res;
	}
	_cloneInto(to) {
		to || (to = new this.constructor());
		to.set(...this.get());
		const { blockLen, buffer, length, finished, destroyed, pos } = this;
		to.length = length;
		to.pos = pos;
		to.finished = finished;
		to.destroyed = destroyed;
		if (length % blockLen) to.buffer.set(buffer);
		return to;
	}
};
var Chi = (a, b, c) => a & b ^ ~a & c;
var Maj = (a, b, c) => a & b ^ a & c ^ b & c;
var SHA256_K = /* @__PURE__ */ new Uint32Array([
	1116352408,
	1899447441,
	3049323471,
	3921009573,
	961987163,
	1508970993,
	2453635748,
	2870763221,
	3624381080,
	310598401,
	607225278,
	1426881987,
	1925078388,
	2162078206,
	2614888103,
	3248222580,
	3835390401,
	4022224774,
	264347078,
	604807628,
	770255983,
	1249150122,
	1555081692,
	1996064986,
	2554220882,
	2821834349,
	2952996808,
	3210313671,
	3336571891,
	3584528711,
	113926993,
	338241895,
	666307205,
	773529912,
	1294757372,
	1396182291,
	1695183700,
	1986661051,
	2177026350,
	2456956037,
	2730485921,
	2820302411,
	3259730800,
	3345764771,
	3516065817,
	3600352804,
	4094571909,
	275423344,
	430227734,
	506948616,
	659060556,
	883997877,
	958139571,
	1322822218,
	1537002063,
	1747873779,
	1955562222,
	2024104815,
	2227730452,
	2361852424,
	2428436474,
	2756734187,
	3204031479,
	3329325298
]);
var IV = /* @__PURE__ */ new Uint32Array([
	1779033703,
	3144134277,
	1013904242,
	2773480762,
	1359893119,
	2600822924,
	528734635,
	1541459225
]);
var SHA256_W = /* @__PURE__ */ new Uint32Array(64);
var SHA256 = class extends SHA2 {
	constructor() {
		super(64, 32, 8, false);
		this.A = IV[0] | 0;
		this.B = IV[1] | 0;
		this.C = IV[2] | 0;
		this.D = IV[3] | 0;
		this.E = IV[4] | 0;
		this.F = IV[5] | 0;
		this.G = IV[6] | 0;
		this.H = IV[7] | 0;
	}
	get() {
		const { A, B, C, D, E, F, G, H } = this;
		return [
			A,
			B,
			C,
			D,
			E,
			F,
			G,
			H
		];
	}
	set(A, B, C, D, E, F, G, H) {
		this.A = A | 0;
		this.B = B | 0;
		this.C = C | 0;
		this.D = D | 0;
		this.E = E | 0;
		this.F = F | 0;
		this.G = G | 0;
		this.H = H | 0;
	}
	process(view, offset) {
		for (let i = 0; i < 16; i++, offset += 4) SHA256_W[i] = view.getUint32(offset, false);
		for (let i = 16; i < 64; i++) {
			const W15 = SHA256_W[i - 15];
			const W2 = SHA256_W[i - 2];
			const s0 = rotr(W15, 7) ^ rotr(W15, 18) ^ W15 >>> 3;
			const s1 = rotr(W2, 17) ^ rotr(W2, 19) ^ W2 >>> 10;
			SHA256_W[i] = s1 + SHA256_W[i - 7] + s0 + SHA256_W[i - 16] | 0;
		}
		let { A, B, C, D, E, F, G, H } = this;
		for (let i = 0; i < 64; i++) {
			const sigma1 = rotr(E, 6) ^ rotr(E, 11) ^ rotr(E, 25);
			const T1 = H + sigma1 + Chi(E, F, G) + SHA256_K[i] + SHA256_W[i] | 0;
			const T2 = (rotr(A, 2) ^ rotr(A, 13) ^ rotr(A, 22)) + Maj(A, B, C) | 0;
			H = G;
			G = F;
			F = E;
			E = D + T1 | 0;
			D = C;
			C = B;
			B = A;
			A = T1 + T2 | 0;
		}
		A = A + this.A | 0;
		B = B + this.B | 0;
		C = C + this.C | 0;
		D = D + this.D | 0;
		E = E + this.E | 0;
		F = F + this.F | 0;
		G = G + this.G | 0;
		H = H + this.H | 0;
		this.set(A, B, C, D, E, F, G, H);
	}
	roundClean() {
		SHA256_W.fill(0);
	}
	destroy() {
		this.set(0, 0, 0, 0, 0, 0, 0, 0);
		this.buffer.fill(0);
	}
};
/**
* SHA2-256 hash function
* @param message - data that would be hashed
*/
var sha256$1 = /* @__PURE__ */ wrapConstructor(() => new SHA256());
function sha256(value, to_) {
	const to = to_ || "hex";
	const bytes = sha256$1(isHex(value, { strict: false }) ? toBytes$1(value) : value);
	if (to === "bytes") return bytes;
	return toHex(bytes);
}
/**
* Transform a commitment to it's versioned hash.
*
* @example
* ```ts
* import {
*   blobsToCommitments,
*   commitmentToVersionedHash,
*   toBlobs
* } from 'viem'
* import { kzg } from './kzg'
*
* const blobs = toBlobs({ data: '0x1234' })
* const [commitment] = blobsToCommitments({ blobs, kzg })
* const versionedHash = commitmentToVersionedHash({ commitment })
* ```
*/
function commitmentToVersionedHash(parameters) {
	const { commitment, version = 1 } = parameters;
	const to = parameters.to ?? (typeof commitment === "string" ? "hex" : "bytes");
	const versionedHash = sha256(commitment, "bytes");
	versionedHash.set([version], 0);
	return to === "bytes" ? versionedHash : bytesToHex(versionedHash);
}
/**
* Transform a list of commitments to their versioned hashes.
*
* @example
* ```ts
* import {
*   blobsToCommitments,
*   commitmentsToVersionedHashes,
*   toBlobs
* } from 'viem'
* import { kzg } from './kzg'
*
* const blobs = toBlobs({ data: '0x1234' })
* const commitments = blobsToCommitments({ blobs, kzg })
* const versionedHashes = commitmentsToVersionedHashes({ commitments })
* ```
*/
function commitmentsToVersionedHashes(parameters) {
	const { commitments, version } = parameters;
	const to = parameters.to ?? (typeof commitments[0] === "string" ? "hex" : "bytes");
	const hashes = [];
	for (const commitment of commitments) hashes.push(commitmentToVersionedHash({
		commitment,
		to,
		version
	}));
	return hashes;
}
/** Blob limit per transaction. */
var blobsPerTransaction = 6;
/** The number of bytes in a BLS scalar field element. */
var bytesPerFieldElement = 32;
/** The number of field elements in a blob. */
var fieldElementsPerBlob = 4096;
/** The number of bytes in a blob. */
var bytesPerBlob = bytesPerFieldElement * fieldElementsPerBlob;
/** Blob bytes limit per transaction. */
var maxBytesPerTransaction = bytesPerBlob * blobsPerTransaction - 1 - 1 * fieldElementsPerBlob * blobsPerTransaction;
var versionedHashVersionKzg = 1;
var BlobSizeTooLargeError = class extends BaseError {
	constructor({ maxSize, size }) {
		super("Blob size is too large.", { metaMessages: [`Max: ${maxSize} bytes`, `Given: ${size} bytes`] });
		Object.defineProperty(this, "name", {
			enumerable: true,
			configurable: true,
			writable: true,
			value: "BlobSizeTooLargeError"
		});
	}
};
var EmptyBlobError = class extends BaseError {
	constructor() {
		super("Blob data must not be empty.");
		Object.defineProperty(this, "name", {
			enumerable: true,
			configurable: true,
			writable: true,
			value: "EmptyBlobError"
		});
	}
};
var InvalidVersionedHashSizeError = class extends BaseError {
	constructor({ hash, size }) {
		super(`Versioned hash "${hash}" size is invalid.`, { metaMessages: ["Expected: 32", `Received: ${size}`] });
		Object.defineProperty(this, "name", {
			enumerable: true,
			configurable: true,
			writable: true,
			value: "InvalidVersionedHashSizeError"
		});
	}
};
var InvalidVersionedHashVersionError = class extends BaseError {
	constructor({ hash, version }) {
		super(`Versioned hash "${hash}" version is invalid.`, { metaMessages: [`Expected: ${versionedHashVersionKzg}`, `Received: ${version}`] });
		Object.defineProperty(this, "name", {
			enumerable: true,
			configurable: true,
			writable: true,
			value: "InvalidVersionedHashVersionError"
		});
	}
};
/**
* Transforms arbitrary data to blobs.
*
* @example
* ```ts
* import { toBlobs, stringToHex } from 'viem'
*
* const blobs = toBlobs({ data: stringToHex('hello world') })
* ```
*/
function toBlobs(parameters) {
	const to = parameters.to ?? (typeof parameters.data === "string" ? "hex" : "bytes");
	const data = typeof parameters.data === "string" ? hexToBytes(parameters.data) : parameters.data;
	const size_ = size(data);
	if (!size_) throw new EmptyBlobError();
	if (size_ > maxBytesPerTransaction) throw new BlobSizeTooLargeError({
		maxSize: maxBytesPerTransaction,
		size: size_
	});
	const blobs = [];
	let active = true;
	let position = 0;
	while (active) {
		const blob = createCursor(new Uint8Array(bytesPerBlob));
		let size = 0;
		while (size < fieldElementsPerBlob) {
			const bytes = data.slice(position, position + 31);
			blob.pushByte(0);
			blob.pushBytes(bytes);
			if (bytes.length < 31) {
				blob.pushByte(128);
				active = false;
				break;
			}
			size++;
			position += 31;
		}
		blobs.push(blob);
	}
	return to === "bytes" ? blobs.map((x) => x.bytes) : blobs.map((x) => bytesToHex(x.bytes));
}
/**
* Transforms arbitrary data (or blobs, commitments, & proofs) into a sidecar array.
*
* @example
* ```ts
* import { toBlobSidecars, stringToHex } from 'viem'
*
* const sidecars = toBlobSidecars({ data: stringToHex('hello world') })
* ```
*
* @example
* ```ts
* import {
*   blobsToCommitments,
*   toBlobs,
*   blobsToProofs,
*   toBlobSidecars,
*   stringToHex
* } from 'viem'
*
* const blobs = toBlobs({ data: stringToHex('hello world') })
* const commitments = blobsToCommitments({ blobs, kzg })
* const proofs = blobsToProofs({ blobs, commitments, kzg })
*
* const sidecars = toBlobSidecars({ blobs, commitments, proofs })
* ```
*/
function toBlobSidecars(parameters) {
	const { data, kzg, to } = parameters;
	const blobs = parameters.blobs ?? toBlobs({
		data,
		to
	});
	const commitments = parameters.commitments ?? blobsToCommitments({
		blobs,
		kzg,
		to
	});
	const proofs = parameters.proofs ?? blobsToProofs({
		blobs,
		commitments,
		kzg,
		to
	});
	const sidecars = [];
	for (let i = 0; i < blobs.length; i++) sidecars.push({
		blob: blobs[i],
		commitment: commitments[i],
		proof: proofs[i]
	});
	return sidecars;
}
function assertTransactionEIP4844(transaction) {
	const { blobVersionedHashes } = transaction;
	if (blobVersionedHashes) {
		if (blobVersionedHashes.length === 0) throw new EmptyBlobError();
		for (const hash of blobVersionedHashes) {
			const size_ = size(hash);
			const version = hexToNumber(slice(hash, 0, 1));
			if (size_ !== 32) throw new InvalidVersionedHashSizeError({
				hash,
				size: size_
			});
			if (version !== versionedHashVersionKzg) throw new InvalidVersionedHashVersionError({
				hash,
				version
			});
		}
	}
	assertTransactionEIP1559(transaction);
}
function assertTransactionEIP1559(transaction) {
	const { chainId, maxPriorityFeePerGas, maxFeePerGas, to } = transaction;
	if (chainId <= 0) throw new InvalidChainIdError({ chainId });
	if (to && !isAddress(to)) throw new InvalidAddressError({ address: to });
	if (maxFeePerGas && maxFeePerGas > 2n ** 256n - 1n) throw new FeeCapTooHighError({ maxFeePerGas });
	if (maxPriorityFeePerGas && maxFeePerGas && maxPriorityFeePerGas > maxFeePerGas) throw new TipAboveFeeCapError({
		maxFeePerGas,
		maxPriorityFeePerGas
	});
}
function assertTransactionEIP2930(transaction) {
	const { chainId, maxPriorityFeePerGas, gasPrice, maxFeePerGas, to } = transaction;
	if (chainId <= 0) throw new InvalidChainIdError({ chainId });
	if (to && !isAddress(to)) throw new InvalidAddressError({ address: to });
	if (maxPriorityFeePerGas || maxFeePerGas) throw new BaseError("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid EIP-2930 Transaction attribute.");
	if (gasPrice && gasPrice > 2n ** 256n - 1n) throw new FeeCapTooHighError({ maxFeePerGas: gasPrice });
}
function assertTransactionLegacy(transaction) {
	const { chainId, maxPriorityFeePerGas, gasPrice, maxFeePerGas, to, accessList } = transaction;
	if (to && !isAddress(to)) throw new InvalidAddressError({ address: to });
	if (typeof chainId !== "undefined" && chainId <= 0) throw new InvalidChainIdError({ chainId });
	if (maxPriorityFeePerGas || maxFeePerGas) throw new BaseError("`maxFeePerGas`/`maxPriorityFeePerGas` is not a valid Legacy Transaction attribute.");
	if (gasPrice && gasPrice > 2n ** 256n - 1n) throw new FeeCapTooHighError({ maxFeePerGas: gasPrice });
	if (accessList) throw new BaseError("`accessList` is not a valid Legacy Transaction attribute.");
}
function getTransactionType(transaction) {
	if (transaction.type) return transaction.type;
	if (typeof transaction.blobs !== "undefined" || typeof transaction.blobVersionedHashes !== "undefined" || typeof transaction.maxFeePerBlobGas !== "undefined" || typeof transaction.sidecars !== "undefined") return "eip4844";
	if (typeof transaction.maxFeePerGas !== "undefined" || typeof transaction.maxPriorityFeePerGas !== "undefined") return "eip1559";
	if (typeof transaction.gasPrice !== "undefined") {
		if (typeof transaction.accessList !== "undefined") return "eip2930";
		return "legacy";
	}
	throw new InvalidSerializableTransactionError({ transaction });
}
function serializeAccessList(accessList) {
	if (!accessList || accessList.length === 0) return [];
	const serializedAccessList = [];
	for (let i = 0; i < accessList.length; i++) {
		const { address, storageKeys } = accessList[i];
		for (let j = 0; j < storageKeys.length; j++) if (storageKeys[j].length - 2 !== 64) throw new InvalidStorageKeySizeError({ storageKey: storageKeys[j] });
		if (!isAddress(address, { strict: false })) throw new InvalidAddressError({ address });
		serializedAccessList.push([address, storageKeys]);
	}
	return serializedAccessList;
}
function serializeTransaction$3(transaction, signature) {
	const type = getTransactionType(transaction);
	if (type === "eip1559") return serializeTransactionEIP1559(transaction, signature);
	if (type === "eip2930") return serializeTransactionEIP2930(transaction, signature);
	if (type === "eip4844") return serializeTransactionEIP4844(transaction, signature);
	return serializeTransactionLegacy(transaction, signature);
}
function serializeTransactionEIP4844(transaction, signature) {
	const { chainId, gas, nonce, to, value, maxFeePerBlobGas, maxFeePerGas, maxPriorityFeePerGas, accessList, data } = transaction;
	assertTransactionEIP4844(transaction);
	let blobVersionedHashes = transaction.blobVersionedHashes;
	let sidecars = transaction.sidecars;
	if (transaction.blobs && (typeof blobVersionedHashes === "undefined" || typeof sidecars === "undefined")) {
		const blobs = typeof transaction.blobs[0] === "string" ? transaction.blobs : transaction.blobs.map((x) => bytesToHex(x));
		const kzg = transaction.kzg;
		const commitments = blobsToCommitments({
			blobs,
			kzg
		});
		if (typeof blobVersionedHashes === "undefined") blobVersionedHashes = commitmentsToVersionedHashes({ commitments });
		if (typeof sidecars === "undefined") sidecars = toBlobSidecars({
			blobs,
			commitments,
			proofs: blobsToProofs({
				blobs,
				commitments,
				kzg
			})
		});
	}
	const serializedAccessList = serializeAccessList(accessList);
	const serializedTransaction = [
		toHex(chainId),
		nonce ? toHex(nonce) : "0x",
		maxPriorityFeePerGas ? toHex(maxPriorityFeePerGas) : "0x",
		maxFeePerGas ? toHex(maxFeePerGas) : "0x",
		gas ? toHex(gas) : "0x",
		to ?? "0x",
		value ? toHex(value) : "0x",
		data ?? "0x",
		serializedAccessList,
		maxFeePerBlobGas ? toHex(maxFeePerBlobGas) : "0x",
		blobVersionedHashes ?? [],
		...toYParitySignatureArray(transaction, signature)
	];
	const blobs = [];
	const commitments = [];
	const proofs = [];
	if (sidecars) for (let i = 0; i < sidecars.length; i++) {
		const { blob, commitment, proof } = sidecars[i];
		blobs.push(blob);
		commitments.push(commitment);
		proofs.push(proof);
	}
	return concatHex(["0x03", sidecars ? toRlp([
		serializedTransaction,
		blobs,
		commitments,
		proofs
	]) : toRlp(serializedTransaction)]);
}
function serializeTransactionEIP1559(transaction, signature) {
	const { chainId, gas, nonce, to, value, maxFeePerGas, maxPriorityFeePerGas, accessList, data } = transaction;
	assertTransactionEIP1559(transaction);
	const serializedAccessList = serializeAccessList(accessList);
	const serializedTransaction = [
		toHex(chainId),
		nonce ? toHex(nonce) : "0x",
		maxPriorityFeePerGas ? toHex(maxPriorityFeePerGas) : "0x",
		maxFeePerGas ? toHex(maxFeePerGas) : "0x",
		gas ? toHex(gas) : "0x",
		to ?? "0x",
		value ? toHex(value) : "0x",
		data ?? "0x",
		serializedAccessList,
		...toYParitySignatureArray(transaction, signature)
	];
	return concatHex(["0x02", toRlp(serializedTransaction)]);
}
function serializeTransactionEIP2930(transaction, signature) {
	const { chainId, gas, data, nonce, to, value, accessList, gasPrice } = transaction;
	assertTransactionEIP2930(transaction);
	const serializedAccessList = serializeAccessList(accessList);
	const serializedTransaction = [
		toHex(chainId),
		nonce ? toHex(nonce) : "0x",
		gasPrice ? toHex(gasPrice) : "0x",
		gas ? toHex(gas) : "0x",
		to ?? "0x",
		value ? toHex(value) : "0x",
		data ?? "0x",
		serializedAccessList,
		...toYParitySignatureArray(transaction, signature)
	];
	return concatHex(["0x01", toRlp(serializedTransaction)]);
}
function serializeTransactionLegacy(transaction, signature) {
	const { chainId = 0, gas, data, nonce, to, value, gasPrice } = transaction;
	assertTransactionLegacy(transaction);
	let serializedTransaction = [
		nonce ? toHex(nonce) : "0x",
		gasPrice ? toHex(gasPrice) : "0x",
		gas ? toHex(gas) : "0x",
		to ?? "0x",
		value ? toHex(value) : "0x",
		data ?? "0x"
	];
	if (signature) {
		const v = (() => {
			if (signature.v >= 35n) {
				if ((signature.v - 35n) / 2n > 0) return signature.v;
				return 27n + (signature.v === 35n ? 0n : 1n);
			}
			if (chainId > 0) return BigInt(chainId * 2) + BigInt(35n + signature.v - 27n);
			const v = 27n + (signature.v === 27n ? 0n : 1n);
			if (signature.v !== v) throw new InvalidLegacyVError({ v: signature.v });
			return v;
		})();
		serializedTransaction = [
			...serializedTransaction,
			toHex(v),
			signature.r,
			signature.s
		];
	} else if (chainId > 0) serializedTransaction = [
		...serializedTransaction,
		toHex(chainId),
		"0x",
		"0x"
	];
	return toRlp(serializedTransaction);
}
function toYParitySignatureArray(transaction, signature) {
	const { r, s, v, yParity } = signature ?? transaction;
	if (typeof r === "undefined") return [];
	if (typeof s === "undefined") return [];
	if (typeof v === "undefined" && typeof yParity === "undefined") return [];
	return [
		(() => {
			if (typeof yParity === "number") return yParity ? toHex(1) : "0x";
			if (v === 0n) return "0x";
			if (v === 1n) return toHex(1);
			return v === 27n ? "0x" : toHex(1);
		})(),
		trim(r),
		trim(s)
	];
}
function serializeTransaction$2(transaction, signature) {
	if (isDeposit(transaction)) return serializeTransactionDeposit(transaction);
	return serializeTransaction$3(transaction, signature);
}
var serializers$2 = { transaction: serializeTransaction$2 };
function serializeTransactionDeposit(transaction) {
	assertTransactionDeposit(transaction);
	const { sourceHash, data, from, gas, isSystemTx, mint, to, value } = transaction;
	const serializedTransaction = [
		sourceHash,
		from,
		to ?? "0x",
		mint ? toHex(mint) : "0x",
		value ? toHex(value) : "0x",
		gas ? toHex(gas) : "0x",
		isSystemTx ? "0x1" : "0x",
		data ?? "0x"
	];
	return concatHex(["0x7e", toRlp(serializedTransaction)]);
}
function isDeposit(transaction) {
	if (transaction.type === "deposit") return true;
	if (typeof transaction.sourceHash !== "undefined") return true;
	return false;
}
function assertTransactionDeposit(transaction) {
	const { from, to } = transaction;
	if (from && !isAddress(from)) throw new InvalidAddressError({ address: from });
	if (to && !isAddress(to)) throw new InvalidAddressError({ address: to });
}
var chainConfig$2 = {
	contracts,
	formatters: formatters$2,
	serializers: serializers$2
};
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
defineChain({
	id: 60808,
	name: "BOB",
	nativeCurrency: {
		decimals: 18,
		name: "ETH",
		symbol: "ETH"
	},
	rpcUrls: { default: {
		http: ["https://rpc.gobob.xyz"],
		webSocket: ["wss://rpc.gobob.xyz"]
	} },
	blockExplorers: { default: {
		name: "Blockscout",
		url: "https://explorer.gobob.xyz"
	} },
	contracts: { multicall3: {
		address: "0x63f8279bccDb75c0F38e0CD6B6A0c72a0a760FF9",
		blockCreated: 457045
	} },
	testnet: false
});
var fees = { estimateFeesPerGas: async (params) => {
	if (!params.request?.feeCurrency) return null;
	const [maxFeePerGas, maxPriorityFeePerGas] = await Promise.all([estimateFeePerGasInFeeCurrency(params.client, params.request.feeCurrency), estimateMaxPriorityFeePerGasInFeeCurrency(params.client, params.request.feeCurrency)]);
	return {
		maxFeePerGas,
		maxPriorityFeePerGas
	};
} };
async function estimateFeePerGasInFeeCurrency(client, feeCurrency) {
	const fee = await client.request({
		method: "eth_gasPrice",
		params: [feeCurrency]
	});
	return BigInt(fee);
}
async function estimateMaxPriorityFeePerGasInFeeCurrency(client, feeCurrency) {
	const feesPerGas = await client.request({
		method: "eth_maxPriorityFeePerGas",
		params: [feeCurrency]
	});
	return BigInt(feesPerGas);
}
function isEmpty(value) {
	return value === 0 || value === 0n || value === void 0 || value === null || value === "0" || value === "" || typeof value === "string" && (trim(value).toLowerCase() === "0x" || trim(value).toLowerCase() === "0x00");
}
function isPresent(value) {
	return !isEmpty(value);
}
function isEIP1559(transaction) {
	return typeof transaction.maxFeePerGas !== "undefined" && typeof transaction.maxPriorityFeePerGas !== "undefined";
}
function isCIP64(transaction) {
	if (transaction.type === "cip64") return true;
	return isEIP1559(transaction) && isPresent(transaction.feeCurrency);
}
var formatters$1 = {
	block: /*#__PURE__*/ defineBlock({
		exclude: [
			"difficulty",
			"gasLimit",
			"mixHash",
			"nonce",
			"uncles"
		],
		format(args) {
			const transactions = args.transactions?.map((transaction) => {
				if (typeof transaction === "string") return transaction;
				return {
					...formatTransaction(transaction),
					feeCurrency: transaction.feeCurrency,
					...transaction.type !== "0x7b" ? {
						gatewayFee: transaction.gatewayFee ? hexToBigInt(transaction.gatewayFee) : null,
						gatewayFeeRecipient: transaction.gatewayFeeRecipient || null
					} : {}
				};
			});
			return {
				randomness: args.randomness,
				transactions
			};
		}
	}),
	transaction: /*#__PURE__*/ defineTransaction({ format(args) {
		const transaction = { feeCurrency: args.feeCurrency };
		if (args.type === "0x7b") transaction.type = "cip64";
		else {
			if (args.type === "0x7c") transaction.type = "cip42";
			transaction.gatewayFee = args.gatewayFee ? hexToBigInt(args.gatewayFee) : null;
			transaction.gatewayFeeRecipient = args.gatewayFeeRecipient;
		}
		return transaction;
	} }),
	transactionRequest: /*#__PURE__*/ defineTransactionRequest({ format(args) {
		const request = { feeCurrency: args.feeCurrency };
		if (isCIP64(args)) request.type = "0x7b";
		return request;
	} })
};
function serializeTransaction$1(transaction, signature) {
	if (isCIP64(transaction)) return serializeTransactionCIP64(transaction, signature);
	return serializeTransaction$3(transaction, signature);
}
var serializers$1 = { transaction: serializeTransaction$1 };
function serializeTransactionCIP64(transaction, signature) {
	assertTransactionCIP64(transaction);
	const { chainId, gas, nonce, to, value, maxFeePerGas, maxPriorityFeePerGas, accessList, feeCurrency, data } = transaction;
	const serializedTransaction = [
		toHex(chainId),
		nonce ? toHex(nonce) : "0x",
		maxPriorityFeePerGas ? toHex(maxPriorityFeePerGas) : "0x",
		maxFeePerGas ? toHex(maxFeePerGas) : "0x",
		gas ? toHex(gas) : "0x",
		to ?? "0x",
		value ? toHex(value) : "0x",
		data ?? "0x",
		serializeAccessList(accessList),
		feeCurrency,
		...toYParitySignatureArray(transaction, signature)
	];
	return concatHex(["0x7b", toRlp(serializedTransaction)]);
}
var MAX_MAX_FEE_PER_GAS = 2n ** 256n - 1n;
function assertTransactionCIP64(transaction) {
	const { chainId, maxPriorityFeePerGas, gasPrice, maxFeePerGas, to, feeCurrency } = transaction;
	if (chainId <= 0) throw new InvalidChainIdError({ chainId });
	if (to && !isAddress(to)) throw new InvalidAddressError({ address: to });
	if (gasPrice) throw new BaseError("`gasPrice` is not a valid CIP-64 Transaction attribute.");
	if (isPresent(maxFeePerGas) && maxFeePerGas > MAX_MAX_FEE_PER_GAS) throw new FeeCapTooHighError({ maxFeePerGas });
	if (isPresent(maxPriorityFeePerGas) && isPresent(maxFeePerGas) && maxPriorityFeePerGas > maxFeePerGas) throw new TipAboveFeeCapError({
		maxFeePerGas,
		maxPriorityFeePerGas
	});
	if (isPresent(feeCurrency) && !isAddress(feeCurrency)) throw new BaseError("`feeCurrency` MUST be a token address for CIP-64 transactions.");
	if (isEmpty(feeCurrency)) throw new BaseError("`feeCurrency` must be provided for CIP-64 transactions.");
}
var chainConfig$1 = {
	formatters: formatters$1,
	serializers: serializers$1,
	fees
};
({ ...chainConfig$1 });
({ ...chainConfig$1 });
defineChain({
	id: 53457,
	name: "DODOchain Testnet",
	nativeCurrency: {
		decimals: 18,
		name: "DODO",
		symbol: "DODO"
	},
	rpcUrls: { default: {
		http: ["https://dodochain-testnet.alt.technology"],
		webSocket: ["wss://dodochain-testnet.alt.technology/ws"]
	} },
	blockExplorers: { default: {
		name: "DODOchain Testnet (Sepolia) Explorer",
		url: "https://testnet-scan.dodochain.com"
	} },
	testnet: true
});
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
var sourceId$f = 11155111;
defineChain({
	...chainConfig$2,
	id: 3397901,
	network: "funkiSepolia",
	name: "Funki Sepolia Sandbox",
	nativeCurrency: {
		name: "Ether",
		symbol: "ETH",
		decimals: 18
	},
	rpcUrls: { default: { http: ["https://funki-testnet.alt.technology"] } },
	blockExplorers: { default: {
		name: "Funki Sepolia Sandbox Explorer",
		url: "https://sepolia-sandbox.funkichain.com/"
	} },
	testnet: true,
	contracts: {
		...chainConfig$2.contracts,
		multicall3: {
			address: "0xca11bde05977b3631167028862be2a173976ca11",
			blockCreated: 1620204
		}
	},
	sourceId: sourceId$f
});
var maxUint16 = 2n ** 16n - 1n;
var gasPerPubdataDefault = 50000n;
var maxBytecodeSize = maxUint16 * 32n;
var formatters = {
	block: /*#__PURE__*/ defineBlock({ format(args) {
		const transactions = args.transactions?.map((transaction) => {
			if (typeof transaction === "string") return transaction;
			const formatted = formatters.transaction?.format(transaction);
			if (formatted.typeHex === "0x71") formatted.type = "eip712";
			else if (formatted.typeHex === "0xff") formatted.type = "priority";
			return formatted;
		});
		return {
			l1BatchNumber: args.l1BatchNumber ? hexToBigInt(args.l1BatchNumber) : null,
			l1BatchTimestamp: args.l1BatchTimestamp ? hexToBigInt(args.l1BatchTimestamp) : null,
			transactions
		};
	} }),
	transaction: /*#__PURE__*/ defineTransaction({ format(args) {
		const transaction = {};
		if (args.type === "0x71") transaction.type = "eip712";
		else if (args.type === "0xff") transaction.type = "priority";
		return {
			...transaction,
			l1BatchNumber: args.l1BatchNumber ? hexToBigInt(args.l1BatchNumber) : null,
			l1BatchTxIndex: args.l1BatchTxIndex ? hexToBigInt(args.l1BatchTxIndex) : null
		};
	} }),
	transactionReceipt: /*#__PURE__*/ defineTransactionReceipt({ format(args) {
		return {
			l1BatchNumber: args.l1BatchNumber ? hexToBigInt(args.l1BatchNumber) : null,
			l1BatchTxIndex: args.l1BatchTxIndex ? hexToBigInt(args.l1BatchTxIndex) : null,
			logs: args.logs.map((log) => {
				return {
					...formatLog(log),
					l1BatchNumber: log.l1BatchNumber ? hexToBigInt(log.l1BatchNumber) : null,
					transactionLogIndex: hexToNumber(log.transactionLogIndex),
					logType: log.logType
				};
			}),
			l2ToL1Logs: args.l2ToL1Logs.map((l2ToL1Log) => {
				return {
					blockNumber: hexToBigInt(l2ToL1Log.blockHash),
					blockHash: l2ToL1Log.blockHash,
					l1BatchNumber: hexToBigInt(l2ToL1Log.l1BatchNumber),
					transactionIndex: hexToBigInt(l2ToL1Log.transactionIndex),
					shardId: hexToBigInt(l2ToL1Log.shardId),
					isService: l2ToL1Log.isService,
					sender: l2ToL1Log.sender,
					key: l2ToL1Log.key,
					value: l2ToL1Log.value,
					transactionHash: l2ToL1Log.transactionHash,
					logIndex: hexToBigInt(l2ToL1Log.logIndex)
				};
			})
		};
	} }),
	transactionRequest: /*#__PURE__*/ defineTransactionRequest({
		exclude: [
			"customSignature",
			"factoryDeps",
			"gasPerPubdata",
			"paymaster",
			"paymasterInput"
		],
		format(args) {
			if (args.gasPerPubdata || args.paymaster && args.paymasterInput || args.factoryDeps || args.customSignature) return {
				eip712Meta: {
					...args.gasPerPubdata ? { gasPerPubdata: toHex(args.gasPerPubdata) } : { gasPerPubdata: toHex(gasPerPubdataDefault) },
					...args.paymaster && args.paymasterInput ? { paymasterParams: {
						paymaster: args.paymaster,
						paymasterInput: Array.from(hexToBytes(args.paymasterInput))
					} } : {},
					...args.factoryDeps ? { factoryDeps: args.factoryDeps.map((dep) => Array.from(hexToBytes(dep))) } : {},
					...args.customSignature ? { customSignature: Array.from(hexToBytes(args.customSignature)) } : {}
				},
				type: "0x71"
			};
			return {};
		}
	})
};
var InvalidEip712TransactionError = class extends BaseError {
	constructor() {
		super([
			"Transaction is not an EIP712 transaction.",
			"",
			"Transaction must:",
			"  - include `type: \"eip712\"`",
			"  - include one of the following: `customSignature`, `paymaster`, `paymasterInput`, `gasPerPubdata`, `factoryDeps`"
		].join("\n"));
		Object.defineProperty(this, "name", {
			enumerable: true,
			configurable: true,
			writable: true,
			value: "InvalidEip712TransactionError"
		});
	}
};
function isEIP712Transaction(transaction) {
	if (transaction.type === "eip712") return true;
	if ("customSignature" in transaction && transaction.customSignature || "paymaster" in transaction && transaction.paymaster || "paymasterInput" in transaction && transaction.paymasterInput || "gasPerPubdata" in transaction && typeof transaction.gasPerPubdata === "bigint" || "factoryDeps" in transaction && transaction.factoryDeps) return true;
	return false;
}
function assertEip712Transaction(transaction) {
	const { chainId, to, from, paymaster, paymasterInput } = transaction;
	if (!isEIP712Transaction(transaction)) throw new InvalidEip712TransactionError();
	if (!chainId || chainId <= 0) throw new InvalidChainIdError({ chainId });
	if (to && !isAddress(to)) throw new InvalidAddressError({ address: to });
	if (from && !isAddress(from)) throw new InvalidAddressError({ address: from });
	if (paymaster && !isAddress(paymaster)) throw new InvalidAddressError({ address: paymaster });
	if (paymaster && !paymasterInput) throw new BaseError("`paymasterInput` must be provided when `paymaster` is defined");
	if (!paymaster && paymasterInput) throw new BaseError("`paymaster` must be provided when `paymasterInput` is defined");
}
function serializeTransaction(transaction, signature) {
	if (isEIP712Transaction(transaction)) return serializeTransactionEIP712(transaction);
	return serializeTransaction$3(transaction, signature);
}
var serializers = { transaction: serializeTransaction };
function serializeTransactionEIP712(transaction) {
	const { chainId, gas, nonce, to, from, value, maxFeePerGas, maxPriorityFeePerGas, customSignature, factoryDeps, paymaster, paymasterInput, gasPerPubdata, data } = transaction;
	assertEip712Transaction(transaction);
	const serializedTransaction = [
		nonce ? toHex(nonce) : "0x",
		maxPriorityFeePerGas ? toHex(maxPriorityFeePerGas) : "0x",
		maxFeePerGas ? toHex(maxFeePerGas) : "0x",
		gas ? toHex(gas) : "0x",
		to ?? "0x",
		value ? toHex(value) : "0x",
		data ?? "0x0",
		toHex(chainId),
		toHex(""),
		toHex(""),
		toHex(chainId),
		from ?? "0x",
		gasPerPubdata ? toHex(gasPerPubdata) : toHex(gasPerPubdataDefault),
		factoryDeps ?? [],
		customSignature ?? "0x",
		paymaster && paymasterInput ? [paymaster, paymasterInput] : []
	];
	return concatHex(["0x71", toRlp(serializedTransaction)]);
}
var BytecodeLengthExceedsMaxSizeError = class extends BaseError {
	constructor({ givenLength, maxBytecodeSize }) {
		super(`Bytecode cannot be longer than ${maxBytecodeSize} bytes. Given length: ${givenLength}`);
		Object.defineProperty(this, "name", {
			enumerable: true,
			configurable: true,
			writable: true,
			value: "BytecodeLengthExceedsMaxSizeError"
		});
	}
};
var BytecodeLengthInWordsMustBeOddError = class extends BaseError {
	constructor({ givenLengthInWords }) {
		super(`Bytecode length in 32-byte words must be odd. Given length in words: ${givenLengthInWords}`);
		Object.defineProperty(this, "name", {
			enumerable: true,
			configurable: true,
			writable: true,
			value: "BytecodeLengthInWordsMustBeOddError"
		});
	}
};
var BytecodeLengthMustBeDivisibleBy32Error = class extends BaseError {
	constructor({ givenLength }) {
		super(`The bytecode length in bytes must be divisible by 32. Given length: ${givenLength}`);
		Object.defineProperty(this, "name", {
			enumerable: true,
			configurable: true,
			writable: true,
			value: "BytecodeLengthMustBeDivisibleBy32Error"
		});
	}
};
function hashBytecode(bytecode) {
	const bytecodeBytes = toBytes$1(bytecode);
	if (bytecodeBytes.length % 32 !== 0) throw new BytecodeLengthMustBeDivisibleBy32Error({ givenLength: bytecodeBytes.length });
	if (bytecodeBytes.length > maxBytecodeSize) throw new BytecodeLengthExceedsMaxSizeError({
		givenLength: bytecodeBytes.length,
		maxBytecodeSize
	});
	const hashStr = sha256(bytecodeBytes);
	const hash = toBytes$1(hashStr);
	const bytecodeLengthInWords = bytecodeBytes.length / 32;
	if (bytecodeLengthInWords % 2 === 0) throw new BytecodeLengthInWordsMustBeOddError({ givenLengthInWords: bytecodeLengthInWords });
	const bytecodeLength = toBytes$1(bytecodeLengthInWords);
	const bytecodeLengthPadded = pad(bytecodeLength, { size: 2 });
	const codeHashVersion = new Uint8Array([1, 0]);
	hash.set(codeHashVersion, 0);
	hash.set(bytecodeLengthPadded, 2);
	return hash;
}
var getEip712Domain = (transaction) => {
	assertEip712Transaction(transaction);
	const message = transactionToMessage(transaction);
	return {
		domain: {
			name: "zkSync",
			version: "2",
			chainId: transaction.chainId
		},
		types: { Transaction: [
			{
				name: "txType",
				type: "uint256"
			},
			{
				name: "from",
				type: "uint256"
			},
			{
				name: "to",
				type: "uint256"
			},
			{
				name: "gasLimit",
				type: "uint256"
			},
			{
				name: "gasPerPubdataByteLimit",
				type: "uint256"
			},
			{
				name: "maxFeePerGas",
				type: "uint256"
			},
			{
				name: "maxPriorityFeePerGas",
				type: "uint256"
			},
			{
				name: "paymaster",
				type: "uint256"
			},
			{
				name: "nonce",
				type: "uint256"
			},
			{
				name: "value",
				type: "uint256"
			},
			{
				name: "data",
				type: "bytes"
			},
			{
				name: "factoryDeps",
				type: "bytes32[]"
			},
			{
				name: "paymasterInput",
				type: "bytes"
			}
		] },
		primaryType: "Transaction",
		message
	};
};
function transactionToMessage(transaction) {
	const { gas, nonce, to, from, value, maxFeePerGas, maxPriorityFeePerGas, factoryDeps, paymaster, paymasterInput, gasPerPubdata, data } = transaction;
	return {
		txType: 113n,
		from: BigInt(from),
		to: to ? BigInt(to) : 0n,
		gasLimit: gas ?? 0n,
		gasPerPubdataByteLimit: gasPerPubdata ?? gasPerPubdataDefault,
		maxFeePerGas: maxFeePerGas ?? 0n,
		maxPriorityFeePerGas: maxPriorityFeePerGas ?? 0n,
		paymaster: paymaster ? BigInt(paymaster) : 0n,
		nonce: nonce ? BigInt(nonce) : 0n,
		value: value ?? 0n,
		data: data ? data : "0x0",
		factoryDeps: factoryDeps?.map((dep) => toHex(hashBytecode(dep))) ?? [],
		paymasterInput: paymasterInput ? paymasterInput : "0x"
	};
}
var chainConfig = {
	formatters,
	serializers,
	custom: { getEip712Domain }
};
({ ...chainConfig });
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
var mainnet = /*#__PURE__*/ defineChain({
	id: 1,
	name: "Ethereum",
	nativeCurrency: {
		name: "Ether",
		symbol: "ETH",
		decimals: 18
	},
	rpcUrls: { default: { http: ["https://cloudflare-eth.com"] } },
	blockExplorers: { default: {
		name: "Etherscan",
		url: "https://etherscan.io",
		apiUrl: "https://api.etherscan.io/api"
	} },
	contracts: {
		ensRegistry: { address: "0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e" },
		ensUniversalResolver: {
			address: "0xce01f8eee7E479C928F8919abD53E553a36CeF67",
			blockCreated: 19258213
		},
		multicall3: {
			address: "0xca11bde05977b3631167028862be2a173976ca11",
			blockCreated: 14353601
		}
	}
});
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig });
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
var sepolia = /*#__PURE__*/ defineChain({
	id: 11155111,
	name: "Sepolia",
	nativeCurrency: {
		name: "Sepolia Ether",
		symbol: "ETH",
		decimals: 18
	},
	rpcUrls: { default: { http: ["https://rpc.sepolia.org"] } },
	blockExplorers: { default: {
		name: "Etherscan",
		url: "https://sepolia.etherscan.io",
		apiUrl: "https://api-sepolia.etherscan.io/api"
	} },
	contracts: {
		multicall3: {
			address: "0xca11bde05977b3631167028862be2a173976ca11",
			blockCreated: 751532
		},
		ensRegistry: { address: "0x00000000000C2E074eC69A0dFb2997BA6C7d2e1e" },
		ensUniversalResolver: {
			address: "0xc8Af999e38273D658BE1b921b88A9Ddf005769cC",
			blockCreated: 5317080
		}
	},
	testnet: true
});
({ ...chainConfig });
({ ...chainConfig });
({ ...chainConfig });
({ ...chainConfig });
({ ...chainConfig });
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
({ ...chainConfig$2 }), { ...chainConfig$2.contracts };
export { index_40a497ea_exports };
