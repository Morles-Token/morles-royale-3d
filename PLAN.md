# Morles Royale 3D: product roadmap

Morles Royale 3D is a browser battle royale (Three.js/WebGL) with a Web3 shop on BNB Smart Chain. It's built in small, self-contained milestones. Each one ships something players can use.

## ✅ Milestone 1: Playable game + BNB shop (done)

- Landing page (`/`) with key art, the three new islands, and the five new heroes.
- Lobby (`/jugar`) with a 3D preview of the five humanoid characters. Each one has walk, run, shoot and recoil animations.
- Match: a close over-the-shoulder TPS camera, a central island plus 3 seasonal islands (snow, desert, neon city) linked by bridges, with ground texture, sky, fog and lighting that change by biome, plus falling snow.
- Drivable jeeps (2 per island), weapons dropped on the ground to pick up (5 types), 49 destructible houses and buildings, AI bots with a hit reaction, a hitmarker and a damage vignette.
- Android touch controls (floating joystick, drag to look, FIRE/AIM/JUMP/GET IN buttons) and desktop controls (WASD + pointer lock).
- Shop (`/tienda` and in-match) with the button **COMPRAR AHORA POR 0.002 BNB**. It pays directly on BSC through Web3-Onboard (SafePal, Trust Wallet, Binance Web3 Wallet) without blocking the screen.
- Inventory and equipped cosmetics are stored in the browser (`localStorage`) for now.

## Milestone 2: Verified purchases and a persistent inventory

- `purchases` and `inventory` tables in Netlify Database, keyed by wallet address.
- A Netlify Function that takes a `txHash`, reads the receipt from a BSC RPC, and checks `to`, `value = 0.002 BNB`, confirmations and that the hash hasn't been used before. Only then does it grant the item.
- Swap `src/game/inventory.ts` (localStorage) for calls to that API, keeping the same hook interface.
- Purchase history in the shop.

## Milestone 3: Wallet sign-in (no email registration)

- Sign-In With Ethereum (SIWE): the player signs a message and the server issues a session tied to their address. Playing stays public and needs no account.
- Sync the inventory across devices for the same wallet.
- WalletConnect / Reown AppKit for opening external wallets from mobile Chrome (needs a WalletConnect project ID).

## Milestone 4: Battle royale depth

- A shrinking safe zone (storm) and a random drop point by plane or parachute.
- Weapon slots (2 + pistol), ammo by type, medkits, armour and grenades.
- Enterable interiors and destruction by section (walls or floors instead of whole buildings).
- Sound: shots, engines, impacts, ambience per island.

## Milestone 5: Real-time multiplayer

- WebSocket match server (Edge Functions or an external authoritative server) with lobbies of up to 20 players.
- Position sync and server-side hit validation, keeping bots to fill rooms.
- Global leaderboard (kills, wins) in Netlify Database.

## Milestone 6: Art, performance and live content

- Rigged GLTF characters with mocap animations instead of procedural humanoids, with LODs.
- Automatic graphics quality presets for low-end Android, plus a PWA (installable, fullscreen, landscape).
- Catalogue management (new skins, rotating prices) from a simple admin panel.
