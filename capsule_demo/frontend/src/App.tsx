import { useCallback, useEffect, useState } from 'react'
import { api, ApiError, type Machine } from './api'
import { Collection } from './Collection'
import { MachineArt } from './MachineArt'
import { Play } from './Play'
import { setMuted } from './sound'

/** How many of each item this visitor has won, by item id. */
export type Owned = Record<string, number>
const OWNED = 'gacha.owned'

function loadOwned(): Owned {
  try { return JSON.parse(localStorage.getItem(OWNED) ?? '{}') ?? {} } catch { return {} }
}

function useHash() {
  const read = () => location.hash.slice(1)
  const [hash, setHash] = useState(read)
  useEffect(() => {
    const on = () => { setHash(read()); scrollTo(0, 0) }
    addEventListener('hashchange', on)
    return () => removeEventListener('hashchange', on)
  }, [])
  return hash
}

export function App() {
  const [machines, setMachines] = useState<Machine[]>()
  const [failed, setFailed] = useState(false)
  const [owned, setOwned] = useState(loadOwned)
  const [mute, setMute] = useState(false)
  const hash = useHash()

  const refresh = useCallback(async () => {
    try { setMachines(await api.machines()); setFailed(false) } catch { setFailed(true) }
  }, [])

  useEffect(() => {
    void refresh()
    if (!api.shared) return
    const timer = setInterval(() => { if (!document.hidden) void refresh() }, 5000)
    return () => clearInterval(timer)
  }, [refresh])

  useEffect(() => { try { localStorage.setItem(OWNED, JSON.stringify(owned)) } catch { /* optional */ } }, [owned])

  // The prize is recorded as soon as the machine gives it out, so leaving the
  // page before opening the capsule never loses it.
  const draw = useCallback(async (machineId: string, requestId: string) => {
    try {
      const d = await api.draw(machineId, requestId)
      setMachines((ms) => ms?.map((m) => (m.id === machineId ? d.machine : m)))
      setOwned((o) => ({ ...o, [d.itemId]: (o[d.itemId] ?? 0) + 1 }))
      return d.itemId
    } catch (e) {
      if (e instanceof ApiError && e.code === 'sold_out') void refresh()
      throw e
    }
  }, [refresh])

  const reset = async () => {
    try { setMachines(await api.reset()); setOwned({}); setFailed(false) } catch { setFailed(true) }
  }

  const machine = machines?.find((m) => m.id === hash)
  const total = Object.values(owned).reduce((a, b) => a + b, 0)

  return (
    <>
      <header>
        {hash ? <a className="pill" href="#">‹ ทุกตู้</a> : <strong>ตู้กาชาปอง</strong>}
        <span className="grow" />
        <button id="sound" className="pill" aria-pressed={!mute} onClick={() => { setMuted(!mute); setMute(!mute) }}>
          {mute ? 'เปิดเสียง' : 'ปิดเสียง'}
        </button>
        {hash !== 'collection' && <a className="pill dark" href="#collection">ของที่ได้ {total}</a>}
      </header>
      {failed && <p className="alert" role="alert">เชื่อมต่อตู้ไม่ได้ <button id="retry" onClick={refresh}>ลองใหม่</button></p>}
      {!machines ? <main>{!failed && <p className="wait">กำลังเปิดไฟตู้…</p>}</main>
        : hash === 'collection' ? <Collection machines={machines} owned={owned} />
          : machine ? <Play key={machine.id} machine={machine} draw={draw} />
            : <Hall machines={machines} />}
      <footer>
        <p>เดโมนี้ใช้ร้าน ของ และราคาสมมติ ยังไม่มีการจ่ายเงินและไม่มีการส่งของจริง</p>
        <button id="reset" className="pill" onClick={reset}>เติมลูกทุกตู้และเริ่มใหม่</button>
      </footer>
    </>
  )
}

function Hall({ machines }: { machines: Machine[] }) {
  return (
    <main>
      <h1>เลือกตู้ที่อยากหมุน</h1>
      <ul className="hall">
        {machines.map((m) => (
          <li key={m.id}>
            <a href={'#' + m.id}>
              <MachineArt machine={m} />
              <span className="floor">
                <b>{m.name}</b>
                <span>{m.shop}</span>
                <strong className={m.remaining <= 5 ? 'low' : ''}>
                  {m.remaining ? `เหลือ ${m.remaining} ลูก` : 'หมดแล้ว'}
                </strong>
                <span>จาก {m.total} ลูก · ฿{m.price}</span>
              </span>
            </a>
          </li>
        ))}
        <li className="vacant">
          <MachineArt machine={{ name: 'ร้านของคุณ', price: 0, color: '#8d84a3', capsule: '#fff', remaining: 0, total: 0 }} />
          <span className="floor"><b>ตู้ว่าง</b><span>รอศิลปินคนต่อไปมาเปิดร้าน ใส่ของเอง ตั้งราคาเอง</span></span>
        </li>
      </ul>
    </main>
  )
}
