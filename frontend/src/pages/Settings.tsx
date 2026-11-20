import { PageHeading, Status } from '../components/ui'
import { useApi } from '../hooks/useApi'

export function Settings() {
  const health = useApi<{ status: string; assistant: string }>('/health')
  return <>
    <PageHeading title="Settings">MVP çalışma ortamının durumunu görüntüleyin.</PageHeading>
    <section className="panel stack">
      <h2>Çalışma ortamı</h2>
      <dl className="facts">
        <div><dt>API bağlantısı</dt><dd><Status active={!!health.data}>{health.data ? 'Bağlı' : health.error ? 'Erişilemiyor' : 'Bağlanıyor'}</Status></dd></div>
        <div><dt>Asistan sağlayıcısı</dt><dd>DEMO · Mock</dd></div>
        <div><dt>Analiz kapsamı</dt><dd>FastAPI sürecinin çalıştığı yerel Linux ortamı</dd></div>
      </dl>
      {health.error && <div className="actions"><p role="alert" className="error">{health.error}</p><button onClick={health.reload}>Tekrar dene</button></div>}
    </section>
  </>
}
