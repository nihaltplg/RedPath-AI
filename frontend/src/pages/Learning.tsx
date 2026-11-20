import { useState } from 'react'
import { NavLink, Link, useLocation, useParams } from 'react-router-dom'
import { List, PageHeading, Pending, Status } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'
import type { Lesson, Stage } from '../types'

export function Completion({ kind, id, completed, reload }: {
  kind: 'lesson' | 'stage'; id: string; completed: boolean; reload: () => void
}) {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function update(next: boolean) {
    setBusy(true)
    setError('')
    try {
      await api('/progress/' + kind + '/' + id, { method: 'PUT', body: { completed: next } })
      reload()
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }
  return <div className="stack">
    <label className="check"><input type="checkbox" checked={completed} disabled={busy} onChange={event => void update(event.target.checked)} />Tamamlandı olarak işaretle</label>
    {error && <p role="alert" className="error">{error}</p>}
  </div>
}

export function Academy() {
  const { id } = useParams()
  const location = useLocation()
  const returnPath = location.state?.roadmapReturn
  const { data, error, reload } = useApi<Lesson[]>('/academy')
  const lesson = id ? data?.find(item => item.id === id) : data?.[0]
  return <>
    <PageHeading title="Red Team Academy">Temel güvenlik kavramlarını ve yerel Linux envanterini öğrenin.</PageHeading>
    {typeof returnPath === 'string' && returnPath.startsWith('/roadmap/targets/') && <Link to={returnPath}>Yol haritası aşamasına dön</Link>}
    {!data ? <Pending error={error} reload={reload} /> : <div className="detail-grid">
      <nav className="panel item-nav" aria-label="Eğitim konuları">{data.map(item =>
        <NavLink key={item.id} className={lesson?.id === item.id ? 'selected' : ''} to={'/academy/' + item.id}>
          {item.title}{item.completed && <span aria-label="Tamamlandı">✓</span>}
        </NavLink>)}</nav>
      {lesson ? <article className="panel stack" key={lesson.id}>
        <div className="panel-title"><h2>{lesson.id === 'enumeration' ? 'Linux Enumeration' : lesson.title}</h2><Status>{lesson.difficulty}</Status></div>
        <p>{lesson.description}</p>
        <section><h3>Ön koşullar</h3><List values={lesson.prerequisites} /></section>
        <section><h3>Öğrenme hedefleri</h3><List values={lesson.objectives} /></section>
        <section className="stack"><h3>Teori</h3>{lesson.theory.map(value => <p key={value}>{value}</p>)}</section>
        {Object.keys(lesson.commands).length > 0 && <section className="stack"><h3>Komut örnekleri</h3>
          {Object.entries(lesson.commands).map(([command, description]) => <div className="command" key={command}><code>{command}</code><span>{description}</span></div>)}
        </section>}
        <section><h3>Laboratuvar görevi</h3><p>{lesson.lab}</p></section>
        <Completion kind="lesson" id={lesson.id} completed={lesson.completed} reload={reload} />
      </article> : <div className="panel">Eğitim konusu bulunamadı.</div>}
    </div>}
  </>
}

export function LegacyRoadmap() {
  const { id } = useParams()
  const { data, error, reload } = useApi<Stage[]>('/roadmap')
  const lessons = useApi<Lesson[]>('/academy')
  const stage = id ? data?.find(item => item.id === id) : data?.[0]
  return <>
    <PageHeading title="Pentest Roadmap">Yetkili bir güvenlik değerlendirmesinin aşamalarını inceleyin.</PageHeading>
    {!data ? <Pending error={error} reload={reload} /> : <div className="detail-grid">
      <nav className="panel item-nav" aria-label="Değerlendirme aşamaları">{data.map(item =>
        <NavLink key={item.id} className={stage?.id === item.id ? 'selected' : ''} to={'/roadmap/' + item.id}>
          {item.title}{item.completed && <span aria-label="Tamamlandı">✓</span>}
        </NavLink>)}</nav>
      {stage ? <article className="panel stack" key={stage.id}>
        <h2>{stage.title}</h2><p>{stage.purpose}</p>
        <section><h3>Öğrenilecek konular</h3><List values={stage.topics} /></section>
        <section><h3>Araçlar</h3><List values={stage.tools} /></section>
        <section><h3>İlgili eğitimler</h3><ul className="content-list">{stage.lesson_ids.map(lesson =>
          <li key={lesson}><Link to={'/academy/' + lesson}>{lessons.data?.find(item => item.id === lesson)?.title ?? lesson}</Link></li>
        )}</ul></section>
        <section><h3>Laboratuvar görevi</h3><p>{stage.lab}</p></section>
        <Completion kind="stage" id={stage.id} completed={stage.completed} reload={reload} />
      </article> : <div className="panel">Aşama bulunamadı.</div>}
    </div>}
  </>
}
