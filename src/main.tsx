import React, { createContext, useContext, useEffect, useMemo, useState } from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Content, loadContent, localize } from './lib/data'
import { I18nProvider, LangSwitch, useI18n } from './i18n'
import { SoundProvider } from './sound'
import Intro from './pages/Intro'
import Ask from './pages/Ask'
import Records from './pages/Records'
import Pack from './pages/Pack'
import Notebook from './pages/Notebook'
import Credits from './pages/Credits'
import '@fontsource/noto-serif-kr/korean-500.css'
import '@fontsource/noto-serif-kr/korean-600.css'
import '@fontsource/noto-serif-kr/latin-500.css'
import '@fontsource/noto-serif-kr/latin-600.css'
import '@fontsource/nanum-brush-script/korean-400.css'
import '@fontsource/gowun-batang/korean-400.css'
import '@fontsource/gowun-batang/korean-700.css'
import '@fontsource/gowun-batang/latin-400.css'
import '@fontsource/gowun-batang/latin-700.css'
import '@fontsource/song-myung/korean-400.css'
import '@fontsource/song-myung/latin-400.css'
import './styles.css'

const Ctx = createContext<Content | null>(null)
export const useContent = () => useContext(Ctx)

export function TopBar({ back, backLabel, right }: { back?: string; backLabel?: string; right?: React.ReactNode }) {
  const { t } = useI18n()
  return (
    <header className="topbar">
      {back ? <Link to={back} className="mono-link">← {backLabel}</Link> : <Link to="/" className="brand"><b>물어볼 어른</b><span>Someone to Ask</span></Link>}
      <div className="topbar-right">{right ?? <Link to="/notebook" className="mono-link">{t('notebook_link')}</Link>}<LangSwitch /></div>
    </header>
  )
}

export function Loading() {
  return <div className="loading"><span className="mono">LOADING THE ARCHIVE</span></div>
}

function Shell() {
  const loc = useLocation()
  const { lang, t } = useI18n()
  const [raw, setRaw] = useState<Content | null>(null)
  useEffect(() => { loadContent().then(setRaw) }, [])
  useEffect(() => { window.scrollTo(0, 0) }, [loc.pathname])
  const content = useMemo(() => (raw ? localize(raw, lang) : null), [raw, lang])
  return (
    <Ctx.Provider value={content}>
      <div className="grain" aria-hidden />
      <AnimatePresence mode="wait">
        <motion.div key={loc.pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.32 }}>
          <Routes location={loc}>
            <Route path="/" element={<Intro />} />
            <Route path="/ask" element={<Ask />} />
            <Route path="/records/:topicId" element={<Records />} />
            <Route path="/pack" element={<Pack />} />
            <Route path="/notebook" element={<Notebook />} />
            <Route path="/credits" element={<Credits />} />
            <Route path="*" element={<Intro />} />
          </Routes>
        </motion.div>
      </AnimatePresence>
      {content && loc.pathname !== '/' && (
        <footer className="site-foot mono">
          <span>{content.origin === 'supabase' ? t('foot_db') : `${t('foot_local')}${content.reason ? ' · ' + content.reason : ''}`}</span>
          <Link to="/credits">{t('foot_credits')}</Link>
        </footer>
      )}
    </Ctx.Provider>
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode><BrowserRouter><I18nProvider><SoundProvider><Shell /></SoundProvider></I18nProvider></BrowserRouter></React.StrictMode>,
)
