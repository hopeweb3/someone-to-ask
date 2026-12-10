import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TopBar } from '../main'
import { deleteNote, downloadIcs, getNotes, noteText } from '../lib/data'

export default function Notebook() {
  const [notes, setNotes] = useState(getNotes)
  const [copied, setCopied] = useState('')
  const copy = async (id: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(''), 1600) } catch { setCopied('') }
  }
  return (
    <div className="page notebook">
      <TopBar right={<Link to="/ask" className="mono-link">다른 고민 탐색하기 →</Link>} />
      <p className="eyebrow mono">MY NOTEBOOK</p>
      <h1 className="display">나의 노트</h1>
      <p className="fine">이 기록은 이 브라우저에만 저장되고, 다른 사람에게 보이지 않아요.</p>

      {notes.length === 0 ? (
        <div className="empty">
          <h2>아직 저장한 질문이 없어요.</h2>
          <p>첫 번째 고민을 선택하고<br />나만의 질문을 남겨보세요.</p>
          <Link className="btn" to="/ask">고민 고르러 가기 →</Link>
        </div>
      ) : (
        <ol className="notes">
          {notes.map((n, i) => (
            <li key={n.id}>
              <div className="note-meta mono">
                <span>{String(notes.length - i).padStart(2, '0')}</span>
                <span>{new Date(n.createdAt).toLocaleDateString('ko-KR')} 작성</span>
                <span>{n.personName} · {n.perspectiveTitle}</span>
              </div>
              <p className="note-topic">{n.topicTitle}</p>
              {n.concern && <p className="note-concern">{n.concern}</p>}
              <p className="note-q">{n.question}</p>
              <dl>
                <dt className="mono">이번 주에 실천할 한 가지</dt><dd>{n.action || '아직 적지 않았어요.'}</dd>
                <dt className="mono">다시 생각해 볼 날짜</dt><dd>{n.revisitDate}</dd>
              </dl>
              <div className="note-actions">
                <button className="btn ghost" onClick={() => copy(n.id, noteText(n))}>{copied === n.id ? '복사했어요' : '메모 복사'}</button>
                <button className="btn ghost" onClick={() => downloadIcs(n)}>캘린더에 추가 (.ics)</button>
                <Link className="btn ghost" to="/ask">다른 고민 탐색하기</Link>
                <button className="link" onClick={() => { if (confirm('이 노트를 지울까요?')) { deleteNote(n.id); setNotes(getNotes()) } }}>지우기</button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
