import { Loading, TopBar, useContent } from '../main'

export default function Credits() {
  const content = useContent()
  if (!content) return <Loading />
  const sources = new Map<string, { title: string; people: Set<string> }>()
  content.perspectives.forEach((p) => {
    if (!p.source_url) return
    const s = sources.get(p.source_url) || { title: p.source_title || p.source_url, people: new Set<string>() }
    s.people.add(p.person.name_ko); sources.set(p.source_url, s)
  })
  return (
    <div className="page credits">
      <TopBar />
      <p className="eyebrow mono">SOURCES & CREDITS</p>
      <h1 className="display">출처와 초상 크레디트</h1>
      <p className="fine">본문은 아래 자료에 근거한 편집 요약이며, 인물의 발언을 지어내지 않습니다. 질문은 서비스가 제안하는 것입니다.</p>
      <h2>초상</h2>
      <ul className="cred">
        {content.people.map((p) => <li key={p.slug}><b>{p.name_ko}</b><a href={`https://en.wikipedia.org/wiki/${p.name_en.replace(/ /g, '_')}`} target="_blank" rel="noreferrer">Wikipedia 문서의 대표 이미지 (Wikimedia Commons, 라이선스는 해당 파일 페이지 참조) ↗</a></li>)}
      </ul>
      <h2>기록의 출처</h2>
      <ul className="cred">
        {[...sources.entries()].map(([url, s]) => (
          <li key={url}><b>{[...s.people].join(', ')}</b><a href={url} target="_blank" rel="noreferrer">{s.title} ↗</a></li>
        ))}
      </ul>
      <p className="fine">시대 배경 그림은 이 서비스를 위해 직접 그린 선화입니다.</p>
    </div>
  )
}
