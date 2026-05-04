import api from './api'

const reminderService = {
  getByCalendar: (calendarId) => api.get('/reminders', { params: { calendarId } }),
  getTriggered: (calendarId) => api.get('/reminders/triggered', { params: { calendarId } }),
}

export default reminderService
