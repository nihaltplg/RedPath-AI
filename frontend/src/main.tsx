import { createRoot } from 'react-dom/client'
import { BrowserRouter, Link, Route, Routes } from 'react-router-dom'
import { PageHeading } from './components/ui'
import { Shell } from './layouts/Shell'
import { Assistant } from './pages/Assistant'
import { Dashboard } from './pages/Dashboard'
import { Academy, LegacyRoadmap } from './pages/Learning'
import { TargetRoadmap } from './pages/TargetRoadmap'
import { LabManager } from './pages/LabManager'
import { PersonalCves } from './pages/PersonalCves'
import { Library } from './pages/Library'
import { ReportDetail, Reports } from './pages/Reports'
import { Scanner } from './pages/Scanner'
import { Settings } from './pages/Settings'
import './theme.css'
import './style.css'

createRoot(document.getElementById('root')!).render(
  <BrowserRouter>
    <Routes>
      <Route element={<Shell />}>
        <Route index element={<Dashboard />} />
        <Route path="academy/:id?" element={<Academy />} />
        <Route path="roadmap" element={<TargetRoadmap />} />
        <Route path="roadmap/targets/:target/:stageId?" element={<TargetRoadmap />} />
        <Route path="roadmap/:id" element={<LegacyRoadmap />} />
        <Route path="scanner/:id?" element={<Scanner />} />
        <Route path="library/personal" element={<PersonalCves />} />
        <Route path="lab-manager" element={<LabManager />} />
        <Route path="library/:id?" element={<Library />} />
        <Route path="assistant" element={<Assistant />} />
        <Route path="reports" element={<Reports />} />
        <Route path="reports/:id" element={<ReportDetail />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<PageHeading title="Sayfa bulunamadı"><Link to="/">Dashboard’a dön</Link></PageHeading>} />
      </Route>
    </Routes>
  </BrowserRouter>,
)
