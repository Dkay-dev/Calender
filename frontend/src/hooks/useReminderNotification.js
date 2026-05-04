import { useEffect } from 'react'
import api from '../services/api'
import useCalendarStore from '../store/calendarStore'

const STORAGE_KEY = 'calendify_notified_reminders'

// Cached AudioContext — unlocked after first user click
let audioCtx = null

function initAudio() {
  if (audioCtx) return
  try {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)()
  } catch {
    // Device doesn't support Web Audio
  }
}

function unlockAudio() {
  initAudio()
  if (audioCtx && audioCtx.state === 'suspended') {
    audioCtx.resume()
  }
}

// Unlock on first user interaction anywhere on the page
if (typeof window !== 'undefined') {
  const unlock = () => {
    unlockAudio()
    window.removeEventListener('click', unlock)
    window.removeEventListener('keydown', unlock)
    window.removeEventListener('touchstart', unlock)
  }
  window.addEventListener('click', unlock)
  window.addEventListener('keydown', unlock)
  window.addEventListener('touchstart', unlock)
}

function playSound() {
  initAudio()
  if (!audioCtx) return
  try {
    if (audioCtx.state === 'suspended') audioCtx.resume()
    const notes = [
      { freq: 880, start: 0 },
      { freq: 1100, start: 0.28 },
    ]
    notes.forEach(({ freq, start }) => {
      const osc = audioCtx.createOscillator()
      const gain = audioCtx.createGain()
      osc.connect(gain)
      gain.connect(audioCtx.destination)
      osc.type = 'sine'
      osc.frequency.value = freq
      gain.gain.setValueAtTime(0.35, audioCtx.currentTime + start)
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + start + 0.4)
      osc.start(audioCtx.currentTime + start)
      osc.stop(audioCtx.currentTime + start + 0.45)
    })
  } catch {
    // Fail silently
  }
}

function getNotifiedIds() {
  try {
    return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'))
  } catch {
    return new Set()
  }
}

function saveNotifiedIds(set) {
  const arr = [...set].slice(-500)
  localStorage.setItem(STORAGE_KEY, JSON.stringify(arr))
}

// Only toast reminders triggered within this window (prevents login spam)
const RECENT_WINDOW_MS = 5 * 60 * 1000

async function checkReminders() {
  try {
    const { calendarId } = useCalendarStore.getState()
    if (!calendarId) return

    const res = await api.get('/reminders/triggered', { params: { calendarId } })
    const reminders = res.data
    if (!reminders.length) return

    const now = Date.now()
    const notifiedIds = getNotifiedIds()
    const newOnes = reminders.filter((r) => {
      if (notifiedIds.has(r.reminderId)) return false
      // Ignore reminders that fired more than 5 minutes ago (stale on login)
      const triggerTime = new Date(r.appointmentStartTime).getTime() - r.timeBefore * 60 * 1000
      return now - triggerTime < RECENT_WINDOW_MS
    })
    if (!newOnes.length) {
      // Still mark all as seen so they don't re-appear after the window
      reminders.forEach((r) => notifiedIds.add(r.reminderId))
      saveNotifiedIds(notifiedIds)
      return
    }

    playSound()

    const { addReminderToast } = useCalendarStore.getState()

    newOnes.forEach((r) => {
      notifiedIds.add(r.reminderId)

      addReminderToast({
        id: r.reminderId,
        appointmentName: r.appointmentName,
        message: r.message || '',
        timeBefore: r.timeBefore,
      })

      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification(`🔔 Nhắc nhở: ${r.appointmentName}`, {
          body: r.message || `Sắp bắt đầu trong ${r.timeBefore} phút`,
          icon: '/vite.svg',
          tag: `reminder-${r.reminderId}`,
        })
      }
    })

    saveNotifiedIds(notifiedIds)
  } catch {
    // Backend not ready — fail silently
  }
}

export default function useReminderNotification() {
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }

    checkReminders()
    const interval = setInterval(checkReminders, 60_000)
    return () => clearInterval(interval)
  }, [])
}
