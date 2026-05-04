import api from './api'

const calendarService = {
  create: (ownerName, ownerEmail) =>
    api.post('/calendars', { ownerName, ownerEmail }),

  getById: (id) => api.get(`/calendars/${id}`),
}

export default calendarService
