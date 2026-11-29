// node_modules/.pnpm/@web3-onboard+common@2.4.2_typescript@6.0.3_zod@4.6.7/node_modules/@web3-onboard/common/dist/errors.js
var ProviderRpcError = class extends Error {
	constructor(error) {
		super(error.message);
		this.message = error.message;
		this.code = error.code;
		this.data = error.data;
	}
};
// node_modules/.pnpm/@web3-onboard+common@2.4.2_typescript@6.0.3_zod@4.6.7/node_modules/@web3-onboard/common/dist/eip-1193.js
/**
* Takes a provider instance along with events
* and requests to override and returns an EIP1193 provider
*
*  ## Example:
*
* *Overriding events: *
* ```typescript
* ```
*
* @param provider The provider to patch
* @param requestPatch An `object` with the method to patch
* and the implementation with which to patch
* @param events Events to patch
* @returns An EIP1193 Provider
*/
var createEIP1193Provider = (provider, requestPatch) => {
	let baseRequest;
	if (provider.request) baseRequest = provider.request.bind(provider);
	else if (provider.sendAsync) baseRequest = createRequest(provider);
	const request = async ({ method, params }) => {
		const key = method;
		if (requestPatch && requestPatch[key] === null) throw new ProviderRpcError({
			code: 4200,
			message: `The Provider does not support the requested method: ${method}`
		});
		if (requestPatch && requestPatch[key]) return requestPatch[key]({
			baseRequest,
			params
		});
		else if (baseRequest) return baseRequest({
			method,
			params
		});
		else throw new ProviderRpcError({
			code: 4200,
			message: `The Provider does not support the requested method: ${method}`
		});
	};
	provider.request = request;
	return provider;
};
var createRequest = (provider) => (({ method, params }) => new Promise((resolve, reject) => {
	provider.sendAsync({
		id: 0,
		jsonrpc: "2.0",
		method,
		params
	}, (error, { result }) => {
		if (error) reject(JSON.parse(error));
		else resolve(result == void 0 ? null : result);
	});
}));
export { createEIP1193Provider };
