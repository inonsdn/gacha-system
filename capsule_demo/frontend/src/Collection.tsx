import type { Machine } from './api'
import type { Owned } from './App'
import { Toy } from './Toy'

export function Collection({ machines, owned }: { machines: Machine[]; owned: Owned }) {
  const any = machines.some((m) => m.items.some((it) => owned[it.id]))
  return (
    <main className="collection">
      <h1>ของที่ได้</h1>
      {!any && <p>ยังไม่มีของสักชิ้น เลือกตู้แล้วลองหมุนลูกแรกได้เลย</p>}
      {machines.map((m) => (
        <section key={m.id}>
          <h2><a href={'#' + m.id}>{m.name}</a> <span>{m.items.filter((it) => owned[it.id]).length} จาก {m.items.length} แบบ</span></h2>
          <ul>
            {m.items.map((it) => (
              <li key={it.id}>
                <Toy id={it.id} hidden={!owned[it.id]} />
                <b>{owned[it.id] ? it.name : it.secret ? 'ตัวลับ' : 'ยังไม่ได้'}</b>
                {owned[it.id] > 1 && <span>× {owned[it.id]}</span>}
              </li>
            ))}
          </ul>
        </section>
      ))}
    </main>
  )
}
