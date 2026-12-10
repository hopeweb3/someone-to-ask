import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Loading, TopBar, useContent } from '../main'
import { getDraft, matchTopics, setDraft, Topic } from '../lib/data'
import { useI18n } from '../i18n'

export default function Ask() {
  const content = useContent()
  const nav = useNavigate()
  const { t } = useI18n()
  const [text, setText] = useState(getDraft().concern || '')
  const [result, setResult] = useState<{ slugs: string[]; none: boolean } | null>(null)
  if (!content) return <Loading />

  const go = (tp: Topic, concern: string) => { setDraft({ topicSlug: tp.slug, concern, perspectiveId: '' }); nav(`/records/${tp.slug}`) }
  const find = () => {
    const list = matchTopics(text, content.topics)
    setResult({ slugs: list.map((x) => x.slug), none: list.length === 0 })
  }
  const shown = result ? (result.none ? content.topics : content.topics.filter((x) => result.slugs.includes(x.slug)).sort((a, b) => result.slugs.indexOf(a.slug) - result.slugs.indexOf(b.slug))) : []

  return (
    <div className="page ask">
      <TopBar />
      <div className="ask-grid">
        <section>
          <p className="eyebrow mono">THE QUESTION ARCHIVE</p>
          <h1 className="display">{t('ask_h')}</h1>
          <ol className="topic-list">
            {content.topics.map((tp, i) => (
              <li key={tp.slug}>
                <Link to={`/records/${tp.slug}`} onClick={() => setDraft({ topicSlug: tp.slug, concern: '', perspectiveId: '' })}>
                  <span className="mono num">{String(i + 1).padStart(2, '0')}</span>
                  <span className="t">{tp.title}</span>
                  <span className="arrow" aria-hidden>→</span>
                </Link>
              </li>
            ))}
          </ol>
        </section>

        <aside className="own">
          <p className="eyebrow mono">IN YOUR OWN WORDS</p>
          <h2>{t('own_h')}</h2>
          <textarea
            value={text} maxLength={500} rows={7}
            onChange={(e) => { setText(e.target.value); setResult(null) }}
            placeholder={t('own_ph')}
          />
          <div className="own-row">
            <span className="mono dim">{text.length} / 500</span>
            <button className="btn" disabled={!text.trim()} onClick={find}>{t('own_find')}</button>
          </div>
          <p className="fine">{t('own_private')}</p>

          {result && (
            <div className="suggest">
              <p>{result.none ? t('sug_none') : t('sug_some')}</p>
              <ul>
                {shown.map((tp) => (
                  <li key={tp.slug}><button onClick={() => go(tp, text.trim())}><span className="mono">{tp.label}</span>{tp.title}<i aria-hidden>→</i></button></li>
                ))}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  )
}
