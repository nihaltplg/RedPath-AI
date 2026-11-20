export async function api<T>(path: string, options?: { method: 'POST' | 'PUT' | 'DELETE'; body?: unknown; xml?: string }): Promise<T> {
  let response: Response
  try {
    response = await fetch('/api' + path, options && {
      method: options.method, headers: { 'Content-Type': options.xml === undefined ? 'application/json' : 'application/xml' },
      body: options.xml ?? JSON.stringify(options.body),
    })
  } catch {
    throw new Error('API’ye bağlanılamadı. Backend’in çalıştığını kontrol edin.')
  }
  if (!response.ok) {
    const error = await response.json().catch(() => null)
    const detail = error?.detail
    throw new Error(typeof detail === 'string' ? detail :
      response.status === 422 ? 'Gönderilen değerleri kontrol edin.' : 'İstek tamamlanamadı. Tekrar deneyin.')
  }
  if (response.status === 204) return undefined as T
  return response.json() as Promise<T>
}
