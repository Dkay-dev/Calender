import { useState } from 'react'

export default function ReminderDialog({ onConfirm, onSkip, initialTimeBefore = 15, initialMessage = '', error = null }) {
  const [timeBefore, setTimeBefore] = useState(initialTimeBefore)
  const [message, setMessage] = useState(initialMessage)

  const handleConfirm = () => {
    onConfirm({
      timeBefore: Math.max(1, timeBefore),
      message: message.trim() || `Nhắc nhở trước ${timeBefore} phút`,
    })
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
        <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
          <span className="text-green-600 text-2xl">🔔</span>
        </div>
        <h3 className="text-center font-semibold text-gray-800 text-lg mb-2">
          Đặt nhắc nhở?
        </h3>
        <p className="text-center text-sm text-gray-500 mb-5">
          Bạn có muốn được nhắc nhở trước khi lịch hẹn bắt đầu không?
        </p>

        <div className="space-y-3 mb-6">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nhắc trước (phút)
            </label>
            <input
              type="number"
              min={1}
              value={timeBefore}
              onChange={(e) => setTimeBefore(Number(e.target.value))}
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">
              Nội dung nhắc nhở
            </label>
            <input
              type="text"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Để trống sẽ dùng nội dung mặc định"
              className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-300"
            />
          </div>
        </div>

        {error && (
          <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2 mb-4 text-center">{error}</p>
        )}

        <div className="flex gap-3">
          <button
            onClick={() => onSkip()}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Không cần
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-2.5 rounded-xl bg-green-600 text-white text-sm font-medium hover:bg-green-700 transition-colors"
          >
            Có, đặt nhắc nhở
          </button>
        </div>
      </div>
    </div>
  )
}
