import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loading, TopBar, useContent } from '../main'
import { getDraft, matchTopics, setDraft, Topic } from '../lib/data'

export default function Ask() {
  const content = useContent()
  const nav = useNavigate()
  const [text, setText] = useState(getDraft().concern || '')
  const [result, setResult] = useState<{ list: Topic[]; none: boolean } | null>(null)
  if (!content) return <Loading />

  const go = (t: Topic, concern: string) => { setDraft({ topicSlug: t.slug, concern, perspectiveId: '' }); nav(`/records/${t.slug}`) }
  const find = () => {
    const list = matchTopics(text, content.topics)
    setResult({ list, none: list.length === 0 })
  }

  return (
    <div className="page ask">
      <TopBar />
      <div className="ask-grid">
        <section>
          <p className="eyebrow mono">THE QUESTION ARCHIVE</p>
          <h1 className="display">어떤 고민이 있나요?</h1>
          <ol className="topic-list">
            {content.topics.map((t, i) => (
              <li key={t.slug}>
                <Link to={`/records/${t.slug}`} onClick={() => setDraft({ topicSlug: t.slug, concern: '', perspectiveId: '' })}>
                  <span className="mono num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="t">{t.title}</span>
                  <span className="arrow" aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <aside className="own">
          <p className="eyebrow mono">IN YOUR OWN WORDS</p>
          <h2>내 고민을 직접 적어볼래요.</h2>
          <textarea
            value={text} maxLength={500} rows={7}
            onChange={(e) => { setText(e.target.value); setResult(null) }}
            placeholder={'"다음 학기에 휴학하고 스타트업에서 일하고 싶은데, 다른 친구들보다 뒤처질까 봐 고민이에요."'}
          />
          <div className="own-row">
            <span className="mono dim">{text.length} / 500</span>
            <button className="btn" disabled={!text.trim()} onClick={find}>비슷한 고민 찾아보기 →</button>
          </div>
          <p className="fine">적은 내용은 이 기기에만 남고, 서버로 보내지 않아요.</p>

          {result && (
            <div className="suggest">
              {result.none ? (
                <p>딱 맞는 주제를 찾지 못했어요. 아래 전체 주제에서 가장 가까운 것을 골라 주세요.</p>
              ) : (
                <p>이런 고민과 가까워 보여요. 직접 골라 주세요.</p>
              )}
              <ul>
                {(result.none ? content.topics : result.list).map((t) => (
                  <li key={t.slug}><button onClick={() => go(t, text.trim())}><span className="mono">{t.label}</span>{t.title}<i aria-hidden>→</i></button></li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
