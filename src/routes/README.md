# Routing conventions

- One file per route in this folder: `index.tsx` is `/`, `jugar.tsx` is `/jugar`, `tienda.tsx` is `/tienda`. `__root.tsx` wraps every page.
- Use typed `Link` destinations (`<Link to="/jugar">`); route types are generated into `src/routeTree.gen.ts` (don't edit it).
- Throw `notFound()` for missing records; let unexpected failures fall through to the router's default error page.
- Set a per-page title with `head: () => ({ meta: [{ title: '… · Morles Royale 3D' }] })`.
- Pages are server-rendered first. Anything touching `window`, `localStorage`, WebGL or wallets must run in `useEffect` or a click handler, ideally behind a dynamic `import()` (see `jugar.tsx` and `src/lib/web3.ts`).
