import { Loading, TopBar, useContent } from '../main'
import { useI18n } from '../i18n'

export default function Credits() {
  const content = useContent()
  const { t } = useI18n()
  if (!content) return <Loading />
  const sources = new Map<string, { title: string; people: Set<string> }>()
  content.perspectives.forEach((p) => {
    if (!p.source_url) return
    const s = sources.get(p.source_url) || { title: p.source_title || p.source_url, people: new Set<string>() }
    s.people.add(p.person.name); sources.set(p.source_url, s)
  })
  return (
    <div className="page credits">
      <TopBar />
      <p className="eyebrow mono">SOURCES & CREDITS</p>
      <h1 className="display">{t('cr_h')}</h1>
      <p className="fine">{t('cr_fine')}</p>
      <h2>{t('cr_portraits')}</h2>
      <ul className="cred">
        {content.people.map((p) => (
          <li key={p.slug}><b>{p.name}</b><a href={`https://en.wikipedia.org/wiki/${p.name_en.replace(/ /g, '_')}`} target="_blank" rel="noreferrer">{t('cr_portrait_src')}</a></li>
        ))}
      </ul>
      <h2>{t('cr_sources')}</h2>
      <ul className="cred">
        {[...sources.entries()].map(([url, s]) => (
          <li key={url}><b>{[...s.people].join(', ')}</b><a href={url} target="_blank" rel="noreferrer">{s.title} ↗</a></li>
        ))}
      </ul>
      <p className="fine">{t('cr_scenes')}</p>
      <p className="fine">{t('cr_music')}</p>
    </div>
  )
}
