export default function GroupMeetingDialog({ meeting, onJoin, onCreateSeparate, onClose, error }) {
  const pct = Math.round((meeting.currentParticipants / meeting.maxCapacity) * 100)

  // Chủ tổ chức: cuộc họp đã có trong calendar của họ rồi, chỉ cần đóng
  if (meeting.isCreator) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
          <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-blue-600 text-2xl">🏠</span>
          </div>
          <h3 className="text-center font-semibold text-gray-800 text-lg mb-1">
            {meeting.meetingName}
          </h3>
          <p className="text-center text-xs text-blue-500 font-medium mb-4">
            Đây là cuộc họp do bạn tổ chức
          </p>
          <p className="text-center text-sm text-gray-500 mb-6">
            Cuộc họp này đã có trong lịch của bạn.
          </p>
          <button
            onClick={onClose}
            className="w-full px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition-colors"
          >
            Đóng
          </button>
        </div>
      </div>
    )
  }

  // Fix ❸: đã là thành viên thì chỉ cho xem, không cho join thêm
  if (meeting.isAlreadyJoined) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
          <div className="w-12 h-12 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
            <span className="text-green-600 text-2xl">✓</span>
          </div>
          <h3 className="text-center font-semibold text-gray-800 text-lg mb-1">
            {meeting.meetingName}
          </h3>
          <p className="text-center text-xs text-green-600 font-medium mb-4">
            Bạn đã là thành viên của cuộc họp này
          </p>
          <p className="text-center text-sm text-gray-600 mb-6">
            Bạn có muốn tạo một lịch hẹn riêng thay thế không?
          </p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
            >
              Đóng
            </button>
            <button
              onClick={onCreateSeparate}
              className="flex-1 px-4 py-2.5 rounded-xl bg-gray-700 text-white text-sm font-medium hover:bg-gray-800 transition-colors"
            >
              Tạo lịch riêng
            </button>
          </div>
        </div>
      </div>
    )
  }

  // Trường hợp bình thường: có thể tham gia hoặc tạo riêng
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white rounded-2xl shadow-2xl p-6 max-w-sm w-full mx-4">
        <div className="w-12 h-12 rounded-full bg-purple-100 flex items-center justify-center mx-auto mb-4">
          <span className="text-purple-600 text-2xl">👥</span>
        </div>
        <h3 className="text-center font-semibold text-gray-800 text-lg mb-1">
          {meeting.meetingName}
        </h3>
        <p className="text-center text-xs text-gray-400 mb-4">Group Meeting đã tồn tại</p>

        <div className="bg-purple-50 rounded-xl p-4 mb-2">
          <div className="flex justify-between text-sm text-purple-800 font-medium mb-2">
            <span>Thành viên</span>
            <span>{meeting.currentParticipants} / {meeting.maxCapacity}</span>
          </div>
          <div className="w-full bg-purple-200 rounded-full h-1.5">
            <div
              className="bg-purple-600 h-1.5 rounded-full transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
          {meeting.isFull && (
            <p className="text-xs text-red-500 mt-2 text-center">Cuộc họp đã đầy chỗ</p>
          )}
        </div>

        <p className="text-center text-xs text-gray-400 mb-3">
          Bạn muốn tham gia cuộc họp này hay tạo lịch hẹn riêng?
        </p>

        {error && (
          <p className="text-xs text-red-500 bg-red-50 rounded-lg px-3 py-2 mb-3 text-center">
            {error}
          </p>
        )}

        <div className="flex gap-3">
          <button
            onClick={onCreateSeparate}
            className="flex-1 px-4 py-2.5 rounded-xl border border-gray-200 text-gray-700 text-sm font-medium hover:bg-gray-50 transition-colors"
          >
            Tạo lịch riêng
          </button>
          <button
            onClick={onJoin}
            disabled={meeting.isFull}
            className="flex-1 px-4 py-2.5 rounded-xl bg-purple-600 text-white text-sm font-medium hover:bg-purple-700 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Tham gia
          </button>
        </div>
      </div>
    </div>
  )
}
