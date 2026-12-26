const API_URL = import.meta.env.VITE_API_URL || `${window.location.protocol}//${window.location.hostname}:3001`

export async function authRequest(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      credentials: 'include',
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Can’t reach the sign-in service. Start the app with npm run dev and try again.')
  }
  const payload = await response.json()
  if (!response.ok) throw new Error(payload.message || 'The request could not be completed')
  return payload
}
