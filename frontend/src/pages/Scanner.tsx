import { NmapImport } from '../components/NmapImport'
import { useState } from 'react'
import { Link, NavLink, useNavigate, useParams } from 'react-router-dom'
import { PageHeading, Pending, Status, riskLabel, targetLabel } from '../components/ui'
import { useApi } from '../hooks/useApi'
import { api } from '../services/api'
import type { Module, Report } from '../types'

function LocalRun({ module }: { module: Module }) {
  const [confirmed, setConfirmed] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function start() {
    setBusy(true)
    setError('')
    try {
      const report = await api<Report>('/modules/' + module.id + '/runs', {
        method: 'POST', body: { scope_confirmed: confirmed },
      })
      navigate('/reports/' + report.id)
    } catch (err) {
      setError((err as Error).message)
      setBusy(false)
    }
  }

  return <>
    <p className="muted">Hedef, tarayıcının açıldığı cihazdan bağımsız olarak FastAPI sürecinin çalıştığı Linux ortamıdır.</p>
    <label className="check"><input type="checkbox" checked={confirmed} disabled={busy} onChange={event => setConfirmed(event.target.checked)} />Bu yerel ortamı analiz etmeye yetkim var.</label>
    <div className="actions"><button className="primary" disabled={!confirmed || busy} onClick={() => void start()}>{busy ? 'Bilgiler toplanıyor…' : 'Yerel analizi başlat'}</button><Link to="/reports">Analiz geçmişi</Link></div>
    {error && <p role="alert" className="error">{error}</p>}
  </>
}

const moduleDetails: Record<string, { input: string; lesson: string; example: string }> = {
  'linux-system': { input: 'Yerel kapsam onayı', lesson: 'enumeration', example: 'UID, GID, ana makine adı ve kernel sürümü' },
  network: { input: 'Tek IPv4 hedefinin UTF-8 Nmap XML dosyası veya metni', lesson: 'networking', example: 'Açık TCP portu, servis adı ve XML kanıt özeti' },
  'linux-permissions': { input: 'Dosya veya dizin yolu', lesson: 'linux-privilege', example: 'Sahiplik ve izin kapsamı' },
  sudo: { input: 'Yetkili sudo politika kaydı', lesson: 'linux-privilege', example: 'Tanımlı rol ve yetki karşılaştırması' },
  'kernel-cve': { input: 'Dağıtım, kernel sürümü ve paket sürümü', lesson: 'assessment', example: 'Araştırılan paket ve sürüm' },
  headers: { input: 'Kaydedilmiş HTTP yanıtı', lesson: 'web', example: 'Politikayla karşılaştırılan HTTP başlıkları' },
  tls: { input: 'TLS yapılandırma kaydı', lesson: 'web', example: 'Onaylı profille karşılaştırılan protokol sürümleri' },
}

export function Scanner() {
  const { id } = useParams()
  const { data, error, reload } = useApi<Module[]>('/modules')
  const module = id ? data?.find(item => item.id === id) : data?.[0]
  const details = module && moduleDetails[module.id]
  return <>
    <PageHeading title="Security Scanner">Analiz modüllerini ve desteklenen hedefleri inceleyin.</PageHeading>
    {!data ? <Pending error={error} reload={reload} /> : <div className="detail-grid">
      <nav className="panel item-nav" aria-label="Analiz modülleri">{data.map(item =>
        <NavLink key={item.id} className={module?.id === item.id ? 'selected' : ''} to={'/scanner/' + item.id}>{item.name}</NavLink>)}</nav>
      {module ? <article className="panel stack" key={module.id}>
        <div className="panel-title"><h2>{module.name}</h2><Status active={module.status === 'available'}>{module.id === 'network' ? 'XML içe aktarma' : module.status === 'available' ? 'Kullanılabilir' : 'Coming Soon'}</Status></div>
        <p>{module.description}</p>
        <dl className="facts"><div><dt>Kategori</dt><dd>{module.category}</dd></div>
          <div><dt>Risk seviyesi</dt><dd>{riskLabel[module.risk]}</dd></div>
          <div><dt>Hedef türü</dt><dd>{targetLabel[module.target_type]}</dd></div></dl>
        {details && <>
          <section><h3>Gerekli girdi</h3><p>{details.input}</p></section>
          <section><h3>Örnek sonuç alanları</h3><p>{details.example}</p></section>
          <Link to={'/academy/' + details.lesson}>İlgili Academy dersi</Link>
        </>}
        {module.id === 'network' && <><h3>Manuel kanıt içe aktarma</h3><NmapImport /></>}
        {module.status === 'available' ? <LocalRun module={module} /> : <p>Otomatik çalışma · Coming Soon</p>}
      </article> : <div className="panel">Modül bulunamadı.</div>}
    </div>}
  </>
}
