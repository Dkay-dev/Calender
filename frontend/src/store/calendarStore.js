import { create } from 'zustand'
import { startOfWeek, addWeeks, subWeeks, format, addDays } from 'date-fns'
import appointmentService from '../services/appointmentService'
import calendarService from '../services/calendarService'

const CALENDAR_ID_KEY = 'calendify_calendar_id'

const useCalendarStore = create((set, get) => ({
  calendarId: localStorage.getItem(CALENDAR_ID_KEY) || null,
  currentWeekStart: startOfWeek(new Date(), { weekStartsOn: 1 }),
  appointments: [],
  selectedDate: null,
  focusedDate: new Date(),
  isModalOpen: false,
  activeView: 'calendar',
  reminderToasts: [],

  setActiveView: (view) => set({ activeView: view }),

  initCalendar: async (ownerName, ownerEmail) => {
    const existing = localStorage.getItem(CALENDAR_ID_KEY)
    if (existing) {
      set({ calendarId: existing })
      return existing
    }
    const res = await calendarService.create(ownerName, ownerEmail)
    const id = res.data.calendarId
    localStorage.setItem(CALENDAR_ID_KEY, id)
    set({ calendarId: id })
    return id
  },

  fetchAppointments: async (from, to) => {
    const { calendarId } = get()
    if (!calendarId) return
    try {
      const fromStr = format(from, "yyyy-MM-dd'T'HH:mm:ss")
      const toStr = format(to, "yyyy-MM-dd'T'HH:mm:ss")
      const res = await appointmentService.getByCalendarAndRange(calendarId, fromStr, toStr)
      set({ appointments: res.data })
    } catch (err) {
      console.error('Failed to fetch appointments', err)
    }
  },

  addAppointment: (apt) =>
    set((state) => ({ appointments: [...state.appointments, apt] })),

  updateAppointment: (apt) =>
    set((state) => ({
      appointments: state.appointments.map((a) => (a.id === apt.id ? apt : a)),
    })),

  removeAppointment: (id) =>
    set((state) => ({ appointments: state.appointments.filter((a) => a.id !== id) })),

  nextWeek: () =>
    set((state) => ({ currentWeekStart: addWeeks(state.currentWeekStart, 1) })),

  prevWeek: () =>
    set((state) => ({ currentWeekStart: subWeeks(state.currentWeekStart, 1) })),

  goToToday: () =>
    set({ currentWeekStart: startOfWeek(new Date(), { weekStartsOn: 1 }), focusedDate: new Date() }),

  addReminderToast: (toast) =>
    set((state) => ({ reminderToasts: [...state.reminderToasts, toast] })),
  removeReminderToast: (id) =>
    set((state) => ({ reminderToasts: state.reminderToasts.filter((t) => t.id !== id) })),

  openModal: (date) => set({ selectedDate: date, isModalOpen: true }),
  closeModal: () => set({ isModalOpen: false, selectedDate: null }),
}))

export default useCalendarStore
