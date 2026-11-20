import { BookOpen, Map, ScanLine, ShieldAlert, Terminal } from 'lucide-react'
import { Link } from 'react-router-dom'
import { Pending, ReportsTable } from '../components/ui'
import { useApi } from '../hooks/useApi'
import type { LibraryEntry, Summary } from '../types'

export function Dashboard() {
  const dashboard = useApi<Summary>('/dashboard')
  const library = useApi<LibraryEntry[]>('/library')
  const tracks = useApi<{ stages: { completed: boolean }[] }[]>('/roadmap-tracks')
  const stages = tracks.data?.flatMap(track => track.stages)
  const trackDone = stages?.filter(stage => stage.completed).length
  const data = dashboard.data
  const libraryCount = library.data?.length
  const percent = data?.lessons_total ? Math.round(100 * data.lessons_completed / data.lessons_total) : 0

  return <div className="dashboard">
    <section className="welcome">
      <div className="welcome-copy">
        <h1>RedPath AI’ya<br /><span>Hoş Geldin</span></h1>
        <p>Eğitimlerini takip et, yerel Linux sistemini incele ve analiz raporlarını görüntüle.</p>
        <div className="actions">
          <Link className="primary" to="/academy"><BookOpen size={17} /> Academy’yi aç</Link>
          <Link className="button-link" to="/roadmap">Yol haritası</Link>
        </div>
      </div>
    </section>
    {!data ? <Pending error={dashboard.error} reload={dashboard.reload} /> : <>
      <div className="cards stats">
        {([
          ['Academy', data.lessons_total, data.lessons_completed + ' konu tamamlandı', BookOpen, '/academy'],
          ['Roadmap', stages?.length ?? '—', trackDone === undefined ? 'Yol haritasını aç' : trackDone + ' aşama tamamlandı', Map, '/roadmap'],
          ['Scanner', data.scans, data.findings + ' bulgu', ScanLine, '/scanner'],
          ['Vulnerability Library', libraryCount ?? '—', library.error ? 'Katalog yüklenemedi' : 'Katalogdaki kayıtlar', ShieldAlert, '/library'],
        ] as const).map(([label, count, description, Icon, path]) =>
          <Link to={path} className="panel stat" key={path}>
            <span className="tile-icon"><Icon size={20} /></span><h2>{label}</h2>
            <strong>{count}</strong><p>{description}</p>
          </Link>
        )}
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-title"><h2>Eğitim ilerlemesi</h2><strong className="progress-percent">%{percent}</strong></div>
          <div className="progress-stack">
            <label>Academy <span>{data.lessons_completed} / {data.lessons_total}</span><progress value={data.lessons_completed} max={data.lessons_total || 1} /></label>
            {stages && <label>Roadmap <span>{trackDone} / {stages.length}</span><progress value={trackDone} max={stages.length || 1} /></label>}
          </div>
        </section>
        <section className="panel quick-start">
          <span className="tile-icon"><Terminal size={20} /></span>
          <h2>Linux Enumeration</h2>
          <p>Yerel Linux ortamının kimlik ve sistem bilgilerini topla.</p>
          <div className="actions">
            <Link className="primary" to="/scanner/linux-system"><ScanLine size={17} /> Modülü aç</Link>
            <Link to="/academy/enumeration">Dersi incele</Link>
          </div>
        </section>
      </div>
      <section className="panel"><div className="panel-title"><h2>Son analizler</h2><Link to="/reports">Tüm raporlar</Link></div><ReportsTable reports={data.recent_reports} /></section>
    </>}
  </div>
}
