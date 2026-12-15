import { getAuthSession } from '../modules/auth/session.js'

function parsePayload(text) {
  if (!text) return null
  try {
    const safeText = text.replace(/(:\s*|\[\s*|,\s*)(-?\d{16,})(?=\s*[,}\]])/g, '$1"$2"')
    return JSON.parse(safeText)
  } catch {
    return text
  }
}

function apiMessage(payload, fallback) {
  if (!payload || typeof payload !== 'object') return fallback
  return payload.message || payload.msg || payload.error || fallback
}

export async function requestApi(url, options = {}) {
  const session = getAuthSession()
  const headers = new Headers(options.headers || {})
  if (options.body != null && !(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }
  if (session?.accessToken) {
    headers.set('Authorization', `${session.tokenType || 'Bearer'} ${session.accessToken}`)
  }

  const response = await fetch(url, { ...options, headers })
  const payload = parsePayload(await response.text())
  const code = payload && typeof payload === 'object' ? payload.code : undefined
  const successfulCode = code === undefined || ['0', '200'].includes(String(code))
  if (!response.ok || !successfulCode) {
    throw new Error(apiMessage(payload, `请求失败（${response.status}）`))
  }
  if (payload && typeof payload === 'object' && 'data' in payload) return payload.data
  if (payload && typeof payload === 'object' && 'result' in payload) return payload.result
  return payload
}

export function getApi(url, fallback) {
  return requestApi(url, { method: 'GET' }).catch((error) => {
    throw new Error(error.message || fallback)
  })
}

export function sendJson(url, method, body, fallback) {
  return requestApi(url, { method, body: JSON.stringify(body) }).catch((error) => {
    throw new Error(error.message || fallback)
  })
}
