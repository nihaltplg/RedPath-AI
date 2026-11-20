import { useState } from 'react'
import { Link, NavLink, useParams } from 'react-router-dom'
import { List, PageHeading, Pending, Status } from '../components/ui'
import { NmapImport } from '../components/NmapImport'
import { useApi } from '../hooks/useApi'
import { Completion } from './Learning'

type Track = {
  id: string
  title: string
  stages: { id: string; title: string; purpose: string; lesson_id: string; module_id: string | null; completed: boolean }[]
}

const localCommands = [
  ['id', 'Etkin kullanıcı, grup ve ek grup üyeliklerini gösterir.'],
  ['uname -r', 'Çalışan Linux çekirdeğinin sürümünü gösterir. -r sürüm bilgisini seçer.'],
  ['cat /etc/os-release', 'Yerel dağıtım kimliği dosyasını okur.'],
]

function StageMethods({ stage }: { stage: Track['stages'][number] }) {
  const [mode, setMode] = useState<'manual' | 'auto'>('manual')
  const [copyStatus, setCopyStatus] = useState('')
  const local = stage.module_id === 'linux-system'
  const offlineXml = stage.module_id === 'network'

  return <section className="stack">
    <div className="actions" aria-label="Uygulama yöntemi">
      <button aria-pressed={mode === 'manual'} onClick={() => setMode('manual')}>Manuel yap</button>
      <button aria-pressed={mode === 'auto'} onClick={() => setMode('auto')}>Otomatik çalıştır</button>
    </div>
    {mode === 'auto' ? local
      ? <Link to="/scanner/linux-system">Yetki onayıyla yerel envanteri aç</Link>
      : <div><Status>Coming Soon</Status><p>Bu aşamada otomatik çalışma kullanılamıyor.</p></div>
    : offlineXml ? <>
      <p>Ping yanıtı alınmaması bir hedefin kapalı olduğunu kanıtlamaz. Nmap’in varsayılan port seçimi tüm portları kapsamaz.</p>
      <section><h3>Araçlar</h3><List values={[
        'Nmap · ağ ve servis envanteri aracı. Bu ekranda mevcut XML çıktısı okunur.',
        'RustScan · açık port keşfi için kullanılan araç.',
        'Naabu · port keşfi için kullanılan araç.',
      ]} /></section>
      <NmapImport />
    </> : local ? <>
      {localCommands.map(([command, explanation]) => <div className="command" key={command}>
        <code>{command}</code><span>{explanation}</span>
        <button onClick={async () => {
          try {
            await navigator.clipboard.writeText(command)
            setCopyStatus(command + ' kopyalandı.')
          } catch {
            setCopyStatus('Pano erişimi sağlanamadı.')
          }
        }}>Kopyala</button>
      </div>)}
      <p role="status">{copyStatus}</p>
    </> : <p>{stage.purpose} Gözlemlerinizi ilgili eğitimdeki ölçütlerle belgeleyin.</p>}
  </section>
}

export function TargetRoadmap() {
  const { target, stageId } = useParams()
  const { data, error, reload } = useApi<Track[]>('/roadmap-tracks')
  const track = data?.find(item => item.id === target)
  const stage = track?.stages.find(item => item.id === stageId)
  return <>
    <PageHeading title="Pentest Roadmap">Hedef türünü seçin ve değerlendirme aşamalarını uygulayın.</PageHeading>
    {!data ? <Pending error={error} reload={reload} /> : <div className="stack">
      <div className="cards">{data.map(item =>
        <NavLink className="panel stat" to={'/roadmap/targets/' + item.id} key={item.id}>
          <strong className="track-title">{item.title}</strong><p>{item.stages.filter(item => item.completed).length} / {item.stages.length} aşama</p>
        </NavLink>
      )}</div>
      {!track && <Link to="/roadmap/scope">Önceki yol haritası ve ilerleme kayıtları</Link>}
      {track && <div className="detail-grid">
        <nav className="panel item-nav" aria-label="Hedef aşamaları">
          {track.stages.map(item => <NavLink key={item.id} to={'/roadmap/targets/' + track.id + '/' + item.id} className={stage?.id === item.id ? 'selected' : ''}>
            {item.title}{item.completed && <span aria-label="Tamamlandı">✓</span>}
          </NavLink>)}
        </nav>
        {stage ? <article className="panel stack" key={stage.id}>
          <h2>{stage.title}</h2><p>{stage.purpose}</p>
          <div><h3>Ön koşullar</h3><List values={['Belgelenmiş yetki ve kapsam', 'İlgili Academy dersi']} /></div>
          <div><h3>Öğrenilecek konular ve araçlar</h3><List values={stage.module_id === 'network'
            ? ['IP adresleme, TCP ve servis envanteri', 'Nmap XML kanıtı ve kapsama sınırları']
            : [stage.title, 'Kanıtların değerlendirme ölçütleriyle karşılaştırılması']} /></div>
          <div><h3>Beklenen sonuç</h3><p>Kapsam ve kanıt kaynağı belirtilmiş gözlem kaydı.</p></div>
          <div className="actions">
            <Link to={'/academy/' + stage.lesson_id} state={{ roadmapReturn: '/roadmap/targets/' + track.id + '/' + stage.id }}>İlgili Academy dersi</Link>
            {stage.module_id && <Link to={'/scanner/' + stage.module_id}>İlgili analiz modülü</Link>}
          </div>
          <StageMethods stage={stage} />
          <Completion kind="stage" id={stage.id} completed={stage.completed} reload={reload} />
        </article> : <div className="panel">{stageId ? 'Aşama bulunamadı.' : 'Ayrıntıları görüntülemek için bir aşama seçin.'}</div>}
      </div>}
    </div>}
  </>
}
