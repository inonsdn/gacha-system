import catalog from '../../backend/catalog.json'

export type Item = { id: string; name: string; secret: boolean; count: number; remaining: number }
export type Machine = {
  id: string; name: string; shop: string; kind: string; price: number
  color: string; capsule: string; total: number; remaining: number; items: Item[]
}
export type Draw = { itemId: string; machine: Machine }

/** `code` is the server's error code, or "network" when no answer came back. */
export class ApiError extends Error {
  constructor(public code: string) { super(code) }
}

export interface Api {
  /** True when other people pull from the same stock, so it must be refreshed. */
  shared: boolean
  machines(): Promise<Machine[]>
  /** Repeating a requestId returns the same capsule, so retries are safe. */
  draw(machineId: string, requestId: string): Promise<Draw>
  reset(): Promise<Machine[]>
}

async function call<T>(path: string, body?: unknown): Promise<T> {
  let res: Response
  try {
    res = await fetch('/api' + path, body === undefined ? undefined : {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
    })
  } catch {
    throw new ApiError('network')
  }
  if (!res.ok) throw new ApiError((await res.json().catch(() => ({}))).error ?? 'network')
  return res.json()
}

const server: Api = {
  shared: true,
  machines: () => call('/machines'),
  draw: (id, requestId) => call(`/machines/${encodeURIComponent(id)}/draw`, { requestId }),
  reset: () => call('/reset', {}),
}

/** Uniform integer in [0, n). */
function randomInt(n: number) {
  const limit = Math.floor(2 ** 32 / n) * n
  const buf = new Uint32Array(1)
  do crypto.getRandomValues(buf); while (buf[0] >= limit)
  return buf[0] % n
}

const STOCK = 'gacha.stock'

/** The same rules as backend/store.go, for the build that has no server. */
function makeLocal(): Api {
  let left: Record<string, number> = {}
  try { left = JSON.parse(localStorage.getItem(STOCK) ?? '{}') ?? {} } catch { /* storage is optional */ }
  const save = () => { try { localStorage.setItem(STOCK, JSON.stringify(left)) } catch { /* optional */ } }
  const list = (): Machine[] => catalog.map(({ items: raw, ...m }) => {
    const items = raw.map(({ start, ...it }) => ({
      ...it, secret: 'secret' in it, remaining: Math.min(it.count, Math.max(0, left[it.id] ?? start)),
    }))
    const sum = (k: 'count' | 'remaining') => items.reduce((n, it) => n + it[k], 0)
    return { ...m, items, total: sum('count'), remaining: sum('remaining') }
  })
  return {
    shared: false,
    machines: async () => list(),
    async draw(id) {
      const m = list().find((m) => m.id === id)
      if (!m) throw new ApiError('not_found')
      if (!m.remaining) throw new ApiError('sold_out')
      let pick = randomInt(m.remaining)
      const item = m.items.find((it) => (pick -= it.remaining) < 0)!
      left[item.id] = item.remaining - 1
      save()
      return { itemId: item.id, machine: list().find((m) => m.id === id)! }
    },
    async reset() { left = {}; save(); return list() },
  }
}

export const api: Api = import.meta.env.MODE === 'demo' ? makeLocal() : server

export const newRequestId = () =>
  Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('')
