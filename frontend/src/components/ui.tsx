import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import type { Report, Risk } from '../types'

export const riskLabel: Record<Risk, string> = {
  informational: 'Bilgilendirme', low: 'Düşük', medium: 'Orta', high: 'Yüksek',
}

export const targetLabel: Record<string, string> = {
  local_linux: 'Yerel Linux', ipv4_evidence: 'IPv4 kanıtı', http_service: 'HTTP hizmeti', tls_service: 'TLS hizmeti',
}

export function PageHeading({ title, children }: { title: string; children: ReactNode }) {
  return <div className="page-heading"><h1>{title}</h1><p>{children}</p></div>
}

export function Pending({ error, reload }: { error?: string; reload: () => void }) {
  return error
    ? <div className="panel notice" role="alert"><p>{error}</p><button onClick={reload}>Tekrar dene</button></div>
    : <div className="panel notice" role="status">Yükleniyor…</div>
}

export function Status({ children, active = false }: { children: ReactNode; active?: boolean }) {
  return <span className={active ? 'status active' : 'status'}>{children}</span>
}

export function formatDate(value: string) {
  return new Intl.DateTimeFormat('tr-TR', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(value))
}

export function ReportsTable({ reports }: { reports: Report[] }) {
  if (!reports.length) return <p className="empty">Henüz analiz kaydı bulunmuyor.</p>
  return <div className="table-wrap"><table>
    <thead><tr><th>Modül</th><th>Hedef türü</th><th>Tarih</th><th>Durum</th></tr></thead>
    <tbody>{reports.map(report => <tr key={report.id}>
      <td><Link to={'/reports/' + report.id}>{report.module_name}</Link></td>
      <td>{targetLabel[report.target_type]}</td><td>{formatDate(report.created_at)}</td>
      <td><Status active={report.status === 'completed'}>{report.status === 'completed' ? 'Tamamlandı' : 'Başarısız'}</Status></td>
    </tr>)}</tbody>
  </table></div>
}

export function List({ values }: { values: string[] }) {
  return values.length ? <ul className="content-list">{values.map(value => <li key={value}>{value}</li>)}</ul> : <p className="muted">Yok</p>
}
