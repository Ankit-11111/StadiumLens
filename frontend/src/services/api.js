const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000').replace(/\/+$/, '')

async function request(path, options = {}) {
  let response
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
    })
  } catch {
    throw new Error('Could not connect to the StadiumLens API. Check that FastAPI is running at http://127.0.0.1:8000.')
  }

  if (!response.ok) {
    const statusMessages = {
      429: 'Gemini is receiving too many requests. Please wait a moment and try again.',
      503: 'The AI service is temporarily unavailable. Check that FastAPI and Gemini are configured, then try again.',
      504: 'Gemini took too long to respond. Please try your question again.',
    }
    let message = statusMessages[response.status] || `The API request failed (${response.status}).`
    try {
      const body = await response.json()
      if (body.detail) message = typeof body.detail === 'string' ? body.detail : message
    } catch {
      // Keep the status-based message if the response is not JSON.
    }
    throw new Error(message)
  }

  return response.json()
}

export function fetchMatch() {
  return request('/match')
}

export function fetchPlayers() {
  return request('/players')
}

export function fetchEvents() {
  return request('/events')
}

export function askAI(question) {
  return request('/ai/ask', {
    method: 'POST',
    body: JSON.stringify({ question }),
  })
}

export function updatePlayerPosition(playerId, x, y) {
  return request(`/players/${encodeURIComponent(playerId)}/position`, {
    method: 'PATCH',
    body: JSON.stringify({ x, y }),
  })
}

export function createMatchEvent(event) {
  return request('/events', {
    method: 'POST',
    body: JSON.stringify(event),
  })
}
