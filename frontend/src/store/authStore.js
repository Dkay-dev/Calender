import { create } from 'zustand'
import authService from '../services/authService'

const TOKEN_KEY = 'calendify_token'
const USER_KEY = 'calendify_user'

const useAuthStore = create((set) => ({
  token: localStorage.getItem(TOKEN_KEY) || null,
  user: JSON.parse(localStorage.getItem(USER_KEY) || 'null'),

  login: async (email, password) => {
    const res = await authService.login(email, password)
    const data = res.data
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify({
      userId: data.userId,
      name: data.name,
      email: data.email,
      calendarId: data.calendarId,
    }))
    set({ token: data.token, user: { userId: data.userId, name: data.name, email: data.email, calendarId: data.calendarId } })
    return data
  },

  register: async (name, email, password) => {
    const res = await authService.register(name, email, password)
    const data = res.data
    localStorage.setItem(TOKEN_KEY, data.token)
    localStorage.setItem(USER_KEY, JSON.stringify({
      userId: data.userId,
      name: data.name,
      email: data.email,
      calendarId: data.calendarId,
    }))
    set({ token: data.token, user: { userId: data.userId, name: data.name, email: data.email, calendarId: data.calendarId } })
    return data
  },

  logout: () => {
    localStorage.removeItem(TOKEN_KEY)
    localStorage.removeItem(USER_KEY)
    localStorage.removeItem('calendify_calendar_id')
    localStorage.removeItem('calendify_notified_reminders')
    set({ token: null, user: null })
  },
}))

export default useAuthStore
