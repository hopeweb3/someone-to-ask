import { createClient, SupabaseClient } from '@supabase/supabase-js'
import seed from '../data/seed.json'
import tr from '../data/tr.json'

export type Person = {
  slug: string; name_ko: string; name_en: string; occupation: string | null; biography: string | null
  portrait_url: string | null; portrait_credit: string | null; scene_type: string | null
  name: string; sub: string
}
export type Topic = { slug: string; title: string; label: string | null; keywords: string[]; display_order: number }
export type Perspective = {
  id: string; topic_slug: string; person: Person; title: string; historical_context: string
  takeaway_question: string; source_title: string | null; source_url: string | null; display_order: number
}
export type Content = { topics: Topic[]; people: Person[]; perspectives: Perspective[]; origin: 'supabase' | 'bundled'; reason?: string }

// The project URL is public, so it is the default when the env var is missing or malformed.
const DEFAULT_URL = 'https://nzmngrtmlsdrptxztnsy.supabase.co'
const envUrl = String(import.meta.env.VITE_SUPABASE_URL ?? '').trim()
const envKey = String(import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? '').trim()
const url = /^https:\/\/[a-z0-9]+\.supabase\.co\/?$/.test(envUrl) ? envUrl : DEFAULT_URL
// A publishable key (sb_publishable_...) or legacy anon JWT (eyJ...). Anything else, such as a URL pasted by mistake, is rejected.
// The publishable key is meant to ship in the browser. Reads are limited by Row Level Security.
const DEFAULT_KEY = 'sb_publishable_dIvKEZojVEPzocGfppSzBg_1olxQA3G'
const key = /^(sb_publishable_|eyJ)/.test(envKey) ? envKey : DEFAULT_KEY
const keyProblem = ''
export const supabase: SupabaseClient | null = key ? createClient(url, key) : null

// Bundled copy of the seed. Only used when Supabase cannot be reached, and the UI says so.
function bundled(): Content {
  const people = seed.people as Person[]
  const bySlug = Object.fromEntries(people.map((p) => [p.slug, p]))
  return {
    origin: 'bundled',
    people,
    topics: seed.topics as Topic[],
    perspectives: seed.perspectives.map((v) => ({
      id: `${v.topic}--${v.person}`, topic_slug: v.topic, person: bySlug[v.person], title: v.title,
      historical_context: v.context, takeaway_question: v.question, source_title: v.source_title,
      source_url: v.source_url, display_order: v.order,
    })),
  }
}

async function fromSupabase(): Promise<Content> {
  if (!supabase) throw new Error(keyProblem)
  const [t, p, v] = await Promise.all([
    supabase.from('topics').select('id, slug, title, label, keywords, display_order').order('display_order'),
    supabase.from('people').select('id, slug, name_ko, name_en, occupation, biography, portrait_url, portrait_credit, scene_type').order('name_ko'),
    supabase.from('perspectives').select('id, topic_id, person_id, title, historical_context, takeaway_question, source_title, source_url, display_order').eq('published', true).order('display_order'),
  ])
  const err = t.error || p.error || v.error
  if (err) throw new Error(`${err.code ? err.code + ' ' : ''}${err.message}`)
  if (!t.data?.length || !p.data?.length || !v.data?.length) throw new Error('tables exist but are empty: run supabase_setup.sql in the SQL Editor')
  const topicById = Object.fromEntries(t.data.map((x: any) => [x.id, x]))
  const personById = Object.fromEntries(p.data.map((x: any) => [x.id, x]))
  return {
    origin: 'supabase',
    topics: t.data as any,
    people: p.data as any,
    perspectives: v.data.map((x: any) => ({ ...x, topic_slug: topicById[x.topic_id]?.slug, person: personById[x.person_id] })),
  }
}

let cache: Promise<Content> | null = null
export function loadContent(): Promise<Content> {
  if (!cache) {
    cache = fromSupabase().catch((e) => {
      console.warn('[someone-to-ask] Supabase read failed, showing bundled copy:', e?.message || e)
      return { ...bundled(), reason: String(e?.message || e).slice(0, 160) }
    })
  }
  return cache
}

type TrLang = { topics: Record<string, { title: string; label: string; keywords: string[] }>; people: Record<string, { name: string; occupation: string }>; persp: Record<string, { title: string; context: string; question: string }> }
const TR = tr as unknown as Record<string, TrLang>

// Korean comes from Supabase. English and Chinese are an overlay keyed by slug.
export function localize(c: Content, lang: 'ko' | 'en' | 'zh'): Content {
  const L = lang === 'ko' ? null : TR[lang]
  const person = (p: Person): Person => ({
    ...p,
    name: L?.people[p.slug]?.name ?? p.name_ko,
    sub: lang === 'en' ? p.name_ko : p.name_en,
    occupation: L?.people[p.slug]?.occupation ?? p.occupation,
  })
  return {
    origin: c.origin,
    reason: c.reason,
    people: c.people.map(person),
    topics: c.topics.map((t) => ({
      ...t,
      title: L?.topics[t.slug]?.title ?? t.title,
      label: L?.topics[t.slug]?.label ?? t.label,
      keywords: [...t.keywords, ...(TR.en.topics[t.slug]?.keywords ?? []), ...(TR.zh.topics[t.slug]?.keywords ?? [])],
    })),
    perspectives: c.perspectives.map((v) => {
      const x = L?.persp[`${v.topic_slug}--${v.person.slug}`]
      return { ...v, person: person(v.person), title: x?.title ?? v.title, historical_context: x?.context ?? v.historical_context, takeaway_question: x?.question ?? v.takeaway_question }
    }),
  }
}

export function matchTopics(text: string, topics: Topic[]): Topic[] {
  const s = text.replace(/\s+/g, ' ').toLowerCase()
  return topics
    .map((t) => ({ t, n: t.keywords.filter((k) => s.includes(k.toLowerCase())).length }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n || a.t.display_order - b.t.display_order)
    .map((x) => x.t)
}

// ----- personal records: this browser only -----
export type Note = {
  id: string; concern: string; topicTitle: string; topicSlug: string; personName: string
  perspectiveTitle: string; question: string; action: string; revisitDate: string; createdAt: string
}
const NOTES = 'sta.notes.v1'
export const getNotes = (): Note[] => { try { return JSON.parse(localStorage.getItem(NOTES) || '[]') } catch { return [] } }
export const saveNote = (n: Note) => { try { localStorage.setItem(NOTES, JSON.stringify([n, ...getNotes()])) } catch { /* storage unavailable */ } }
export const deleteNote = (id: string) => { try { localStorage.setItem(NOTES, JSON.stringify(getNotes().filter((n) => n.id !== id))) } catch { /* noop */ } }

const DRAFT = 'sta.draft.v1'
export type Draft = { topicSlug: string; perspectiveId: string; concern: string }
export const setDraft = (d: Partial<Draft>) => { try { sessionStorage.setItem(DRAFT, JSON.stringify({ ...getDraft(), ...d })) } catch { /* noop */ } }
export const getDraft = (): Partial<Draft> => { try { return JSON.parse(sessionStorage.getItem(DRAFT) || '{}') } catch { return {} } }

export type NoteLabels = { think: string; q: string; action: string; person: string; date: string; concern: string }
export function downloadIcs(n: Note, L: NoteLabels) {
  const d = n.revisitDate.replace(/-/g, '')
  const next = new Date(n.revisitDate + 'T00:00:00'); next.setDate(next.getDate() + 1)
  const pad = (x: number) => String(x).padStart(2, '0')
  const end = `${next.getFullYear()}${pad(next.getMonth() + 1)}${pad(next.getDate())}`
  const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/,/g, '\\,').replace(/;/g, '\\;')
  const stamp = new Date().toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '')
  const ics = [
    'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Someone to Ask//KO', 'CALSCALE:GREGORIAN', 'BEGIN:VEVENT',
    `UID:${n.id}@someone-to-ask`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${d}`, `DTEND;VALUE=DATE:${end}`,
    `SUMMARY:${esc(L.think + ': ' + n.topicTitle)}`,
    `DESCRIPTION:${esc(`${L.q}: ${n.question}\n${L.action}: ${n.action || '-'}\n${L.person}: ${n.personName} (${n.perspectiveTitle})`)}`,
    'END:VEVENT', 'END:VCALENDAR',
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar;charset=utf-8' }))
  a.download = `someone-to-ask-${n.revisitDate}.ics`
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

export const noteText = (n: Note, L: NoteLabels) =>
  `[Someone to Ask]\n${L.concern}: ${n.concern || n.topicTitle}\n${L.person}: ${n.personName} / ${n.perspectiveTitle}\n${L.q}: ${n.question}\n${L.action}: ${n.action || '-'}\n${L.date}: ${n.revisitDate || '-'}`
