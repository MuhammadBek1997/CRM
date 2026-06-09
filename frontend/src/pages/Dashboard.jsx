import { Link } from 'react-router-dom'
import { useApp } from '../context/Context'

const Dashboard = () => {
  const { groups, students, attendance, payments } = useApp()

  const today = new Date().toISOString().split('T')[0]
  const currentMonth = today.slice(0, 7)

  const activeStudents = students.filter(s => s.isActive !== false)
  const todayPresent = attendance.filter(a => a.date === today && a.status === 'present').length
  const todayAbsent = attendance.filter(a => a.date === today && a.status === 'absent').length
  const thisMonthPaid = payments.filter(p => p.month === currentMonth && p.isPaid).length
  const recentStudents = [...students].reverse().slice(0, 5)

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Bosh Sahifa</h1>
        <span className="text-muted text-sm">{today}</span>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon blue">👥</div>
          <div>
            <p className="stat-value">{activeStudents.length}</p>
            <p className="stat-label">Jami O'quvchilar</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon green">📚</div>
          <div>
            <p className="stat-value">{groups.length}</p>
            <p className="stat-label">Guruhlar</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon yellow">✅</div>
          <div>
            <p className="stat-value">{todayPresent}</p>
            <p className="stat-label">Bugun keldi ({todayAbsent} kelmadi)</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon red">💳</div>
          <div>
            <p className="stat-value">{thisMonthPaid}/{activeStudents.length}</p>
            <p className="stat-label">To'lov qildi ({currentMonth})</p>
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 16, alignItems: 'start' }}>
        <div className="card">
          <div className="flex items-center justify-between" style={{ marginBottom: 16 }}>
            <h2 style={{ fontSize: 15, fontWeight: 600 }}>So'nggi O'quvchilar</h2>
            <Link to="/students" className="btn btn-outline btn-sm">Barchasini ko'rish</Link>
          </div>
          {recentStudents.length === 0 ? (
            <div className="empty-state">
              Hali o'quvchi qo'shilmagan.{' '}
              <Link to="/students" style={{ color: 'var(--primary)' }}>Qo'shing</Link>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>Ism Familiya</th>
                    <th>Telefon</th>
                    <th>Guruh</th>
                    <th>Qo'shilgan</th>
                  </tr>
                </thead>
                <tbody>
                  {recentStudents.map(s => (
                    <tr key={s.id}>
                      <td className="font-medium">{s.name}</td>
                      <td className="text-muted">{s.phone}</td>
                      <td>
                        <span className="badge badge-blue">
                          {groups.find(g => g.id === s.groupId)?.name || '—'}
                        </span>
                      </td>
                      <td className="text-muted text-sm">{s.joinDate}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Tezkor harakatlar</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              <Link to="/students" className="btn btn-primary">+ O'quvchi qo'shish</Link>
              <Link to="/groups" className="btn btn-outline">+ Guruh qo'shish</Link>
              <Link to="/attendance" className="btn btn-outline">Bugun yo'qlama</Link>
              <Link to="/payments" className="btn btn-outline">To'lovlarni ko'rish</Link>
            </div>
          </div>

          <div className="card">
            <h2 style={{ fontSize: 15, fontWeight: 600, marginBottom: 12 }}>Guruhlar</h2>
            {groups.length === 0 ? (
              <div className="empty-state" style={{ padding: '16px 0' }}>
                <Link to="/groups" style={{ color: 'var(--primary)' }}>Guruh qo'shing</Link>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {groups.map(g => (
                  <div key={g.id} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium" style={{ fontSize: 13 }}>{g.name}</div>
                      {g.subject && <div className="text-muted text-sm">{g.subject}</div>}
                    </div>
                    <span className="badge badge-blue">
                      {students.filter(s => s.groupId === g.id).length} ta
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
