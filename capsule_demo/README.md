# Gachapon demo

A playable demo of an online gachapon hall. Pick a machine, see how many balls are
left, insert a pretend coin, turn the knob, open the capsule. Shops, items and prices
are made up. It stands alone and does not use the other services in this repository. There is no payment, login or shipping.

- `backend/`: Go, standard library only. Stock lives in memory, so a restart refills it.
- `frontend/`: React, TypeScript, Vite.
- `backend/catalog.json`: the machines and their stock, used by both.

## Run

    cd frontend && npm install && npm run build
    cd ../backend && go run .          # http://localhost:8080

For frontend work, run `go run .` in `backend/` and `npm run dev` in `frontend/`.
Backend tests: `go test -race ./...`

`npm run build:demo` writes `frontend/dist-demo/index.html`, one file that runs with no
server. Its stock lives in each visitor's browser, so visitors do not share machines.

## API

| Call | Result |
| --- | --- |
| `GET /api/machines` | every machine with its stock |
| `GET /api/machines/{id}` | one machine |
| `POST /api/machines/{id}/draw` with `{"requestId":"..."}` | takes one capsule; 409 `sold_out` when empty |
| `POST /api/reset` | refills everything (demo only, open to anyone) |

Every remaining capsule is equally likely. Repeating a `requestId` returns the same
capsule, so a retry after a lost connection never takes a second one.
