import { useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { List, PageHeading, Pending, Status, riskLabel } from '../components/ui'
import { useApi } from '../hooks/useApi'
import type { LibraryEntry } from '../types'

export function Library() {
  const { id } = useParams()
  const { data, error, reload } = useApi<LibraryEntry[]>('/library')
  const [query, setQuery] = useState('')
  const [risk, setRisk] = useState('')
  const matches = data?.filter(item => (!risk || item.risk === risk) &&
    [item.name, item.description, item.technology, ...item.cwe, ...item.cve, ...item.mitre_attack]
      .join(' ').toLowerCase().includes(query.trim().toLowerCase()))
  const entry = id ? matches?.find(item => item.id === id) ?? matches?.[0] : matches?.[0]
  return <>
    <PageHeading title="Vulnerability Library">Yanlış yapılandırmaları, etkilerini ve düzeltme yaklaşımlarını keşfedin.</PageHeading>
    <div className="actions library-actions"><Link className="button-link" to="/library/personal">Kişisel CVE kataloğu</Link></div>
    <div className="filters">
      <label>Arama<input type="search" placeholder="Ad, teknoloji veya referans" value={query} onChange={event => setQuery(event.target.value)} /></label>
      <label>Risk seviyesi<select value={risk} onChange={event => setRisk(event.target.value)}>
        <option value="">Tüm seviyeler</option>{Object.entries(riskLabel).map(([value, label]) => <option key={value} value={value}>{label}</option>)}
      </select></label>
    </div>
    {!matches ? <Pending error={error} reload={reload} /> : <div className="detail-grid">
      <nav className="panel item-nav" aria-label="Kütüphane kayıtları">{matches.map(item =>
        <NavLink key={item.id} className={entry?.id === item.id ? 'selected' : ''} to={'/library/' + item.id}>{item.name}</NavLink>)}
        {!matches.length && <p className="empty">Eşleşen kayıt yok.</p>}
      </nav>
      {entry && <article className="panel stack" key={entry.id}>
        <div className="panel-title"><h2>{entry.name}</h2><Status>{riskLabel[entry.risk]}</Status></div>
        <p>{entry.description}</p>
        <p className="muted">Teknoloji · {entry.technology}</p>
        <section><h3>Etkileri</h3><p>{entry.impacts}</p></section>
        <section><h3>Tespit yaklaşımı</h3><p>{entry.detection}</p></section>
        <section><h3>Düzeltme</h3><p>{entry.remediation}</p></section>
        <dl className="facts">{Object.entries({ CWE: entry.cwe, CVE: entry.cve, 'MITRE ATT&CK': entry.mitre_attack }).map(([key, values]) =>
          <div key={key}><dt>{key}</dt><dd><List values={values} /></dd></div>)}</dl>
        <div className="actions"><Link to={'/academy/' + entry.lesson_id}>İlgili eğitim</Link><Link to={'/scanner/' + entry.module_id}>Modülü incele</Link><button disabled>Scan · Coming Soon</button></div>
      </article>}
    </div>}
  </>
}
