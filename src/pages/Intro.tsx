import { useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion'
import Cassette from '../components/Cassette'
import { LangSwitch, useI18n } from '../i18n'
import { useSound } from '../sound'
import { STRIP_L, STRIP_R } from '../heroPaths'
import '../hero.css'

// Short mechanical click, synthesised. Only ever runs after a user gesture.
function clickSound() {
  try {
    const AC = (window as any).AudioContext || (window as any).webkitAudioContext
    if (!AC) return
    const ctx = new AC()
    const len = Math.floor(ctx.sampleRate * 0.07)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 6)
    const src = ctx.createBufferSource(); src.buffer = buf
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 1800; bp.Q.value = 0.8
    const g = ctx.createGain(); g.gain.value = 0.5
    src.connect(bp).connect(g).connect(ctx.destination); src.start()
    const o = ctx.createOscillator(); const og = ctx.createGain()
    o.frequency.setValueAtTime(140, ctx.currentTime); o.frequency.exponentialRampToValueAtTime(55, ctx.currentTime + 0.09)
    og.gain.setValueAtTime(0.35, ctx.currentTime); og.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.11)
    o.connect(og).connect(ctx.destination); o.start(); o.stop(ctx.currentTime + 0.12)
    setTimeout(() => ctx.close(), 400)
  } catch { /* sound is optional */ }
}

export default function Intro() {
  const nav = useNavigate()
  const { t, lang } = useI18n()
  const sound = useSound()
  const [pressed, setPressed] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const mx = useMotionValue(0)
  const my = useMotionValue(0)
  const sx = useSpring(mx, { stiffness: 70, damping: 16 })
  const sy = useSpring(my, { stiffness: 70, damping: 16 })
  const rotateY = useTransform(sx, [-1, 1], [-9, 9])
  const rotateX = useTransform(sy, [-1, 1], [7, -5])
  const glossX = useTransform(sx, [-1, 1], [180, 900])

  const move = (e: React.PointerEvent) => {
    const r = stage.current?.getBoundingClientRect()
    if (!r) return
    mx.set(((e.clientX - r.left) / r.width) * 2 - 1)
    my.set(((e.clientY - r.top) / r.height) * 2 - 1)
  }
  const start = () => {
    if (pressed) return
    setPressed(true)
    clickSound()
    sound.start()
    setTimeout(() => nav('/ask'), 520)
  }

  return (
    <div className="intro" ref={stage} onPointerMove={move} onPointerLeave={() => { mx.set(0); my.set(0) }}>
      <header className="intro-head">
        <Link to="/" className="brand"><b>물어볼 어른</b><span>Someone to Ask</span></Link>
        <div className="topbar-right"><Link to="/notebook" className="mono-link">{t('notebook_link')}</Link><LangSwitch /></div>
      </header>

      <main className="intro-main">
        <div className="hero-clip">
          <div className="hero-stage">
            <div className="hero-art" aria-hidden>
              <div className="glow"><i className="layer strip-l" /><i className="layer strip-r" /></div>
              <svg className="flow" viewBox="0 0 1280 390" preserveAspectRatio="none">
                <path d={STRIP_L} /><path d={STRIP_R} />
              </svg>
              {['f1', 'f2', 'f3', 'f4', 'f5'].map((f) => <i key={f} className={`layer fig ${f}`} />)}
            </div>
            <div className="cassette-stage">
              <motion.button
                type="button" className="cassette-btn" aria-label={t('play_aria')} onClick={start}
                style={{ rotateX, rotateY }}
                animate={pressed ? { scale: 0.965, y: 8 } : { scale: 1, y: 0 }}
                transition={{ type: 'spring', stiffness: 260, damping: 18 }}
              >
                <Cassette glossX={glossX} fast={pressed} />
              </motion.button>
            </div>
          </div>
        </div>

        <div className={`intro-copy l-${lang}`}>
          <h1>{t('intro_title')}</h1>
          <p className="intro-en">{t('intro_sub')}</p>
          <p className="intro-sub">{t('intro_l1')}<br />{t('intro_pre')}<em>{t('intro_em')}</em>{t('intro_post')}</p>
          <button type="button" className={`play ${pressed ? 'is-down' : ''}`} onClick={start}>
            <i aria-hidden>▶</i>{t('play')}
          </button>
        </div>
      </main>

      <footer className="intro-foot">
        <span>SIDE A</span><span>13 LIVES · 8 QUESTIONS</span><span>C-60</span>
      </footer>
    </div>
  )
}
