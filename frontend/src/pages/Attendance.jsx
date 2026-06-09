import { useState, useEffect } from 'react'
import { useApp } from '../context/Context'

const Attendance = () => {
  const { groups, students, saveAttendance, getAttendance } = useApp()
  const [selectedGroup, setSelectedGroup] = useState('')
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0])
  const [records, setRecords] = useState({})
  const [saved, setSaved] = useState(false)

  const groupStudents = students.filter(s => s.groupId === selectedGroup)

  useEffect(() => {
    if (selectedGroup) {
      const existing = getAttendance(selectedGroup, selectedDate)
      const map = {}
      existing.forEach(r => { map[r.studentId] = r.status })
      if (existing.length === 0) {
        groupStudents.forEach(s => { map[s.id] = 'present' })
      }
      setRecords(map)
      setSaved(false)
    }
  }, [selectedGroup, selectedDate])

  const handleGroupChange = (g) => {
    setSelectedGroup(g)
    setRecords({})
    setSaved(false)
  }

  const setStatus = (studentId, status) => {
    setRecords(prev => ({ ...prev, [studentId]: status }))
    setSaved(false)
  }

  const handleSave = () => {
    const arr = groupStudents.map(s => ({
      studentId: s.id,
      status: records[s.id] || 'absent',
    }))
    saveAttendance(selectedGroup, selectedDate, arr)
    setSaved(true)
  }

  const presentCount = groupStudents.filter(s => records[s.id] === 'present').length
  const absentCount = groupStudents.filter(s => records[s.id] === 'absent' || !records[s.id]).length
  const lateCount = groupStudents.filter(s => records[s.id] === 'late').length

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Yo'qlama</h1>
      </div>

      <div className="card" style={{ marginBottom: 16 }}>
        <div className="filters" style={{ marginBottom: 0 }}>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
              Guruh
            </label>
            <select
              className="form-control"
              value={selectedGroup}
              onChange={e => handleGroupChange(e.target.value)}
              style={{ minWidth: 200 }}
            >
              <option value="">— Guruhni tanlang —</option>
              {groups.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}
            </select>
          </div>
          <div>
            <label style={{ fontSize: 12, color: 'var(--text-muted)', display: 'block', marginBottom: 4 }}>
              Sana
            </label>
            <input
              type="date"
              className="form-control"
              value={selectedDate}
              onChange={e => setSelectedDate(e.target.value)}
            />
          </div>
          {selectedGroup && groupStudents.length > 0 && (
            <div className="flex items-center gap-2" style={{ paddingTop: 20 }}>
              <span className="badge badge-success">{presentCount} keldi</span>
              <span className="badge badge-danger">{absentCount} kelmadi</span>
              {lateCount > 0 && <span className="badge badge-warning">{lateCount} kech</span>}
            </div>
          )}
        </div>
      </div>

      {!selectedGroup ? (
        <div className="card empty-state">Guruhni tanlang</div>
      ) : groupStudents.length === 0 ? (
        <div className="card empty-state">Bu guruhda o'quvchi yo'q</div>
      ) : (
        <>
          <div className="card">
            <div className="attendance-grid">
              {groupStudents.map((s, i) => (
                <div key={s.id} className="attendance-row">
                  <div className="flex items-center gap-2">
                    <span className="text-muted text-sm" style={{ minWidth: 22 }}>{i + 1}.</span>
                    <span className="attendance-name">{s.name}</span>
                  </div>
                  <div className="attendance-buttons">
                    <button
                      className={`att-btn present ${records[s.id] === 'present' ? 'active' : ''}`}
                      onClick={() => setStatus(s.id, 'present')}
                    >
                      Keldi
                    </button>
                    <button
                      className={`att-btn absent ${records[s.id] === 'absent' || !records[s.id] ? 'active' : ''}`}
                      onClick={() => setStatus(s.id, 'absent')}
                    >
                      Kelmadi
                    </button>
                    <button
                      className={`att-btn late ${records[s.id] === 'late' ? 'active' : ''}`}
                      onClick={() => setStatus(s.id, 'late')}
                    >
                      Kech keldi
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={{ marginTop: 16, display: 'flex', justifyContent: 'flex-end', alignItems: 'center', gap: 12 }}>
            {saved && (
              <span className="badge badge-success" style={{ padding: '7px 14px', fontSize: 13 }}>
                ✓ Yo'qlama saqlandi
              </span>
            )}
            <button className="btn btn-primary" onClick={handleSave}>
              Yo'qlamani Saqlash
            </button>
          </div>
        </>
      )}
    </div>
  )
}

export default Attendance
