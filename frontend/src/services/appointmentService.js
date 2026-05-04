import api from './api'

const toApiDateTime = (s) => (s && s.length === 16 ? s + ':00' : s)

const appointmentService = {
  create: (data, strategy = 'SKIP') =>
    api.post(`/appointments?strategy=${strategy}`, {
      ...data,
      startTime: toApiDateTime(data.startTime),
      endTime: toApiDateTime(data.endTime),
    }),

  getById: (id) => api.get(`/appointments/${id}`),

  update: (id, data) =>
    api.put(`/appointments/${id}`, {
      ...data,
      startTime: toApiDateTime(data.startTime),
      endTime: toApiDateTime(data.endTime),
    }),

  delete: (id) => api.delete(`/appointments/${id}`),

  getByCalendarAndRange: (calendarId, from, to) =>
    api.get('/appointments', { params: { calendarId, from, to } }),

  addReminder: (id, data) => api.post(`/appointments/${id}/reminder`, data),

  getReminders: (id) => api.get(`/appointments/${id}/reminders`),
}

export default appointmentService
