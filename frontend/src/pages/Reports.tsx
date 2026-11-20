import { Link, useParams, useSearchParams } from 'react-router-dom'
import { formatDate, List, PageHeading, Pending, ReportsTable, riskLabel, targetLabel } from '../components/ui'
import { useApi } from '../hooks/useApi'
import type { Report } from '../types'

const informationLabels: Record<string, string> = {
  user: 'Aktif kullanıcı', hostname: 'Hostname', kernel: 'Kernel sürümü',
  os: 'İşletim sistemi', uid: 'UID', gid: 'GID', groups: 'Grup üyelikleri', target: 'Hedef IPv4', evidence: 'Kanıt özeti',
  observations: 'Gözlemler', next_step: 'Önerilen sonraki adım',
}

export function Reports() {
  const [search, setSearch] = useSearchParams()
  const offset = Number(search.get('offset') ?? '0')
  const start = Number.isSafeInteger(offset) && offset >= 0 ? offset : 0
  const pageSize = 20
  const { data, error, reload } = useApi<Report[]>('/reports?limit=' + (pageSize + 1) + '&offset=' + start)
  return <>
    <PageHeading title="Scan Reports">Yerel analizlerin sonuçlarını ve çalışma durumunu görüntüleyin.</PageHeading>
    {!data ? <Pending error={error} reload={reload} /> : <section className="panel stack">
      <ReportsTable reports={data.slice(0, pageSize)} />
      <div className="actions">
        {start > 0 && <button onClick={() => setSearch({ offset: String(Math.max(0, start - pageSize)) })}>Önceki</button>}
        {data.length > pageSize && <button onClick={() => setSearch({ offset: String(start + pageSize) })}>Sonraki</button>}
      </div>
    </section>}
  </>
}

export function ReportDetail() {
  const { id } = useParams()
  const { data, error, reload } = useApi<Report>('/reports/' + id)
  return <>
    <PageHeading title="Analiz raporu"><Link to="/reports">Analiz geçmişine dön</Link></PageHeading>
    {!data ? <Pending error={error} reload={reload} /> : <article className="panel stack">
      <h2>{data.module_name}</h2>
      <dl className="facts report-meta">
        <div><dt>Analiz ID</dt><dd>{data.id}</dd></div><div><dt>Tarih</dt><dd>{formatDate(data.created_at)}</dd></div>
        <div><dt>Durum</dt><dd>{data.status === 'completed' ? 'Tamamlandı' : 'Başarısız'}</dd></div>
        <div><dt>Yöntem</dt><dd>{data.information.method === 'manual' ? 'Manuel XML içe aktarma' : 'Otomatik yerel envanter'}</dd></div>
        <div><dt>Hedef türü</dt><dd>{targetLabel[data.target_type]}</dd></div><div><dt>Risk</dt><dd>{riskLabel[data.risk]}</dd></div>
      </dl>
      {data.error && <p role="alert" className="error">{data.error}</p>}
      <section><h3>Toplanan bilgiler</h3>
        {Object.keys(data.information).length ? <dl className="facts">{Object.entries(data.information).filter(([key]) => key !== 'method').map(([key, value]) =>
          <div key={key}><dt>{informationLabels[key] ?? key}</dt><dd>{Array.isArray(value) ? <List values={value} /> : value}</dd></div>)}
        </dl> : <p className="muted">Bilgi toplanamadı.</p>}
      </section>
      {data.information.method === 'manual' && <section><h3>Şüpheli durumlar</h3><p className="muted">Bu içe aktarma risk sınıflandırması yapmaz.</p></section>}
      <section><h3>{data.information.method === 'manual' ? 'Doğrulanmış zafiyetler' : 'Bulgular'}</h3><List values={data.findings} /></section>
    </article>}
  </>
}
