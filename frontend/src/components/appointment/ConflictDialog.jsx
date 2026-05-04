export default function ConflictDialog({ onSkip, onReplace }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
        <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center mx-auto mb-4">
          <span className="text-amber-500 text-2xl">⚠</span>
        </div>
        <h3 className="text-center font-semibold text-gray-800 text-lg mb-2">
          Phát hiện lịch trùng
        </h3>
        <p className="text-center text-sm text-gray-500 mb-6">
          Khung giờ này đã có lịch hẹn. Bạn muốn làm gì?
        </p>
        <div className="flex gap-3">
          <button
            onClick={onSkip}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Bỏ qua
          </button>
          <button
            onClick={onReplace}
            className="flex-1 px-4 py-2.5 rounded-xl bg-accent text-white text-sm font-medium hover:bg-red-600 transition-colors"
          >
            Thay thế lịch cũ
          </button>
        </div>
      </div>
    </div>
  )
}
