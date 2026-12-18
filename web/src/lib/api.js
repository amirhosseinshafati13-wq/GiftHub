const JSON_HEADERS = { 'Content-Type': 'application/json' }

async function request(path, { method = 'GET', body, headers } = {}) {
  const isForm = body instanceof FormData
  const response = await fetch(`/api${path}`, {
    method,
    credentials: 'include',
    headers: isForm ? headers : { ...JSON_HEADERS, ...headers },
    body: isForm ? body : body === undefined ? undefined : JSON.stringify(body),
  })

  const text = await response.text()
  const data = text ? JSON.parse(text) : null

  if (!response.ok) {
    const error = new Error(data?.error || 'خطایی رخ داد. دوباره تلاش کنید.')
    error.status = response.status
    throw error
  }
  return data
}

export const api = {
  get: (path) => request(path),
  post: (path, body) => request(path, { method: 'POST', body }),
  patch: (path, body) => request(path, { method: 'PATCH', body }),
  put: (path, body) => request(path, { method: 'PUT', body }),
  del: (path) => request(path, { method: 'DELETE' }),
  upload: (files) => {
    const form = new FormData()
    for (const file of files) form.append('files', file)
    return request('/admin/upload', { method: 'POST', body: form })
  },
}

export function queryString(params) {
  const search = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    search.set(key, value)
  }
  const result = search.toString()
  return result ? `?${result}` : ''
}
