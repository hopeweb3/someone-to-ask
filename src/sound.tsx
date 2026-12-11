import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

// Background music: an original piano piece made for this project (public/theme.mp3).
// Browsers block sound before a user gesture, so it starts on the first Play press or toggle.
type S = { on: boolean; playing: boolean; start: () => void; toggle: () => void }
const Ctx = createContext<S>({ on: true, playing: false, start: () => {}, toggle: () => {} })
export const useSound = () => useContext(Ctx)

const pref = () => { try { return localStorage.getItem('sta.sound') !== 'off' } catch { return true } }

export function SoundProvider({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLAudioElement | null>(null)
  const fade = useRef<number>()
  const [on, setOn] = useState(pref)
  const [playing, setPlaying] = useState(false)

  const el = () => {
    if (!ref.current) {
      const a = new Audio('/theme.mp3')
      a.loop = true; a.preload = 'none'; a.volume = 0
      a.addEventListener('playing', () => setPlaying(true))
      a.addEventListener('pause', () => setPlaying(false))
      ref.current = a
    }
    return ref.current
  }
  const ramp = (to: number, then?: () => void) => {
    const a = el(); window.clearInterval(fade.current)
    fade.current = window.setInterval(() => {
      const d = to - a.volume
      if (Math.abs(d) < 0.03) { a.volume = to; window.clearInterval(fade.current); then?.(); return }
      a.volume = Math.max(0, Math.min(1, a.volume + Math.sign(d) * 0.03))
    }, 60)
  }
  const play = useCallback(() => { const a = el(); a.play().then(() => ramp(0.5)).catch(() => { /* blocked or missing: stay silent */ }) }, [])
  const start = useCallback(() => { if (pref() && el().paused) play() }, [play])
  const toggle = useCallback(() => {
    const a = el()
    if (a.paused) { setOn(true); try { localStorage.setItem('sta.sound', 'on') } catch { /* noop */ } play() }
    else { setOn(false); try { localStorage.setItem('sta.sound', 'off') } catch { /* noop */ } ramp(0, () => a.pause()) }
  }, [play])
  useEffect(() => () => { window.clearInterval(fade.current); ref.current?.pause() }, [])

  const value = useMemo(() => ({ on, playing, start, toggle }), [on, playing, start, toggle])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function SoundToggle({ labelOn, labelOff }: { labelOn: string; labelOff: string }) {
  const { playing, toggle } = useSound()
  return (
    <button type="button" className={`snd ${playing ? 'on' : ''}`} onClick={toggle} aria-pressed={playing} aria-label={playing ? labelOff : labelOn} title={playing ? labelOff : labelOn}>
      <span className="bars" aria-hidden><i /><i /><i /></span>
    </button>
  )
}
