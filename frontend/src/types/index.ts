export type Risk = 'informational' | 'low' | 'medium' | 'high'
export type Lesson = {
  id: string; title: string; description: string; difficulty: string; prerequisites: string[]
  theory: string[]; commands: Record<string, string>; lab: string; objectives: string[]; completed: boolean
}
export type Stage = {
  id: string; title: string; purpose: string; topics: string[]; tools: string[]
  lesson_ids: string[]; lab: string; completed: boolean
}
export type Module = {
  id: string; name: string; description: string; category: string; risk: Risk; target_type: string
  status: 'available' | 'coming_soon'
}
export type LibraryEntry = {
  id: string; name: string; description: string; technology: string; risk: Risk
  impacts: string; detection: string; remediation: string; lesson_id: string; module_id: string
  cwe: string[]; cve: string[]; mitre_attack: string[]
}
export type Report = {
  id: string; module_id: string; module_name: string; target_type: string; created_at: string
  status: 'completed' | 'failed'; information: Record<string, string | number | string[]>
  findings: string[]; risk: Risk; error: string | null
}
export type Summary = {
  scans: number; findings: number; lessons_completed: number; lessons_total: number
  stages_completed: number; stages_total: number; recent_reports: Report[]
}
