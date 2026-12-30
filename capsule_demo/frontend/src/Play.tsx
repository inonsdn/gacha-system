import { type PointerEvent, useCallback, useEffect, useRef, useState } from 'react'
import { ApiError, type Item, type Machine, newRequestId } from './api'
import { ballColor, Capsule, MachineArt } from './MachineArt'
import { sound } from './sound'
import { Toy } from './Toy'

type Stage = 'idle' | 'ready' | 'dropping' | 'landed' | 'open'
const FULL_TURN = 360
const CLICK_EVERY = 30

export function Play({ machine, draw }: { machine: Machine; draw: (machineId: string, requestId: string) => Promise<string> }) {
  const [stage, setStage] = useState<Stage>('idle')
  const [angle, setAngle] = useState(0)
  const [prize, setPrize] = useState<{ item: Item; color: string }>()
  const [problem, setProblem] = useState('')
  const turned = useRef(0)
  const lastPointer = useRef<number | null>(null)
  const frame = useRef(0)
  // Kept until the machine answers, so a retry can't take a second capsule.
  const requestId = useRef('')

  useEffect(() => () => cancelAnimationFrame(frame.current), [])

  const insertCoin = () => {
    sound.coin()
    setProblem('')
    turned.current = 0
    setAngle(0)
    requestId.current ||= newRequestId()
    setStage('ready')
  }

  const finishTurn = useCallback(async () => {
    setStage('dropping')
    const color = ballColor(machine, machine.remaining - 1)
    try {
      const [itemId] = await Promise.all([draw(machine.id, requestId.current), new Promise((r) => setTimeout(r, 700))])
      requestId.current = ''
      setPrize({ item: machine.items.find((it) => it.id === itemId)!, color })
      sound.drop()
      setStage('landed')
    } catch (e) {
      const soldOut = e instanceof ApiError && e.code === 'sold_out'
      if (soldOut) requestId.current = ''
      setProblem(soldOut ? 'มีคนหมุนลูกสุดท้ายไปก่อนพอดี ตู้นี้หมดแล้ว' : 'สัญญาณหลุด หยอดแล้วหมุนอีกครั้งได้เลย จะไม่ถูกนับซ้ำ')
      setStage('idle')
    }
  }, [draw, machine])

  /** Turn the knob clockwise. Like the real thing, it never turns back. */
  const turnBy = (degrees: number) => {
    if (turned.current >= FULL_TURN || degrees <= 0) return
    const before = turned.current
    turned.current = Math.min(FULL_TURN, before + degrees)
    setAngle(turned.current)
    if (Math.floor(before / CLICK_EVERY) !== Math.floor(turned.current / CLICK_EVERY)) {
      sound.ratchet()
      navigator.vibrate?.(8)
    }
    if (turned.current >= FULL_TURN) { cancelAnimationFrame(frame.current); frame.current = 0; void finishTurn() }
  }
  const turnRef = useRef(turnBy)
  turnRef.current = turnBy

  const autoTurn = () => {
    if (frame.current) return
    let last = performance.now()
    const step = (now: number) => {
      frame.current = requestAnimationFrame(step)
      const elapsed = Math.min(50, now - last)
      last = now
      turnRef.current(elapsed * 0.33)
    }
    frame.current = requestAnimationFrame(step)
  }

  const pointerAngle = (e: PointerEvent) => {
    const box = e.currentTarget.getBoundingClientRect()
    return Math.atan2(e.clientY - box.top - box.height / 2, e.clientX - box.left - box.width / 2) * 180 / Math.PI
  }
  const letGo = () => { lastPointer.current = null }
  const knob = {
    onPointerDown: (e: PointerEvent) => {
      if (stage !== 'ready') return
      e.currentTarget.setPointerCapture(e.pointerId)
      lastPointer.current = pointerAngle(e)
    },
    onPointerMove: (e: PointerEvent) => {
      if (stage !== 'ready' || lastPointer.current === null) return
      const now = pointerAngle(e)
      const delta = ((now - lastPointer.current + 540) % 360) - 180
      lastPointer.current = now
      turnBy(delta)
    },
    onPointerUp: letGo,
    onPointerCancel: letGo,
  }

  const openPrize = () => { sound.pop(); if (prize) sound.reveal(prize.item.secret); setStage('open') }
  const close = () => { setStage('idle'); setPrize(undefined); setAngle(0); turned.current = 0 }

  const empty = machine.remaining === 0
  const action = {
    idle: { label: empty ? 'ตู้นี้หมดแล้ว' : `หยอดเหรียญ ฿${machine.price}`, run: insertCoin, off: empty, hint: empty ? 'กลับไปเลือกตู้อื่นได้เลย' : 'เหรียญสมมติ หมุนได้ฟรี' },
    ready: { label: 'หมุนให้เลย', run: autoTurn, off: false, hint: 'ลากลูกบิดตามเข็มนาฬิกาให้ครบรอบ หรือกดปุ่ม' },
    dropping: { label: 'กำลังหล่น…', run: () => {}, off: true, hint: 'กึก กึก กึก' },
    landed: { label: 'เปิดแคปซูล', run: openPrize, off: false, hint: 'ได้แล้ว แตะที่ลูกเพื่อเปิด' },
    open: { label: 'เปิดแคปซูล', run: () => {}, off: true, hint: '' },
  }[stage]

  return (
    <main className="play">
      <section className="stage" data-stage={stage}>
        <MachineArt machine={machine} angle={angle} coin={stage === 'ready'} knob={knob}
          shaking={stage === 'dropping' || (stage === 'ready' && angle > 0)}
          prize={stage === 'landed' ? prize?.color : undefined} onPrize={openPrize} />
        <div className="controls">
          <p className={problem ? 'hint problem' : 'hint'} aria-live="polite">{problem || action.hint}</p>
          <button id="action" className="action" disabled={action.off} onClick={action.run}>{action.label}</button>
        </div>
      </section>
      <section className="inside">
        <h1>{machine.name}</h1>
        <p>{machine.kind} จาก {machine.shop}</p>
        <h2>ในตู้ตอนนี้มีอะไรบ้าง</h2>
        <ul>
          {machine.items.map((it) => (
            <li key={it.id} className={it.remaining ? '' : 'gone'}>
              <Toy id={it.id} hidden={it.secret} />
              <div>
                <b>{it.secret ? 'ตัวลับ' : it.name}</b>
                <span>เหลือ {it.remaining} จาก {it.count} ลูก</span>
              </div>
              <strong>{it.remaining ? percent(it.remaining / machine.remaining) : 'หมด'}</strong>
            </li>
          ))}
        </ul>
        <p className="note">โอกาสคิดจากลูกที่เหลืออยู่จริง และเปลี่ยนทุกครั้งที่มีคนหมุน</p>
      </section>
      {stage === 'open' && prize && <Reveal prize={prize} remaining={machine.remaining} onClose={close} onAgain={() => { close(); insertCoin() }} />}
    </main>
  )
}

const percent = (p: number) => (p === 1 ? '100%' : `${(p * 100).toFixed(1)}%`)

function Reveal({ prize, remaining, onClose, onAgain }: { prize: { item: Item; color: string }; remaining: number; onClose: () => void; onAgain: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null)
  useEffect(() => { dialog.current?.showModal() }, [])
  const { item, color } = prize
  return (
    <dialog ref={dialog} className={item.secret ? 'reveal secret' : 'reveal'} onCancel={onClose} aria-labelledby="won">
      <div className="burst" aria-hidden="true">
        <svg viewBox="-60 -60 120 120" className="half top"><g clipPath="inset(0 0 50% 0)"><Capsule color={color} r={52} /></g></svg>
        <svg viewBox="-60 -60 120 120" className="half bottom"><g clipPath="inset(50% 0 0 0)"><Capsule color={color} r={52} /></g></svg>
        <Toy id={item.id} />
      </div>
      <h2 id="won">{item.name}</h2>
      <p>{item.secret ? 'ตัวลับ! ทั้งตู้มีแค่ลูกเดียว' : 'เก็บเข้าคอลเลกชันให้แล้ว'}</p>
      {remaining > 0 && <button id="again" className="action" onClick={onAgain}>หมุนอีกลูก (เหลือ {remaining})</button>}
      <button id="close" className="pill" onClick={onClose}>กลับไปที่ตู้</button>
    </dialog>
  )
}
