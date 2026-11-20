import { useState } from 'react'
import { Bot, Send } from 'lucide-react'
import { PageHeading, Status } from '../components/ui'
import { api } from '../services/api'

const suggestions = ['UID ve GID nedir?', 'CVE ile CWE arasındaki fark nedir?', 'Raporu nasıl yorumlarım?']

export function Assistant() {
  const [message, setMessage] = useState('')
  const [messages, setMessages] = useState<{ question: string; answer: string }[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  async function send() {
    const question = message.trim()
    if (!question || busy) return
    setBusy(true)
    setError('')
    try {
      const result = await api<{ mode: 'mock'; answer: string }>('/assistant', { method: 'POST', body: { message: question } })
      setMessages(history => [...history, { question, answer: result.answer }])
      setMessage('')
    } catch (err) {
      setError((err as Error).message)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <PageHeading title="AI Assistant">Eğitim konuları ve güvenlik raporları hakkında örnek yanıtlar alın.</PageHeading>
    <section className="panel stack assistant">
      <div className="panel-title"><h2 className="icon-label"><Bot size={22} /> AI Security Assistant</h2><Status>DEMO · Mock</Status></div>
      <div className="chat" aria-live="polite">
        {messages.length ? messages.map(({ question, answer }, index) => <div className="exchange" key={index}>
          <div className="bubble question"><strong>Siz</strong><p>{question}</p></div>
          <div className="bubble"><strong>Asistan</strong><p>{answer}</p></div>
        </div>) : <p className="empty">Bir konu seçin veya kendi sorunuzu yazın.</p>}
      </div>
      <div className="actions">{suggestions.map(example => <button key={example} disabled={busy} onClick={() => setMessage(example)}>{example}</button>)}</div>
      <form className="stack" onSubmit={event => { event.preventDefault(); void send() }}>
        <label>Sorunuz<textarea disabled={busy} value={message} maxLength={2000} onChange={event => setMessage(event.target.value)} rows={3} required /></label>
        <div><button className="primary icon-label" disabled={busy || !message.trim()}><Send size={17} />{busy ? 'Yanıt alınıyor…' : 'Gönder'}</button></div>
      </form>
      {error && <p role="alert" className="error">{error}</p>}
    </section>
  </>
}
