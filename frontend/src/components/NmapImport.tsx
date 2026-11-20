import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { api } from '../services/api'
import type { Report } from '../types'

const maxBytes = 512 * 1024

export function NmapImport() {
  const [xml, setXml] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  async function load(file: File | undefined) {
    if (!file) return
    setError('')
    setXml('')
    if (file.size > maxBytes) {
      setError('XML dosyası en fazla 512 KiB olabilir.')
      return
    }
    try {
      setXml(new TextDecoder('utf-8', { fatal: true }).decode(await file.arrayBuffer()))
    } catch {
      setError('Dosya UTF-8 olarak okunamadı.')
    }
  }

  async function submit() {
    setBusy(true)
    setError('')
    try {
      if (new TextEncoder().encode(xml).length > maxBytes) throw new Error('XML dosyası en fazla 512 KiB olabilir.')
      const report = await api<Report>('/report-imports/nmap', { method: 'POST', xml })
      navigate('/reports/' + report.id)
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return <form className="stack" onSubmit={event => { event.preventDefault(); void submit() }}>
    <p>Tek IPv4 hedefini içeren mevcut UTF-8 Nmap XML çıktısını yükleyin veya yapıştırın. Sınır 512 KiB.</p>
    <label>XML dosyası <input type="file" accept=".xml,application/xml,text/xml" disabled={busy}
      onChange={event => void load(event.target.files?.[0])} /></label>
    <label>XML metni<textarea rows={5} value={xml} disabled={busy}
      onChange={event => setXml(event.target.value)} required /></label>
    <div><button className="primary" disabled={busy || !xml.trim()}>{busy ? 'Kaydediliyor…' : 'İçe aktar ve raporu aç'}</button></div>
    {error && <p className="error" role="alert">{error}</p>}
  </form>
}
