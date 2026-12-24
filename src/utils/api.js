import { SERVER_URI } from '../constants'

// Sends a request with the login token and returns the data,
// or throws an error with a message that can be shown to the person
export const api = async (method, path, body) => {
  let response
  try {
    response = await fetch(`${SERVER_URI}/api${path}`, {
      method,
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('accessToken')}`
      },
      body: body === undefined ? undefined : JSON.stringify(body),
    })
  } catch {
    throw new Error('The server could not be reached. Please try again.')
  }
  const reply = await response.json().catch(() => null)
  if (!response.ok || !reply) throw new Error(reply?.message || 'Something went wrong. Please try again.')
  return reply.data
}

// Remembers the person after login or sign-up
export const saveLogin = (data) => {
  localStorage.setItem('accessToken', data.accessToken)
  localStorage.setItem('refreshToken', data.refreshToken)
  localStorage.setItem('user', JSON.stringify({ user: data.user }))
}
