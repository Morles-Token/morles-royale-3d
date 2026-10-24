# Morles Royale 3D

A 3D battle royale that runs in the browser (desktop and Android). It has five heroes, a central island plus three seasonal islands (snow, desert, neon city), drivable jeeps, weapons to pick up, destructible buildings, and a Web3 shop where every item costs **0.002 BNB**, paid directly on BNB Smart Chain.

The game is free and public: there's no sign-up, you just open it and play.

## Screens

| Route     | What it does                                                             |
| --------- | ------------------------------------------------------------------------ |
| `/`       | Landing page with key art, islands, heroes, and links to play and to the shop |
| `/jugar`  | Lobby (character select with 3D preview) and the match                   |
| `/tienda` | Shop for skins, weapons and vehicles, with wallet connection             |

## Technologies

- **TanStack Start + React 19**, deployed on Netlify
- **Three.js**: procedural engine (humanoids, islands, vehicles, destruction)
- **Web3-Onboard** (`@web3-onboard/core` + `injected-wallets`): SafePal, Trust Wallet, Binance Web3 Wallet
- **Tailwind CSS 4** + shadcn/ui
- **Netlify Image CDN** for the art in `public/img`

## Controls

- **PC:** WASD to move · Shift to run · click to shoot (and lock the mouse) · right-click to aim · E to get in or out of the jeep · Space to jump
- **Android:** left joystick (push it all the way to run) · drag on the right to look · FUEGO (fire) button (drag it to aim while shooting) · MIRA (aim) · SALTO (jump) · SUBIR (get in)

## Payments

The **COMPRAR AHORA POR 0.002 BNB** button connects the wallet (if needed), switches to BSC (chainId 56), and sends 0.002 BNB to `0x49ca95109188b814139ccf7E17aB3CB0D808a679`. It doesn't ask for a quote and doesn't block the screen; progress is shown in a notification. On mobile, players have to open the game inside their wallet's dApp browser (there's a button for Trust Wallet and a copy-link option for SafePal and Binance).

Purchases are currently stored in the browser. Server-side on-chain verification is the next milestone.

## Local development

```bash
pnpm install
netlify dev   # or: pnpm dev
```

## Roadmap

See [PLAN.md](PLAN.md). In order: verified purchases with Netlify Database, wallet sign-in (SIWE) and WalletConnect, safe zone and an expanded inventory, real-time multiplayer, and rigged GLTF art with mobile quality presets.
