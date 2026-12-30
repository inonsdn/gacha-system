let ctx: AudioContext | undefined
let muted = false

export const setMuted = (m: boolean) => { muted = m }

/** Must first run inside a tap, or the browser keeps audio blocked. */
function tone(type: OscillatorType, from: number, to: number, seconds: number, volume: number, delay = 0) {
  if (muted) return
  try {
    ctx ??= new AudioContext()
    void ctx.resume()
    const t = ctx.currentTime + delay
    const osc = ctx.createOscillator(), gain = ctx.createGain()
    osc.type = type
    osc.frequency.setValueAtTime(from, t)
    osc.frequency.exponentialRampToValueAtTime(to, t + seconds)
    gain.gain.setValueAtTime(volume, t)
    gain.gain.exponentialRampToValueAtTime(0.001, t + seconds)
    osc.connect(gain).connect(ctx.destination)
    osc.start(t)
    osc.stop(t + seconds)
  } catch { /* sound is a bonus */ }
}

export const sound = {
  coin: () => { tone('triangle', 1900, 1500, 0.09, 0.2); tone('triangle', 2500, 2100, 0.16, 0.16, 0.08) },
  ratchet: () => tone('square', 190, 70, 0.035, 0.09),
  drop: () => [0, 0.16, 0.27].forEach((d, i) => tone('sine', 260 - i * 30, 90, 0.1, 0.3 / (i + 1), d)),
  pop: () => tone('sine', 280, 900, 0.09, 0.3),
  reveal: (secret: boolean) =>
    (secret ? [523, 659, 784, 1047, 1319] : [523, 659, 784]).forEach((f, i) => tone('triangle', f, f, 0.28, 0.14, 0.1 + i * 0.09)),
}
