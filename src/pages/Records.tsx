import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Loading, useContent } from '../main'
import { Person, setDraft } from '../lib/data'
import Scene from '../components/Scene'

const COLORS = ['#46516B', '#755457', '#435E57']

const WIKI: Record<string, string> = {
  'yi-sun-sin': 'Yi_Sun-sin', 'kim-gu': 'Kim_Ku', 'jeong-yak-yong': 'Jeong_Yak-yong', confucius: 'Confucius',
  'marie-curie': 'Marie_Curie', 'florence-nightingale': 'Florence_Nightingale', 'benjamin-franklin': 'Benjamin_Franklin',
  'steve-jobs': 'Steve_Jobs', 'bill-gates': 'Bill_Gates', 'jeff-bezos': 'Jeff_Bezos', 'jensen-huang': 'Jensen_Huang',
  'warren-buffett': 'Warren_Buffett', 'michael-burry': 'Michael_Burry',
}
const wikiCache: Record<string, Promise<string | null>> = {}
function wikiImage(slug: string): Promise<string | null> {
  const t = WIKI[slug]
  if (!t) return Promise.resolve(null)
  return (wikiCache[slug] ||= fetch(`https://en.wikipedia.org/api/rest_v1/page/summary/${t}`)
    .then((r) => (r.ok ? r.json() : null))
    .then((j) => j?.thumbnail?.source?.replace(/\/\d+px-/, '/480px-') || j?.originalimage?.source || null)
    .catch(() => null))
}

export function Portrait({ person }: { person: Person }) {
  const [srcs, setSrcs] = useState<string[]>(person.portrait_url ? [person.portrait_url] : [])
  const [ready, setReady] = useState(false)
  useEffect(() => {
    let on = true
    wikiImage(person.slug).then((u) => { if (!on) return; setSrcs([u, person.portrait_url].filter(Boolean) as string[]); setReady(true) })
    return () => { on = false }
  }, [person.slug])
  if (srcs.length) {
    return <div className="portrait"><img key={srcs[0]} src={srcs[0]} alt={`${person.name_ko} 초상`} referrerPolicy="no-referrer" onError={() => setSrcs((s) => s.slice(1))} /></div>
  }
  if (!ready) return <div className="portrait plate" />
  return (
    <div className="portrait plate" role="img" aria-label={`${person.name_ko} 이름 도판`}>
      <span className="plate-ko">{person.name_ko.replace(/\s/g, '').slice(0, 1)}</span>
      <span className="plate-en mono">{person.name_en}</span>
    </div>
  )
}

export default function Records() {
  const { topicId } = useParams()
  const content = useContent()
  const nav = useNavigate()
  const [active, setActive] = useState(0)
  const refs = useRef<(HTMLElement | null)[]>([])

  const topic = content?.topics.find((t) => t.slug === topicId)
  const list = content ? content.perspectives.filter((p) => p.topic_slug === topicId).sort((a, b) => a.display_order - b.display_order) : []

  useEffect(() => {
    if (!list.length) return
    const io = new IntersectionObserver((es) => {
      es.forEach((e) => { if (e.isIntersecting) setActive(Number((e.target as HTMLElement).dataset.i)) })
    }, { threshold: 0.5 })
    refs.current.forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [list.length, topicId])

  if (!content) return <Loading />
  if (!topic) return <div className="page"><p className="lead">이 고민을 찾지 못했어요. <Link to="/ask">고민 목록으로 돌아가기</Link></p></div>

  const take = (id: string) => { setDraft({ topicSlug: topic.slug, perspectiveId: id }); nav('/pack') }

  return (
    <div className="records">
      <header className="rec-head">
        <Link to="/ask" className="mono-link">← 고민 목록</Link>
        <span className="rec-topic">{topic.title}</span>
      </header>

      {list.map((p, i) => (
        <section key={p.id} className="chapter" data-i={i} ref={(el) => (refs.current[i] = el)} style={{ background: COLORS[i % 3] }}>
          <div className="chapter-body">
            <motion.div className="ch-left" initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.4 }} transition={{ duration: 0.7 }}>
              <Portrait person={p.person} />
              <p className="mono ch-no">{String(i + 1).padStart(2, '0')} / {String(list.length).padStart(2, '0')}</p>
              <h2>{p.person.name_ko}</h2>
              <p className="mono ch-en">{p.person.name_en}{p.person.occupation ? ` · ${p.person.occupation}` : ''}</p>
              <p className="ch-view"><span className="mono">관점</span>{p.title}</p>
            </motion.div>
            <motion.div className="ch-right" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ amount: 0.3 }} transition={{ duration: 0.8, delay: 0.1 }}>
              <p className="tag mono">기록 · 실제 삶에 대한 편집 요약</p>
              {p.historical_context.split('\n\n').map((para, k) => <p key={k} className="story">{para}</p>)}
              {p.source_url && <a className="source mono" href={p.source_url} target="_blank" rel="noreferrer">출처 · {p.source_title} ↗</a>}
              <div className="take">
                <p className="tag mono">가져갈 질문 · 서비스가 제안하는 질문</p>
                <p className="q">{p.takeaway_question}</p>
                <button className="btn light" onClick={() => take(p.id)}>이 질문 가져가기 →</button>
              </div>
            </motion.div>
          </div>
          <Scene type={p.person.scene_type} />
        </section>
      ))}

      <nav className="rec-nav" aria-label="인물 이동">
        {list.map((p, i) => (
          <button key={p.id} className={i === active ? 'on' : ''} onClick={() => refs.current[i]?.scrollIntoView({ behavior: 'smooth' })}>
            {p.person.name_ko}
          </button>
        ))}
      </nav>
    </div>
  )
}
