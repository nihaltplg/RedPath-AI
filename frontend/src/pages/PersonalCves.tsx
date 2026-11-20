import { useState } from 'react'
import { formatDate, PageHeading, Pending, Status } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'

const states = { planned: 'Planlandı', studying: 'İnceleniyor', complete: 'Tamamlandı' }
type Fields = { cve_id: string; title: string; technology: string; description: string; notes: string; status: keyof typeof states }
type Entry = Fields & { id: string; created_at: string; sources: string[] }

const empty: Fields = { cve_id: '', title: '', technology: '', description: '', notes: '', status: 'planned' }

export function PersonalCves() {
  const { data, error, reload } = useApi<Entry[]>('/personal-cves')
  const [fields, setFields] = useState<Fields>(empty)
  const [sources, setSources] = useState('')
  const [editing, setEditing] = useState<string>()
  const [deleting, setDeleting] = useState<string>()
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')

  function reset() {
    setFields(empty)
    setSources('')
    setEditing(undefined)
  }

  async function save() {
    setBusy(true)
    setActionError('')
    try {
      await api('/personal-cves' + (editing ? '/' + editing : ''), {
        method: editing ? 'PUT' : 'POST',
        body: { ...fields, cve_id: fields.cve_id.trim().toUpperCase(), sources: sources.split('\n').map(value => value.trim()).filter(Boolean) },
      })
      reset()
      reload()
    } catch (err) {
      setActionError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  async function remove(id: string) {
    setBusy(true)
    setActionError('')
    try {
      await api<void>('/personal-cves/' + id, { method: 'DELETE' })
      setDeleting(undefined)
      if (editing === id) reset()
      reload()
    } catch (err) {
      setActionError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <PageHeading title="Kişisel CVE kataloğu">Kendi araştırma notlarınızı kaydedin. Bu kayıtlar kullanıcı tarafından girilir.</PageHeading>
    <div className="detail-grid personal-cves">
      <form className="panel stack" onSubmit={event => { event.preventDefault(); void save() }}>
        <h2>{editing ? 'Kaydı düzenle' : 'Yeni kayıt'}</h2>
        {([['cve_id', 'CVE kimliği'], ['title', 'Başlık'], ['technology', 'Teknoloji']] as const).map(([key, label]) =>
          <label key={key}>{label}<input type="text" value={fields[key]} required
            maxLength={key === 'cve_id' ? 28 : 150} placeholder={key === 'cve_id' ? 'CVE-YYYY-NNNN' : undefined}
            onChange={event => setFields({ ...fields, [key]: event.target.value })} /></label>
        )}
        {([['description', 'Açıklama'], ['notes', 'Kişisel notlar']] as const).map(([key, label]) =>
          <label key={key}>{label}<textarea rows={3} maxLength={4000} value={fields[key]} onChange={event => setFields({ ...fields, [key]: event.target.value })} /></label>
        )}
        <label>Kaynak bağlantıları<textarea rows={2} value={sources} onChange={event => setSources(event.target.value)} placeholder="Her satıra bir HTTP veya HTTPS adresi" /></label>
        <label>Öğrenme durumu<select value={fields.status} onChange={event => setFields({ ...fields, status: event.target.value as Fields['status'] })}>
          {Object.entries(states).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select></label>
        <div className="actions"><button className="primary" disabled={busy}>Kaydet</button>
          {editing && <button type="button" disabled={busy} onClick={reset}>Vazgeç</button>}</div>
      </form>
      <section className="stack">
        {actionError && <p className="error" role="alert">{actionError}</p>}
        {!data ? <Pending error={error} reload={reload} /> : data.length === 0
          ? <p className="panel">Henüz kişisel kayıt yok.</p>
          : data.map(({ id, created_at, sources: links, ...entry }) => <article className="panel stack" key={id}>
            <div className="panel-title"><h2>{entry.title}</h2><Status>{states[entry.status]}</Status></div>
            <p>{entry.cve_id} · {entry.technology} · {formatDate(created_at)}</p>
            {entry.description && <p>{entry.description}</p>}
            {entry.notes && <p>{entry.notes}</p>}
            {links.map((url, index) => <a key={index} href={url} target="_blank" rel="noreferrer">Kaynak {index + 1}</a>)}
            <div className="actions">
              <button disabled={busy} onClick={() => { setEditing(id); setFields(entry); setSources(links.join('\n')); window.scrollTo(0, 0) }}>Düzenle</button>
              {deleting === id ? <>
                <button disabled={busy} onClick={() => void remove(id)}>Silmeyi onayla</button>
                <button disabled={busy} onClick={() => setDeleting(undefined)}>Vazgeç</button>
              </> : <button disabled={busy} onClick={() => setDeleting(id)}>Sil</button>}
            </div>
          </article>)}
      </section>
    </div>
  </>
}
