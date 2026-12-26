# ChessLab

Local-first completed-game chess analysis. React/Vite, chess.js and Stockfish 19 Lite WASM.

## Getting started
- `npm ci`
- `npm test`
- `npm run dev`
- `npm run build` (static files in dist)

The exact pinned Stockfish package supplies the runtime files automatically before dev/build. The engine source is available at https://github.com/nmrugg/stockfish.js/tree/v19.0.2, GPLv3 license in public/engine/COPYING.txt.

This public baseline is adapted from ChessLab v6. Private games, user identifiers, saved commentary, cached evaluations, and hosted cloud/connector backend were excluded. Only synthetic example positions are included. Analysis and saved games use browser-local storage. Chess.com browser import depends on their API availability; PGN import remains available. No accounts or server credentials are required. The next step is to refine the UI, offline game review and aggregate analytics.
