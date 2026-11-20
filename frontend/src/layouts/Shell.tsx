import { Activity, Bell, BookOpen, Bot, FileText, FlaskConical, LayoutDashboard, Map, ScanLine, Search, Settings, Shield, ShieldAlert, UserRound } from 'lucide-react'
import { useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useApi } from '../hooks/useApi'

const navigation = [
  ['/', 'Dashboard', LayoutDashboard], ['/academy', 'Red Team Academy', BookOpen],
  ['/roadmap', 'Pentest Roadmap', Map], ['/scanner', 'Security Scanner', ScanLine],
  ['/library', 'Vulnerability Library', ShieldAlert], ['/assistant', 'AI Assistant', Bot],
  ['/reports', 'Scan Reports', FileText], ['/lab-manager', 'Lab Manager', FlaskConical], ['/settings', 'Settings', Settings],
] as const

const searchItems = [
  ...navigation.map(([path, label]) => ({ path, label })),
  { path: '/academy/enumeration', label: 'Linux Enumeration dersi' },
  { path: '/scanner/linux-system', label: 'Linux System Enumeration analizi' },
]

export function Shell() {
  const health = useApi<{ status: string }>('/health')
  const location = useLocation()
  const navigate = useNavigate()
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const [notificationsOpen, setNotificationsOpen] = useState(false)
  const status = health.data ? 'API bağlı' : health.error ? 'API erişilemiyor' : 'Bağlanıyor'
  const searchText = query.trim().toLowerCase()
  const matches = searchItems.filter(item => item.label.toLowerCase().includes(searchText))
  const section = navigation.find(([path]) => path === '/' + location.pathname.split('/')[1])

  function openResult(path: string) {
    setSearchOpen(false)
    setQuery('')
    navigate(path)
  }

  return <div className="app-shell">
    <aside className="sidebar">
      <NavLink to="/" className="brand" aria-label="RedPath AI"><span className="brand-icon"><Shield size={21} /></span><span className="brand-name">RedPath <b>AI</b></span></NavLink>
      <nav aria-label="Ana menü">{navigation.map(([path, label, Icon]) =>
        <NavLink key={path} to={path} end={path === '/'}><Icon size={18} />{label}</NavLink>
      )}</nav>
      <div className="sidebar-footer">
        <span>Çalışma alanı</span>
        <strong><Activity size={15} /> Yerel Linux</strong>
      </div>
    </aside>
    <div className="workspace">
      <header className="topbar">
        <span className="section-name">{section?.[1] ?? 'RedPath AI'}</span>
        <form role="search" className="top-search" onSubmit={event => {
          event.preventDefault()
          if (searchText && matches[0]) openResult(matches[0].path)
        }} onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) setSearchOpen(false)
        }} onKeyDown={event => {
          if (event.key === 'Escape') setSearchOpen(false)
        }}>
          <Search size={17} aria-hidden="true" />
          <input type="search" aria-label="Sayfalarda ara" placeholder="Sayfalarda ara…" value={query}
            onFocus={() => setSearchOpen(true)} onChange={event => {
              setQuery(event.target.value)
              setSearchOpen(true)
            }} />
          {searchOpen && searchText && <div className="top-popover search-results">
            {matches.length ? matches.map(item => <Link key={item.path} to={item.path} onClick={() => {
              setQuery('')
              setSearchOpen(false)
            }}>{item.label}</Link>) : <p>Eşleşen sayfa yok.</p>}
          </div>}
        </form>
        <div className="header-actions">
          <span className={health.data ? 'service online' : 'service'} role="status"><span className="service-dot" />{status}</span>
          <div className="notification-control" onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) setNotificationsOpen(false)
          }} onKeyDown={event => {
            if (event.key === 'Escape') setNotificationsOpen(false)
          }}>
            <button type="button" className="icon-button" aria-label="Bildirimler" aria-expanded={notificationsOpen}
              onClick={() => setNotificationsOpen(open => !open)}><Bell size={18} /></button>
            {notificationsOpen && <div className="top-popover notifications">
              <h2>Bildirimler</h2><p>Servis durumu · {status}</p>
              <Link to="/reports" onClick={() => setNotificationsOpen(false)}>Analiz geçmişini aç</Link>
            </div>}
          </div>
          <Link className="icon-button profile-control" aria-label="Profil ve ayarlar" to="/settings"><UserRound size={18} /></Link>
        </div>
      </header>
      <main><Outlet /></main>
    </div>
  </div>
}
