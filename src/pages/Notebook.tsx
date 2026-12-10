import { useState } from 'react'
import { Link } from 'react-router-dom'
import { TopBar } from '../main'
import { deleteNote, downloadIcs, getNotes, NoteLabels, noteText } from '../lib/data'
import { useI18n } from '../i18n'

export default function Notebook() {
  const { t, lang } = useI18n()
  const [notes, setNotes] = useState(getNotes)
  const [copied, setCopied] = useState('')
  const L: NoteLabels = { think: t('ics_title'), q: t('l_myq'), action: t('l_action'), person: t('l_person'), date: t('l_date'), concern: t('l_concern') }
  const locale = lang === 'ko' ? 'ko-KR' : lang === 'zh' ? 'zh-CN' : 'en-US'
  const copy = async (id: string, text: string) => {
    try { await navigator.clipboard.writeText(text); setCopied(id); setTimeout(() => setCopied(''), 1600) } catch { setCopied('') }
  }
  return (
    <div className="page notebook">
      <TopBar right={<Link to="/ask" className="mono-link">{t('nb_explore')} →</Link>} />
      <p className="eyebrow mono">MY NOTEBOOK</p>
      <h1 className="display">{t('nb_h')}</h1>
      <p className="fine">{t('nb_private')}</p>

      {notes.length === 0 ? (
        <div className="empty">
          <h2>{t('nb_empty_h')}</h2>
          <p>{t('nb_empty_p')}</p>
          <Link className="btn" to="/ask">{t('go_pick')}</Link>
        </div>
      ) : (
        <ol className="notes">
          {notes.map((n, i) => (
            <li key={n.id}>
              <div className="note-meta mono">
                <span>{String(notes.length - i).padStart(2, '0')}</span>
                <span>{new Date(n.createdAt).toLocaleDateString(locale)} {t('nb_written')}</span>
                <span>{n.personName} · {n.perspectiveTitle}</span>
              </div>
              <p className="note-topic">{n.topicTitle}</p>
              {n.concern && <p className="note-concern">{n.concern}</p>}
              <p className="note-q">{n.question}</p>
              <dl>
                <dt className="mono">{t('l_action')}</dt><dd>{n.action || t('nb_noaction')}</dd>
                <dt className="mono">{t('l_date')}</dt><dd>{n.revisitDate}</dd>
              </dl>
              <div className="note-actions">
                <button className="btn ghost" onClick={() => copy(n.id, noteText(n, L))}>{copied === n.id ? t('nb_copied') : t('nb_copy')}</button>
                <button className="btn ghost" onClick={() => downloadIcs(n, L)}>{t('nb_ics')}</button>
                <Link className="btn ghost" to="/ask">{t('nb_explore')}</Link>
                <button className="link" onClick={() => { if (confirm(t('nb_confirm'))) { deleteNote(n.id); setNotes(getNotes()) } }}>{t('nb_delete')}</button>
              </div>
            </li>
          ))}
        </ol>
      )}
    </div>
  )
}
