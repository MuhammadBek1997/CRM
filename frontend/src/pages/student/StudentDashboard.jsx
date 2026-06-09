import { useApp } from '../../context/Context'
import { useAuth } from '../../context/AuthContext'

const STATUS_ICON = { present: '✅', absent: '❌', late: '⏰' }
const STATUS_TEXT = { present: 'Keldi', absent: 'Kelmadi', late: 'Kech keldi' }
const MONTHS = ['Yanvar','Fevral','Mart','Aprel','May','Iyun','Iyul','Avgust','Sentabr','Oktabr','Noyabr','Dekabr']

const StudentDashboard = () => {
  const { students, groups, attendance, payments } = useApp()
  const { user, logout } = useAuth()

  const student = students.find(s => s.id === user.studentId)
  const group = groups.find(g => g.id === student?.groupId)

  const today = new Date()
  const currentMonth = today.toISOString().slice(0, 7)
  const currentMonthName = MONTHS[today.getMonth()]

  const myAttendance = attendance
    .filter(a => a.studentId === user.studentId)
    .sort((a, b) => b.date.localeCompare(a.date))

  const thisMonthAtt = myAttendance.filter(a => a.date.startsWith(currentMonth))
  const presentCount = thisMonthAtt.filter(a => a.status === 'present').length
  const absentCount = thisMonthAtt.filter(a => a.status === 'absent').length
  const lateCount = thisMonthAtt.filter(a => a.status === 'late').length

  const payment = payments.find(
    p => p.studentId === user.studentId && p.month === currentMonth
  )

  if (!student) {
    return (
      <div className="user-page">
        <div className="user-header">
          <span>Xatolik: ma'lumot topilmadi</span>
          <button className="logout-btn" onClick={logout}>Chiqish</button>
        </div>
      </div>
    )
  }

  return (
    <div className="user-page">
      <div className="user-header">
        <div>
          <div className="user-header-name">{student.name}</div>
          <div className="user-header-sub">
            {group ? `${group.name} guruh` : 'Guruh belgilanmagan'}
          </div>
        </div>
        <button className="logout-btn" onClick={logout}>Chiqish</button>
      </div>

      <div className="user-content">
        {/* To'lov holati */}
        <div className={`payment-hero ${payment?.isPaid ? 'paid' : 'unpaid'}`}>
          <div className="payment-hero-icon">{payment?.isPaid ? '✅' : '⚠️'}</div>
          <div>
            <div className="payment-hero-label">{currentMonthName} oyi to'lovi</div>
            <div className="payment-hero-status">
              {payment?.isPaid
                ? `To'langan · ${payment.paidDate}`
                : group?.monthlyFee
                  ? `${Number(group.monthlyFee).toLocaleString()} so'm to'lanmagan`
                  : "To'lanmagan"}
            </div>
          </div>
        </div>

        {/* Bu oy yo'qlama */}
        <div className="section-title">{currentMonthName} oyi yo'qlama</div>
        {thisMonthAtt.length === 0 ? (
          <div className="info-card center-text">Bu oy yo'qlama ma'lumoti yo'q</div>
        ) : (
          <div className="att-stats-row">
            <div className="att-stat-box green">
              <div className="att-stat-num">{presentCount}</div>
              <div className="att-stat-label">Keldi</div>
            </div>
            <div className="att-stat-box red">
              <div className="att-stat-num">{absentCount}</div>
              <div className="att-stat-label">Kelmadi</div>
            </div>
            <div className="att-stat-box yellow">
              <div className="att-stat-num">{lateCount}</div>
              <div className="att-stat-label">Kech keldi</div>
            </div>
          </div>
        )}

        {/* Guruh ma'lumoti */}
        {group && (
          <>
            <div className="section-title">Guruh ma'lumoti</div>
            <div className="info-card">
              <div className="info-row">
                <span className="info-label">Guruh</span>
                <span className="info-value">{group.name}</span>
              </div>
              {group.subject && (
                <div className="info-row">
                  <span className="info-label">Fan</span>
                  <span className="info-value">{group.subject}</span>
                </div>
              )}
              {group.schedule && (
                <div className="info-row">
                  <span className="info-label">Jadval</span>
                  <span className="info-value">{group.schedule}</span>
                </div>
              )}
              {group.monthlyFee && (
                <div className="info-row">
                  <span className="info-label">Oylik to'lov</span>
                  <span className="info-value">{Number(group.monthlyFee).toLocaleString()} so'm</span>
                </div>
              )}
            </div>
          </>
        )}

        {/* Yo'qlama tarixi */}
        {myAttendance.length > 0 && (
          <>
            <div className="section-title">Yo'qlama tarixi</div>
            <div className="history-list">
              {myAttendance.slice(0, 20).map(a => (
                <div key={a.id} className={`history-row ${a.status}`}>
                  <span className="history-date">{a.date}</span>
                  <span className="history-status">
                    {STATUS_ICON[a.status]} {STATUS_TEXT[a.status]}
                  </span>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default StudentDashboard
